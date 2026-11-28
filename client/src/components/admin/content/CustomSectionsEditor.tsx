import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { slugify } from '../../../templates/shared/integration/custom';
import { Field, TextList, inputCls } from './ValueEditor';

/** A custom section as edited (validated by `normalizeCustomSections` on the server and in the renderer). */
export interface CustomDraft { id: string; title: string; body: string; images?: string[]; links?: Array<{ label: string; url: string }> }

/**
 * Editor for custom sections ("Anything else to show?"): used by the Content Manager and the Portfolio intake. Text is stored as
 * plain text and only http(s) addresses are kept when saved.
 */
export const CustomSectionsEditor: React.FC<{ custom: CustomDraft[]; setCustom: (c: CustomDraft[]) => void; title?: string }> = ({ custom, setCustom, title = 'Custom sections' }) => {
  const set = (i: number, patch: Partial<CustomDraft>) => setCustom(custom.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const add = () => {
    const taken = new Set(custom.map((c) => c.id));
    let id = `section-${custom.length + 1}`;
    for (let n = custom.length + 2; taken.has(id); n++) id = `section-${n}`;
    setCustom([...custom, { id, title: '', body: '' }]);
  };
  return (
    <div>
      <h3 className="mb-1 text-sm font-bold text-dv-ink">{title}</h3>
      <p className="mb-2 text-xs text-dv-muted">Anything else to show: a title, text, optional photos and links. Rendered in the design&apos;s style; text is shown as plain text and only http(s) links are kept.</p>
      <div className="space-y-3">
        {custom.map((c, i) => (
          // Keyed by position: the id may change on save (readable slug), which must not remount the field being typed in.
          <fieldset key={i} className="space-y-2 rounded-xl border border-dv-line p-3">
            <legend className="sr-only">Custom section {i + 1}</legend>
            <div className="flex items-center gap-2">
              <input className={inputCls} placeholder="Section title" aria-label="Section title" value={c.title}
                onChange={(e) => set(i, { title: e.target.value })} />
              <button type="button" aria-label="Remove custom section" onClick={() => setCustom(custom.filter((_, j) => j !== i))} className="rounded p-1.5 text-dv-muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
            <textarea className={`${inputCls} min-h-[90px]`} placeholder="Text (blank lines start new paragraphs)" aria-label="Section text" value={c.body} onChange={(e) => set(i, { body: e.target.value })} />
            <Field label="Photos" block><TextList name="images" value={c.images || []} onChange={(v) => set(i, { images: v as string[] })} /></Field>
            <Field label="Links" block>
              <div className="space-y-1.5">
                {(c.links || []).map((l, j) => (
                  <div key={j} className="flex gap-1">
                    <input className={inputCls} placeholder="Label" aria-label="Link label" value={l.label} onChange={(e) => set(i, { links: (c.links || []).map((x, k) => (k === j ? { ...x, label: e.target.value } : x)) })} />
                    <input className={inputCls} type="url" placeholder="https://" aria-label="Link address" value={l.url} onChange={(e) => set(i, { links: (c.links || []).map((x, k) => (k === j ? { ...x, url: e.target.value } : x)) })} />
                    <button type="button" aria-label="Remove link" onClick={() => set(i, { links: (c.links || []).filter((_, k) => k !== j) })} className="rounded p-1 text-dv-muted hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => set(i, { links: [...(c.links || []), { label: '', url: '' }] })} className="inline-flex items-center gap-1 text-xs font-semibold text-dv-iris-700 hover:underline"><Plus className="h-3.5 w-3.5" /> Add link</button>
              </div>
            </Field>
          </fieldset>
        ))}
      </div>
      <button type="button" onClick={add} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-dv-iris-700 hover:underline"><Plus className="h-3.5 w-3.5" /> Add custom section</button>
    </div>
  );
};

/**
 * Gives sections that still carry a placeholder id ("section-2") a readable id from their title, once, when saving, so the
 * section's address on the site reads like its title. Existing ids are kept (links to them keep working).
 */
export function finalizeCustomIds(all: CustomDraft[]): CustomDraft[] {
  const out = [...all];
  out.forEach((c, i) => {
    if (/^section-\d+$/.test(c.id) && c.title.trim()) out[i] = { ...c, id: uniqueId(slugify(c.title) || c.id, out, i) };
  });
  return out;
}

function uniqueId(base: string, all: CustomDraft[], self: number): string {
  const taken = new Set(all.filter((_, j) => j !== self).map((c) => c.id));
  const b = base.slice(0, 44) || 'section';
  let id = b;
  for (let n = 2; taken.has(id); n++) id = `${b}-${n}`;
  return id;
}

