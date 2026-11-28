import { api } from './api';

/** A link to a page on Google Drive / Docs (not yet converted into an image URL the website can show). */
export function isDriveLink(value: string): boolean {
  return /(^|\/\/|\.)(drive|docs)\.google\.com\//i.test(value.trim());
}

/**
 * Images come from Google Drive: a pasted Drive file link is checked by the server (shared, and a PNG/JPG/WebP/GIF)
 * and replaced with the signed proxy URL that the studio, previews and published sites load. Any other value is
 * returned unchanged.
 */
export async function resolveImageLink(value: string): Promise<string> {
  const trimmed = value.trim();
  if (!trimmed || !isDriveLink(trimmed)) return trimmed;
  const res = await api.resolveDriveImage(trimmed);
  return res.url;
}

export const DRIVE_IMAGE_HINT = 'Paste a Google Drive link to the image (Share -> "Anyone with the link").';
