import type { ContentBlock } from './schema';
import type { ContentLayout } from './layout';

/**
 * Dynamic Section Detection and Existing Component Mapping.
 *
 * Pure functions (no React) so the intake review step, the unit tests and the renderer agree on exactly the same answer:
 * - available: content groups the client supplied (an adapter only emits a block when its group has data);
 * - native: groups the selected design renders with its own components (declared per template in `<engine>/sections.ts`);
 * - injected: available groups the design has no section for. These are generated in the design's language (blocks.tsx).
 */

export interface CoverageReport {
  /** Groups with data that the design renders itself, in canonical order. */
  native: string[];
  /** Groups with data that are rendered as generated sections, in canonical order. */
  injected: string[];
  /** Groups the design supports that have no data (hidden, nothing invented). */
  empty: string[];
  /** Groups with data that an Admin chose to hide (data kept; un-hiding brings the section back). */
  hidden: string[];
}

/** Blocks the design does not render natively, keeping the adapter's canonical order. */
export function missingBlocks(blocks: readonly ContentBlock[], native: readonly string[]): ContentBlock[] {
  const own = new Set(native);
  return blocks.filter((b) => !own.has(b.key));
}

export function coverageReport(blocks: readonly ContentBlock[], native: readonly string[], layout?: ContentLayout): CoverageReport {
  const own = new Set(native);
  const hide = new Set(layout?.hidden || []);
  const available = new Set(blocks.map((b) => b.key));
  const shown = blocks.filter((b) => !hide.has(b.key));
  return {
    native: shown.filter((b) => own.has(b.key)).map((b) => b.key),
    injected: shown.filter((b) => !own.has(b.key)).map((b) => b.key),
    empty: native.filter((k) => !available.has(k)),
    hidden: blocks.filter((b) => hide.has(b.key)).map((b) => b.key),
  };
}

/** Section id for a generated section. The prefix keeps ids unique when two designs share a page (never in practice, but cheap). */
export const supplementId = (prefix: string, key: string) => `${prefix}-x-${key}`;
