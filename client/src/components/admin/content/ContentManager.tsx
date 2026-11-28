import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { X, Save, RotateCcw, Eye, EyeOff, ArrowUp, ArrowDown, RefreshCw, AlertTriangle, CheckCircle2, XCircle, FileText, Palette, Image as ImageIcon, LayoutList, ClipboardCheck, History, Code2 } from 'lucide-react';
import type { ClientProject, ClientRequirements, GeneratedWebsite } from '../../../types/admin';
import { api } from '../../../lib/api';
import { Button } from '../../ui/dv/Button';
import { TenantWebsiteRenderer } from '../TenantWebsiteRenderer';
import { normalizeLayout, orderBlocks, type ContentLayout } from '../../../templates/shared/integration/layout';
import { renderPlan, checkRendered, type RenderPlan } from '../../../templates/shared/integration/completeness';
import {
  DATA_KEY, PRIVATE_KEYS, READONLY_KEYS, PAYMENT_KEY, contentEngineOf, storedEngineData, coverageFor, engineShape, pruneEmpty, changedGroups, humanize,
  type ContentEngineKey,
} from './engineContent';
import { ValueEditor, Field, TextList, inputCls } from './ValueEditor';
import { CustomSectionsEditor, finalizeCustomIds, type CustomDraft } from './CustomSectionsEditor';

/**
 * Content Manager: edit every piece of a generated site's content after generation, see the result in a live draft preview, and
 * save. Saving sends only the changed groups to `PATCH /api/projects/:id/content`, which merges them into the stored data (nothing
 * else is touched), regenerates with the same template and records a revision (so it can be rolled back and is what publishing
 * serves). The server authorises the project's own Tenant Admin and the Super Admin; this screen adds no permissions of its own.
 */

type Tab = 'content' | 'branding' | 'media' | 'sections' | 'completeness' | 'original' | 'json';


const BRANDING_FIELDS = ['tagline', 'aboutText', 'logoUrl', 'coverImageUrl', 'additionalBrandingImages', 'primaryColor', 'accentColor'] as const;
const CONTACT_FIELDS = ['contactPerson', 'contactEmail', 'contactPhone', 'address', 'socialLinks'] as const;
const MEDIA_FIELDS = ['googleDriveMediaFolders', 'googleDriveGalleryUrl', 'googleDriveVideoUrl', 'googleDriveVideoUrls', 'youtubeUrls', 'youtubePlaylistUrls'] as const;
const REQ_FIELDS = [...BRANDING_FIELDS, ...CONTACT_FIELDS, ...MEDIA_FIELDS];
type ReqField = (typeof REQ_FIELDS)[number];

/** The editable shape of each requirement field (used when the client never filled it). */
const REQ_SHAPE: Record<ReqField, unknown> = {
  tagline: '', aboutText: '', logoUrl: '', coverImageUrl: '', additionalBrandingImages: [''], primaryColor: '', accentColor: '',
  contactPerson: '', contactEmail: '', contactPhone: '', address: '',
  socialLinks: { facebook: '', instagram: '', youtube: '', twitter: '', linkedin: '', whatsapp: '' },
  googleDriveMediaFolders: { images: { folderUrl: '' }, videos: { folderUrl: '' } },
  googleDriveGalleryUrl: '', googleDriveVideoUrl: '', googleDriveVideoUrls: [''], youtubeUrls: [''], youtubePlaylistUrls: [''],
};
const REQ_HINT: Partial<Record<ReqField, string>> = {
  logoUrl: 'Branding: never mixed into the gallery',
  coverImageUrl: 'Branding: hero / cover',
  additionalBrandingImages: 'Branding images',
  googleDriveMediaFolders: 'Shared Drive folders, synced on Save',
  googleDriveVideoUrls: 'Drive, Vimeo or other video links',
  youtubePlaylistUrls: 'Shown as embedded playlists',
};

const pick = (r: ClientRequirements): Record<string, unknown> => {
  const bag = r as unknown as Record<string, unknown>;
  return Object.fromEntries(REQ_FIELDS.filter((k) => bag[k] !== undefined).map((k) => [k, JSON.parse(JSON.stringify(bag[k]))]));
};
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x ?? null));
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
/** The stored content, layout and custom sections of a project (website first: that is what the site renders). */
function savedState(project: ClientProject, engine: ContentEngineKey) {
  const site = (project.generatedWebsite || {}) as unknown as Record<string, unknown>;
  const reqs = project.requirements as unknown as Record<string, unknown>;
  return {
    data: storedEngineData(project, engine),
    reqs: pick(project.requirements),
    layout: normalizeLayout(site.contentLayout ?? reqs.contentLayout),
    custom: clone((site.customSections ?? reqs.customSections ?? []) as CustomDraft[]),
  };
}

const TABS: Array<[Tab, string, React.ElementType]> = [
  ['content', 'Content', FileText], ['branding', 'Branding & contact', Palette], ['media', 'Media', ImageIcon], ['sections', 'Sections', LayoutList],
  ['completeness', 'Completeness', ClipboardCheck], ['original', 'Original requirements', History], ['json', 'Raw data', Code2],
];

export const ContentManager: React.FC<{ project: ClientProject; onProjectUpdated: (p: ClientProject) => void; onClose: () => void }> = ({ project, onProjectUpdated, onClose }) => {
  const engine = contentEngineOf(project) as ContentEngineKey;
  const key = DATA_KEY[engine];
  const library = Boolean(project.requirements.selectedTemplate?.templateId || project.generatedWebsite?.selectedTemplate?.templateId);
  const hideKey = useCallback((k: string) => PRIVATE_KEYS.has(k) || ((engine === 'ngo' || engine === 'event') && library && PAYMENT_KEY.test(k)), [engine, library]);
  const readonlyKey = useCallback((k: string) => READONLY_KEYS.has(k), []);
  const shape = useMemo(() => engineShape(engine), [engine]);

  // Saved state (reset after each save) and the draft being edited.
  const [saved, setSaved] = useState(() => savedState(project, engine));
  const [data, setData] = useState<Record<string, unknown>>(() => clone(saved.data));
  const [reqs, setReqs] = useState<Record<string, unknown>>(() => clone(saved.reqs));
  const [layout, setLayout] = useState<ContentLayout>(() => clone(saved.layout));
  const [custom, setCustom] = useState<CustomDraft[]>(() => clone(saved.custom));

  const [tab, setTab] = useState<Tab>('content');
  const groups = useMemo(() => [...new Set([...Object.keys(data), ...Object.keys(shape)])].filter((k) => !hideKey(k)), [data, shape, hideKey]);
  const [group, setGroup] = useState<string>(() => groups[0] || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [report, setReport] = useState<any | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  const pruned = useMemo(() => pruneEmpty(data) as Record<string, unknown>, [data]);
  const dataChanges = useMemo(() => changedGroups(saved.data, pruned), [saved.data, pruned]);
  const reqChanges = useMemo(() => REQ_FIELDS.filter((k) => !same(saved.reqs[k], reqs[k])), [saved.reqs, reqs]);
  const layoutChanged = !same(saved.layout, layout);
  const customChanged = !same(saved.custom, custom);
  const dirty = dataChanges.length > 0 || reqChanges.length > 0 || layoutChanged || customChanged;

  // Draft preview: the stored project with the draft applied, rendered exactly as the site renders.
  const draftReqs = useMemo(() => ({ ...project.requirements, ...reqs, [key]: pruned, contentLayout: layout, customSections: custom }) as ClientRequirements, [project.requirements, reqs, key, pruned, layout, custom]);
  const draftSite = useMemo(() => ({ ...(project.generatedWebsite || {}), [key]: pruned, contentLayout: layout, customSections: custom }) as unknown as GeneratedWebsite, [project.generatedWebsite, key, pruned, layout, custom]);
  const previewReqs = useDeferredValue(draftReqs);
  const previewSite = useDeferredValue(draftSite);

  const coverage = useMemo(() => coverageFor(engine, previewReqs, previewSite), [engine, previewReqs, previewSite]);
  const plan = useMemo<RenderPlan | null>(() => (coverage ? renderPlan(coverage.available, coverage.native, layout) : null), [coverage, layout]);
  const previewRef = useRef<HTMLDivElement>(null);
  const [checked, setChecked] = useState<RenderPlan | null>(null);
  useEffect(() => {
    if (!plan || !coverage) { setChecked(null); return; }
    const t = window.setTimeout(() => setChecked(checkRendered(plan, previewRef.current, coverage.available)), 700);
    return () => window.clearTimeout(t);
  }, [plan, coverage]);

  const loadReport = useCallback(async () => {
    setReportError(null);
    try { setReport((await api.getCompleteness(project.id)).report); } catch (e) { setReportError(e instanceof Error ? e.message : 'Could not load the report.'); }
  }, [project.id]);
  useEffect(() => { void loadReport(); }, [loadReport]);

  const discard = () => { setData(clone(saved.data)); setReqs(clone(saved.reqs)); setLayout(clone(saved.layout)); setCustom(clone(saved.custom)); setMessage(null); };
  const close = () => { if (!dirty || window.confirm('Discard unsaved changes?')) onClose(); };

  const validate = (): string | null => {
    const email = reqs.contactEmail;
    if (typeof email === 'string' && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Contact email is not a valid address.';
    for (const c of ['primaryColor', 'accentColor'] as const) {
      const v = reqs[c];
      if (typeof v === 'string' && v && !/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v)) return `${humanize(c)} must be a hex colour such as #1F3A8A.`;
    }
    for (const s of custom) if (!s.title.trim() && !s.body.trim()) return 'Each custom section needs a title or some text (or remove it).';
    return null;
  };

  const save = async () => {
    const problem = validate();
    if (problem) { setMessage({ text: problem, error: true }); return; }
    setSaving(true);
    setMessage(null);
    try {
      const body: Parameters<typeof api.updateContent>[1] = {};
      if (dataChanges.length) body.engineData = Object.fromEntries(dataChanges.filter((k) => pruned[k] !== undefined).map((k) => [k, pruned[k]]));
      if (reqChanges.length) body.requirements = Object.fromEntries(reqChanges.map((k) => [k, reqs[k] ?? (Array.isArray(REQ_SHAPE[k]) ? [] : '')]));
      if (layoutChanged) body.contentLayout = layout;
      if (customChanged) body.customSections = finalizeCustomIds(custom);
      const res = await api.updateContent(project.id, body);
      onProjectUpdated(res.project);
      const next = savedState(res.project, engine);
      setSaved(next);
      setData(clone(next.data)); setReqs(clone(next.reqs)); setLayout(clone(next.layout)); setCustom(clone(next.custom));
      const errs = res.mediaErrors?.length ? ` Media: ${res.mediaErrors.join('; ')}` : '';
      setMessage({ text: `Saved. The site was regenerated with the same template and a revision was recorded${res.changed.length ? ` (${res.changed.length} change${res.changed.length === 1 ? '' : 's'})` : ''}.${errs}`, error: Boolean(errs) });
      void loadReport();
    } catch (e) {
      setMessage({ text: e instanceof Error ? e.message : 'Saving failed.', error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 border-b border-dv-line pb-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-dv-ink">Content manager</h2>
          <p className="text-xs text-dv-muted">{project.requirements.organizationName} · {humanize(engine)}{coverage ? ` · design ${coverage.templateId}` : ''} · changes stay in this draft until you save</p>
        </div>
        {dirty && <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">Unsaved changes</span>}
        <Button size="sm" variant="secondary" disabled={!dirty || saving} onClick={discard}><RotateCcw className="h-3.5 w-3.5" /> Discard</Button>
        <Button size="sm" disabled={!dirty || saving} onClick={save}>{saving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save &amp; regenerate</Button>
        <button type="button" onClick={close} aria-label="Close content manager" className="rounded-lg p-2 text-dv-muted hover:bg-dv-ink/[0.05] hover:text-dv-ink"><X className="h-4 w-4" /></button>
      </div>
      {message && (
        <p role="status" className={`mt-3 rounded-lg px-3 py-2 text-sm ${message.error ? 'bg-red-50 text-red-700 ring-1 ring-red-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'}`}>{message.text}</p>
      )}

      {/* Tabs */}
      <div role="tablist" aria-label="Content manager" className="mt-3 flex gap-1 overflow-x-auto pb-1">
        {TABS.map(([t, label, Icon]) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${tab === t ? 'bg-dv-ink text-white' : 'text-dv-ink-2 hover:bg-dv-ink/[0.05]'}`}>
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Editor */}
        <div className="min-h-0 overflow-y-auto pr-1" role="tabpanel">
          {tab === 'content' && (
            <div className="grid gap-4 md:grid-cols-[12rem_1fr]">
              <nav aria-label="Content groups" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
                {groups.map((g) => {
                  const v = data[g];
                  const count = Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.values(v).filter((x) => x !== '' && x !== undefined && !(Array.isArray(x) && !x.length)).length : v ? 1 : 0;
                  return (
                    <button key={g} type="button" onClick={() => setGroup(g)} aria-current={group === g ? 'true' : undefined}
                      className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium ${group === g ? 'bg-dv-iris-50 text-dv-iris-700 ring-1 ring-dv-iris-200' : 'text-dv-ink-2 hover:bg-dv-ink/[0.04]'}`}>
                      <span className="truncate">{humanize(g)}</span>
                      <span className={`rounded-full px-1.5 text-[10px] ${count ? 'bg-white text-dv-ink-2 ring-1 ring-dv-line' : 'text-dv-muted'}`}>{count || 'empty'}</span>
                      {dataChanges.includes(g) && <span className="sr-only">(changed)</span>}
                    </button>
                  );
                })}
              </nav>
              <section aria-label={humanize(group)}>
                {group ? (
                  <>
                    <h3 className="mb-3 text-sm font-bold text-dv-ink">{humanize(group)}{dataChanges.includes(group) && <span className="ml-2 text-xs font-semibold text-amber-600">changed</span>}</h3>
                    <ValueEditor key={group} name={group} value={data[group]} shape={shape[group]} hidden={hideKey} readonly={readonlyKey}
                      onChange={(v) => setData((d) => { const n = { ...d }; if (v === undefined) delete n[group]; else n[group] = v; return n; })} />
                  </>
                ) : <p className="text-sm text-dv-muted">This project has no structured content data.</p>}
              </section>
            </div>
          )}

          {tab === 'branding' && (
            <div className="space-y-6">
              <p className="text-xs text-dv-muted">Organisation name: <strong className="text-dv-ink">{project.requirements.organizationName}</strong>. Missing logo or colours fall back to the design&apos;s defaults and show as warnings under Completeness.</p>
              <ReqFields fields={BRANDING_FIELDS} reqs={reqs} setReqs={setReqs} />
              <h3 className="text-sm font-bold text-dv-ink">Contact</h3>
              <ReqFields fields={CONTACT_FIELDS} reqs={reqs} setReqs={setReqs} />
            </div>
          )}

          {tab === 'media' && (
            <div className="space-y-6">
              <p className="text-xs text-dv-muted">Gallery and video sources. Drive folders are synced on Save with the server&apos;s key; no access token is ever placed in the website. Branding images are edited under Branding and never mixed into the gallery.</p>
              <ReqFields fields={MEDIA_FIELDS} reqs={reqs} setReqs={setReqs} />
              <MediaStatus report={report} />
            </div>
          )}

          {tab === 'sections' && (
            <SectionsPanel coverage={coverage} plan={plan} layout={layout} setLayout={setLayout} custom={custom} setCustom={setCustom} />
          )}

          {tab === 'completeness' && <CompletenessPanel report={report} error={reportError} reload={loadReport} checked={checked} plan={plan} dirty={dirty} />}

          {tab === 'original' && <OriginalPanel project={project} engineKey={key} current={saved.data} currentReqs={saved.reqs} />}

          {tab === 'json' && <RawJson value={data} onChange={setData} />}
        </div>

        {/* Live draft preview */}
        <div className="min-h-[60vh] overflow-hidden rounded-xl border border-dv-line bg-white xl:min-h-0">
          <div className="flex items-center justify-between border-b border-dv-line px-3 py-1.5 text-[11px] text-dv-muted">
            <span>Live draft preview{dirty ? ' (unsaved)' : ''}</span>
            {checked && <span>{checked.groups.filter((g) => g.state === 'failed').length ? <span className="font-semibold text-red-600">Rendering problem: see Completeness</span> : 'All content groups on the page'}</span>}
          </div>
          <div ref={previewRef} className="h-full overflow-y-auto">
            <TenantWebsiteRenderer requirements={previewReqs} website={previewSite} inBrowserFrame={false} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- requirement fields ---------- */

const ReqFields: React.FC<{ fields: readonly ReqField[]; reqs: Record<string, unknown>; setReqs: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }> = ({ fields, reqs, setReqs }) => (
  <div className="space-y-4">
    {fields.map((f) => {
      const shape = REQ_SHAPE[f];
      const set = (v: unknown) => setReqs((r) => ({ ...r, [f]: v }));
      return (
        <Field key={f} label={humanize(f)} hint={REQ_HINT[f]} block={typeof shape === 'object'}>
          {Array.isArray(shape)
            ? <TextList name={f} value={Array.isArray(reqs[f]) ? (reqs[f] as unknown[]) : []} onChange={set} />
            : <ValueEditor name={f} value={reqs[f]} shape={shape} onChange={set} depth={1} hidden={(k) => k === 'folderId'} />}
        </Field>
      );
    })}
  </div>
);

const MediaStatus: React.FC<{ report: any }> = ({ report }) => {
  const m = report?.media;
  if (!m) return null;
  return (
    <div className="rounded-xl border border-dv-line p-3 text-xs">
      <h3 className="mb-2 text-sm font-bold text-dv-ink">Sync status</h3>
      <p className="text-dv-ink-2">{m.driveImages} Drive photos · {m.driveVideos} Drive videos · {m.awaitingApproval} awaiting approval · {m.youtubeVideos} YouTube videos · {m.youtubePlaylists} playlists</p>
      {m.sources?.length > 0 && (
        <ul className="mt-2 space-y-1">
          {m.sources.map((s: any) => (
            <li key={s.id} className="flex flex-wrap gap-2"><span className={`rounded px-1.5 font-semibold ${s.syncStatus === 'failed' ? 'bg-red-50 text-red-700' : s.syncStatus === 'synced' || s.syncStatus === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{s.syncStatus}</span><span className="break-all text-dv-muted">{s.folderUrl}</span>{s.error && <span className="text-red-600">{s.error}</span>}</li>
          ))}
        </ul>
      )}
      {m.pendingLinks?.length > 0 && <p className="mt-2 text-amber-700">Not synced yet: {m.pendingLinks.join(', ')}</p>}
    </div>
  );
};

/* ---------- sections ---------- */

const STATE_STYLE: Record<string, string> = {
  native: 'bg-sky-50 text-sky-700 ring-sky-200', generated: 'bg-dv-iris-50 text-dv-iris-700 ring-dv-iris-200', hidden: 'bg-slate-100 text-slate-600 ring-slate-200', failed: 'bg-red-50 text-red-700 ring-red-200',
};

const SectionsPanel: React.FC<{
  coverage: ReturnType<typeof coverageFor>; plan: RenderPlan | null; layout: ContentLayout; setLayout: (l: ContentLayout) => void;
  custom: CustomDraft[]; setCustom: (c: CustomDraft[]) => void;
}> = ({ coverage, plan, layout, setLayout, custom, setCustom }) => {
  if (!coverage || !plan) return <p className="text-sm text-dv-muted">Section control is available once the site uses a template from the library.</p>;
  const own = new Set(coverage.native);
  const byKey = new Map(coverage.available.map((b) => [b.key, b]));
  const natives = coverage.available.filter((b) => own.has(b.key));
  const generated = orderBlocks(coverage.available.filter((b) => !own.has(b.key)), layout.order);
  const nativeList = coverage.nativeReorderable ? orderBlocks(natives, layout.order) : natives;
  const toggle = (k: string) => setLayout({ ...layout, hidden: layout.hidden.includes(k) ? layout.hidden.filter((x) => x !== k) : [...layout.hidden, k] });
  const nativeKeys = nativeList.map((b) => b.key);
  const genKeys = generated.map((b) => b.key);
  // One order list: the design's own sections first (Event / NGO only), then the generated ones.
  const reorder = (isNative: boolean, i: number, d: number) => {
    const list = isNative ? nativeKeys : genKeys;
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    const n = isNative ? next : nativeKeys;
    const g = isNative ? genKeys : next;
    setLayout({ ...layout, order: coverage.nativeReorderable ? [...n, ...g] : g });
  };
  const row = (k: string, i: number, list: string[], movable: boolean, isNative: boolean) => {
    const b = byKey.get(k)!;
    const hidden = layout.hidden.includes(k);
    const state = hidden ? 'hidden' : isNative ? 'native' : 'generated';
    return (
      <li key={k} className="flex items-center gap-2 rounded-lg border border-dv-line bg-white px-2.5 py-1.5">
        <span className="min-w-0 flex-1 truncate text-sm text-dv-ink">{(isNative && coverage.nativeLabels[k]) || b.label}{b.minor && <span className="ml-1.5 text-[10px] text-dv-muted">detail</span>}</span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${STATE_STYLE[state]}`}>{state === 'native' ? 'design' : state}</span>
        {movable && <>
          <button type="button" aria-label={`Move ${b.label} up`} disabled={i === 0} onClick={() => reorder(isNative, i, -1)} className="rounded p-1 text-dv-muted hover:text-dv-ink disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
          <button type="button" aria-label={`Move ${b.label} down`} disabled={i === list.length - 1} onClick={() => reorder(isNative, i, 1)} className="rounded p-1 text-dv-muted hover:text-dv-ink disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
        </>}
        <button type="button" aria-pressed={hidden} aria-label={hidden ? `Show ${b.label}` : `Hide ${b.label}`} onClick={() => toggle(k)} className="rounded p-1 text-dv-muted hover:text-dv-ink">{hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>
      </li>
    );
  };
  const emptyNative = plan.emptyNative;
  return (
    <div className="space-y-6">
      <p className="text-xs text-dv-muted">Hiding a section keeps its content; show it again at any time. Sections without content are never shown.{!coverage.nativeReorderable && ' This design keeps its own section order; generated sections can be reordered.'}</p>
      <div>
        <h3 className="mb-2 text-sm font-bold text-dv-ink">Sections the design shows ({nativeKeys.length})</h3>
        <ul className="space-y-1.5">{nativeKeys.map((k, i) => row(k, i, nativeKeys, coverage.nativeReorderable, true))}</ul>
        {emptyNative.length > 0 && <p className="mt-2 text-xs text-dv-muted">No content yet, so not shown: {emptyNative.map((k) => coverage.nativeLabels[k] || humanize(k)).join(', ')}.</p>}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-dv-ink">Generated in the design&apos;s style ({genKeys.length})</h3>
        {genKeys.length ? <ul className="space-y-1.5">{genKeys.map((k, i) => row(k, i, genKeys, true, false))}</ul> : <p className="text-xs text-dv-muted">This design shows all of the content itself.</p>}
      </div>
      <CustomSectionsEditor custom={custom} setCustom={setCustom} />
    </div>
  );
};

/* ---------- completeness ---------- */

const CompletenessPanel: React.FC<{ report: any; error: string | null; reload: () => void; checked: RenderPlan | null; plan: RenderPlan | null; dirty: boolean }> = ({ report, error, reload, checked, plan, dirty }) => {
  const status = report?.status as 'complete' | 'warnings' | 'incomplete' | undefined;
  const failed = checked?.groups.filter((g) => g.state === 'failed') || [];
  return (
    <div className="space-y-5 text-sm">
      <div className="flex items-center gap-2">
        {status === 'complete' && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
        {status === 'warnings' && <AlertTriangle className="h-5 w-5 text-amber-600" />}
        {status === 'incomplete' && <XCircle className="h-5 w-5 text-red-600" />}
        <h3 className="font-bold text-dv-ink">{status ? `Saved site: ${status}` : 'Saved site'}</h3>
        <button type="button" onClick={reload} className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-dv-iris-700 hover:underline"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
      </div>
      {error && <p className="text-red-600">{error}</p>}
      {report?.problems?.length > 0 && <ul className="list-disc space-y-1 pl-5 text-red-700">{report.problems.map((p: string) => <li key={p}>{p}</li>)}</ul>}
      {report?.warnings?.length > 0 && <ul className="list-disc space-y-1 pl-5 text-amber-700">{report.warnings.map((p: string) => <li key={p}>{p}</li>)}</ul>}

      <div>
        <h4 className="mb-1 font-semibold text-dv-ink">On the page{dirty ? ' (draft)' : ''}</h4>
        <p className="mb-2 text-xs text-dv-muted">Checked against the live preview: every group with content must be on the page, in the design&apos;s own section or a generated one.</p>
        {failed.length > 0 && <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-red-700 ring-1 ring-red-200">Rendering failure: {failed.map((g) => g.label).join(', ')} expected but not found on the page.</p>}
        <ul className="flex flex-wrap gap-1.5">
          {(checked || plan)?.groups.map((g) => <li key={g.key} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${STATE_STYLE[g.state]}`}>{g.label} · {g.state === 'native' ? 'design' : g.state}</li>)}
        </ul>
      </div>

      {report?.fields?.length > 0 && (
        <div>
          <h4 className="mb-1 font-semibold text-dv-ink">Submitted vs stored</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead><tr className="text-left text-dv-muted"><th className="py-1 pr-3 font-medium">Field</th><th className="pr-3 font-medium">Submitted</th><th className="pr-3 font-medium">Stored</th><th className="font-medium">State</th></tr></thead>
              <tbody>
                {report.fields.map((f: any) => (
                  <tr key={f.key} className="border-t border-dv-line">
                    <td className="py-1 pr-3 text-dv-ink">{humanize(f.key)}</td><td className="pr-3">{f.submitted}</td><td className="pr-3">{f.persisted}</td>
                    <td className={f.state === 'persisted' ? 'text-emerald-700' : f.state === 'partial' ? 'text-amber-700' : 'text-red-700'}>{f.state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {report?.hiddenByConfig?.length > 0 && <p className="text-xs text-dv-ink-2">Hidden by you: {report.hiddenByConfig.map(humanize).join(', ')}</p>}
      {report?.unsupported?.length > 0 && <p className="text-xs text-amber-700">Kept but not supported by the website: {report.unsupported.join(', ')}</p>}
      <MediaStatus report={report} />
    </div>
  );
};

/* ---------- original requirements ---------- */

const OriginalPanel: React.FC<{ project: ClientProject; engineKey: string; current: Record<string, unknown>; currentReqs: Record<string, unknown> }> = ({ project, engineKey, current, currentReqs }) => {
  const [orig, setOrig] = useState<{ reqs?: Record<string, unknown>; at?: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    api.getRevisions(project.id)
      .then((r) => {
        const first = r.revisions.find((x: any) => x.requirements);
        if (live) setOrig(first ? { reqs: first.requirements, at: first.createdAt } : {});
      })
      .catch((e) => live && setErr(e instanceof Error ? e.message : 'Could not load revisions.'));
    return () => { live = false; };
  }, [project.id]);
  if (err) return <p className="text-sm text-red-600">{err}</p>;
  if (!orig) return <p className="text-sm text-dv-muted">Loading…</p>;
  if (!orig.reqs) return <p className="text-sm text-dv-muted">This project was generated before requirement snapshots were kept, so the original submission is not available. Current requirements are under Raw data.</p>;
  const origData = (orig.reqs[engineKey] || {}) as Record<string, unknown>;
  const changed = changedGroups(origData, current);
  const reqChanged = REQ_FIELDS.filter((k) => !same(orig.reqs![k], currentReqs[k]));
  return (
    <div className="space-y-4 text-sm">
      <p className="text-xs text-dv-muted">First recorded submission{orig.at ? ` (${new Date(orig.at).toLocaleString()})` : ''}, read-only. Saved content differs in {changed.length + reqChanged.length} place{changed.length + reqChanged.length === 1 ? '' : 's'}.</p>
      {[...reqChanged.map((k) => [k, orig.reqs![k], currentReqs[k]] as const), ...changed.map((k) => [k, origData[k], current[k]] as const)].map(([k, a, b]) => (
        <details key={k} className="rounded-xl border border-dv-line p-3">
          <summary className="cursor-pointer font-semibold text-dv-ink">{humanize(k)}</summary>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            <pre className="max-h-64 overflow-auto rounded-lg bg-dv-canvas p-2 text-[11px]"><span className="font-sans font-semibold text-dv-muted">Original</span>{'\n'}{JSON.stringify(a ?? null, null, 2)}</pre>
            <pre className="max-h-64 overflow-auto rounded-lg bg-dv-canvas p-2 text-[11px]"><span className="font-sans font-semibold text-dv-muted">Now</span>{'\n'}{JSON.stringify(b ?? null, null, 2)}</pre>
          </div>
        </details>
      ))}
      <details className="rounded-xl border border-dv-line p-3">
        <summary className="cursor-pointer font-semibold text-dv-ink">Full original submission</summary>
        <pre className="mt-2 max-h-96 overflow-auto rounded-lg bg-dv-canvas p-2 text-[11px]">{JSON.stringify(orig.reqs, null, 2)}</pre>
      </details>
    </div>
  );
};

/* ---------- raw JSON ---------- */

const RawJson: React.FC<{ value: Record<string, unknown>; onChange: (v: Record<string, unknown>) => void }> = ({ value, onChange }) => {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <p className="text-xs text-dv-muted">Advanced: the stored content data. Applying replaces the draft (still saved only with Save).</p>
      <textarea aria-label="Raw content data" spellCheck={false} className={`${inputCls} min-h-[50vh] font-mono text-[11px]`} value={text} onChange={(e) => setText(e.target.value)} />
      {err && <p className="text-xs text-red-600">{err}</p>}
      <Button size="sm" variant="secondary" onClick={() => {
        try {
          const v = JSON.parse(text);
          if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('The data must be a JSON object.');
          setErr(null); onChange(v);
        } catch (e) { setErr(e instanceof Error ? e.message : 'Invalid JSON.'); }
      }}>Apply to draft</Button>
    </div>
  );
};

export default ContentManager;
