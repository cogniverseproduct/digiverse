import type { ClientRequirements } from '../types/index.js';
import { usesEventLibraryTemplate } from './eventCatalog.js';
import { usesNgoLibraryTemplate } from './ngoCatalog.js';

/**
 * Universal content model shared by the content API, the generator and the completeness report.
 *
 * Every engine keeps its own data object on the requirements (`sportsData`, `culturalData`, `eventData`, `ngoData`,
 * `portfolioData`); nothing is duplicated. Two engine-independent additions are stored beside them and copied into the
 * generated website: `contentLayout` (section visibility and order) and `customSections` (content no engine has a field for).
 * The normalisers here mirror `client/src/templates/shared/integration/{layout,custom}.ts`; a unit test runs both on the same
 * input and requires identical output.
 */

export type ContentEngine = 'sports' | 'cultural' | 'event' | 'ngo' | 'portfolio' | 'generic';

export const ENGINE_DATA_KEY = {
  sports: 'sportsData', cultural: 'culturalData', event: 'eventData', ngo: 'ngoData', portfolio: 'portfolioData',
} as const;

export function engineOf(reqs: Partial<ClientRequirements>): ContentEngine {
  const c = reqs.category || reqs.organizationType;
  if (c === 'sports') return 'sports';
  if (c === 'cultural' || c === 'puja_committee') return 'cultural';
  if (c === 'event') return 'event';
  if (c === 'ngo' || c === 'ngo_social') return 'ngo';
  if (c === 'portfolio') return 'portfolio';
  return 'generic';
}

/** True when the project renders through a React template library (all of Sports, Cultural, Portfolio; Event/NGO library ids). */
export function usesTemplateLibrary(reqs: Partial<ClientRequirements>): boolean {
  const e = engineOf(reqs);
  if (e === 'sports' || e === 'cultural' || e === 'portfolio') return true;
  if (e === 'event') return usesEventLibraryTemplate(reqs);
  if (e === 'ngo') return usesNgoLibraryTemplate(reqs);
  return false;
}

/* ------------------------------------------------ layout & custom sections ------------------------------------------------ */

export interface ContentLayout { hidden: string[]; order: string[] }
export interface CustomSection { id: string; title: string; body: string; images?: string[]; links?: Array<{ label: string; url: string }> }

const KEY = /^[a-z][a-z0-9_-]{0,63}$/i;
const keys = (x: unknown): string[] => {
  if (!Array.isArray(x)) return [];
  const out: string[] = [];
  for (const k of x) if (typeof k === 'string' && KEY.test(k) && !out.includes(k)) out.push(k);
  return out.slice(0, 200);
};

export function normalizeLayout(raw: unknown): ContentLayout {
  if (!raw || typeof raw !== 'object') return { hidden: [], order: [] };
  const r = raw as Record<string, unknown>;
  return { hidden: keys(r.hidden), order: keys(r.order) };
}

const ID = /^[a-z0-9][a-z0-9-]{0,47}$/;
const str = (x: unknown, max: number) => (typeof x === 'string' ? x.trim().slice(0, max) : '');
export const safeHttp = (x: unknown): string => {
  const s = str(x, 2048);
  if (!s) return '';
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : '';
  } catch {
    return '';
  }
};
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40) || 'section';

export function normalizeCustomSections(raw: unknown): CustomSection[] {
  if (!Array.isArray(raw)) return [];
  const out: CustomSection[] = [];
  const seen = new Set<string>();
  for (const r of raw.slice(0, 30)) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const title = str(o.title, 160);
    const body = str(o.body, 8000);
    if (!title && !body) continue;
    let id = typeof o.id === 'string' && ID.test(o.id) ? o.id : slugify(title || body.slice(0, 30));
    while (seen.has(id)) id = `${id.slice(0, 44)}-${seen.size + 1}`;
    seen.add(id);
    const images = (Array.isArray(o.images) ? o.images : []).map(safeHttp).filter(Boolean).slice(0, 60);
    const links = (Array.isArray(o.links) ? o.links : [])
      .map((l) => (l && typeof l === 'object' ? { label: str((l as Record<string, unknown>).label, 120), url: safeHttp((l as Record<string, unknown>).url) } : null))
      .filter((l): l is { label: string; url: string } => !!l && !!l.url)
      .map((l) => ({ label: l.label || l.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: l.url }))
      .slice(0, 20);
    out.push({ id, title, body, ...(images.length ? { images } : {}), ...(links.length ? { links } : {}) });
  }
  return out;
}

/* -------------------------------------------------- generic content safety ------------------------------------------------- */

/** Field names that may only ever hold an http(s) URL (or a site-relative `/api/...` / `/images/...` path). */
const URL_FIELD = /(url|link|href|website|image|logo|photo|avatar|thumbnail|cover|banner|poster|embed|src)$/i;
const COLOR_FIELD = /colou?r$/i;
const HEX = /^#[0-9a-f]{6}$/i;
/** Never stored from the content API for library templates: payment machinery and bank details (NGO policy, also Event). */
export const PAYMENT_FIELD = /^(bank.*|upi.*|ifsc.*|accountNumber|accountHolder.*|pan(Number)?|paymentLink|paymentUrl|razorpay.*|stripe.*|paypal.*|cardNumber|qrCode.*)$/i;

const MAX_STRING = 20000;

/**
 * Cleans an untrusted content tree from the Content Manager: unsafe URLs in URL-like fields become '', invalid colours become '',
 * strings are capped, depth and list sizes are bounded, prototype keys are dropped. Text is stored as text; it is escaped when
 * rendered (React), never injected as HTML.
 */
export function sanitizeContentTree(value: unknown, opts: { dropPayment?: boolean } = {}, depth = 0, field = ''): unknown {
  if (depth > 12) return undefined;
  if (typeof value === 'string') {
    const v = value.slice(0, MAX_STRING);
    if (URL_FIELD.test(field) && v.trim()) {
      const t = v.trim();
      if (t.startsWith('/') && !t.startsWith('//')) return t;
      if (/^(mailto:|tel:)/i.test(t)) return t;
      return safeHttp(t);
    }
    if (COLOR_FIELD.test(field) && v.trim()) return HEX.test(v.trim()) ? v.trim() : '';
    return v;
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'boolean' || value === null) return value;
  if (Array.isArray(value)) return value.slice(0, 500).map((x) => sanitizeContentTree(x, opts, depth + 1, field)).filter((x) => x !== undefined);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (opts.dropPayment && PAYMENT_FIELD.test(k)) continue;
      const clean = sanitizeContentTree(v, opts, depth + 1, k);
      if (clean !== undefined) out[k] = clean;
    }
    return out;
  }
  return undefined;
}

/**
 * Deep merge for content edits: objects merge key by key, so a key the editor did not send is never dropped; arrays and scalars
 * the editor did send replace the stored value (an empty array or string clears a field deliberately).
 */
export function mergeContent<T>(base: T, patch: unknown): T {
  if (patch === undefined) return base;
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return patch as T;
  if (!base || typeof base !== 'object' || Array.isArray(base)) return patch as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) out[k] = mergeContent(out[k], v);
  return out as T;
}

/** Top-level keys present in `before` or `after` whose JSON differs (used for the audit trail and the revision note). */
export function changedKeys(before: unknown, after: unknown): string[] {
  const a = (before && typeof before === 'object' ? before : {}) as Record<string, unknown>;
  const b = (after && typeof after === 'object' ? after : {}) as Record<string, unknown>;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
}
