import type { ContentBlock } from './schema';
import type { ContentLayout } from './layout';

/**
 * Client-side half of the content completeness report.
 *
 * The server reports what was submitted, what was persisted and the state of media sync (`GET /api/projects/:id/completeness`).
 * This module reports what the selected design will render from the persisted data, and `checkRendered` verifies it against the
 * page actually on screen (the `data-dv-section` / `data-dv-supplement` markers every design carries), so a group that should be
 * on the page but is not is reported as a rendering failure instead of passing silently.
 */

export type RenderState = 'native' | 'generated' | 'hidden' | 'failed';

export interface RenderedGroup {
  key: string;
  label: string;
  state: RenderState;
}

export interface RenderPlan {
  groups: RenderedGroup[];
  /** Native groups of the design that have no data (hidden, nothing invented). */
  emptyNative: string[];
}

/**
 * @param available blocks built from the view with nothing hidden (every group that has data)
 * @param native the design's native group keys
 */
export function renderPlan(available: readonly ContentBlock[], native: readonly string[], layout: ContentLayout): RenderPlan {
  const own = new Set(native);
  const hide = new Set(layout.hidden);
  const keys = new Set(available.map((b) => b.key));
  return {
    groups: available.map((b) => ({ key: b.key, label: b.label, state: hide.has(b.key) ? 'hidden' : own.has(b.key) ? 'native' : 'generated' })),
    emptyNative: native.filter((k) => !keys.has(k)),
  };
}

/**
 * Pieces of a block's own content (from its first item) used to confirm a native section is on the page when the design does not
 * carry a `data-dv-section` marker (the hand-built Sports, Cultural and Portfolio designs render their own markup, often
 * splitting a value: a standings row becomes table cells, "Home vs Away" two team names, an embed a thumbnail of the same video).
 * Composite values are split into their parts; a part must be distinctive (four or more characters, not just digits).
 */
export function probeOf(b: ContentBlock): { texts: string[]; urls: string[] } {
  const raw = (): [string[], string[]] => {
    switch (b.kind) {
      case 'prose': return [[b.paragraphs[0] || '', b.facts?.[0]?.value || ''], [b.photos?.[0]?.url || '', b.actions?.[0]?.url || '']];
      case 'cards': case 'people': case 'timeline': { const i = b.items[0]; return [[i?.title || '', i?.text || '', i?.quote || '', i?.subtitle || ''], [i?.image || '', i?.links?.[0]?.url || '']]; }
      case 'gallery': return [[b.items[0]?.caption || ''], [b.items[0]?.url || '']];
      case 'videos': return [[b.items[0]?.title || ''], [b.items[0]?.embed || '', b.items[0]?.thumb || '']];
      case 'logos': return [[b.groups[0]?.items[0]?.name || ''], [b.groups[0]?.items[0]?.logo || '']];
      case 'faq': return [[b.items[0]?.question || '', b.items[0]?.answer || ''], []];
      case 'schedule': { const r = b.days[0]?.rows[0]; return [[r?.title || '', r?.meta || '', r?.text || ''], []]; }
      case 'tiers': return [[b.items[0]?.name || '', b.items[0]?.text || ''], [b.items[0]?.url || '']];
      case 'facts': { const f = b.groups[0]?.items[0]; return [[f?.value || '', f?.label || '', b.groups[0]?.label || ''], [f?.url || '']]; }
      case 'stats': return [[b.items[0]?.label || '', b.items[0]?.value || ''], []];
      case 'chips': return [[b.items[0] || ''], []];
      default: return [[], []];
    }
  };
  const [t, u] = raw();
  const distinctive = (x: string) => x.length >= 4 && !/^[\d\s.,:/%+-]+$/.test(x);
  const texts = new Set<string>();
  for (const x of t.map((v) => v.replace(/\s+/g, ' ').trim()).filter(Boolean)) {
    if (distinctive(x)) texts.add(x.slice(0, 40));
    for (const part of x.split(/\s+(?:·|\||vs\.?|v|–|—)\s+|,\s+/i)) {
      const p = part.replace(/^\d+\.\s*/, '').trim();
      if (distinctive(p)) texts.add(p.slice(0, 40));
    }
  }
  const urls = new Set<string>();
  for (const x of u.filter(Boolean)) {
    urls.add(x);
    // The same video or file under another embed host / thumbnail: its id (last path segment or list= parameter).
    const id = x.match(/[?&]list=([\w-]{6,})/)?.[1] || x.split(/[?#]/)[0].split('/').filter(Boolean).pop() || '';
    if (/^[\w-]{6,}$/.test(id) && !/^(embed|preview|watch|videoseries)$/.test(id)) urls.add(id);
  }
  return { texts: [...texts], urls: [...urls] };
}

/**
 * Marks every group the plan expects on the page but the rendered DOM does not contain as `failed`. A group counts as rendered
 * when its marker is present or, given the blocks, when its own first piece of content is on the page.
 */
export function checkRendered(plan: RenderPlan, root: ParentNode | null | undefined, blocks: readonly ContentBlock[] = []): RenderPlan {
  if (!root) return plan;
  const present = new Set<string>();
  root.querySelectorAll('[data-dv-section],[data-dv-supplement]').forEach((el) => {
    const k = el.getAttribute('data-dv-section') || el.getAttribute('data-dv-supplement');
    if (k) present.add(k);
  });
  const el = root as Partial<Element>;
  const text = (el.textContent || '').replace(/\s+/g, ' ');
  const html = el.innerHTML || '';
  const byKey = new Map(blocks.map((b) => [b.key, b]));
  const shown = (key: string) => {
    if (present.has(key)) return true;
    const b = byKey.get(key);
    if (!b) return false;
    const p = probeOf(b);
    return p.texts.some((x) => text.includes(x)) || p.urls.some((x) => html.includes(x) || html.includes(x.replace(/&/g, '&amp;')));
  };
  return {
    ...plan,
    groups: plan.groups.map((g) => (g.state !== 'hidden' && !shown(g.key) ? { ...g, state: 'failed' as const } : g)),
  };
}
