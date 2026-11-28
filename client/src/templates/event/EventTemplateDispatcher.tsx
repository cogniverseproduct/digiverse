import React, { Suspense, lazy } from 'react';
import type { EventCategoryId, EventTemplateId, EventTemplateProps } from './types';
import { ALL_EVENT_TEMPLATE_IDS, categoryOfEventTemplate, resolveEventTemplateId } from './ids';

type TemplateComponent = React.ComponentType<EventTemplateProps>;

// Every design is code-split: a published site only downloads the one template it uses.
// Files live in ./designs/<folder>/<PascalCaseId>.tsx and export a component with the same name.
const LOADERS = import.meta.glob<Record<string, TemplateComponent>>('./designs/*/*.tsx');

export const pascal = (id: string) => id.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
export const EVENT_DESIGN_FOLDER: Record<EventCategoryId, string> = {
  conference_seminar: 'conference', festival_concert: 'festival', corporate_business: 'corporate', exhibition_trade: 'exhibition',
  wedding_private: 'wedding', award_ceremony: 'awards', launch_reveal: 'launch',
};

const CACHE = new Map<string, React.LazyExoticComponent<TemplateComponent>>();
function componentFor(id: EventTemplateId): React.LazyExoticComponent<TemplateComponent> | null {
  const cat = categoryOfEventTemplate(id);
  if (!cat) return null;
  const loader = LOADERS[`./designs/${EVENT_DESIGN_FOLDER[cat]}/${pascal(id)}.tsx`];
  if (!loader) return null;
  let C = CACHE.get(id);
  if (!C) {
    C = lazy(() => loader().then((m) => ({ default: m[pascal(id)] || (Object.values(m).find((v) => typeof v === 'function') as TemplateComponent) })));
    CACHE.set(id, C);
  }
  return C;
}

/** The template a project uses: its recorded selection, with a retired first-library id mapped to its replacement. */
export function resolveEventTemplateForProject(props: Pick<EventTemplateProps, 'requirements' | 'website'>): EventTemplateId | undefined {
  return resolveEventTemplateId(props.website?.selectedTemplate?.templateId || props.requirements?.selectedTemplate?.templateId);
}

const Loading = () => <div className="min-h-[60vh]" aria-busy="true" aria-live="polite" />;

/**
 * Renders the event template a project selected. An unknown id is shown as a visible "not available" state; a project is never
 * silently given a different design (retired ids resolve to their documented replacement).
 */
export const EventTemplateDispatcher: React.FC<EventTemplateProps & { templateId?: string | null }> = ({ templateId, ...props }) => {
  const id = resolveEventTemplateId(templateId) || (templateId ? undefined : resolveEventTemplateForProject(props));
  const C = id ? componentFor(id) : null;
  if (!id || !C) {
    return (
      <div role="alert" className="mx-auto max-w-xl p-10 text-center text-sm">
        <p className="font-semibold">This website design is not available.</p>
        <p className="mt-1 opacity-70">Design “{String(templateId || 'none')}” could not be loaded. Pick one of the {ALL_EVENT_TEMPLATE_IDS.length} designs in the template library.</p>
      </div>
    );
  }
  return (
    <Suspense fallback={<Loading />}>
      <C {...props} />
    </Suspense>
  );
};

export default EventTemplateDispatcher;
