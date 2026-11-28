import { useMemo } from 'react';
import { buildSupplements, type Supplements } from '../../shared/integration/blocks';
import type { DesignTheme } from '../../shared/integration/theme';
import { applyNative, supplementSwitch } from '../../shared/integration/native';
import { coverageReport } from '../../shared/integration/coverage';
import { SPORTS_NATIVE } from '../sections';
import type { SportsTemplateId } from '../types';
import type { NormalizedSports } from './data';
import { sportsBlocks, SPORTS_MORE } from './integration';

/**
 * Generated sections for one Sports design: every group the design does not render (and the items past its own list lengths),
 * styled with the design's own tokens. The design places `sup.node` before its contact section and adds `sup.nav` to its menu.
 */
export function useSportsSupplements(d: NormalizedSports, id: SportsTemplateId, theme: DesignTheme): Supplements {
  return useMemo(() => {
    const spec = SPORTS_NATIVE[id] || {};
    const { blocks, native } = applyNative(sportsBlocks(d), spec, SPORTS_MORE);
    if (!supplementSwitch.enabled) return { nav: [], node: null, report: coverageReport(blocks, native, d.layout) };
    return buildSupplements(blocks, native, theme, `sp-${id}`, { layout: d.layout });
    // The theme is derived from the design's constants and `d.brand`, so `d` and `id` determine it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, id]);
}
