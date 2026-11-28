import type { ContentBlock, BlockLink } from './schema';

/**
 * Custom sections: content the client or an Admin adds that no engine has a field for ("Anything else to show?").
 *
 * Stored as `customSections` on the project's requirements, copied into the generated website by the server, and rendered by
 * every engine as generated sections in the selected design's style. Text is plain text (React escapes it); only http(s) links
 * and images are kept.
 */
export interface CustomSection {
  id: string;
  title: string;
  body: string;
  images?: string[];
  links?: BlockLink[];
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

/** Turns a title into a section id fragment. */
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40) || 'section';

/** Accepts stored JSON or a draft and returns only well-formed sections (a title or a body is required). Ids are made unique. */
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
      .filter((l): l is BlockLink => !!l && !!l.url)
      .map((l) => ({ label: l.label || l.url.replace(/^https?:\/\//, '').replace(/\/$/, ''), url: l.url }))
      .slice(0, 20);
    out.push({ id, title, body, ...(images.length ? { images } : {}), ...(links.length ? { links } : {}) });
  }
  return out;
}

export function readCustomSections(props: { website?: unknown; requirements?: unknown }): CustomSection[] {
  const web = (props.website || {}) as Record<string, unknown>;
  const req = (props.requirements || {}) as Record<string, unknown>;
  return normalizeCustomSections(web.customSections ?? req.customSections);
}

/** Content-group key of a custom section. */
export const customKey = (c: { id: string }) => `custom-${c.id}`;

/** One block per custom section: prose with its links, then its pictures as a gallery inside the same section. */
export function customBlocks(sections: readonly CustomSection[]): ContentBlock[] {
  return sections.map((c): ContentBlock => {
    const paragraphs = c.body ? c.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : [];
    const label = c.title || 'More';
    if (!paragraphs.length && c.images?.length) {
      return { kind: 'gallery', key: customKey(c), label, items: c.images.map((url) => ({ url, caption: '' })), actions: c.links };
    }
    return {
      kind: 'prose', key: customKey(c), label, paragraphs, actions: c.links,
      ...(c.images?.length ? { photos: c.images.map((url) => ({ url, caption: '' })) } : {}),
    };
  });
}
