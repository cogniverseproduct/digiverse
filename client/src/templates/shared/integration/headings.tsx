import React from 'react';
import { SpReveal as Reveal } from '../../sports/kit/ui';
import type { HeadingRenderer } from './blocks';
import { eyebrowCss, headingCss } from './blocks';
import { tint } from './theme';

/**
 * Heading treatments a design can adopt for all of its sections (its own and generated ones alike). Every treatment renders the
 * eyebrow and intro, because both can carry client content.
 */

const Intro: React.FC<{ intro?: string[]; color: string; center?: boolean }> = ({ intro, color, center }) => (
  <>{intro?.map((p, i) => <p key={i} className={`mt-4 max-w-2xl text-lg leading-8 ${center ? 'mx-auto' : ''}`} style={{ color }}>{p}</p>)}</>
);

/** "01 — Speakers" with a running number. */
export const numbered = (sep = '—'): HeadingRenderer => ({ title, eyebrow, intro, id, index, c }) => (
  <Reveal className="max-w-4xl">
    <p className="flex flex-wrap items-baseline gap-3" style={eyebrowCss(c)}>
      <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span><span aria-hidden>{sep}</span>{eyebrow && <span>{eyebrow}</span>}
    </p>
    <h2 id={id} className="mt-3 leading-[1.05]" style={headingCss(c)}>{title}</h2>
    <Intro intro={intro} color={tint(c.t.fg, 80)} />
  </Reveal>
);

/** "$ open speakers" in a monospace prompt line above the title. */
export const command = (verb = 'cat'): HeadingRenderer => ({ title, eyebrow, intro, id, c }) => (
  <Reveal className="max-w-4xl">
    <p className="text-sm" style={{ fontFamily: c.s.mono || 'ui-monospace, Menlo, monospace', color: c.t.accent }}>
      <span style={{ color: c.t.primary }}>$</span> {verb} ./{title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}{eyebrow ? <span style={{ color: tint(c.t.fg, 55) }}>{`  # ${eyebrow}`}</span> : null}
    </p>
    <h2 id={id} className="mt-2 leading-[1.05]" style={headingCss(c)}>{title}</h2>
    <Intro intro={intro} color={tint(c.t.fg, 80)} />
  </Reveal>
);

/** Centred title between ornaments ("❦", "✦", "—"). */
export const ornament = (mark = '✦'): HeadingRenderer => ({ title, eyebrow, intro, id, c }) => (
  <Reveal className="mx-auto max-w-3xl text-center">
    {eyebrow && <p style={eyebrowCss(c)}>{eyebrow}</p>}
    <h2 id={id} className="mt-2 leading-[1.1]" style={headingCss(c)}>{title}</h2>
    <p aria-hidden className="mt-4 flex items-center justify-center gap-4" style={{ color: c.t.accent }}>
      <span className="h-px w-16" style={{ background: tint(c.t.accent, 70) }} />{mark}<span className="h-px w-16" style={{ background: tint(c.t.accent, 70) }} />
    </p>
    <Intro intro={intro} color={tint(c.t.fg, 80)} center />
  </Reveal>
);

/** Title on a thick rule, label at the far end (newspapers, Swiss grids). */
export const ruled = (weight = 4): HeadingRenderer => ({ title, eyebrow, intro, id, index, c }) => (
  <Reveal>
    <div className="flex items-end justify-between gap-6 pb-3" style={{ borderBottom: `${weight}px solid ${c.t.fg}` }}>
      <h2 id={id} className="leading-[0.95]" style={headingCss(c)}>{title}</h2>
      <span className="shrink-0 pb-1 text-right" style={eyebrowCss(c)}>{eyebrow || String(index + 1).padStart(2, '0')}</span>
    </div>
    <Intro intro={intro} color={tint(c.t.fg, 80)} />
  </Reveal>
);

/** Title set in a filled band (stamps, labels, ribbons). */
export const stamp = (): HeadingRenderer => ({ title, eyebrow, intro, id, c }) => (
  <Reveal className={c.s.align === 'center' ? 'text-center' : ''}>
    {eyebrow && <p style={eyebrowCss(c)}>{eyebrow}</p>}
    <h2 id={id} className="mt-3 inline-block px-4 py-2 leading-none" style={{ ...headingCss(c), background: c.t.primary, color: 'var(--dv-on-primary)', borderRadius: c.s.radius }}>{title}</h2>
    <Intro intro={intro} color={tint(c.t.fg, 80)} center={c.s.align === 'center'} />
  </Reveal>
);

/** Large outlined numeral behind the title. */
export const ghost = (): HeadingRenderer => ({ title, eyebrow, intro, id, index, c }) => (
  <Reveal className="relative">
    <span aria-hidden className="pointer-events-none absolute -top-10 left-0 select-none text-[7rem] leading-none opacity-20" style={{ fontFamily: c.t.head, color: 'transparent', WebkitTextStroke: `2px ${c.t.accent}` }}>{String(index + 1).padStart(2, '0')}</span>
    <div className="relative">
      {eyebrow && <p style={eyebrowCss(c)}>{eyebrow}</p>}
      <h2 id={id} className="mt-2 leading-[1.02]" style={headingCss(c)}>{title}</h2>
      <Intro intro={intro} color={tint(c.t.fg, 80)} />
    </div>
  </Reveal>
);

/** Handwritten-style title with an underline swash. */
export const swash = (): HeadingRenderer => ({ title, eyebrow, intro, id, c }) => (
  <Reveal className={c.s.align === 'center' ? 'text-center' : ''}>
    {eyebrow && <p style={eyebrowCss(c)}>{eyebrow}</p>}
    <h2 id={id} className="relative mt-1 inline-block leading-tight" style={headingCss(c)}>
      {title}
      <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full"><path d="M2 9 C 50 2, 120 2, 198 7" fill="none" stroke={c.t.accent} strokeWidth="3" strokeLinecap="round" /></svg>
    </h2>
    <Intro intro={intro} color={tint(c.t.fg, 80)} center={c.s.align === 'center'} />
  </Reveal>
);
