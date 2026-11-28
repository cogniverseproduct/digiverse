import React, { Suspense, lazy } from 'react';
import type { NgoArchetypeId, NgoTemplateId, NgoTemplateProps } from './types';
import { ALL_NGO_TEMPLATE_IDS, archetypeOfNgoTemplate, resolveNgoTemplateId } from './ids';

type TemplateComponent = React.ComponentType<NgoTemplateProps>;

// Every design is code-split: a published site only downloads the one template it uses.
// Files live in ./designs/<folder>/<PascalCaseId>.tsx and export a component with the same name.
const LOADERS = import.meta.glob<Record<string, TemplateComponent>>('./designs/*/*.tsx');

export const pascal = (id: string) => id.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
export const NGO_DESIGN_FOLDER: Record<NgoArchetypeId, string> = { grassroots_ngo: 'grassroots', institutional_foundation: 'institutional', cause_charity: 'cause' };

const CACHE = new Map<string, React.LazyExoticComponent<TemplateComponent>>();
function componentFor(id: NgoTemplateId): React.LazyExoticComponent<TemplateComponent> | null {
  const cat = archetypeOfNgoTemplate(id);
  if (!cat) return null;
  const loader = LOADERS[`./designs/${NGO_DESIGN_FOLDER[cat]}/${pascal(id)}.tsx`];
  if (!loader) return null;
  let C = CACHE.get(id);
  if (!C) {
    C = lazy(() => loader().then((m) => ({ default: m[pascal(id)] || (Object.values(m).find((v) => typeof v === 'function') as TemplateComponent) })));
    CACHE.set(id, C);
  }
  return C;
}

/** The template a project uses: its recorded selection, with a retired first-library id mapped to its replacement. */
export function resolveNgoTemplateForProject(props: Pick<NgoTemplateProps, 'requirements' | 'website'>): NgoTemplateId | undefined {
  return resolveNgoTemplateId(props.website?.selectedTemplate?.templateId || props.requirements?.selectedTemplate?.templateId);
}

const Loading = () => <div className="min-h-[60vh]" aria-busy="true" aria-live="polite" />;

/**
 * Renders the Social & NGO template a project selected. An unknown id is shown as a visible "not available" state; a project is never
 * silently given a different design (retired ids resolve to their documented replacement).
 */
export const NgoTemplateDispatcher: React.FC<NgoTemplateProps & { templateId?: string | null }> = ({ templateId, ...props }) => {
  const id = resolveNgoTemplateId(templateId) || (templateId ? undefined : resolveNgoTemplateForProject(props));
  const C = id ? componentFor(id) : null;
  if (!id || !C) {
    return (
      <div role="alert" className="mx-auto max-w-xl p-10 text-center text-sm">
        <p className="font-semibold">This website design is not available.</p>
        <p className="mt-1 opacity-70">Design “{String(templateId || 'none')}” could not be loaded. Pick one of the {ALL_NGO_TEMPLATE_IDS.length} designs in the template library.</p>
      </div>
    );
  }
  return (
    <Suspense fallback={<Loading />}>
      <C {...props} />
    </Suspense>
  );
};

export default NgoTemplateDispatcher;
