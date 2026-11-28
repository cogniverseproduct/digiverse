import type { ClientProject, ClientRequirements, GeneratedWebsite } from '../../../types/admin';
import type { ContentBlock } from '../../../templates/shared/integration/schema';
import { applyNative } from '../../../templates/shared/integration/native';
import { engineForProject } from '../../workspace/projectMeta';

import { normalizeSports } from '../../../templates/sports/kit/data';
import { sportsBlocks, SPORTS_MORE } from '../../../templates/sports/kit/integration';
import { SPORTS_NATIVE } from '../../../templates/sports/sections';
import { isSportsTemplateIdLite } from '../../../templates/sports/ids';
import { DEMO_BUILDERS as SPORTS_DEMOS } from '../../../templates/sports/demos/demoData';

import { normalizeCultural } from '../../../templates/cultural/kit/data';
import { culturalBlocks, CULTURAL_MORE } from '../../../templates/cultural/kit/integration';
import { CULTURAL_NATIVE } from '../../../templates/cultural/sections';
import { DEFAULT_CULTURAL_TEMPLATE_ID, resolveCulturalTemplateId } from '../../../templates/cultural/ids';
import { DEMO_BUILDERS as CULTURAL_DEMOS } from '../../../templates/cultural/demos/demoData';

import { normalizePortfolio } from '../../../templates/portfolio/kit/data';
import { portfolioBlocks, PORTFOLIO_MORE } from '../../../templates/portfolio/kit/integration';
import { PORTFOLIO_NATIVE } from '../../../templates/portfolio/sections';
import { DEFAULT_TEMPLATE_BY_ARCHETYPE } from '../../../templates/portfolio/registry';
import { DEMO_BUILDERS as PORTFOLIO_DEMOS } from '../../../templates/portfolio/demos/demoData';

import { normalizeEvent } from '../../../templates/event/kit/data';
import { eventBlocks } from '../../../templates/event/kit/integration';
import { EVENT_SECTIONS } from '../../../templates/event/sections';
import { resolveEventTemplateId } from '../../../templates/event/ids';
import { getEventDemoData } from '../../../templates/event/demos/demoData';
import { EVENT_TEMPLATES } from '../../../templates/event/registry';

import { normalizeNgo } from '../../../templates/ngo/kit/data';
import { ngoBlocks } from '../../../templates/ngo/kit/integration';
import { NGO_SECTIONS } from '../../../templates/ngo/sections';
import { resolveNgoTemplateId } from '../../../templates/ngo/ids';
import { getNgoDemoData } from '../../../templates/ngo/demos/demoData';
import { NGO_TEMPLATES } from '../../../templates/ngo/registry';

/**
 * What the Content Manager needs to know about each content engine: where its structured data lives, which content groups the
 * selected design renders itself, and the shape of every editable item (so a group the client never filled can still be added).
 * The coverage comes from the same normaliser, adapter and section list the website renderer uses, so what the manager reports is
 * what the site does.
 */
export type ContentEngineKey = 'sports' | 'cultural' | 'portfolio' | 'event' | 'ngo';

export const DATA_KEY = {
  sports: 'sportsData', cultural: 'culturalData', portfolio: 'portfolioData', event: 'eventData', ngo: 'ngoData',
} as const satisfies Record<ContentEngineKey, keyof ClientRequirements & keyof GeneratedWebsite>;

/** Stored for the organisation's own records or set by the platform: never edited here and never shown on the site. */
export const PRIVATE_KEYS = new Set([
  'schemaVersion', 'dataAvailability', 'rsvpSubmissions', 'volunteerSubmissions', 'donationEnquiries', 'registrations', 'submissions',
]);
/** Fixed by the chosen template's category; changing them here would change which designs apply. */
export const READONLY_KEYS = new Set(['archetype', 'category', 'websiteType']);
/**
 * Payment machinery: never stored for library Event / NGO sites (the server strips it too). `donationModel` is reset by the strict
 * NGO normaliser on library sites, so it is not offered either: the appeal is edited as Support info and causes.
 */
export const PAYMENT_KEY = /^(bank.*|upi.*|ifsc.*|accountNumber|accountHolder.*|pan(Number)?|paymentLink|paymentUrl|razorpay.*|stripe.*|paypal.*|cardNumber|qrCode.*|donationTiers|directTransferDetails|outboundDonationUrl|eightyGRegNumber|donationInfo|donationModel)$/i;

export function contentEngineOf(project: ClientProject): ContentEngineKey | null {
  const key = engineForProject(project);
  const r = project.requirements as ClientRequirements & Record<string, unknown>;
  const w = (project.generatedWebsite || {}) as GeneratedWebsite & Record<string, unknown>;
  if (key === 'sports' || w.sportsData) return 'sports';
  if (key === 'cultural' || r.culturalArchetype || w.culturalData) return 'cultural';
  if (key === 'event' || r.eventCategory || w.eventData) return 'event';
  if (key === 'ngo' || r.ngoArchetype || w.ngoData) return 'ngo';
  if (key === 'portfolio' || w.portfolioData) return 'portfolio';
  return null;
}

/** The stored (submitted) data the server merges edits into; older projects keep it only on the generated website. */
export function storedEngineData(project: ClientProject, engine: ContentEngineKey): Record<string, unknown> {
  const k = DATA_KEY[engine];
  const fromReqs = (project.requirements as unknown as Record<string, unknown>)[k];
  const fromSite = (project.generatedWebsite as unknown as Record<string, unknown> | undefined)?.[k];
  const v = fromReqs && typeof fromReqs === 'object' ? fromReqs : fromSite;
  return v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : {};
}

export interface Coverage {
  templateId: string;
  /** Every group with data, nothing hidden (includes the "more" remainders past a design's own list length). */
  available: ContentBlock[];
  /** Groups the design renders itself, with the design's own name where it has one. */
  native: string[];
  nativeLabels: Record<string, string>;
  /** Event and NGO designs share one page builder, so their native sections can be reordered too. */
  nativeReorderable: boolean;
}

/*
 * Which design a project renders: the same rules as the engines' dispatchers (kept here so the manager does not load the
 * dispatchers' design loaders).
 */
const selectedId = (r: ClientRequirements, w: GeneratedWebsite) => w.selectedTemplate?.templateId || r.selectedTemplate?.templateId;
function sportsTemplateOf(r: ClientRequirements, w: GeneratedWebsite) {
  const id = selectedId(r, w);
  return isSportsTemplateIdLite(id) ? id : undefined;
}
function culturalTemplateOf(r: ClientRequirements, w: GeneratedWebsite, data: { websiteType?: string } | undefined) {
  const explicit = resolveCulturalTemplateId(selectedId(r, w));
  if (explicit) return explicit;
  const puja = data?.websiteType === 'puja_committee' || r.category === 'puja_committee' || (r as unknown as Record<string, unknown>).culturalArchetype === 'puja_committee';
  return DEFAULT_CULTURAL_TEMPLATE_ID[puja ? 'puja_committee' : 'cultural_society'];
}
function portfolioTemplateOf(r: ClientRequirements, w: GeneratedWebsite, data: { archetype?: string } | undefined): string {
  const archetype = data?.archetype || (r as unknown as Record<string, unknown>).portfolioArchetype || 'developer';
  return selectedId(r, w) || DEFAULT_TEMPLATE_BY_ARCHETYPE[archetype as keyof typeof DEFAULT_TEMPLATE_BY_ARCHETYPE] || 'engineer-blueprint';
}

/** Coverage for a (draft) project: the same path as the renderer, without the layout applied. */
export function coverageFor(engine: ContentEngineKey, requirements: ClientRequirements, website: GeneratedWebsite): Coverage | null {
  const r = requirements as ClientRequirements & Record<string, unknown>;
  const w = website as GeneratedWebsite & Record<string, unknown>;
  try {
    if (engine === 'sports') {
      const sportsData = w.sportsData || r.sportsData;
      const id = sportsTemplateOf(requirements, website);
      if (!sportsData || !id) return null;
      const d = normalizeSports({ requirements, sportsData, website } as never, { ignoreLayout: true });
      const { blocks, native } = applyNative(sportsBlocks(d), SPORTS_NATIVE[id] || {}, SPORTS_MORE);
      return { templateId: id, available: blocks, native, nativeLabels: {}, nativeReorderable: false };
    }
    if (engine === 'cultural') {
      const culturalData = w.culturalData || r.culturalData;
      if (!culturalData) return null;
      const id = culturalTemplateOf(requirements, website, culturalData as { websiteType?: string });
      const d = normalizeCultural({ requirements, culturalData, website } as never, { ignoreLayout: true });
      const { blocks, native } = applyNative(culturalBlocks(d), CULTURAL_NATIVE[id] || {}, CULTURAL_MORE);
      return { templateId: id, available: blocks, native, nativeLabels: {}, nativeReorderable: false };
    }
    if (engine === 'portfolio') {
      const portfolioData = w.portfolioData || r.portfolioData;
      if (!portfolioData) return null;
      const id = portfolioTemplateOf(requirements, website, portfolioData as { archetype?: string }) as keyof typeof PORTFOLIO_NATIVE;
      const d = normalizePortfolio({ requirements, portfolioData, website, activePage: 'home', onNavigate: () => {} } as never, { ignoreLayout: true });
      const { blocks, native } = applyNative(portfolioBlocks(d), PORTFOLIO_NATIVE[id] || {}, PORTFOLIO_MORE);
      return { templateId: id, available: blocks, native, nativeLabels: {}, nativeReorderable: false };
    }
    if (engine === 'event') {
      const eventData = w.eventData || r.eventData;
      const id = resolveEventTemplateId(w.selectedTemplate?.templateId || r.selectedTemplate?.templateId);
      if (!eventData || !id) return null;
      const blocks = eventBlocks(normalizeEvent({ requirements, eventData, website } as never));
      return { templateId: id, available: blocks, native: EVENT_SECTIONS[id].map(([k]) => k), nativeLabels: Object.fromEntries(EVENT_SECTIONS[id]), nativeReorderable: true };
    }
    const ngoData = w.ngoData || r.ngoData;
    const id = resolveNgoTemplateId(w.selectedTemplate?.templateId || r.selectedTemplate?.templateId);
    if (!ngoData || !id) return null;
    const blocks = ngoBlocks(normalizeNgo({ requirements, ngoData, website } as never));
    return { templateId: id, available: blocks, native: NGO_SECTIONS[id].map(([k]) => k), nativeLabels: Object.fromEntries(NGO_SECTIONS[id]), nativeReorderable: true };
  } catch {
    return null;
  }
}

/* ---------- item shapes ---------- */

type Json = unknown;
const isObj = (x: Json): x is Record<string, Json> => !!x && typeof x === 'object' && !Array.isArray(x);

/** Union of the keys (and nested shapes) of several sample values; strings stay as an example of the type only. */
function unionShape(a: Json, b: Json): Json {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (Array.isArray(a) && Array.isArray(b)) {
    const items = [...a, ...b];
    if (!items.length) return [];
    return [items.reduce<Json>((acc, x) => unionShape(acc, x), undefined)];
  }
  if (isObj(a) && isObj(b)) {
    const out: Record<string, Json> = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = unionShape(out[k], v);
    return out;
  }
  return a;
}

const shapeCache = new Map<ContentEngineKey, Json>();

/**
 * The shape of the engine's data, taken from the field structure of the template library's sample sites (their values are never
 * used, only which fields exist and of what type), so "Add item" offers the same fields the designs read.
 */
export function engineShape(engine: ContentEngineKey): Record<string, Json> {
  if (!shapeCache.has(engine)) {
    let samples: Json[] = [];
    try {
      if (engine === 'sports') samples = Object.values(SPORTS_DEMOS).map((b) => b().sportsData);
      else if (engine === 'cultural') samples = Object.values(CULTURAL_DEMOS).map((b) => b().culturalData);
      else if (engine === 'portfolio') samples = Object.values(PORTFOLIO_DEMOS).map((b) => b().portfolioData);
      else if (engine === 'event') samples = [...new Set(EVENT_TEMPLATES.map((t) => t.category))].map((c) => getEventDemoData(c as never));
      else samples = [...new Set(NGO_TEMPLATES.map((t) => t.archetype))].map((a) => getNgoDemoData(a as never));
    } catch { samples = []; }
    shapeCache.set(engine, samples.reduce<Json>((acc, s) => unionShape(acc, s), undefined) || {});
  }
  const s = shapeCache.get(engine);
  return isObj(s) ? s : {};
}

/** An empty value of the same shape (new list items start blank: nothing is invented). */
export function blankOf(shape: Json): Json {
  if (Array.isArray(shape)) return [];
  if (isObj(shape)) return Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, k === 'id' ? newId() : blankOf(v)]));
  if (typeof shape === 'number') return undefined;
  if (typeof shape === 'boolean') return false;
  return '';
}

export const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** The shape at a path (array indexes are ignored: every item of a list shares one shape). */
export function shapeAt(root: Json, path: ReadonlyArray<string | number>): Json {
  let cur: Json = root;
  for (const p of path) {
    if (typeof p === 'number') cur = Array.isArray(cur) ? cur[0] : undefined;
    else cur = isObj(cur) ? cur[p] : undefined;
    if (cur === undefined) return undefined;
  }
  return cur;
}

/** Removes empty additions the editor displayed but the admin never filled, so saving does not store blank keys. */
export function pruneEmpty(v: Json): Json {
  if (Array.isArray(v)) return v.map(pruneEmpty);
  if (isObj(v)) {
    const out: Record<string, Json> = {};
    for (const [k, x] of Object.entries(v)) {
      const p = pruneEmpty(x);
      if (p === undefined) continue;
      out[k] = p;
    }
    return out;
  }
  return v;
}

/** Top-level groups whose value differs between two data objects. */
export function changedGroups(before: Record<string, Json>, after: Record<string, Json>): string[] {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].filter((k) => JSON.stringify(before[k] ?? null) !== JSON.stringify(after[k] ?? null));
}

export const humanize = (k: string) =>
  k.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/\bUrl\b/g, 'URL').replace(/\bUrls\b/g, 'URLs');
