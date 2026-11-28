import type { ContentBlock } from './schema';

/**
 * Section visibility and ordering chosen by an Admin in the Content Manager.
 *
 * Stored as `contentLayout` on the project's requirements and copied into the generated website by the server, so it survives
 * regeneration, is part of every revision snapshot and travels with the published site.
 *
 * - `hidden`: content-group keys the Admin chose not to show. The data stays in the project; only the view omits it, and
 *   un-hiding brings the section back. A group without data is never shown anyway (nothing is invented).
 * - `order`: preferred order of generated sections (and of native sections on engines whose designs are fully block-driven).
 *   Keys not listed keep their canonical position after the listed ones. Native sections of hand-built designs keep the
 *   design's own order.
 */
export interface ContentLayout {
  hidden: string[];
  order: string[];
}

export const EMPTY_LAYOUT: ContentLayout = { hidden: [], order: [] };

const KEY = /^[a-z][a-z0-9_-]{0,63}$/i;

const keys = (x: unknown): string[] => {
  if (!Array.isArray(x)) return [];
  const out: string[] = [];
  for (const k of x) if (typeof k === 'string' && KEY.test(k) && !out.includes(k)) out.push(k);
  return out.slice(0, 200);
};

/** Accepts anything (stored JSON, a draft) and returns a well-formed layout. */
export function normalizeLayout(raw: unknown): ContentLayout {
  if (!raw || typeof raw !== 'object') return { hidden: [], order: [] };
  const r = raw as Record<string, unknown>;
  return { hidden: keys(r.hidden), order: keys(r.order) };
}

/** Reads the layout from template props: the generated website wins over requirements (the server copies one into the other). */
export function readLayout(props: { website?: unknown; requirements?: unknown }): ContentLayout {
  const web = (props.website || {}) as Record<string, unknown>;
  const req = (props.requirements || {}) as Record<string, unknown>;
  return normalizeLayout(web.contentLayout ?? req.contentLayout);
}

export const isHidden = (layout: ContentLayout | undefined, key: string) => !!layout && layout.hidden.includes(key);

/** Stable sort: keys listed in `order` first, in that order; the rest keep their relative (canonical) order after them. */
export function orderBlocks<T extends { key: string }>(blocks: readonly T[], order: readonly string[] | undefined): T[] {
  if (!order || order.length === 0) return [...blocks];
  const pos = new Map(order.map((k, i) => [k, i] as [string, number]));
  return blocks
    .map((b, i) => ({ b, rank: pos.has(b.key) ? pos.get(b.key)! : order.length + i }))
    .sort((a, b) => a.rank - b.rank)
    .map((x) => x.b);
}

export const visibleBlocks = (blocks: readonly ContentBlock[], layout: ContentLayout | undefined): ContentBlock[] =>
  layout && layout.hidden.length ? blocks.filter((b) => !layout.hidden.includes(b.key)) : [...blocks];

/**
 * Removes hidden groups from a normalised view, so every design (including hand-built ones that render straight from the view)
 * omits them with no per-design code. `fields` maps a group to the view properties that carry it and the `has` flag(s) to clear.
 * Returns a shallow copy; the stored data is untouched.
 */
export type HideMap = Record<string, {
  has?: string[];
  clear?: string[];
  /** Per-item changes for detail groups (for example removing biographies from every player while the roster stays). Returning null drops the item. */
  map?: Record<string, (item: any) => any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}>;

const emptied = (cur: unknown): unknown => (Array.isArray(cur) ? [] : typeof cur === 'string' ? '' : typeof cur === 'number' ? 0 : cur);

export function hideGroups<V extends { has: object }>(view: V, layout: ContentLayout, fields: HideMap): V {
  if (!layout.hidden.length) return view;
  const out: Record<string, unknown> = { ...view, has: { ...view.has } };
  const has = out.has as Record<string, boolean>;
  for (const key of layout.hidden) {
    const f = fields[key];
    if (!f) continue;
    for (const h of f.has || []) if (h in has) has[h] = false;
    for (const path of f.clear || []) {
      const [head, sub] = path.split('.');
      if (!sub) { out[head] = emptied(out[head]); continue; }
      const parent = out[head];
      if (parent && typeof parent === 'object' && !Array.isArray(parent)) out[head] = { ...(parent as object), [sub]: emptied((parent as Record<string, unknown>)[sub]) };
    }
    for (const [list, fn] of Object.entries(f.map || {})) {
      if (Array.isArray(out[list])) out[list] = (out[list] as unknown[]).map(fn).filter((x) => x !== null);
    }
  }
  return out as V;
}
