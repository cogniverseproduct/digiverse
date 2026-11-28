import { useMemo } from 'react';
import { buildSupplements, type Supplements } from '../../shared/integration/blocks';
import type { DesignTheme } from '../../shared/integration/theme';
import { applyNative, supplementSwitch } from '../../shared/integration/native';
import { coverageReport } from '../../shared/integration/coverage';
import { CULTURAL_NATIVE } from '../sections';
import type { CulturalTemplateId } from '../types';
import type { NormalizedCultural } from './data';
import { culturalBlocks, CULTURAL_MORE } from './integration';

/**
 * Generated sections for one Cultural design: every group the design does not render (and the items past its own list lengths),
 * styled with the design's own tokens. The design places `sup.node` before its contact section and adds `sup.nav` to its menu.
 */
export function useCulturalSupplements(d: NormalizedCultural, id: CulturalTemplateId, theme: DesignTheme): Supplements {
  return useMemo(() => {
    const spec = CULTURAL_NATIVE[id] || {};
    const { blocks, native } = applyNative(culturalBlocks(d), spec, CULTURAL_MORE);
    if (!supplementSwitch.enabled) return { nav: [], node: null, report: coverageReport(blocks, native, d.layout) };
    return buildSupplements(blocks, native, theme, `cu-${id}`, { layout: d.layout });
    // The theme is derived from the design's constants and `d.brand`, so `d` and `id` determine it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, id]);
}
