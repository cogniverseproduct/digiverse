import React, { useMemo } from 'react';
import type { EventTemplateId } from '../ids';
import type { EventTemplateProps } from '../types';
import { EVENT_SECTIONS } from '../sections';
import { normalizeEvent, type EventView } from './data';
import { eventBlocks, EVENT_HIDE } from './integration';
import { hideGroups } from '../../shared/integration/layout';
import { DesignPage, type DesignPageProps } from '../../shared/integration/page';
import type { DesignShape, DesignTheme } from '../../shared/integration/theme';
import { tint } from '../../shared/integration/theme';

export { Cta, sectionId } from '../../shared/integration/page';
export { Reveal, Img, useCountdownParts, initials, ext, scrollToId, gfonts, stack } from '../../shared/kit/ui';
export { art } from '../../shared/kit/art';
export { tint } from '../../shared/integration/theme';
export { numbered, command, ornament, ruled, stamp, ghost, swash } from '../../shared/integration/headings';
export type { EventView };

/** The design's palette and fonts; the client's brand colours replace primary / accent exactly as the design shows them. */
export interface EventPalette { head: string; body: string; bg: string; fg: string; primary: string; accent: string; surface: string; onPrimary?: string }

/** Normalised event view for a design (memoised on the props). */
export const useEventView = (props: EventTemplateProps): EventView => useMemo(() => { const v = normalizeEvent(props); return hideGroups(v, v.layout, EVENT_HIDE); }, [props]);

export const eventTheme = (v: EventView, p: EventPalette, shape: Partial<DesignShape>): DesignTheme => ({
  ...p, primary: v.primary || p.primary, accent: v.accent || p.accent, shape,
});

/** "12–14 June 2027 · 09:00 – 18:00 · GMT": the opening facts every hero shows, joined. */
export const whenLine = (v: EventView) => [v.dateRange, v.timeText, v.timezone].filter(Boolean).join(' · ');

type Rest = Omit<DesignPageProps, 'prefix' | 'blocks' | 'native' | 'contact' | 'name' | 'logo' | 'isDemo' | 'theme'>;

/**
 * Event design shell: the design's own sections (../sections.ts) in its own layouts, every other group the organiser filled in
 * generated in its style, and the contact block. A design supplies hero, theme and layout choices.
 */
export const EventDesign: React.FC<Rest & { id: EventTemplateId; v: EventView; theme: DesignTheme; contactHeading?: string; contactIntro?: string }> = ({ id, v, theme, contactHeading, contactIntro, ...rest }) => {
  const blocks = useMemo(() => eventBlocks(v), [v]);
  return (
    <DesignPage
      {...rest}
      prefix={id}
      theme={theme}
      blocks={blocks}
      layout={v.layout}
      native={EVENT_SECTIONS[id]}
      name={v.name}
      logo={v.logo}
      isDemo={v.isDemo}
      contact={{
        heading: contactHeading || 'Contact', intro: contactIntro,
        name: v.organizer, email: v.email, phone: v.phone, tel: v.tel, social: v.social,
      }}
    />
  );
};

const IMG_RE = /\.(png|jpe?g|webp|gif|svg|avif)(\?|#|$)/i;

/**
 * Floor-plan section body for exhibition designs: the plan itself when the link is an image, otherwise a panel that opens it.
 * Uses the design's own tokens; `pattern` picks the backdrop (blueprint grid, hazard stripes or plain).
 */
export const floorPlanRenderer = (v: EventView, pattern: 'grid' | 'stripes' | 'plain' = 'grid') => (_b: unknown, c: { t: DesignTheme; s: DesignShape }) => {
  const { t, s } = c;
  const url = v.floorPlanUrl;
  if (!url) return null;
  const bg = pattern === 'grid'
    ? { backgroundImage: `linear-gradient(${tint(t.primary, 14)} 1px, transparent 1px), linear-gradient(90deg, ${tint(t.primary, 14)} 1px, transparent 1px)`, backgroundSize: '28px 28px' }
    : pattern === 'stripes' ? { backgroundImage: `repeating-linear-gradient(-45deg, ${tint(t.primary, 16)} 0 14px, transparent 14px 28px)` } : {};
  return (
    <div className="mt-10 overflow-hidden" style={{ borderRadius: s.radius, border: `1px solid ${tint(t.primary, 35)}`, background: t.surface, ...bg }}>
      {IMG_RE.test(url) ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block p-3 md:p-5" aria-label="Open the floor plan full size">
          <img src={url} alt="Floor plan" loading="lazy" className="mx-auto max-h-[70vh] w-auto max-w-full object-contain" style={{ borderRadius: s.radius }} />
        </a>
      ) : (
        <div className="flex flex-col items-start gap-4 p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <p className="max-w-md text-lg" style={{ fontFamily: t.head }}>{[v.venueName, v.cityLine].filter(Boolean).join(' · ') || 'Venue layout'}</p>
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex px-6 py-3 font-semibold" style={{ background: t.primary, color: 'var(--dv-on-primary)', borderRadius: s.radius }}>Open the floor plan</a>
        </div>
      )}
    </div>
  );
};
