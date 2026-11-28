import { repository } from '../db/repository.js';
import type { ClientProject as Project } from '../types/index.js';
import { engineOf, ENGINE_DATA_KEY, normalizeLayout, normalizeCustomSections, type ContentEngine } from './contentModel.js';

/**
 * Content completeness, server side: for every piece of content the client submitted, was it persisted into the generated
 * website, is it hidden on purpose, is it kept but not supported by the website, or is its media still pending / failing?
 *
 * The rendering half (did each persisted group actually appear in the template's DOM?) is checked in the browser by the
 * Content Manager (`shared/integration/completeness.ts`), because only the client renders the selected design.
 */

export type FieldState = 'persisted' | 'partial' | 'unsupported';

export interface FieldReport {
  key: string;
  submitted: number;
  persisted: number;
  state: FieldState;
}

export interface CompletenessReport {
  engine: ContentEngine;
  status: 'complete' | 'warnings' | 'incomplete';
  generated: boolean;
  fields: FieldReport[];
  hiddenByConfig: string[];
  customSections: number;
  unsupported: string[];
  media: {
    driveImages: number;
    driveVideos: number;
    awaitingApproval: number;
    youtubeVideos: number;
    youtubePlaylists: number;
    sources: Array<{ id: string; folderUrl?: string; syncStatus: string; error?: string }>;
    failed: string[];
    pendingLinks: string[];
  };
  warnings: string[];
  problems: string[];
}

/** Keys the normalisers derive or the server owns: never client content. */
const NOT_CONTENT = new Set([
  'dataAvailability', 'archetype', 'category', 'websiteType', 'rsvpSubmissions', 'volunteerSubmissions', 'donationEnquiries',
  'createdAt', 'updatedAt', 'version', 'templateId', 'schemaVersion', 'professionCategory', 'navigationConfig',
]);

function meaningful(v: unknown, depth = 0): boolean {
  if (depth > 10 || v === null || v === undefined) return false;
  if (typeof v === 'string') return v.trim().length > 0;
  if (typeof v === 'number') return Number.isFinite(v);
  if (typeof v === 'boolean') return v;
  if (Array.isArray(v)) return v.some((x) => meaningful(x, depth + 1));
  if (typeof v === 'object') return Object.entries(v as Record<string, unknown>).some(([k, x]) => k !== 'id' && meaningful(x, depth + 1));
  return false;
}

/** An item count for a list, otherwise 1 for any meaningful value. */
function amount(v: unknown): number {
  if (Array.isArray(v)) return v.filter((x) => meaningful(x)).length;
  return meaningful(v) ? 1 : 0;
}

export function analyseEngineData(submitted: unknown, generated: unknown): FieldReport[] {
  if (!submitted || typeof submitted !== 'object' || Array.isArray(submitted)) return [];
  const gen = (generated && typeof generated === 'object' ? generated : {}) as Record<string, unknown>;
  const out: FieldReport[] = [];
  for (const [key, value] of Object.entries(submitted as Record<string, unknown>)) {
    if (NOT_CONTENT.has(key) || !meaningful(value)) continue;
    const s = amount(value);
    if (!(key in gen)) {
      out.push({ key, submitted: s, persisted: 0, state: 'unsupported' });
      continue;
    }
    const p = amount(gen[key]);
    out.push({ key, submitted: s, persisted: p, state: p >= s ? 'persisted' : 'partial' });
  }
  return out;
}

export async function buildCompletenessReport(project: Project): Promise<CompletenessReport> {
  const reqs = project.requirements;
  const engine = engineOf(reqs);
  const site = project.generatedWebsite;
  const warnings: string[] = [];
  const problems: string[] = [];

  const fields = engine === 'generic' || !site
    ? []
    : analyseEngineData((reqs as unknown as Record<string, unknown>)[ENGINE_DATA_KEY[engine]], (site as unknown as Record<string, unknown>)[ENGINE_DATA_KEY[engine]]);
  const unsupported = fields.filter((f) => f.state === 'unsupported').map((f) => f.key);
  for (const f of fields.filter((x) => x.state === 'partial')) {
    problems.push(`${f.key}: ${f.submitted - f.persisted} of ${f.submitted} submitted item(s) were empty or invalid and are not on the website.`);
  }
  if (unsupported.length) warnings.push(`Kept but not shown on the website (no matching section): ${unsupported.join(', ')}. Add them as a custom section to publish them.`);

  // Media
  const [driveItems, videos, sources] = await Promise.all([
    repository.getDriveMediaByProject(project.id),
    repository.getYouTubeVideosByProject(project.id),
    repository.getMediaSourcesByProject(project.id),
  ]);
  const failed = sources.filter((s) => s.syncStatus === 'error' || s.status === 'error')
    .map((s) => `${s.folderUrl || s.folderId || s.id}: ${s.errorMessage || 'sync failed'}`);
  for (const f of failed) problems.push(`Google Drive folder could not be synchronised (${f}).`);
  const registered = new Set(videos.map((v) => v.originalUrl.trim()));
  const pendingLinks = [...(reqs.youtubeUrls || []), ...(reqs.youtubePlaylistUrls || [])]
    .filter((u): u is string => typeof u === 'string' && !!u.trim() && !registered.has(u.trim()));
  if (pendingLinks.length) warnings.push(`${pendingLinks.length} video link(s) are not registered yet (invalid or awaiting a save).`);
  const awaitingApproval = driveItems.filter((i) => !i.isApproved).length;
  if (awaitingApproval) warnings.push(`${awaitingApproval} Google Drive item(s) are awaiting approval and are not on the website.`);

  // Essential branding: defaults are used, never hidden.
  if (!reqs.organizationName?.trim()) problems.push('The organisation name is missing.');
  if (!reqs.logoUrl?.trim()) warnings.push('No logo: the website shows the organisation name as a text mark.');
  if (!reqs.primaryColor?.trim()) warnings.push('No brand colour: the template’s own colours are used.');
  if (!reqs.contactEmail?.trim() && !reqs.contactPhone?.trim()) warnings.push('No contact e-mail or phone: visitors have no direct way to reach you.');
  if (!site) problems.push('The website has not been generated yet.');

  const layout = normalizeLayout(reqs.contentLayout);
  return {
    engine,
    status: problems.length ? 'incomplete' : warnings.length ? 'warnings' : 'complete',
    generated: Boolean(site),
    fields,
    hiddenByConfig: layout.hidden,
    customSections: normalizeCustomSections(reqs.customSections).length,
    unsupported,
    media: {
      driveImages: driveItems.filter((i) => i.mediaType === 'image' && i.isApproved).length,
      driveVideos: driveItems.filter((i) => i.mediaType === 'video' && i.isApproved).length,
      awaitingApproval,
      youtubeVideos: videos.filter((v) => (v.videoType || 'video') !== 'playlist').length,
      youtubePlaylists: videos.filter((v) => v.videoType === 'playlist').length,
      sources: sources.map((s) => ({ id: s.id, folderUrl: s.folderUrl, syncStatus: s.syncStatus, error: s.errorMessage })),
      failed,
      pendingLinks,
    },
    warnings,
    problems,
  };
}
