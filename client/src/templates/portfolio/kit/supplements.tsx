import { useMemo } from 'react';
import { buildSupplements, type Supplements } from '../../shared/integration/blocks';
import type { DesignTheme } from '../../shared/integration/theme';
import { applyNative, supplementSwitch } from '../../shared/integration/native';
import { coverageReport } from '../../shared/integration/coverage';
import { PORTFOLIO_NATIVE } from '../sections';
import type { PortfolioTemplateId } from '../types';
import type { NormalizedPortfolio } from './data';
import { portfolioBlocks, PORTFOLIO_MORE } from './integration';

/**
 * Generated sections for one Portfolio design: every group the design does not render (and the items past its own list lengths),
 * styled with the design's own tokens. The design places `sup.node` before its contact section and adds `sup.nav` to its menu.
 */
export function usePortfolioSupplements(d: NormalizedPortfolio, id: PortfolioTemplateId, theme: DesignTheme): Supplements {
  return useMemo(() => {
    const spec = PORTFOLIO_NATIVE[id] || {};
    const { blocks, native } = applyNative(portfolioBlocks(d), spec, PORTFOLIO_MORE);
    if (!supplementSwitch.enabled) return { nav: [], node: null, report: coverageReport(blocks, native, d.layout) };
    return buildSupplements(blocks, native, theme, `pf-${id}`, { layout: d.layout });
    // The theme is derived from the design's constants (and, in a design with a light/dark switch, that switch), so `d`, `id`
    // and the serialised theme determine it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, id, JSON.stringify(theme)]);
}
