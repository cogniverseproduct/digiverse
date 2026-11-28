import React, { useEffect, useId, useRef, useState } from 'react';
import { Menu, Play, X } from 'lucide-react';
import { art, type ArtKind } from './art';
import {
  SocialRow, SpReveal, mailto, mapsUrl, scrollToId, useActiveSection, useCountdown, useSportsFonts,
} from '../../sports/kit/ui';

/**
 * Design-agnostic building blocks for the Event and Social & NGO designs. They carry behaviour and accessibility only; each design
 * supplies its look through class names and styles. Generic behaviours (reveal, scroll-spy, countdown, fonts) are the same ones
 * the Sports and Cultural designs use.
 */
export { SocialRow, SpReveal as Reveal, mailto, mapsUrl, scrollToId, useActiveSection, useCountdown, useSportsFonts as useFonts };

export const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Google Fonts stylesheet URL: `gfonts('Inter:wght@400;700', 'Lora:ital,wght@0,400;1,400')`. */
export const gfonts = (...families: string[]) => `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`;

/** CSS font stack for a Google font name. */
export const stack = (name: string, fallback: 'sans' | 'serif' | 'mono' | 'display' = 'sans') =>
  `'${name}', ${fallback === 'serif' ? 'Georgia, serif' : fallback === 'mono' ? 'ui-monospace, Menlo, monospace' : 'system-ui, sans-serif'}`;

/** <img> that never shows a broken-image icon: abstract artwork in the design's colours when there is no image or it fails. */
export const Img: React.FC<React.ImgHTMLAttributes<HTMLImageElement> & { seed?: string; kind?: ArtKind; colors: string[] }> = ({ src, alt = '', seed = 'img', kind = 'mesh', colors, className, ...rest }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return <img src={failed || !src ? art(kind, seed, colors) : src} alt={alt} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} className={className} {...rest} />;
};

/** Visible only in the template library and the preview route; never on a generated client site. */
export const DemoBadge: React.FC<{ show?: boolean; label: string }> = ({ show, label }) => show ? (
  <div role="note" className="sp-noprint pointer-events-none fixed bottom-3 left-3 z-[60] rounded-full bg-black/80 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white shadow-lg ring-1 ring-white/20">
    {label}
  </div>
) : null;

export interface NavCls { bar: string; inner?: string; link: string; active: string; mobileBtn?: string; mobilePanel: string; cta?: string }

/** Sticky navigation with scroll-spy and an accessible mobile menu. `items` are `[label, sectionId]`. */
export const Nav: React.FC<{ brand: React.ReactNode; items: [string, string][]; cls: NavCls; cta?: [string, string]; ctaHref?: string; style?: React.CSSProperties }> = ({ brand, items, cls, cta, ctaHref, style }) => {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(items.map((i) => i[1]));
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  // When the section links do not fit on one row (many sections, long labels), the row is hidden and the menu button is
  // shown instead, so no link is ever clipped. The row stays in layout (invisible) so it can keep being measured.
  const rowRef = useRef<HTMLUListElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const ul = rowRef.current;
    if (!ul || typeof ResizeObserver === 'undefined') return;
    const check = () => setCompact(ul.clientWidth > 0 && ul.scrollWidth > ul.clientWidth + 1);
    const ro = new ResizeObserver(check);
    ro.observe(ul);
    check();
    document.fonts?.ready.then(check).catch(() => undefined);
    return () => ro.disconnect();
  }, [items.length]);
  const go = (id: string) => { setOpen(false); scrollToId(id); };
  const ctaEl = cta ? (ctaHref
    ? <a href={ctaHref} {...ext} className={`hidden sm:inline-flex ${cls.cta || ''}`}>{cta[0]}</a>
    : <button type="button" onClick={() => go(cta[1])} className={`hidden sm:inline-flex ${cls.cta || ''}`}>{cta[0]}</button>) : null;
  return (
    <header className={cls.bar} style={style}>
      <div className={cls.inner || 'mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3'}>
        {brand}
        {/* One row from lg up; if it would not fit, the menu button takes over (see `compact`). */}
        <nav aria-label="Primary" aria-hidden={compact || undefined} className={`hidden min-w-0 flex-1 lg:block ${compact ? 'invisible' : ''}`}>
          <ul ref={rowRef} className="sp-no-scrollbar flex items-center gap-1 overflow-hidden whitespace-nowrap">
            {items.map(([label, id], i) => (
              <li key={id} className={i === 0 ? 'ml-auto' : undefined}><button type="button" onClick={() => go(id)} aria-current={active === id ? 'true' : undefined} className={`${cls.link} ${active === id ? cls.active : ''}`}>{label}</button></li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {ctaEl}
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${compact ? '' : 'lg:hidden'} ${cls.mobileBtn || 'rounded-md p-2'}`}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className={`max-h-[70vh] overflow-y-auto ${compact ? '' : 'lg:hidden'} ${cls.mobilePanel}`}>
          <ul>{items.map(([label, id]) => <li key={id}><button type="button" onClick={() => go(id)} className="block w-full px-5 py-3 text-left">{label}</button></li>)}</ul>
        </nav>
      )}
    </header>
  );
};

/**
 * Tabs whose panels are all rendered (inactive ones carry `hidden`), so every day of a programme is in the page for search
 * engines, print and assistive technology, and nothing the client entered is missing from the markup.
 */
export const Tabs: React.FC<{ labels: string[]; render: (i: number) => React.ReactNode; cls: { list: string; tab: string; on: string; panel?: string }; label: string; style?: { tab?: React.CSSProperties; on?: React.CSSProperties } }> = ({ labels, render, cls, label, style }) => {
  const [i, setI] = useState(0);
  const uid = useId();
  if (!labels.length) return null;
  return (
    <div>
      {labels.length > 1 && (
        <div role="tablist" aria-label={label} className={cls.list}>
          {labels.map((l, k) => (
            <button key={k} id={`${uid}-t${k}`} role="tab" type="button" aria-selected={k === i} aria-controls={`${uid}-p${k}`} onClick={() => setI(k)} className={`${cls.tab} ${k === i ? cls.on : ''}`} style={k === i ? style?.on : style?.tab}>{l}</button>
          ))}
        </div>
      )}
      {labels.map((_, k) => (
        <div key={k} id={`${uid}-p${k}`} role={labels.length > 1 ? 'tabpanel' : undefined} aria-labelledby={labels.length > 1 ? `${uid}-t${k}` : undefined} hidden={k !== i} className={cls.panel}>{render(k)}</div>
      ))}
    </div>
  );
};

/** Click-to-load videos: nothing is requested from the video host until a visitor presses play. The embed URL is kept on the button. */
export const VideoGrid: React.FC<{ videos: Array<{ embed: string; thumb: string; title: string }>; cls?: { grid?: string; card?: string; title?: string; play?: string; tile?: string }; tileStyle?: React.CSSProperties }> = ({ videos, cls = {}, tileStyle }) => {
  const [playing, setPlaying] = useState<string | null>(null);
  if (!videos.length) return null;
  return (
    <ul className={cls.grid || 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'}>
      {videos.map((v) => (
        <li key={v.embed} className={cls.card || ''}>
          <div className={`relative aspect-video overflow-hidden bg-black ${cls.tile || ''}`} style={tileStyle}>
            {playing === v.embed ? (
              <iframe src={v.embed} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
            ) : (
              <button type="button" data-embed={v.embed} onClick={() => setPlaying(v.embed)} aria-label={`Play ${v.title}`} className="group absolute inset-0 flex h-full w-full items-center justify-center">
                {v.thumb && <img src={v.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80 transition group-hover:opacity-100" />}
                <span className={cls.play || 'relative grid h-14 w-14 place-items-center rounded-full bg-white text-black shadow-lg'}><Play className="ml-0.5 h-6 w-6" /></span>
              </button>
            )}
          </div>
          <p className={cls.title || 'mt-2 text-sm font-medium'}>{v.title}</p>
        </li>
      ))}
    </ul>
  );
};

/** Accordion of questions on native <details>, so answers are in the markup and work without script. */
export const Faq: React.FC<{ items: Array<{ question: string; answer: string; category?: string }>; cls: { list?: string; item: string; q: string; a: string; mark?: string; cat?: string } }> = ({ items, cls }) => (
  <div className={cls.list || ''}>
    {items.map((f, i) => (
      <details key={i} className={`group ${cls.item}`}>
        <summary className={`flex cursor-pointer list-none items-start justify-between gap-4 ${cls.q}`}>
          <span>{f.category && <span className={cls.cat || 'mr-2 text-xs uppercase tracking-widest opacity-60'}>{f.category}</span>}{f.question}</span>
          <span aria-hidden className={`shrink-0 transition group-open:rotate-45 ${cls.mark || ''}`}>+</span>
        </summary>
        <p className={cls.a}>{f.answer}</p>
      </details>
    ))}
  </div>
);

/** Two-digit countdown parts, or null without a real start time / once it has passed. */
export function useCountdownParts(iso: string) {
  const [target] = useState(() => (iso ? new Date(iso) : null));
  const c = useCountdown(target && !Number.isNaN(target.getTime()) ? target : null);
  if (!c || c.done) return null;
  const p = (n: number) => String(n).padStart(2, '0');
  return [[p(c.d), 'Days'], [p(c.h), 'Hours'], [p(c.m), 'Minutes'], [p(c.s), 'Seconds']] as [string, string][];
}

/** Monogram from a name ("Beacon Dev Summit" → "BDS"), used when the client has no logo. */
export const initials = (name: string, max = 3) => name.split(/[\s&/+-]+/).filter((w) => /^[\p{L}\p{N}]/u.test(w)).slice(0, max).map((w) => Array.from(w)[0]).join('').toUpperCase();
