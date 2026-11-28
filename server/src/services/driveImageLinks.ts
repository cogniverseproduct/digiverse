/**
 * Signed Google Drive image links (logos, hero banners, branding and gallery images an Admin pastes as a Drive link).
 *
 * The public proxy (GET /api/media/drive/proxy/:fileId) is not an open proxy: it serves a Drive file only when the
 * file is an approved synced media item of a project, or when the request carries a signature this server issued.
 * Signatures are issued only to signed-in Admins (POST /api/media/drive/image), after the file was checked to be an
 * image, so a published website can show the image without anyone being able to stream arbitrary Drive files.
 *
 * The key is MEDIA_LINK_SECRET, or JWT_SECRET when that is not set. Changing the key invalidates every signed link,
 * including those inside already published sites (republish them afterwards), so set MEDIA_LINK_SECRET if you expect
 * to rotate JWT_SECRET.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

/** Image types a signed Drive link may deliver. SVG is excluded: it can carry scripts and is served from our origin. */
export const DRIVE_IMAGE_TYPES: ReadonlySet<string> = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const DRIVE_FILE_ID = /^[A-Za-z0-9_-]{10,200}$/;

function signingKey(): string | null {
  const key = process.env.MEDIA_LINK_SECRET?.trim() || process.env.JWT_SECRET?.trim();
  return key && key.length >= 32 ? key : null;
}

export function signDriveImageId(fileId: string): string | null {
  const key = signingKey();
  if (!key || !DRIVE_FILE_ID.test(fileId)) return null;
  return createHmac('sha256', key).update(`drive-image:v1:${fileId}`).digest('hex').slice(0, 32);
}

export function isValidDriveImageSignature(fileId: string, signature: unknown): boolean {
  if (typeof signature !== 'string' || !/^[0-9a-f]{32}$/.test(signature)) return false;
  const expected = signDriveImageId(fileId);
  if (!expected) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

/** Relative proxy URL; publishing turns /api/media/... into an absolute URL on the DigiVerse origin. */
export function driveImageProxyUrl(fileId: string): string | null {
  const signature = signDriveImageId(fileId);
  return signature ? `/api/media/drive/proxy/${encodeURIComponent(fileId)}?sig=${signature}` : null;
}
