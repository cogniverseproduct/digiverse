import React from 'react';
import { LayoutTemplate, Sparkles } from 'lucide-react';

export interface CoverageItem { key: string; label: string }

/**
 * Intake review: how the selected design will show what was entered. `native` groups use the design's own sections; `injected`
 * groups have data but no section in this design, so the engine generates one in the design's style. Computed with the same
 * normaliser, adapter and section list the renderer uses (see templates/shared/integration/coverage.ts), so it cannot disagree
 * with the website.
 */
export const CoverageSummary: React.FC<{ templateName: string; native: CoverageItem[]; injected: CoverageItem[] }> = ({ templateName, native, injected }) => (
  <section className="rounded-2xl border border-dv-line bg-white p-5" data-testid="coverage-summary">
    <h3 className="text-sm font-bold text-dv-ink">How “{templateName}” shows your content</h3>
    {native.length + injected.length === 0 ? (
      <p className="mt-2 text-xs text-dv-muted">Only the opening details and contact block so far.</p>
    ) : (
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-dv-muted"><LayoutTemplate className="h-3.5 w-3.5" />In the design’s own sections</p>
          {native.length ? <ul className="mt-2 flex flex-wrap gap-1.5" data-testid="coverage-native">{native.map((x) => <li key={x.key} className="rounded-full border border-dv-line bg-dv-mist px-2.5 py-1 text-xs font-medium text-dv-ink-2">{x.label}</li>)}</ul> : <p className="mt-2 text-xs text-dv-muted">None yet.</p>}
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-dv-muted"><Sparkles className="h-3.5 w-3.5" />Added in the design’s style</p>
          {injected.length ? <ul className="mt-2 flex flex-wrap gap-1.5" data-testid="coverage-injected">{injected.map((x) => <li key={x.key} className="rounded-full border border-dv-iris-200 bg-dv-iris-50 px-2.5 py-1 text-xs font-medium text-dv-iris-700">{x.label}</li>)}</ul> : <p className="mt-2 text-xs text-dv-muted">Nothing: this design has a place for everything you entered.</p>}
        </div>
      </div>
    )}
  </section>
);
