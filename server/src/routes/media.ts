import { Router, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { authenticateToken, requireRole, AuthenticatedRequest } from '../middleware/auth.js';
import { repository } from '../db/repository.js';
import { loadAccessibleProject } from '../middleware/projectAccess.js';
import { usesRealMediaOnly } from '../services/mediaPolicy.js';
import { 
  syncGoogleDriveMedia, 
  extractFolderId, 
  extractFileId,
  registerGoogleDriveVideoLink,
  storableThumbnail,
  resolveProxyFilePath,
  isDriveConfigured,
  fetchDriveFileContent,
  fetchDriveFileMetadata
} from '../services/googleDriveService.js';
import { DRIVE_IMAGE_TYPES, driveImageProxyUrl, isValidDriveImageSignature } from '../services/driveImageLinks.js';
import { Readable } from 'node:stream';
import type { ReadableStream as NodeReadableStream } from 'node:stream/web';
import { parseYouTubeUrl } from '../services/youtubeService.js';
import { persistFolderSync } from '../services/projectMedia.js';
import { YouTubeVideo } from '../types/index.js';
import { storeUpload, resolveLocalUpload, CONTENT_TYPES } from '../services/mediaStorage.js';
import { getMaxUploadBytes } from '../config.js';

const router = Router();

// ==========================================
// GOOGLE DRIVE INTEGRATION ENDPOINTS
// ==========================================

// POST /api/media/drive/connect - Register & verify Google Drive folder (ADMIN & SUPER_ADMIN)
router.post('/drive/connect', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { projectId, folderUrl } = req.body;

  if (!projectId || !folderUrl) {
    res.status(400).json({ error: 'Project ID and folder URL are required.' });
    return;
  }

  const project = await loadAccessibleProject(req, res, projectId, 'Client project not found.');
  if (!project) return;

  const folderId = extractFolderId(folderUrl);
  if (!folderId) {
    res.status(400).json({ 
      error: 'Invalid Google Drive folder URL format. Expected: https://drive.google.com/drive/folders/{id}' 
    });
    return;
  }

  // Sync / verify media
  const syncResult = await syncGoogleDriveMedia(
    projectId,
    folderUrl,
    project.requirements.organizationType,
    !usesRealMediaOnly(project.requirements)
  );

  await persistFolderSync(projectId, syncResult);

  res.json({
    success: syncResult.source.status === 'connected',
    source: syncResult.source,
    discoveredCount: syncResult.discoveredItems.length,
    items: syncResult.discoveredItems,
    isMock: syncResult.isMock,
    message: syncResult.message,
    error: syncResult.error
  });
});

// POST /api/media/drive/video - Register Google Drive video link (ADMIN & SUPER_ADMIN)
router.post('/drive/video', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { projectId, videoUrl, title } = req.body;

  if (!projectId || !videoUrl) {
    res.status(400).json({ error: 'Project ID and Google Drive video URL are required.' });
    return;
  }

  const project = await loadAccessibleProject(req, res, projectId, 'Client project not found.');
  if (!project) return;

  const fileId = extractFileId(videoUrl);
  if (!fileId) {
    res.status(400).json({ 
      error: 'Invalid Google Drive video URL format. Expected: https://drive.google.com/file/d/{fileId}/view or ?id={fileId}' 
    });
    return;
  }

  const already = (await repository.getDriveMediaByProject(projectId)).find((i) => i.mediaType === 'video' && i.driveFileId === fileId);
  if (already) {
    res.status(200).json({ success: true, item: already, message: 'This Google Drive video is already part of the website.' });
    return;
  }

  const item = await registerGoogleDriveVideoLink(projectId, videoUrl, title, !usesRealMediaOnly(project.requirements));
  if (!item) {
    res.status(500).json({ error: 'Failed to register Google Drive video link.' });
    return;
  }

  res.status(201).json({
    success: true,
    item,
    message: 'Google Drive video link registered successfully.'
  });
});

// POST /api/media/drive/sync - Manual refresh synchronization (ADMIN & SUPER_ADMIN)
router.post('/drive/sync', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { projectId } = req.body;

  if (!projectId) {
    res.status(400).json({ error: 'Project ID is required.' });
    return;
  }

  const project = await loadAccessibleProject(req, res, projectId, 'Project not found.');
  if (!project) return;

  const source = await repository.getMediaSourceByProject(projectId);
  const folderUrl = source?.folderUrl || project.requirements.googleDriveUrl;

  if (!folderUrl) {
    res.status(400).json({ error: 'No Google Drive folder URL configured for this project.' });
    return;
  }

  const syncResult = await syncGoogleDriveMedia(
    projectId,
    folderUrl,
    project.requirements.organizationType,
    !usesRealMediaOnly(project.requirements)
  );

  await persistFolderSync(projectId, syncResult);

  const allItems = await repository.getDriveMediaByProject(projectId);

  res.json({
    success: syncResult.source.status === 'connected',
    source: syncResult.source,
    items: allItems,
    isMock: syncResult.isMock,
    message: syncResult.message,
    error: syncResult.error
  });
});

// GET /api/media/drive/items/:projectId - Get all Drive items for project
router.get('/drive/items/:projectId', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const projectId = String(req.params.projectId);
  if (!(await loadAccessibleProject(req, res, projectId, 'Project not found.'))) return;
  const items = await repository.getDriveMediaByProject(projectId);
  const source = await repository.getMediaSourceByProject(projectId);
  res.json({ items, source });
});

// PATCH /api/media/drive/items/:id - Update assignment & approval (ADMIN & SUPER_ADMIN)
router.patch('/drive/items/:id', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const { sectionAssignment, isApproved } = req.body;

  const ownerProjectId = await repository.getDriveMediaProjectId(id);
  if (!ownerProjectId || !(await loadAccessibleProject(req, res, ownerProjectId, 'Media item not found.'))) {
    if (!ownerProjectId) res.status(404).json({ error: 'Media item not found.' });
    return;
  }

  if (!sectionAssignment && isApproved === undefined) {
    res.status(400).json({ error: 'sectionAssignment or isApproved is required.' });
    return;
  }

  const success = await repository.updateDriveMediaAssignment(
    id,
    sectionAssignment || 'gallery',
    isApproved !== undefined ? Boolean(isApproved) : true
  );

  if (!success) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }

  res.json({ success: true, message: 'Media assignment updated.' });
});

// POST /api/media/drive/image - Turn a pasted Google Drive image link into a signed proxy URL (ADMIN & SUPER_ADMIN).
// Used for logos, hero banners, branding and gallery images instead of uploading files.
router.post('/drive/image', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const link = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!link) {
    res.status(400).json({ error: 'Paste a Google Drive link to an image file.' });
    return;
  }
  if (/\/folders\//.test(link)) {
    res.status(400).json({ error: 'This is a folder link. Open the image in Google Drive and copy the link to that single file.' });
    return;
  }
  const fileId = extractFileId(link);
  if (!fileId || !/^[A-Za-z0-9_-]{10,200}$/.test(fileId)) {
    res.status(400).json({ error: 'This is not a Google Drive file link. It should look like https://drive.google.com/file/d/<id>/view' });
    return;
  }

  const meta = await fetchDriveFileMetadata(fileId);
  if (meta.status === 'not_configured') {
    res.status(503).json({ error: 'Google Drive is not configured on the server (GOOGLE_DRIVE_API_KEY).' });
    return;
  }
  if (meta.status === 'not_found') {
    res.status(400).json({ error: 'This file cannot be opened. In Google Drive set Share -> General access -> "Anyone with the link", then paste the link again.' });
    return;
  }
  if (meta.status !== 'ok') {
    res.status(502).json({ error: 'Google Drive could not be reached. Try again in a moment.' });
    return;
  }
  const mimeType = meta.mimeType.toLowerCase();
  if (!DRIVE_IMAGE_TYPES.has(mimeType)) {
    res.status(400).json({ error: 'This Drive file is not a supported image. Use PNG, JPG, WebP or GIF.' });
    return;
  }

  const url = driveImageProxyUrl(fileId);
  if (!url) {
    res.status(503).json({ error: 'Image links cannot be signed: JWT_SECRET (or MEDIA_LINK_SECRET) is missing or too short.' });
    return;
  }
  res.json({ success: true, url, name: meta.name, mimeType });
});

// GET /api/media/drive/proxy/:fileId - Public media delivery for generated websites.
// - Built-in demonstration assets are static files of the frontend build (client/public/images/festivals): redirected there.
// - A real Drive file is streamed with the server-side Google credentials, and only when it is an APPROVED media item of an
//   existing project (this is not an open proxy for arbitrary Drive files). Credentials never reach the browser.
router.get('/drive/proxy/:fileId', async (req, res): Promise<void> => {
  const fileId = String(req.params.fileId);
  const resolved = resolveProxyFilePath(fileId);
  if (resolved) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.redirect(302, resolved.publicPath);
    return;
  }

  if (!/^[A-Za-z0-9_-]{10,200}$/.test(fileId)) {
    res.status(404).json({ error: 'Media asset not found.' });
    return;
  }
  // A signed link (an image an Admin pasted as a Drive link) or an approved synced media item of a project.
  const signed = isValidDriveImageSignature(fileId, req.query.sig);
  const item = signed ? null : await repository.getServableDriveFile(fileId);
  if (!signed && !item) {
    res.status(404).json({ error: 'Media asset not found.' });
    return;
  }
  if (!isDriveConfigured()) {
    res.status(503).json({ error: 'Google Drive media delivery is not configured on this server.' });
    return;
  }

  try {
    const upstream = await fetchDriveFileContent(fileId, typeof req.headers.range === 'string' ? req.headers.range : undefined);
    if (!upstream || !(upstream.ok || upstream.status === 206) || !upstream.body) {
      res.status(upstream?.status === 404 || upstream?.status === 403 ? 404 : 502).json({ error: 'The media file is not accessible on Google Drive.' });
      return;
    }
    const upstreamType = upstream.headers.get('content-type') || '';
    if (!item) {
      // Signed links only ever deliver the image types they were issued for.
      const imageType = upstreamType.split(';')[0].trim().toLowerCase();
      if (!DRIVE_IMAGE_TYPES.has(imageType)) {
        await upstream.body.cancel().catch(() => undefined);
        res.status(415).json({ error: 'The linked Drive file is not a supported image.' });
        return;
      }
    }
    const type = /^(image|video)\//i.test(upstreamType) ? upstreamType : (item && /^(image|video)\//i.test(item.mimeType) ? item.mimeType : 'application/octet-stream');
    res.status(upstream.status === 206 ? 206 : 200);
    res.setHeader('Content-Type', type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Accept-Ranges', 'bytes');
    for (const h of ['content-length', 'content-range', 'etag', 'last-modified']) {
      const v = upstream.headers.get(h);
      if (v) res.setHeader(h, v);
    }
    Readable.fromWeb(upstream.body as unknown as NodeReadableStream).on('error', () => res.destroy()).pipe(res);
  } catch (error) {
    console.error('[Drive proxy]:', error instanceof Error ? error.message : 'fetch failed');
    if (!res.headersSent) res.status(502).json({ error: 'The media file could not be retrieved.' });
  }
});

// ==========================================
// YOUTUBE VIDEO INTEGRATION ENDPOINTS
// ==========================================

// POST /api/media/youtube - Add and validate YouTube video (ADMIN & SUPER_ADMIN)
router.post('/youtube', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { projectId, url, title, category } = req.body;

  if (!projectId || !url) {
    res.status(400).json({ error: 'Project ID and YouTube URL are required.' });
    return;
  }

  const project = await loadAccessibleProject(req, res, projectId, 'Project not found.');
  if (!project) return;

  const parsed = parseYouTubeUrl(url, title, category || 'cultural');
  if (!parsed.isValid) {
    res.status(400).json({ error: parsed.error || 'Invalid YouTube URL.' });
    return;
  }

  const now = new Date().toISOString();
  const existingVideos = await repository.getYouTubeVideosByProject(projectId);
  const duplicate = existingVideos.find((v) => v.videoId === parsed.identifier && (v.videoType || 'video') === parsed.type);
  if (duplicate) {
    res.status(200).json({ video: duplicate, message: 'This video is already part of the website.' });
    return;
  }
  const newVideo: YouTubeVideo = {
    id: `yt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    projectId,
    videoId: parsed.identifier,
    originalUrl: url.trim(),
    embedUrl: parsed.embedUrl,
    title: parsed.defaultTitle,
    thumbnailUrl: storableThumbnail(parsed.thumbnailUrl, usesRealMediaOnly(project.requirements)),
    category: category ? String(category).trim() : 'cultural',
    displayOrder: existingVideos.length + 1,
    isPublished: true,
    videoType: parsed.type,
    createdAt: now
  };

  await repository.saveYouTubeVideo(newVideo);
  res.status(201).json({ video: newVideo, message: 'YouTube video validated and added successfully.' });
});

// GET /api/media/youtube/:projectId - List YouTube videos for project
router.get('/youtube/:projectId', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const projectId = String(req.params.projectId);
  if (!(await loadAccessibleProject(req, res, projectId, 'Project not found.'))) return;
  const videos = await repository.getYouTubeVideosByProject(projectId);
  res.json({ videos });
});

// DELETE /api/media/youtube/:id - Delete video (ADMIN & SUPER_ADMIN)
router.delete('/youtube/:id', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const { projectId } = req.body;

  if (!projectId) {
    res.status(400).json({ error: 'Project ID is required in body.' });
    return;
  }
  if (!(await loadAccessibleProject(req, res, String(projectId), 'YouTube video not found.'))) return;

  const deleted = await repository.deleteYouTubeVideo(id, projectId);
  if (!deleted) {
    res.status(404).json({ error: 'YouTube video not found.' });
    return;
  }

  res.json({ success: true, message: 'YouTube video removed successfully.' });
});

// ==========================================
// CLIENT ASSET UPLOAD & DELIVERY ENDPOINTS
// ==========================================

// POST /api/media/upload - Internal Admin Asset Upload (Base64 or Data URI)
// Stored on local disk in development, or in Vercel Blob when configured.
router.post('/upload', authenticateToken, requireRole('ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { filename, fileData, assetType = 'general', mimeType = 'image/jpeg' } = req.body ?? {};

  if (!filename || !fileData || typeof filename !== 'string' || typeof fileData !== 'string') {
    res.status(400).json({ error: 'filename and fileData (base64) are required.' });
    return;
  }

  try {
    // SVG is intentionally not accepted: SVG files can contain scripts and
    // would be served from the application's own origin.
    const MIME_TO_EXT: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/webp': '.webp',
      'image/gif': '.gif'
    };

    const dataUriMatch = fileData.match(/^data:([a-zA-Z0-9/+.-]+);base64,/);
    const detectedMime = (dataUriMatch ? dataUriMatch[1] : String(mimeType || '')).toLowerCase();
    const requestedExt = path.extname(filename).toLowerCase();
    const mimeExt = MIME_TO_EXT[detectedMime];

    if (!mimeExt || (requestedExt && !CONTENT_TYPES[requestedExt])) {
      res.status(400).json({
        error: 'Unsupported image format. Allowed formats: PNG, JPG/JPEG, WebP, GIF.'
      });
      return;
    }

    // The stored extension always matches the validated MIME type.
    const ext = requestedExt && CONTENT_TYPES[requestedExt] === CONTENT_TYPES[mimeExt] ? requestedExt : mimeExt;

    const base64Content = fileData.replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
    const buffer = Buffer.from(base64Content, 'base64');

    const maxBytes = getMaxUploadBytes(String(assetType));
    if (buffer.length > maxBytes) {
      res.status(400).json({
        error: `File size exceeds the ${(maxBytes / (1024 * 1024)).toFixed(1)}MB limit for ${assetType}. Current size: ${(buffer.length / (1024 * 1024)).toFixed(2)}MB.`
      });
      return;
    }

    const cleanBase = path.basename(filename, path.extname(filename)).replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 30) || String(assetType);
    const safeName = `${cleanBase}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}${ext}`;

    const stored = await storeUpload(safeName, buffer, CONTENT_TYPES[ext]);

    res.status(201).json({
      success: true,
      filename: stored.filename,
      url: stored.url,
      storage: stored.storage,
      mimeType: CONTENT_TYPES[ext],
      sizeBytes: buffer.length
    });
  } catch (err: unknown) {
    res.status(500).json({ error: `Upload processing failed: ${err instanceof Error ? err.message : String(err)}` });
  }
});

// GET /api/media/uploads/:filename - Stream locally stored uploads
router.get('/uploads/:filename', async (req, res): Promise<void> => {
  const resolved = resolveLocalUpload(String(req.params.filename));

  if (!resolved) {
    res.status(404).json({ error: 'Uploaded asset not found.' });
    return;
  }

  res.setHeader('Content-Type', resolved.contentType);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  if (resolved.contentType === 'application/octet-stream') {
    res.setHeader('Content-Disposition', 'attachment');
  }
  fs.createReadStream(resolved.filePath).pipe(res);
});

export default router;
