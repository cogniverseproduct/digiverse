import React, { useMemo, useState } from 'react';
import { Search, X, SearchX, ArrowLeft } from 'lucide-react';
import type { SelectedTemplateMetadata } from '../../../types/admin';
import type { NgoTemplateDefinition } from '../../../templates/ngo/types';
import type { NgoArchetypeId } from '../../../templates/ngo/ids';
import { getNgoTemplatesByArchetype } from '../../../templates/ngo/registry';
import { NgoTemplateCard } from './NgoTemplateCard';
import { NgoDemoModal } from './NgoDemoModal';

export const NGO_ARCHETYPE_LABELS: Record<NgoArchetypeId, string> = {
  grassroots_ngo: 'Grassroots Impact & Community NGO',
  institutional_foundation: 'Institutional Foundation & Trust',
  cause_charity: 'Visual Storytelling & Cause Charity'
};

interface NgoTemplateLibraryProps {
  archetype: NgoArchetypeId;
  /** Template already chosen for the project (marks the card "In use"). */
  selectedTemplateId?: string;
  onSelectTemplate: (template: SelectedTemplateMetadata) => void;
  onBack?: () => void;
  backLabel?: string;
  selectLabel?: string;
}

/** What the project stores about its template. Colours and fonts belong to the template itself, so none are recorded. */
export const buildNgoTemplateMetadata = (t: NgoTemplateDefinition): SelectedTemplateMetadata => ({
  templateId: t.id,
  templateVersion: t.version,
  templateName: t.name,
  websiteCategory: t.archetype,
  selectedAt: new Date().toISOString()
} as SelectedTemplateMetadata);

export const NgoTemplateLibrary: React.FC<NgoTemplateLibraryProps> = ({ archetype, selectedTemplateId, onSelectTemplate, onBack, backLabel = 'Back', selectLabel = 'Select template' }) => {
  const [query, setQuery] = useState('');
  const [previewing, setPreviewing] = useState<NgoTemplateDefinition | null>(null);
  const pool = useMemo(() => getNgoTemplatesByArchetype(archetype), [archetype]);
  const shown = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return pool;
    return pool.filter((t) => [t.name, t.tagline, t.description, t.designStyle, ...t.highlights].some((s) => s.toLowerCase().includes(q)));
  }, [pool, query]);
  const label = NGO_ARCHETYPE_LABELS[archetype];
  const choose = (t: NgoTemplateDefinition) => onSelectTemplate(buildNgoTemplateMetadata(t));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-dv-line pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {onBack && <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-dv-line bg-white px-3 py-1.5 text-xs font-semibold text-dv-ink-2 hover:text-dv-ink"><ArrowLeft className="h-3.5 w-3.5" />{backLabel}</button>}
          <h1 className="text-2xl font-extrabold tracking-tight text-dv-ink sm:text-3xl">{label} templates</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-dv-muted">
            {pool.length} original {pool.length === 1 ? 'design' : 'designs'} made for {label.toLowerCase()} websites. Open a live preview on desktop, tablet and mobile, then select one. The sample content you see is fictional; your client’s details replace it, and anything a design has no section for is added in that design’s style.
          </p>
        </div>
        {pool.length > 1 && (
          <div className="relative w-full sm:w-72">
            <Search aria-hidden className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dv-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search templates" aria-label="Search templates" className="w-full rounded-xl border border-dv-line bg-white py-2.5 pl-10 pr-9 text-sm focus:border-dv-iris-500 focus:outline-none" />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-dv-muted hover:text-dv-ink"><X className="h-3.5 w-3.5" /></button>}
          </div>
        )}
      </header>

      {pool.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dv-line bg-white py-16 text-center text-sm text-dv-muted">No templates are available for this website type yet.</div>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-dv-line bg-white py-16 text-center">
          <SearchX className="h-8 w-8 text-dv-muted" />
          <p className="text-sm font-semibold text-dv-ink">No templates match this search</p>
          <button type="button" onClick={() => setQuery('')} className="rounded-xl bg-dv-iris-600 px-4 py-2 text-xs font-bold text-white hover:bg-dv-iris-500">Clear search</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((t) => <NgoTemplateCard key={t.id} template={t} isSelected={selectedTemplateId === t.id} selectLabel={selectLabel} onPreview={setPreviewing} onSelect={choose} />)}
        </div>
      )}

      <NgoDemoModal template={previewing} onClose={() => setPreviewing(null)} onSelectTemplate={choose} isSelected={previewing ? selectedTemplateId === previewing.id : false} />
    </div>
  );
};
