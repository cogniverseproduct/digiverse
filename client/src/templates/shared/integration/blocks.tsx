import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { SpReveal as Reveal } from '../../sports/kit/ui';
import { Tabs } from '../kit/ui';
import type { BlockItem, BlockLink, ContentBlock, BlockScheduleRow } from './schema';
import { coverageReport, missingBlocks, supplementId } from './coverage';
import { orderBlocks, visibleBlocks, type ContentLayout } from './layout';
import type { DesignShape, DesignTheme } from './theme';
import { shapeOf, themeVars, tint } from './theme';

/**
 * Dynamic Component Generation and Template-Aware Section Injection.
 *
 * One renderer per block kind, each with a few layout variants. A design picks variants for its own (native) sections; generated
 * sections use the defaults. Layout is responsive (Tailwind grid utilities); every colour, font, radius and rhythm comes from the
 * design's own tokens (theme.ts), so a generated section reads as part of the selected template. Every variant renders every
 * field of every item: variants change the arrangement, never the content. Text is rendered as text (React escapes it) and
 * links are the already-sanitised http(s) URLs from the engine's normaliser.
 */

export type Ctx = { t: DesignTheme; s: DesignShape };

/** The layouts a design can choose per block kind. */
export interface BlockVariants {
  people?: 'cards' | 'portrait' | 'list' | 'poster' | 'index' | 'round';
  schedule?: 'list' | 'tabs' | 'log' | 'timeline' | 'table';
  tiers?: 'cards' | 'stubs' | 'table';
  logos?: 'wall' | 'roll';
  gallery?: 'grid' | 'masonry' | 'mosaic' | 'strip';
  faq?: 'accordion' | 'columns';
  cards?: 'grid' | 'list' | 'numbered' | 'bento' | 'directory';
  prose?: 'split' | 'lead' | 'columns';
  stats?: 'cards' | 'big';
  videos?: 'grid' | 'feature';
  timeline?: 'line' | 'alternate';
  facts?: 'cards' | 'table';
}
export type Variant = string | undefined;

/** A design's own heading treatment, shared by its native and generated sections. */
export type HeadingRenderer = (p: { title: string; eyebrow?: string; intro?: string[]; id: string; index: number; c: Ctx }) => React.ReactNode;

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function cardStyle({ t, s }: Ctx): React.CSSProperties {
  const base: React.CSSProperties = { borderRadius: s.card === 'ruled' ? 0 : s.radius };
  switch (s.card) {
    case 'outline': return { ...base, border: `1px solid ${tint(t.fg, 18)}`, padding: '1.25rem' };
    case 'raised': return { ...base, background: t.surface, boxShadow: `0 10px 30px -12px ${tint(t.fg, 35)}`, padding: '1.25rem' };
    case 'filled': return { ...base, background: t.surface, padding: '1.25rem' };
    case 'ruled': return { ...base, borderTop: `2px solid ${t.fg}`, paddingTop: '1rem' };
    default: return base;
  }
}

export const ruleCss = (rule: DesignShape['rule'], fg: string): React.CSSProperties => {
  switch (rule) {
    case 'hairline': return { borderTop: `1px solid ${tint(fg, 20)}` };
    case 'thick': return { borderTop: `4px solid ${fg}` };
    case 'double': return { borderTop: `4px double ${tint(fg, 45)}` };
    case 'dashed': return { borderTop: `1px dashed ${tint(fg, 35)}` };
    default: return {};
  }
};

export const headingCss = ({ t, s }: Ctx): React.CSSProperties => ({
  fontFamily: t.head, fontWeight: s.headingWeight, letterSpacing: s.headingTracking, textTransform: s.headingCase,
  fontSize: `clamp(${Math.max(1.6, s.headingSize * 0.62).toFixed(2)}rem, 4.2vw, ${s.headingSize}rem)`, color: t.fg,
});

export const eyebrowCss = ({ t, s }: Ctx): React.CSSProperties => (s.eyebrow === 'italic'
  ? { fontStyle: 'italic', fontFamily: t.head, fontSize: '1.05rem', color: t.accent }
  : s.eyebrow === 'mono'
    ? { fontFamily: s.mono || 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.75rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: t.accent }
    : { fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: t.accent });

export const Heading: React.FC<{ c: Ctx; eyebrow?: string; title: string; intro?: string[]; hid?: string }> = ({ c, eyebrow, title, intro, hid }) => {
  const { t, s } = c;
  const center = s.align === 'center';
  return (
    <Reveal className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {/* An eyebrow can carry client content (a couple's names), so it is always shown; `none` only means "no decorative eyebrow". */}
      {eyebrow && <p style={eyebrowCss(c)}>{eyebrow}</p>}
      <h2 id={hid} className="mt-2 leading-[1.08]" style={headingCss(c)}>{title}</h2>
      {s.accentBar && <span aria-hidden className={`mt-4 block h-1 w-14 ${center ? 'mx-auto' : ''}`} style={{ background: t.accent, borderRadius: s.radius }} />}
      {intro?.map((p, i) => <p key={i} className="mt-4 text-lg leading-8" style={{ color: tint(t.fg, 80) }}>{p}</p>)}
    </Reveal>
  );
};

export const Links: React.FC<{ c: Ctx; links?: BlockLink[]; primary?: boolean }> = ({ c: { t, s }, links, primary }) => (links && links.length ? (
  <div className="mt-4 flex flex-wrap gap-2">
    {links.map((l) => (
      <a key={l.url + l.label} href={l.url} {...ext} className="inline-flex items-center px-4 py-2 text-sm font-semibold underline-offset-4 hover:underline"
        style={primary ? { background: t.primary, color: 'var(--dv-on-primary)', borderRadius: s.radius } : { border: `1px solid ${tint(t.fg, 30)}`, borderRadius: s.radius, color: t.fg }}>
        {l.label}
      </a>
    ))}
  </div>
) : null);

const Badge: React.FC<{ c: Ctx; children: React.ReactNode; className?: string }> = ({ c: { t, s }, children, className = '' }) => (
  <span className={`inline-block px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${className}`} style={{ background: t.accent, color: t.bg, borderRadius: s.radius }}>{children}</span>
);

/** Everything about an item except its image and title, so variants can place those freely. */
const ItemDetails: React.FC<{ c: Ctx; it: BlockItem; noMeta?: boolean; noSubtitle?: boolean }> = ({ c, it, noMeta, noSubtitle }) => {
  const { t, s } = c;
  return (
    <>
      {!noSubtitle && it.subtitle && <p className="mt-1 text-sm font-medium" style={{ color: t.primary }}>{it.subtitle}</p>}
      {!noMeta && it.meta && <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: tint(t.fg, 65) }}>{it.meta}</p>}
      {it.text && <p className="mt-3 leading-7" style={{ color: tint(t.fg, 82) }}>{it.text}</p>}
      {it.more && <p className="mt-2 leading-7" style={{ color: tint(t.fg, 78) }}>{it.more}</p>}
      {it.quote && <blockquote className="mt-3 border-l-2 pl-3 italic leading-7" style={{ borderColor: t.accent, fontFamily: t.head }}>“{it.quote}”</blockquote>}
      {it.list && it.list.length > 0 && <ul className="mt-3 space-y-1.5 text-sm">{it.list.map((x, i) => <li key={i} className="flex gap-2"><span aria-hidden style={{ color: t.accent }}>—</span><span>{x}</span></li>)}</ul>}
      {it.children && it.children.length > 0 && (
        <ul className="mt-4 space-y-3">
          {it.children.map((ch, i) => (
            <li key={i} className="flex items-center gap-3">
              {ch.image && <img src={ch.image} alt="" loading="lazy" className="h-12 w-12 shrink-0 object-cover" style={{ borderRadius: s.radius }} />}
              <span className="min-w-0">
                <span className="block font-semibold">{ch.title}{ch.badge && <Badge c={c} className="ml-2">{ch.badge}</Badge>}</span>
                {ch.subtitle && <span className="block text-sm" style={{ color: tint(t.fg, 70) }}>{ch.subtitle}</span>}
                {ch.text && <span className="block text-sm" style={{ color: tint(t.fg, 75) }}>{ch.text}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Links c={c} links={it.links} />
    </>
  );
};

const Title: React.FC<{ c: Ctx; children: React.ReactNode; size?: string }> = ({ c: { t, s }, children, size = 'text-xl' }) => (
  <h3 className={`${size} leading-snug`} style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800), color: t.fg }}>{children}</h3>
);

export const ItemBody: React.FC<{ c: Ctx; it: BlockItem; portrait?: boolean }> = ({ c, it, portrait }) => {
  const { t, s } = c;
  return (
    <>
      {it.image && <img src={it.image} alt="" loading="lazy" decoding="async" className={`mb-4 w-full object-cover ${portrait ? 'aspect-square' : 'aspect-[16/10]'}`} style={{ borderRadius: s.card === 'ruled' ? 0 : s.radius }} />}
      {it.badge && <Badge c={c} className="mb-2">{it.badge}</Badge>}
      {it.meta && <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: tint(t.fg, 65) }}>{it.meta}</p>}
      <Title c={c}>{it.title}</Title>
      <ItemDetails c={c} it={it} noMeta />
    </>
  );
};

const VideoTile: React.FC<{ c: Ctx; v: { embed: string; thumb: string; title: string } }> = ({ c: { t, s }, v }) => {
  const [on, setOn] = useState(false);
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden" style={{ borderRadius: s.radius, background: '#000' }}>
        {on ? (
          <iframe src={v.embed} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
        ) : (
          <button type="button" data-embed={v.embed} onClick={() => setOn(true)} aria-label={`Play ${v.title}`} className="group absolute inset-0 flex h-full w-full items-center justify-center" style={{ background: v.thumb ? undefined : `linear-gradient(135deg, ${t.primary}, ${t.accent})` }}>
            {v.thumb && <img src={v.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-85 transition group-hover:opacity-100" />}
            <span className="relative grid h-14 w-14 place-items-center rounded-full shadow-lg" style={{ background: t.bg, color: t.fg }}><Play className="ml-0.5 h-6 w-6" /></span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-sm font-medium">{v.title}</figcaption>
    </figure>
  );
};

/** How many pictures a gallery shows before "Show more" (large Drive folders stay fast; every picture stays reachable). */
export const GALLERY_PAGE = 24;

export const GalleryBody: React.FC<{ c: Ctx; items: ReadonlyArray<{ url: string; caption: string }>; variant: Variant }> = ({ c, items, variant }) => {
  const { t, s } = c;
  const [limit, setLimit] = useState(GALLERY_PAGE);
  const shown = items.slice(0, limit);
  const rest = items.length - shown.length;
  const fig = (p: { url: string; caption: string }, cls: string, i: number) => (
    <figure key={p.url + i} className="break-inside-avoid">
      <a href={p.url} {...ext} className="block overflow-hidden" style={{ borderRadius: s.radius }}>
        <img src={p.url} alt={p.caption} loading="lazy" decoding="async" className={`w-full object-cover transition duration-500 hover:scale-[1.03] ${cls}`} />
      </a>
      {p.caption && <figcaption className="mt-1.5 text-sm" style={{ color: tint(t.fg, 70) }}>{p.caption}</figcaption>}
    </figure>
  );
  const grid = variant === 'masonry'
    ? <div className="mt-10 columns-2 gap-3 space-y-3 md:columns-3">{shown.map((p, i) => fig(p, i % 3 === 0 ? 'aspect-[3/4]' : i % 3 === 1 ? 'aspect-square' : 'aspect-[4/3]', i))}</div>
    : variant === 'mosaic'
      ? <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">{shown.map((p, i) => <div key={i} className={i % 7 === 0 ? 'col-span-2 row-span-2' : ''}>{fig(p, 'aspect-square', i)}</div>)}</div>
      : variant === 'strip'
        ? <div className="mt-10 flex snap-x gap-4 overflow-x-auto pb-4">{shown.map((p, i) => <div key={i} className="w-[75%] shrink-0 snap-start sm:w-[40%] lg:w-[30%]">{fig(p, 'aspect-[4/5]', i)}</div>)}</div>
        : <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">{shown.map((p, i) => <li key={p.url + i}>{fig(p, i % 5 === 0 ? 'aspect-[4/5]' : 'aspect-square', i)}</li>)}</ul>;
  return (
    <>
      {grid}
      {rest > 0 && (
        <div className="mt-8 flex justify-center">
          <button type="button" data-dv-more="" onClick={() => setLimit((n) => n + GALLERY_PAGE)} className="px-5 py-2.5 text-sm font-semibold transition hover:opacity-85" style={{ border: `1px solid ${tint(t.fg, 30)}`, borderRadius: s.radius }}>
            Show more ({rest})
          </button>
        </div>
      )}
    </>
  );
};

const Tags: React.FC<{ c: Ctx; tags?: string[] }> = ({ c: { t, s }, tags }) => (tags && tags.length ? (
  <p className="mt-1 flex flex-wrap gap-1.5">{tags.map((g) => <span key={g} className="px-2 py-0.5 text-[11px]" style={{ border: `1px solid ${tint(t.fg, 25)}`, borderRadius: s.radius }}>{g}</span>)}</p>
) : null);

const RowText: React.FC<{ c: Ctx; r: BlockScheduleRow }> = ({ c, r }) => (
  <>
    {r.meta && <p className="text-sm" style={{ color: tint(c.t.fg, 70) }}>{r.meta}</p>}
    {r.text && <p className="mt-1 text-sm leading-6" style={{ color: tint(c.t.fg, 80) }}>{r.text}</p>}
    <Tags c={c} tags={r.tags} />
  </>
);

const ScheduleRows: React.FC<{ c: Ctx; rows: BlockScheduleRow[]; variant: Variant }> = ({ c, rows, variant }) => {
  const { t, s } = c;
  if (variant === 'log') {
    return (
      <ol className="space-y-3 text-sm" style={{ fontFamily: s.mono || 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
        {rows.map((r, i) => (
          <li key={i} className="grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-4">
            <span style={{ color: t.accent }}>[{r.time}]</span>
            <div style={{ fontFamily: t.body }}><p className="font-semibold" style={{ color: t.fg }}>{r.title}</p><RowText c={c} r={r} /></div>
          </li>
        ))}
      </ol>
    );
  }
  if (variant === 'timeline') {
    return (
      <ol className="space-y-6 border-l-2 pl-6" style={{ borderColor: tint(t.primary, 50) }}>
        {rows.map((r, i) => (
          <li key={i} className="relative">
            <span aria-hidden className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full" style={{ background: t.primary, boxShadow: `0 0 0 4px ${t.bg}` }} />
            <p className="text-sm font-semibold tabular-nums" style={{ color: t.accent }}>{r.time}</p>
            <p className="mt-0.5 text-lg font-semibold" style={{ fontFamily: t.head }}>{r.title}</p>
            <RowText c={c} r={r} />
          </li>
        ))}
      </ol>
    );
  }
  if (variant === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead><tr style={{ borderBottom: `2px solid ${t.fg}` }}><th scope="col" className="py-2 pr-4 text-xs font-bold uppercase tracking-widest">Time</th><th scope="col" className="py-2 pr-4 text-xs font-bold uppercase tracking-widest">Session</th><th scope="col" className="py-2 text-xs font-bold uppercase tracking-widest">Details</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="align-top" style={{ borderBottom: `1px solid ${tint(t.fg, 15)}` }}>
                <td className="whitespace-nowrap py-3 pr-4 font-semibold tabular-nums" style={{ color: t.primary }}>{r.time}</td>
                <td className="py-3 pr-4 font-semibold">{r.title}<Tags c={c} tags={r.tags} /></td>
                <td className="py-3 text-sm" style={{ color: tint(t.fg, 75) }}>{r.meta && <p>{r.meta}</p>}{r.text && <p className="mt-1 leading-6">{r.text}</p>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <ol style={{ borderTop: `1px solid ${tint(t.fg, 18)}` }}>
      {rows.map((r, i) => (
        <li key={i} className="grid gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-6" style={{ borderBottom: `1px solid ${tint(t.fg, 12)}` }}>
          <span className="font-semibold tabular-nums" style={{ color: t.accent }}>{r.time}</span>
          <div><p className="font-semibold">{r.title}</p><RowText c={c} r={r} /></div>
        </li>
      ))}
    </ol>
  );
};

const Stub: React.FC<{ c: Ctx; p: Extract<ContentBlock, { kind: 'tiers' }>['items'][number] }> = ({ c, p }) => {
  const { t, s } = c;
  return (
    <>
      {p.available === false ? <span className="text-sm font-semibold" style={{ color: tint(t.fg, 60) }}>Sold out</span>
        : p.url ? <a href={p.url} {...ext} className="inline-flex px-5 py-2.5 text-sm font-bold" style={{ background: t.primary, color: 'var(--dv-on-primary)', borderRadius: s.radius }}>{p.urlLabel || 'Book'}</a> : null}
    </>
  );
};

const Features: React.FC<{ c: Ctx; f: string[] }> = ({ c, f }) => (f.length ? <ul className="mt-4 space-y-1.5 text-sm">{f.map((x) => <li key={x} className="flex gap-2"><span aria-hidden style={{ color: c.t.accent }}>✓</span>{x}</li>)}</ul> : null);

/**
 * A searchable directory (exhibitors, employers, stands). Filtering only toggles `hidden`, so every entry stays in the markup
 * (search engines, print, assistive technology) and nothing the client entered is ever dropped.
 */
const Directory: React.FC<{ c: Ctx; items: BlockItem[]; label: string }> = ({ c, items, label }) => {
  const { t, s } = c;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const cats = Array.from(new Set(items.map((it) => it.meta).filter((x): x is string => !!x)));
  const hay = (it: BlockItem) => [it.title, it.meta, it.subtitle, it.text, ...(it.list || [])].filter(Boolean).join(' ').toLowerCase();
  const show = (it: BlockItem) => (!cat || it.meta === cat) && (!q.trim() || hay(it).includes(q.trim().toLowerCase()));
  const shown = items.filter(show).length;
  const chip = (on: boolean): React.CSSProperties => ({ borderRadius: s.radius, border: `1px solid ${on ? t.primary : tint(t.fg, 25)}`, background: on ? t.primary : 'transparent', color: on ? 'var(--dv-on-primary)' : t.fg });
  return (
    <div className="mt-10">
      {items.length > 3 && (
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${label.toLowerCase()}`} aria-label={`Search ${label.toLowerCase()}`}
            className="w-full px-4 py-2.5 text-sm outline-none focus-visible:ring-2 md:max-w-xs" style={{ borderRadius: s.radius, border: `1px solid ${tint(t.fg, 25)}`, background: t.surface, color: t.fg }} />
          {cats.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {['', ...cats].map((x) => <button key={x || 'all'} type="button" aria-pressed={cat === x} onClick={() => setCat(x)} className="px-3 py-1.5 text-xs font-semibold" style={chip(cat === x)}>{x || 'All'}</button>)}
            </div>
          )}
          <p className="text-xs md:ml-auto" style={{ color: tint(t.fg, 60) }} aria-live="polite">{shown} of {items.length}</p>
        </div>
      )}
      <ul style={{ borderTop: `1px solid ${tint(t.fg, 18)}` }}>
        {items.map((it, i) => (
          <li key={i} hidden={!show(it)} className="grid gap-4 py-5 sm:grid-cols-[4rem_minmax(0,1fr)] md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.3fr)] md:gap-8" style={{ borderBottom: `1px solid ${tint(t.fg, 18)}` }}>
            <div className="grid h-16 w-16 place-items-center overflow-hidden" style={{ borderRadius: s.radius, background: t.surface }}>
              {it.image ? <img src={it.image} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span aria-hidden className="text-xl" style={{ fontFamily: t.head, color: t.primary }}>{Array.from(it.title)[0]}</span>}
            </div>
            <div>
              {it.badge && <Badge c={c} className="mb-2">{it.badge}</Badge>}
              <Title c={c} size="text-xl">{it.title}</Title>
              {it.meta && <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: t.accent }}>{it.meta}</p>}
              {it.subtitle && <p className="mt-1 text-sm font-semibold" style={{ color: t.primary }}>{it.subtitle}</p>}
            </div>
            <div className="sm:col-start-2 md:col-start-auto"><ItemDetails c={c} it={it} noMeta noSubtitle /></div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const BlockBody: React.FC<{ c: Ctx; b: ContentBlock; variant?: Variant }> = ({ c, b, variant }) => {
  const { t, s } = c;
  const grid = 'mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3';
  switch (b.kind) {
    case 'prose':
      if (b.photos && b.photos.length) {
        return (
          <>
            <BlockBody c={c} b={{ ...b, photos: undefined }} variant={variant} />
            <GalleryBody c={c} items={b.photos} variant="grid" />
          </>
        );
      }
      if (variant === 'lead') {
        return (
          <div className={`mt-8 max-w-3xl space-y-5 ${s.align === 'center' ? 'mx-auto text-center' : ''}`}>
            {b.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'text-2xl leading-snug' : 'text-lg leading-8'} style={i === 0 ? { fontFamily: t.head } : { color: tint(t.fg, 82) }}>{p}</p>)}
            {b.facts && b.facts.length > 0 && <dl className="flex flex-wrap justify-center gap-x-10 gap-y-3 pt-4">{b.facts.map((f) => <div key={f.label}><dt className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: tint(t.fg, 60) }}>{f.label}</dt><dd className="mt-1">{f.url ? <a href={f.url} {...ext} className="underline underline-offset-4">{f.value}</a> : f.value}</dd></div>)}</dl>}
          </div>
        );
      }
      return (
        <div className={`mt-8 grid gap-10 ${variant === 'columns' ? '' : 'lg:grid-cols-[1.6fr_1fr]'}`}>
          <div className={`text-lg leading-8 ${variant === 'columns' ? 'gap-10 space-y-4 md:columns-2 [&>p]:break-inside-avoid' : 'space-y-4'}`}>{b.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
          {b.facts && b.facts.length > 0 && (
            <dl className="space-y-4" style={cardStyle(c)}>
              {b.facts.map((f) => <div key={f.label}><dt className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: tint(t.fg, 60) }}>{f.label}</dt><dd className="mt-1">{f.url ? <a href={f.url} {...ext} className="underline underline-offset-4">{f.value}</a> : f.value}</dd></div>)}
            </dl>
          )}
        </div>
      );
    case 'timeline':
      if (variant === 'alternate') {
        return (
          <ol className="relative mt-10 space-y-10 md:[--dv-tl-x:50%]" style={{ backgroundImage: `linear-gradient(${tint(t.accent, 60)}, ${tint(t.accent, 60)})`, backgroundSize: '1px 100%', backgroundRepeat: 'no-repeat', backgroundPosition: 'var(--dv-tl-x, 1rem) 0' }}>
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} className={`relative pl-12 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-12' : 'md:pr-12 md:text-right'}`}>
                <span aria-hidden className={`absolute left-2.5 top-1.5 h-3.5 w-3.5 rounded-full ${i % 2 ? 'md:-left-[7px]' : 'md:left-auto md:-right-[7px]'}`} style={{ background: t.accent, boxShadow: `0 0 0 4px ${t.bg}` }} />
                <ItemBody c={c} it={it} />
              </Reveal>
            ))}
          </ol>
        );
      }
      return (
        <ol className="mt-10 space-y-8 border-l-2 pl-6" style={{ borderColor: tint(t.accent, 60) }}>
          {b.items.map((it, i) => (
            <Reveal as="li" key={i} className="relative">
              <span aria-hidden className="absolute -left-[33px] top-1.5 h-4 w-4 rounded-full" style={{ background: t.accent, boxShadow: `0 0 0 4px ${t.bg}` }} />
              <ItemBody c={c} it={it} />
            </Reveal>
          ))}
        </ol>
      );
    case 'cards':
      if (variant === 'directory') return <Directory c={c} items={b.items} label={b.label} />;
      if (variant === 'list') {
        return (
          <ul className="mt-10" style={{ borderTop: `1px solid ${tint(t.fg, 18)}` }}>
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-10" style={{ borderBottom: `1px solid ${tint(t.fg, 18)}` }}>
                <div>
                  {it.badge && <Badge c={c} className="mb-2">{it.badge}</Badge>}
                  {it.meta && <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: tint(t.fg, 65) }}>{it.meta}</p>}
                  <Title c={c} size="text-2xl">{it.title}</Title>
                  {it.subtitle && <p className="mt-1 text-sm font-medium" style={{ color: t.primary }}>{it.subtitle}</p>}
                </div>
                <div>
                  {it.image && <img src={it.image} alt="" loading="lazy" className="mb-4 aspect-[16/9] w-full object-cover" style={{ borderRadius: s.radius }} />}
                  <ItemDetails c={c} it={it} noMeta noSubtitle />
                </div>
              </Reveal>
            ))}
          </ul>
        );
      }
      if (variant === 'numbered') {
        return (
          <ol className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2">
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} className="grid grid-cols-[auto_1fr] gap-5">
                <span aria-hidden className="text-5xl leading-none tabular-nums" style={{ fontFamily: t.head, color: t.accent, fontWeight: s.headingWeight }}>{String(i + 1).padStart(2, '0')}</span>
                <div><ItemBody c={c} it={it} /></div>
              </Reveal>
            ))}
          </ol>
        );
      }
      if (variant === 'bento') {
        return (
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} delay={(i % 3) * 70} className={i === 0 ? 'md:col-span-2 md:row-span-2' : ''} style={{ ...cardStyle(c), background: i === 0 ? t.primary : (cardStyle(c).background as string | undefined) || t.surface, color: i === 0 ? 'var(--dv-on-primary)' : undefined, padding: '1.75rem' }}>
                {it.badge && <p className={`${i === 0 ? 'text-6xl md:text-7xl' : 'text-4xl'} leading-none`} style={{ fontFamily: t.head, fontWeight: s.headingWeight, color: i === 0 ? 'inherit' : t.primary }}>{it.badge}</p>}
                {it.image && <img src={it.image} alt="" loading="lazy" className="mt-4 aspect-[16/10] w-full object-cover" style={{ borderRadius: s.radius }} />}
                {it.meta && <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] opacity-70">{it.meta}</p>}
                <h3 className={`${i === 0 ? 'text-3xl' : 'text-xl'} mt-4 leading-snug`} style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800) }}>{it.title}</h3>
                {it.subtitle && <p className="mt-1 text-sm font-medium opacity-80">{it.subtitle}</p>}
                {it.text && <p className="mt-3 leading-7 opacity-85">{it.text}</p>}
                {it.more && <p className="mt-2 leading-7 opacity-80">{it.more}</p>}
                {it.quote && <blockquote className="mt-3 border-l-2 pl-3 italic leading-7" style={{ borderColor: i === 0 ? 'currentColor' : t.accent }}>“{it.quote}”</blockquote>}
                {it.list && it.list.length > 0 && <ul className="mt-3 space-y-1 text-sm opacity-90">{it.list.map((x, k) => <li key={k}>— {x}</li>)}</ul>}
                {it.children && it.children.length > 0 && (
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {it.children.map((ch, k) => (
                      <li key={k} className="flex items-center gap-3">
                        {ch.image && <img src={ch.image} alt="" loading="lazy" className="h-10 w-10 shrink-0 object-cover" style={{ borderRadius: s.radius }} />}
                        <span className="min-w-0"><strong>{ch.title}</strong>{ch.badge ? ` · ${ch.badge}` : ''}{ch.subtitle ? ` — ${ch.subtitle}` : ''}{ch.text && <span className="block opacity-80">{ch.text}</span>}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {it.links && it.links.length > 0 && <p className="mt-4 flex flex-wrap gap-3">{it.links.map((l) => <a key={l.url} href={l.url} {...ext} className="text-sm font-semibold underline underline-offset-4">{l.label}</a>)}</p>}
              </Reveal>
            ))}
          </ul>
        );
      }
      return <ul className={grid}>{b.items.map((it, i) => <Reveal as="li" key={i} delay={(i % 3) * 70} style={cardStyle(c)}><ItemBody c={c} it={it} /></Reveal>)}</ul>;
    case 'people':
      if (variant === 'portrait') {
        return (
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} delay={(i % 3) * 70}>
                <div className="relative overflow-hidden" style={{ borderRadius: s.radius, background: `linear-gradient(160deg, ${t.primary}, ${t.accent})` }}>
                  {it.image ? <img src={it.image} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" /> : <div aria-hidden className="grid aspect-[4/5] place-items-center text-7xl" style={{ fontFamily: t.head, color: 'var(--dv-on-primary)' }}>{Array.from(it.title)[0]}</div>}
                  {it.badge && <Badge c={c} className="absolute left-3 top-3">{it.badge}</Badge>}
                </div>
                <h3 className="mt-4 text-2xl leading-tight" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800) }}>{it.title}</h3>
                <ItemDetails c={c} it={it} />
              </Reveal>
            ))}
          </ul>
        );
      }
      if (variant === 'list' || variant === 'index') {
        return (
          <ol className="mt-10" style={{ borderTop: `1px solid ${tint(t.fg, 20)}` }}>
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} className="grid grid-cols-[auto_1fr] items-start gap-5 py-6" style={{ borderBottom: `1px solid ${tint(t.fg, 20)}` }}>
                {variant === 'index'
                  ? <span aria-hidden className="w-12 text-2xl tabular-nums" style={{ fontFamily: t.head, color: t.accent }}>{String(i + 1).padStart(2, '0')}</span>
                  : it.image ? <img src={it.image} alt="" loading="lazy" className="h-20 w-20 object-cover" style={{ borderRadius: s.radius }} /> : <span aria-hidden className="grid h-20 w-20 place-items-center text-2xl" style={{ background: t.surface, color: t.primary, borderRadius: s.radius, fontFamily: t.head }}>{Array.from(it.title)[0]}</span>}
                <div className="min-w-0">
                  <h3 className="text-2xl leading-tight" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800) }}>{it.title}{it.badge && <Badge c={c} className="ml-3 align-middle">{it.badge}</Badge>}</h3>
                  {variant === 'index' && it.image && <img src={it.image} alt="" loading="lazy" className="mt-3 h-24 w-24 object-cover" style={{ borderRadius: s.radius }} />}
                  <ItemDetails c={c} it={it} />
                </div>
              </Reveal>
            ))}
          </ol>
        );
      }
      if (variant === 'poster') {
        return (
          <ul className="mt-10 flex flex-wrap items-baseline justify-center gap-x-8 gap-y-8 text-center">
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} className={i < 2 ? 'w-full' : 'w-full sm:w-[calc(50%-2rem)] lg:w-[calc(33%-2rem)]'}>
                {it.image && <img src={it.image} alt="" loading="lazy" className={`mx-auto mb-3 object-cover ${i < 2 ? 'h-28 w-28' : 'h-16 w-16'}`} style={{ borderRadius: s.radius }} />}
                <h3 className={`${i === 0 ? 'text-5xl sm:text-7xl' : i === 1 ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'} leading-none`} style={{ fontFamily: t.head, fontWeight: s.headingWeight, textTransform: s.headingCase, color: i === 0 ? t.primary : t.fg }}>{it.title}</h3>
                {it.badge && <Badge c={c} className="mt-2">{it.badge}</Badge>}
                <div className="mx-auto max-w-xl"><ItemDetails c={c} it={it} /></div>
              </Reveal>
            ))}
          </ul>
        );
      }
      if (variant === 'round') {
        return (
          <ul className="mt-10 grid gap-10 text-center sm:grid-cols-2 lg:grid-cols-3">
            {b.items.map((it, i) => (
              <Reveal as="li" key={i} delay={(i % 3) * 70}>
                {it.image ? <img src={it.image} alt="" loading="lazy" className="mx-auto h-36 w-36 rounded-full object-cover" style={{ boxShadow: `0 0 0 6px ${t.surface}, 0 0 0 8px ${tint(t.accent, 60)}` }} /> : <span aria-hidden className="mx-auto grid h-36 w-36 place-items-center rounded-full text-5xl" style={{ background: t.surface, color: t.primary, fontFamily: t.head, boxShadow: `0 0 0 2px ${tint(t.accent, 60)}` }}>{Array.from(it.title)[0]}</span>}
                {it.badge && <Badge c={c} className="mt-4">{it.badge}</Badge>}
                <h3 className="mt-4 text-2xl" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800) }}>{it.title}</h3>
                <ItemDetails c={c} it={it} />
              </Reveal>
            ))}
          </ul>
        );
      }
      return (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {b.items.map((it, i) => <Reveal as="li" key={i} delay={(i % 4) * 60} style={cardStyle(c)}><ItemBody c={c} it={it} portrait /></Reveal>)}
        </ul>
      );
    case 'gallery':
      return <GalleryBody c={c} items={b.items} variant={variant} />;
    case 'videos':
      if (variant === 'feature' && b.items.length > 1) {
        return (
          <div className="mt-10 grid gap-6 lg:grid-cols-[2fr_1fr]">
            <VideoTile c={c} v={b.items[0]} />
            <ul className="grid gap-6">{b.items.slice(1).map((v) => <li key={v.embed}><VideoTile c={c} v={v} /></li>)}</ul>
          </div>
        );
      }
      return <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{b.items.map((v) => <li key={v.embed}><VideoTile c={c} v={v} /></li>)}</ul>;
    case 'logos':
      if (variant === 'roll') {
        return (
          <div className={`mt-10 space-y-8 ${s.align === 'center' ? 'text-center' : ''}`}>
            {b.groups.map((g, gi) => (
              <div key={gi}>
                {g.label && <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.24em]" style={{ color: t.accent }}>{g.label}</h3>}
                <ul className={`flex flex-wrap items-center gap-x-8 gap-y-3 ${s.align === 'center' ? 'justify-center' : ''}`}>
                  {g.items.map((l) => {
                    const inner = l.logo ? <><img src={l.logo} alt={l.name} loading="lazy" className="h-10 max-w-[150px] object-contain" /></> : <span className="text-2xl" style={{ fontFamily: t.head, fontWeight: s.headingWeight }}>{l.name}</span>;
                    return <li key={l.name}>{l.url ? <a href={l.url} {...ext} className="hover:opacity-70">{inner}</a> : inner}{l.text && <span className="block text-xs" style={{ color: tint(t.fg, 70) }}>{l.text}</span>}</li>;
                  })}
                </ul>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="mt-10 space-y-8">
          {b.groups.map((g, gi) => (
            <div key={gi}>
              {g.label && <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 60) }}>{g.label}</h3>}
              <ul className={`flex flex-wrap gap-3 ${s.align === 'center' ? 'justify-center' : ''}`}>
                {g.items.map((l) => {
                  const inner = (
                    <>
                      {l.logo ? <img src={l.logo} alt={l.name} loading="lazy" className="h-10 max-w-[140px] object-contain" /> : null}
                      <span className={l.logo ? 'sr-only' : 'font-semibold'}>{l.name}</span>
                      {l.text && <span className="block text-xs" style={{ color: tint(t.fg, 70) }}>{l.text}</span>}
                    </>
                  );
                  return (
                    <li key={l.name} className="flex min-h-[64px] min-w-[140px] flex-col items-center justify-center px-5 py-3 text-center" style={{ border: `1px solid ${tint(t.fg, 18)}`, borderRadius: s.radius, background: s.card === 'raised' || s.card === 'filled' ? t.surface : undefined }}>
                      {l.url ? <a href={l.url} {...ext} className="flex flex-col items-center">{inner}</a> : inner}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      );
    case 'faq':
      if (variant === 'columns') {
        return (
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {b.items.map((q, i) => (
              <div key={i}>
                <dt className="text-lg font-semibold" style={{ fontFamily: t.head }}>{q.group && <span className="mr-2 text-xs font-bold uppercase tracking-widest" style={{ color: t.accent }}>{q.group}</span>}{q.question}</dt>
                <dd className="mt-2 leading-7" style={{ color: tint(t.fg, 82) }}>{q.answer}</dd>
              </div>
            ))}
          </dl>
        );
      }
      return (
        <div className="mt-8 max-w-3xl divide-y" style={{ borderTop: `1px solid ${tint(t.fg, 18)}`, borderBottom: `1px solid ${tint(t.fg, 18)}`, ...(s.align === 'center' ? { marginInline: 'auto' } : {}) }}>
          {b.items.map((q, i) => (
            <details key={i} className="group py-4" style={{ borderColor: tint(t.fg, 18) }}>
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-semibold" style={{ fontFamily: t.head }}>
                <span>{q.group && <span className="mr-2 text-xs font-bold uppercase tracking-widest" style={{ color: t.accent }}>{q.group}</span>}{q.question}</span>
                <span aria-hidden className="transition group-open:rotate-45" style={{ color: t.accent }}>+</span>
              </summary>
              <p className="mt-3 leading-7" style={{ color: tint(t.fg, 82) }}>{q.answer}</p>
            </details>
          ))}
        </div>
      );
    case 'schedule':
      if (variant === 'tabs') {
        return (
          <div className="mt-10">
            <Tabs
              label={b.label}
              labels={b.days.map((d) => d.label)}
              cls={{ list: 'mb-6 flex flex-wrap gap-2', tab: 'px-4 py-2 text-sm font-semibold transition', on: '' }}
              style={{ tab: { border: `1px solid ${tint(t.fg, 25)}`, borderRadius: s.radius, color: t.fg }, on: { background: t.primary, color: 'var(--dv-on-primary)', border: `1px solid ${t.primary}`, borderRadius: s.radius } }}
              render={(i) => <ScheduleRows c={c} rows={b.days[i].rows} variant="list" />}
            />
          </div>
        );
      }
      return (
        <div className="mt-10 space-y-10">
          {b.days.map((d, di) => (
            <div key={di}>
              <h3 className="mb-4 text-lg" style={{ fontFamily: t.head, fontWeight: s.headingWeight, color: t.primary }}>{d.label}</h3>
              <ScheduleRows c={c} rows={d.rows} variant={variant} />
            </div>
          ))}
        </div>
      );
    case 'tiers':
      if (variant === 'stubs') {
        return (
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {b.items.map((p, i) => (
              <Reveal as="li" key={i} delay={(i % 2) * 80} className="grid grid-cols-[1fr_auto]" style={{ background: t.surface, borderRadius: s.radius }}>
                <div className="p-6">
                  {p.badge && <Badge c={c} className="mb-2">{p.badge}</Badge>}
                  <h3 className="text-2xl" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800), textTransform: s.headingCase }}>{p.name}</h3>
                  {p.text && <p className="mt-2 leading-7" style={{ color: tint(t.fg, 80) }}>{p.text}</p>}
                  <Features c={c} f={p.features} />
                  <div className="mt-5"><Stub c={c} p={p} /></div>
                </div>
                <div className="flex min-w-[110px] items-center justify-center border-l-2 border-dashed px-4 py-6 text-center" style={{ borderColor: tint(t.fg, 35) }}>
                  <p className="text-3xl leading-none [writing-mode:vertical-rl] sm:[writing-mode:horizontal-tb]" style={{ fontFamily: t.head, color: t.primary, fontWeight: s.headingWeight }}>{p.price || '—'}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        );
      }
      if (variant === 'table') {
        return (
          <ul className="mt-10" style={{ borderTop: `2px solid ${t.fg}` }}>
            {b.items.map((p, i) => (
              <li key={i} className="grid gap-4 py-6 md:grid-cols-[1.2fr_2fr_auto] md:items-start" style={{ borderBottom: `1px solid ${tint(t.fg, 20)}` }}>
                <div>
                  <h3 className="text-xl" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800) }}>{p.name}{p.badge && <Badge c={c} className="ml-2 align-middle">{p.badge}</Badge>}</h3>
                  {p.price && <p className="mt-1 text-2xl" style={{ color: t.primary, fontFamily: t.head }}>{p.price}</p>}
                </div>
                <div>{p.text && <p className="leading-7" style={{ color: tint(t.fg, 80) }}>{p.text}</p>}<Features c={c} f={p.features} /></div>
                <div className="md:text-right"><Stub c={c} p={p} /></div>
              </li>
            ))}
          </ul>
        );
      }
      return (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {b.items.map((p, i) => (
            <Reveal as="li" key={i} delay={(i % 3) * 70} className="flex flex-col" style={{ ...cardStyle(c), ...(p.badge ? { outline: `2px solid ${t.accent}`, outlineOffset: '-2px' } : {}) }}>
              {p.badge && <Badge c={c} className="mb-2 self-start">{p.badge}</Badge>}
              <h3 className="text-xl" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 700) }}>{p.name}</h3>
              {p.price && <p className="mt-2 text-3xl font-bold" style={{ color: t.primary, fontFamily: t.head }}>{p.price}</p>}
              {p.text && <p className="mt-2 leading-7" style={{ color: tint(t.fg, 80) }}>{p.text}</p>}
              <Features c={c} f={p.features} />
              <div className="mt-auto pt-5"><Stub c={c} p={p} /></div>
            </Reveal>
          ))}
        </ul>
      );
    case 'facts':
      if (variant === 'table') {
        return (
          <div className="mt-10 space-y-10">
            {b.groups.map((g, gi) => (
              <div key={gi}>
                {g.label && <h3 className="mb-3 text-lg" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 800), color: t.primary }}>{g.label}</h3>}
                <dl style={{ borderTop: `2px solid ${t.fg}` }}>
                  {g.items.map((f, fi) => (
                    <div key={fi} className="grid grid-cols-[minmax(0,40%)_1fr] gap-4 py-3" style={{ borderBottom: `1px solid ${tint(t.fg, 18)}` }}>
                      <dt className="font-semibold">{f.label}</dt>
                      <dd style={{ color: tint(t.fg, 85) }}>{f.url ? <a href={f.url} {...ext} className="underline underline-offset-4">{f.value}</a> : f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className={`mt-10 grid gap-6 ${b.groups.length > 1 ? 'md:grid-cols-2' : 'max-w-3xl'}`}>
          {b.groups.map((g, gi) => (
            <div key={gi} style={cardStyle(c)}>
              {g.label && <h3 className="mb-3 text-lg" style={{ fontFamily: t.head, fontWeight: Math.min(s.headingWeight, 700) }}>{g.label}</h3>}
              <dl className="divide-y" style={{ borderColor: tint(t.fg, 12) }}>
                {g.items.map((f, fi) => (
                  <div key={fi} className="grid grid-cols-[minmax(0,40%)_1fr] gap-4 py-2.5" style={{ borderColor: tint(t.fg, 12) }}>
                    <dt className="text-sm" style={{ color: tint(t.fg, 65) }}>{f.label}</dt>
                    <dd className="font-medium">{f.url ? <a href={f.url} {...ext} className="underline underline-offset-4">{f.value}</a> : f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      );
    case 'stats':
      if (variant === 'big') {
        return (
          <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {b.items.map((x, i) => (
              <li key={i}>
                <p className="text-6xl leading-none md:text-7xl" style={{ fontFamily: t.head, color: t.primary, fontWeight: s.headingWeight }}>{x.value}</p>
                <p className="mt-3 text-lg font-semibold">{x.label}</p>
                {x.text && <p className="mt-1 text-sm" style={{ color: tint(t.fg, 70) }}>{x.text}</p>}
              </li>
            ))}
          </ul>
        );
      }
      return (
        <ul className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {b.items.map((x, i) => (
            <li key={i} style={s.card === 'ruled' ? { borderTop: `2px solid ${t.fg}`, paddingTop: '1rem' } : cardStyle(c)}>
              <p className="text-4xl font-bold leading-none" style={{ fontFamily: t.head, color: t.primary }}>{x.value}</p>
              <p className="mt-2 font-semibold">{x.label}</p>
              {x.text && <p className="mt-1 text-sm" style={{ color: tint(t.fg, 70) }}>{x.text}</p>}
            </li>
          ))}
        </ul>
      );
    case 'chips':
      return (
        <ul className={`mt-8 flex flex-wrap gap-2 ${s.align === 'center' ? 'justify-center' : ''}`}>
          {b.items.map((x) => <li key={x} className="px-4 py-2 font-medium" style={{ border: `1px solid ${tint(t.fg, 25)}`, borderRadius: s.radius }}>{x}</li>)}
        </ul>
      );
    default:
      return null;
  }
};

const variantFor = (variants: BlockVariants | undefined, b: ContentBlock): Variant => (variants as Record<string, string | undefined> | undefined)?.[b.kind];

export interface SectionChrome {
  theme: DesignTheme;
  /** The design's heading treatment; defaults to the shape-driven heading. */
  heading?: HeadingRenderer;
}

/** The section heading + body for one block, used by both native and generated sections. */
export const BlockSection: React.FC<SectionChrome & { block: ContentBlock; id: string; index: number; variant?: Variant; body?: React.ReactNode }> = ({ theme, heading, block, id, index, variant, body }) => {
  const s = shapeOf(theme);
  const c: Ctx = { t: theme, s };
  return (
    <div className="mx-auto px-5" style={{ maxWidth: s.width }}>
      {heading ? heading({ title: block.label, eyebrow: block.eyebrow, intro: block.intro, id: `${id}-h`, index, c }) : <Heading c={c} hid={`${id}-h`} eyebrow={block.eyebrow} title={block.label} intro={block.intro} />}
      {body ?? <BlockBody c={c} b={block} variant={variant} />}
      <div className={s.align === 'center' ? 'flex justify-center' : ''}><Links c={c} links={block.actions} primary /></div>
    </div>
  );
};

/** One generated section, marked `data-dv-supplement` so tests and the review step can tell it from the design's own sections. */
export const SupplementSection: React.FC<SectionChrome & { block: ContentBlock; id: string; band: boolean; index: number }> = ({ block, theme, heading, id, band, index }) => {
  const s = shapeOf(theme);
  return (
    <section
      id={id}
      data-dv-supplement={block.key}
      aria-labelledby={`${id}-h`}
      className="dv-sup scroll-mt-20"
      style={{ ...themeVars(theme), background: band ? theme.surface : theme.bg, color: theme.fg, fontFamily: theme.body, paddingBlock: s.pad, ...ruleCss(s.rule, theme.fg) }}
    >
      <BlockSection theme={theme} heading={heading} block={block} id={id} index={index} />
    </section>
  );
};

export interface Supplements {
  /** Navigation entries for the generated sections, in page order (`[label, id]`, as the designs' Nav expects). */
  nav: [string, string][];
  /** The generated sections, to be placed before the design's contact / footer. */
  node: React.ReactNode;
  /** Which groups are native and which were generated (shown in the intake review, asserted by tests). */
  report: ReturnType<typeof coverageReport>;
}

/**
 * Builds the generated sections for every block the design does not render itself.
 * `native` is the design's declared section list; `prefix` keeps ids unique per design; `startIndex` continues the design's
 * section numbering and band alternation.
 */
export function buildSupplements(blocks: readonly ContentBlock[], native: readonly string[], theme: DesignTheme, prefix: string, opts: { heading?: HeadingRenderer; startIndex?: number; layout?: ContentLayout } = {}): Supplements {
  const missing = orderBlocks(missingBlocks(visibleBlocks(blocks, opts.layout), native), opts.layout?.order);
  const s = shapeOf(theme);
  const start = opts.startIndex ?? 0;
  return {
    nav: missing.filter((b) => !b.minor).map((b) => [b.label, supplementId(prefix, b.key)]),
    node: missing.length ? (
      <div data-dv-supplements={prefix}>
        {missing.map((b, i) => <SupplementSection key={b.key} block={b} theme={theme} heading={opts.heading} id={supplementId(prefix, b.key)} band={s.alternate && (start + i) % 2 === 1} index={start + i} />)}
      </div>
    ) : null,
    report: coverageReport(blocks, native, opts.layout),
  };
}

export { variantFor };
