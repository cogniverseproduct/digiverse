import { repository } from '../db/repository.js';
import type { ClientRequirements, DriveMediaItem } from '../types/index.js';
import { syncGoogleDriveMedia, syncGoogleDriveMediaFolders, registerGoogleDriveVideoLink, storableThumbnail, extractFileId, type DriveSyncResult } from './googleDriveService.js';
import { parseYouTubeUrl } from './youtubeService.js';
import { usesRealMediaOnly } from './mediaPolicy.js';

/**
 * Brings a project's media records in line with its requirements after an edit, without duplicating anything.
 *
 * - A Drive folder sync replaces that folder's items (`replaceDriveMediaItemsForSource`): files still in the folder keep their
 *   id, approval and section; files removed from the folder or no longer accessible disappear from the site; nothing is
 *   duplicated. A failed sync keeps the previous items and records the error on the source (shown in the completeness report).
 * - A Drive video link or YouTube link already registered is not registered again.
 * Branding assets (logo, cover, brand images) are fields on the requirements and are never mixed into these gallery records.
 */
export interface MediaSyncOutcome { errors: string[] }

/**
 * Stores one folder sync: the source status always; the items only when the sync succeeded, replacing that folder's previous
 * items (same Drive file keeps its id, approval and section; nothing is duplicated). A failed sync keeps the previous items.
 */
export async function persistFolderSync(projectId: string, result: DriveSyncResult): Promise<void> {
  await repository.saveMediaSource(result.source);
  if (result.error) return;
  await repository.replaceDriveMediaItemsForSource(result.source.id, projectId, result.discoveredItems as DriveMediaItem[]);
}

async function applyFolderResult(projectId: string, result: DriveSyncResult | undefined, errors: string[], label: string): Promise<void> {
  if (!result) return;
  await persistFolderSync(projectId, result);
  if (result.error) errors.push(`${label}: ${result.error}`);
}

export async function syncProjectMedia(
  projectId: string,
  reqs: ClientRequirements,
  changed: { driveFolders?: boolean; galleryUrl?: boolean; driveVideos?: boolean; youtube?: boolean }
): Promise<MediaSyncOutcome> {
  const errors: string[] = [];
  const category = reqs.category || reqs.organizationType || 'cultural';
  const realOnly = usesRealMediaOnly(reqs);

  if (changed.driveFolders && reqs.googleDriveMediaFolders) {
    try {
      const r = await syncGoogleDriveMediaFolders(projectId, reqs.googleDriveMediaFolders, category);
      await applyFolderResult(projectId, r.imageResult, errors, 'Images folder');
      await applyFolderResult(projectId, r.videoResult, errors, 'Videos folder');
    } catch (err) {
      errors.push(`Drive folders: ${err instanceof Error ? err.message : 'sync failed'}`);
    }
  }

  if (changed.galleryUrl && reqs.googleDriveGalleryUrl?.trim()) {
    try {
      await applyFolderResult(projectId, await syncGoogleDriveMedia(projectId, reqs.googleDriveGalleryUrl, category, !realOnly), errors, 'Gallery folder');
    } catch (err) {
      errors.push(`Gallery folder: ${err instanceof Error ? err.message : 'sync failed'}`);
    }
  }

  if (changed.driveVideos) {
    const links = [reqs.googleDriveVideoUrl, ...(reqs.googleDriveVideoUrls || [])].filter((u): u is string => typeof u === 'string' && !!u.trim());
    if (links.length) {
      const existing = new Set((await repository.getDriveMediaByProject(projectId)).filter((i) => i.mediaType === 'video').map((i) => i.driveFileId));
      for (const url of links) {
        const id = extractFileId(url);
        if (id && existing.has(id)) continue;
        const item = await registerGoogleDriveVideoLink(projectId, url, undefined, !realOnly);
        if (item) existing.add(item.driveFileId);
      }
    }
  }

  if (changed.youtube) {
    const current = await repository.getYouTubeVideosByProject(projectId);
    const known = new Set(current.map((v) => `${v.videoType || 'video'}:${v.videoId}`));
    let order = current.reduce((m, v) => Math.max(m, v.displayOrder), 0);
    const links = [...(reqs.youtubeUrls || []), ...(reqs.youtubePlaylistUrls || [])].filter((u): u is string => typeof u === 'string' && !!u.trim());
    for (const url of links) {
      const parsed = parseYouTubeUrl(url, undefined, reqs.organizationType);
      if (!parsed.isValid) continue;
      const key = `${parsed.type}:${parsed.identifier}`;
      if (known.has(key)) continue;
      known.add(key);
      order += 1;
      await repository.saveYouTubeVideo({
        id: `yt_${Date.now()}_${order}`,
        projectId,
        videoId: parsed.identifier,
        originalUrl: url.trim(),
        embedUrl: parsed.embedUrl,
        title: parsed.defaultTitle,
        thumbnailUrl: storableThumbnail(parsed.thumbnailUrl, realOnly),
        category: parsed.type === 'playlist' ? 'Playlist' : 'Video',
        displayOrder: order,
        isPublished: true,
        videoType: parsed.type,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return { errors };
}
