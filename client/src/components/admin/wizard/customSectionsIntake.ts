import { normalizeCustomSections, type CustomSection } from '../../../templates/shared/integration/custom';

/**
 * "Anything else to show?" — the custom-section list every intake offers on its review step. Content that fits none of the
 * engine's own fields (a scholarship scheme, a heritage note, an accessibility statement) is entered here and rendered on the site
 * in the chosen design's style. Text stays plain text; only http(s) photo and link addresses are kept.
 */

/** Field list for the intake's list section (`kind` values exist in every intake's FieldKind). */
export const CUSTOM_SECTION_FIELDS = [
  { key: 'title', label: 'Section title', required: true, wide: true },
  { key: 'body', label: 'Text', kind: 'textarea' as const, wide: true, hint: 'A blank line starts a new paragraph.' },
  { key: 'images', label: 'Photo links (one per line)', kind: 'lines' as const, wide: true, placeholder: 'https://' },
  { key: 'links', label: 'Links (one per line, "Label | https://…")', kind: 'lines' as const, wide: true },
];

export const CUSTOM_SECTION_TITLE = 'Anything else to show?';
export const CUSTOM_SECTION_HINT = 'Optional. Add a section for anything the steps above did not ask about; it is shown in the design’s own style. Leave empty if there is nothing else.';

type Entry = { id: string; [key: string]: unknown };

const text = (x: unknown) => (Array.isArray(x) ? x.join('\n') : typeof x === 'string' ? x : '');
const lines = (x: unknown) => text(x).split('\n').map((l) => l.trim()).filter(Boolean);

/** Intake entries → stored custom sections (validated by the same normaliser the renderer and server use). */
export function entriesToCustomSections(entries: readonly Entry[] | undefined): CustomSection[] {
  return normalizeCustomSections((entries || []).map((e) => ({
    title: text(e.title),
    body: text(e.body),
    images: lines(e.images),
    links: lines(e.links).map((l) => {
      const bar = l.lastIndexOf('|');
      return bar > 0 ? { label: l.slice(0, bar).trim(), url: l.slice(bar + 1).trim() } : { label: '', url: l };
    }),
  })));
}

export const customItemLabel = (e: Entry, i: number) => text(e.title).trim() || `Section ${i + 1}`;
