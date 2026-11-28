import type { ContentBlock } from '../../../templates/shared/integration/schema';
import { coverageReport } from '../../../templates/shared/integration/coverage';
import type { CoverageItem } from '../CoverageSummary';

/**
 * Native vs generated sections for the intake review (Cultural, Sports, Portfolio), from the same blocks and native list the design
 * uses. Detail sections (no menu entry of their own) are left out of the summary to keep it readable.
 */
export function coverageItems(blocks: readonly ContentBlock[], native: readonly string[]): { native: CoverageItem[]; injected: CoverageItem[] } {
  const r = coverageReport(blocks, native);
  const byKey = new Map(blocks.map((b) => [b.key, b]));
  const item = (k: string) => ({ key: k, label: byKey.get(k)?.label || k });
  return { native: r.native.map(item), injected: r.injected.filter((k) => !byKey.get(k)?.minor).map(item) };
}
