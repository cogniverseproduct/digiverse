import type React from 'react';

/**
 * Template Design Token Extraction.
 *
 * A design hands the integration engine the same tokens it styles itself with: its font stacks, its palette (with the client's
 * brand colours already applied, exactly as the design applies them) and a few "shape" conventions (corner radius, card style,
 * heading case, section rhythm). Generated sections are styled only through these values, so a Gallery added to a design that
 * has none uses that design's type, colours and spacing rather than a generic look. The registry `tokens` of every template
 * must match what its design passes here (unit tested).
 */

export type CardStyle = 'flat' | 'outline' | 'raised' | 'ruled' | 'filled';
export type RuleStyle = 'none' | 'hairline' | 'thick' | 'double' | 'dashed';

export interface DesignShape {
  /** Corner radius for cards, images and buttons (any CSS length). */
  radius: string;
  card: CardStyle;
  /** Separator drawn between generated sections. */
  rule: RuleStyle;
  headingCase: 'none' | 'uppercase';
  headingTracking: string;
  headingWeight: number;
  /** Heading size in rem at desktop width; it scales down on small screens. */
  headingSize: number;
  /** How the small line above a heading is set. */
  eyebrow: 'caps' | 'italic' | 'mono' | 'none';
  align: 'left' | 'center';
  /** Content width (CSS length). */
  width: string;
  /** Vertical section padding (CSS length). */
  pad: string;
  /** Alternate generated sections on the surface colour (true) or keep one background (false). */
  alternate: boolean;
  /** Draw a short accent bar under headings. */
  accentBar: boolean;
  /** Font stack for eyebrows set in `mono`. */
  mono?: string;
}

export interface DesignTheme {
  /** Font stacks exactly as the design uses them. */
  head: string;
  body: string;
  /** Page background and text colour of the design. */
  bg: string;
  fg: string;
  /** Primary and accent colours after the client's brand override. */
  primary: string;
  accent: string;
  /** Secondary surface used by the design for panels and alternate bands. */
  surface: string;
  /** Text colour on the primary colour (buttons). Defaults to white. */
  onPrimary?: string;
  shape?: Partial<DesignShape>;
}

export const DEFAULT_SHAPE: DesignShape = {
  radius: '12px', card: 'outline', rule: 'none', headingCase: 'none', headingTracking: '-0.01em', headingWeight: 700, headingSize: 2.5,
  eyebrow: 'caps', align: 'left', width: '72rem', pad: '5rem', alternate: true, accentBar: false,
};

export const shapeOf = (t: DesignTheme): DesignShape => ({ ...DEFAULT_SHAPE, ...(t.shape || {}) });

/** A translucent tint of a colour, for lines and muted text. */
export const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;

/** CSS custom properties carried by every generated section's root, so the design's tokens are inspectable and testable. */
export function themeVars(t: DesignTheme): React.CSSProperties {
  const s = shapeOf(t);
  return {
    ['--dv-head' as string]: t.head,
    ['--dv-body' as string]: t.body,
    ['--dv-bg' as string]: t.bg,
    ['--dv-fg' as string]: t.fg,
    ['--dv-primary' as string]: t.primary,
    ['--dv-accent' as string]: t.accent,
    ['--dv-surface' as string]: t.surface,
    ['--dv-on-primary' as string]: t.onPrimary || '#ffffff',
    ['--dv-radius' as string]: s.radius,
    ['--dv-line' as string]: tint(t.fg, 18),
    ['--dv-muted' as string]: tint(t.fg, 70),
  };
}
