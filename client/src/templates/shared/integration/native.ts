import type { ContentBlock } from './schema';

/**
 * Native-section declarations for hand-built designs (Cultural, Sports, Portfolio).
 *
 * A design either renders a content group completely (`true`) or shows only the first N items of a list (a number: a news grid
 * of three, a gallery of eight). The items past N are not lost: they become a "More ..." generated section in the design's style,
 * keyed `<group>-more`. Every declaration is measured and verified by rendering the design with sentinel data
 * (server/test/unit/contentIntegration.test.ts), so a declaration can never claim more than the design really shows.
 */
export type NativeSpec = Readonly<Record<string, true | number>>;

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** The items of a list block after the first `shown`, as its own block; null when nothing is left or the block is not a list. */
export function remainderBlock(b: ContentBlock, shown: number, label?: string): ContentBlock | null {
  const more = { key: `${b.key}-more`, label: label || `More ${lower(b.label)}`, eyebrow: undefined, intro: undefined, minor: true } as const;
  switch (b.kind) {
    case 'cards': case 'people': case 'timeline': case 'gallery': case 'videos': case 'faq': case 'chips': case 'stats': case 'tiers': {
      const rest = (b.items as unknown[]).slice(shown);
      return rest.length ? ({ ...b, ...more, items: rest } as ContentBlock) : null;
    }
    default:
      return null;
  }
}

/** Blocks to hand to `buildSupplements`: capped native groups are replaced by their remainder (if any). */
export function applyNative(blocks: readonly ContentBlock[], spec: NativeSpec, moreLabels: Readonly<Record<string, string>> = {}): { blocks: ContentBlock[]; native: string[] } {
  const out: ContentBlock[] = [];
  for (const b of blocks) {
    const cap = spec[b.key];
    if (typeof cap === 'number') {
      out.push(b);
      const rest = remainderBlock(b, cap, moreLabels[b.key]);
      if (rest) out.push(rest);
    } else out.push(b);
  }
  return { blocks: out, native: Object.keys(spec) };
}

/** Inserts generated-section nav entries before the design's Contact entry (or at the end). */
export function withSupplementNav<T extends readonly [string, string]>(nav: readonly T[], extra: ReadonlyArray<readonly [string, string]>): T[] {
  if (!extra.length) return [...nav];
  const at = nav.findIndex(([label, id]) => /contact|get in touch|enquir|visit us/i.test(label) || /contact/i.test(id));
  const pos = at < 0 ? nav.length : at;
  return [...nav.slice(0, pos), ...(extra as unknown as T[]), ...nav.slice(pos)];
}

/** Off only while a test measures what a design renders natively (supplements suppressed). */
export const supplementSwitch = { enabled: true };
