import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, ruled, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Playfair Display:ital,wght@0,500;0,700;0,900;1,500', 'Lato:wght@400;700');
const P = { head: stack('Playfair Display', 'serif'), body: stack('Lato'), bg: '#FFFFFF', fg: '#0F1E33', primary: '#0F2A4A', accent: '#C8A24A', surface: '#F3F0E8' };

/** Leadership Forum: a business-magazine layout. Serif masthead, cover-story hero, large portraits, a two-column agenda. */
export const LeadershipForum: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 700, headingSize: 2.8, headingTracking: '-0.01em', eyebrow: 'italic', alternate: true, pad: '5rem' });
  const id = 'leadership-forum';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ruled(2)}
      variants={{ people: 'portrait', schedule: 'timeline', faq: 'columns', logos: 'roll', cards: 'list', prose: 'lead' }}
      nav={{ cls: { link: 'px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] opacity-70 hover:opacity-100', active: '!opacity-100', cta: 'border-b-2 border-current px-1 py-1 text-xs font-bold uppercase tracking-[0.2em]' }, cta: v.bookingUrl ? ['Register', ''] : undefined, ctaHref: v.bookingUrl || undefined }}
      contactVariant="card" contactHeading="Enquiries"
      hero={(
        <header className="px-5 pb-16 pt-10">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-4 pb-4" style={{ borderColor: t.fg }}>
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'The forum'}</p>
              <p className="text-xs font-bold uppercase tracking-[0.3em]">{whenLine(v)}</p>
            </div>
            <div className="grid gap-10 pt-10 lg:grid-cols-[1.25fr_1fr] lg:items-end">
              <div>
                <h1 className="text-[clamp(2.8rem,7.5vw,6.4rem)] font-black leading-[0.95]" style={{ fontFamily: t.head }}>{v.name}</h1>
                {v.tagline && <p className="mt-6 max-w-xl text-2xl italic leading-snug" style={{ fontFamily: t.head, color: tint(t.fg, 80) }}>{v.tagline}</p>}
                {v.venueLine && <p className="mt-6 text-sm uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="px-6 py-3 text-sm font-bold uppercase tracking-[0.15em]" style={{ background: t.primary, color: '#fff' }}>Read the agenda</Cta>}
                  {v.has.speakers && <Cta to={sectionId(id, 'speakers')} className="border-b-2 px-1 py-3 text-sm font-bold uppercase tracking-[0.15em]" style={{ borderColor: t.accent }}>Meet the voices</Cta>}
                </div>
              </div>
              <figure className="relative">
                <Img src={v.hero || v.featuredSpeakers[0]?.photo || v.speakers[0]?.photo} seed={v.name} kind="arcs" colors={[t.surface, t.primary, t.accent]} className="aspect-[4/5] w-full object-cover" />
                <figcaption className="absolute bottom-0 left-0 bg-white/95 px-4 py-3 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: t.primary }}>{v.featuredSpeakers[0]?.name || v.organizer || v.cityLine || v.name}</figcaption>
              </figure>
            </div>
          </div>
        </header>
      )}
    />
  );
};
