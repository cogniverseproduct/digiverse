import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { blankOf, humanize } from './engineContent';

/**
 * A form for any part of an engine's content data, generated from the value itself and the engine's item shape: text, long text,
 * links, numbers, yes/no, lists of text and lists of items (add, edit, reorder, remove). It edits every field the client can
 * submit, including groups the old per-engine editors only offered as raw JSON, without a hand-written form per engine.
 */

type Json = unknown;
const isObj = (x: Json): x is Record<string, Json> => !!x && typeof x === 'object' && !Array.isArray(x);

const URL_KEY = /(url|image|logo|photo|avatar|link|href|website|embed|thumb|src|cover|banner|poster)s?$/i;
const LONG_KEY = /(description|bio|text|story|summary|about|answer|quote|content|abstract|body|details|notes|mission|vision|history|message|excerpt|statement|requirements|address)$/i;
const COLOUR_KEY = /(colou?r)$/i;

export const inputCls = 'w-full rounded-lg border border-dv-line bg-white px-2.5 py-1.5 text-sm text-dv-ink placeholder:text-dv-muted focus:border-dv-iris-400 focus:outline-none focus:ring-2 focus:ring-dv-iris-200';
const iconBtn = 'rounded-md p-1 text-dv-muted transition hover:bg-dv-ink/[0.05] hover:text-dv-ink disabled:opacity-30';

/** A one-line label for a list item: its title / name / question, else its first text value. */
export function itemSummary(v: Json, i: number): string {
  if (typeof v === 'string') return v || `Item ${i + 1}`;
  if (!isObj(v)) return `Item ${i + 1}`;
  for (const k of ['title', 'name', 'label', 'question', 'fullName', 'degree', 'role', 'headline', 'caption', 'url']) {
    const x = v[k];
    if (typeof x === 'string' && x.trim()) return x.trim();
  }
  const first = Object.entries(v).find(([k, x]) => k !== 'id' && typeof x === 'string' && x.trim());
  return first ? String(first[1]).slice(0, 80) : `Item ${i + 1}`;
}

interface Props {
  name: string;
  value: Json;
  shape: Json;
  onChange: (v: Json) => void;
  /** Keys never shown (private records, payment machinery). */
  hidden?: (key: string) => boolean;
  /** Keys shown but not editable. */
  readonly?: (key: string) => boolean;
  depth?: number;
}

export const ValueEditor: React.FC<Props> = ({ name, value, shape, onChange, hidden, readonly, depth = 0 }) => {
  const sample = value !== undefined && value !== null ? value : shape;
  const ro = readonly?.(name) ?? false;

  if (Array.isArray(sample)) {
    const list = Array.isArray(value) ? value : [];
    const itemShape = Array.isArray(shape) && shape.length ? shape[0] : list.find((x) => x !== undefined && x !== null);
    if (itemShape === undefined || typeof itemShape !== 'object') return <TextList name={name} value={list as Json[]} onChange={onChange} />;
    return <ItemList name={name} value={list} itemShape={itemShape} onChange={onChange} hidden={hidden} readonly={readonly} depth={depth} />;
  }
  if (isObj(sample)) {
    const obj = isObj(value) ? value : {};
    const sh = isObj(shape) ? shape : {};
    const keys = [...new Set([...Object.keys(obj), ...Object.keys(sh)])].filter((k) => !hidden?.(k) && k !== 'id');
    return (
      <div className={depth > 0 ? 'space-y-3 rounded-xl border border-dv-line bg-dv-canvas/50 p-3' : 'space-y-4'}>
        {keys.length === 0 && <p className="text-xs text-dv-muted">No fields.</p>}
        {keys.map((k) => (
          <Field key={k} label={humanize(k)} block={isObj(obj[k] ?? sh[k]) || Array.isArray(obj[k] ?? sh[k])}>
            <ValueEditor name={k} value={obj[k]} shape={sh[k]} hidden={hidden} readonly={readonly} depth={depth + 1}
              onChange={(v) => { const next = { ...obj }; if (v === undefined) delete next[k]; else next[k] = v; onChange(next); }} />
          </Field>
        ))}
      </div>
    );
  }
  if (typeof sample === 'boolean') {
    return (
      <label className="inline-flex items-center gap-2 text-sm text-dv-ink">
        <input type="checkbox" disabled={ro} checked={value === true} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-dv-line accent-dv-iris-600" />
        Yes
      </label>
    );
  }
  if (typeof sample === 'number') {
    return <input type="number" disabled={ro} className={inputCls} value={typeof value === 'number' ? value : ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />;
  }
  const str = typeof value === 'string' ? value : value === undefined || value === null ? '' : String(value);
  if (ro) return <p className="rounded-lg bg-dv-canvas px-2.5 py-1.5 text-sm text-dv-muted">{str || '—'}</p>;
  if (COLOUR_KEY.test(name)) {
    return (
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`${humanize(name)} picker`} value={/^#[0-9a-f]{6}$/i.test(str) ? str : '#000000'} onChange={(e) => onChange(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-dv-line" />
        <input className={inputCls} value={str} placeholder="#1F3A8A" onChange={(e) => onChange(e.target.value)} />
      </div>
    );
  }
  if (LONG_KEY.test(name) || str.length > 120 || str.includes('\n')) {
    return <textarea className={`${inputCls} min-h-[84px]`} value={str} onChange={(e) => onChange(e.target.value)} />;
  }
  return <input type={URL_KEY.test(name) ? 'url' : 'text'} inputMode={URL_KEY.test(name) ? 'url' : undefined} placeholder={URL_KEY.test(name) ? 'https://' : undefined} className={inputCls} value={str} onChange={(e) => onChange(e.target.value)} />;
};

export const Field: React.FC<{ label: string; block?: boolean; hint?: string; children: React.ReactNode }> = ({ label, block, hint, children }) => (
  <div className={block ? 'space-y-1.5' : 'grid gap-1.5 sm:grid-cols-[11rem_1fr] sm:items-start sm:gap-3'}>
    <span className="pt-1.5 text-xs font-semibold text-dv-ink-2">{label}{hint && <span className="block font-normal text-dv-muted">{hint}</span>}</span>
    <div className="min-w-0">{children}</div>
  </div>
);

const move = <T,>(arr: T[], i: number, d: number): T[] => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

/** A list of text values (tags, image addresses, highlights). */
export const TextList: React.FC<{ name: string; value: Json[]; onChange: (v: Json[]) => void }> = ({ name, value, onChange }) => {
  const url = URL_KEY.test(name.replace(/s$/, '')) || URL_KEY.test(name);
  return (
    <div className="space-y-1.5">
      {value.map((v, i) => (
        <div key={i} className="flex items-center gap-1">
          <input className={inputCls} type={url ? 'url' : 'text'} placeholder={url ? 'https://' : undefined} aria-label={`${humanize(name)} ${i + 1}`} value={typeof v === 'string' ? v : String(v ?? '')}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
          <button type="button" className={iconBtn} aria-label="Move up" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><ArrowUp className="h-3.5 w-3.5" /></button>
          <button type="button" className={iconBtn} aria-label="Move down" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><ArrowDown className="h-3.5 w-3.5" /></button>
          <button type="button" className={iconBtn} aria-label="Remove" onClick={() => onChange(value.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ''])} className="inline-flex items-center gap-1 text-xs font-semibold text-dv-iris-700 hover:underline"><Plus className="h-3.5 w-3.5" /> Add</button>
    </div>
  );
};

const PAGE = 30;

/** A list of items: collapsed one-line rows, one open editor at a time (a 500-photo gallery stays light). */
const ItemList: React.FC<{ name: string; value: Json[]; itemShape: Json; onChange: (v: Json[]) => void; hidden?: (k: string) => boolean; readonly?: (k: string) => boolean; depth: number }> = ({ name, value, itemShape, onChange, hidden, readonly, depth }) => {
  const [open, setOpen] = useState<number | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const shown = value.slice(0, limit);
  return (
    <div className="space-y-1.5">
      {value.length === 0 && <p className="text-xs text-dv-muted">Nothing added yet. This section stays hidden on the website until it has content.</p>}
      {shown.map((item, i) => (
        <div key={isObj(item) && typeof item.id === 'string' ? item.id : i} className="rounded-xl border border-dv-line bg-white">
          <div className="flex items-center gap-1 px-2 py-1.5">
            <button type="button" className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-sm font-medium text-dv-ink" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              {open === i ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">{itemSummary(item, i)}</span>
            </button>
            <button type="button" className={iconBtn} aria-label="Move up" disabled={i === 0} onClick={() => { onChange(move(value, i, -1)); setOpen(open === i ? i - 1 : open); }}><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" className={iconBtn} aria-label="Move down" disabled={i === value.length - 1} onClick={() => { onChange(move(value, i, 1)); setOpen(open === i ? i + 1 : open); }}><ArrowDown className="h-3.5 w-3.5" /></button>
            <button type="button" className={iconBtn} aria-label={`Remove ${itemSummary(item, i)}`} onClick={() => { if (window.confirm(`Remove "${itemSummary(item, i)}"?`)) { onChange(value.filter((_, j) => j !== i)); setOpen(null); } }}><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          {open === i && (
            <div className="border-t border-dv-line p-3">
              <ValueEditor name={name} value={item} shape={itemShape} hidden={hidden} readonly={readonly} depth={depth + 1} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
            </div>
          )}
        </div>
      ))}
      {value.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className="text-xs font-semibold text-dv-iris-700 hover:underline">Show more ({value.length - limit})</button>
      )}
      <button type="button" onClick={() => { onChange([...value, blankOf(itemShape)]); setOpen(value.length); setLimit(Math.max(limit, value.length + 1)); }}
        className="inline-flex items-center gap-1 text-xs font-semibold text-dv-iris-700 hover:underline"><Plus className="h-3.5 w-3.5" /> Add {humanize(name).toLowerCase().replace(/s$/, '')}</button>
    </div>
  );
};
