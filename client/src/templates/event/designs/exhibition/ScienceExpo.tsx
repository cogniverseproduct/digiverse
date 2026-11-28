import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, command, eventTheme, floorPlanRenderer, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Space Grotesk:wght@400;500;700', 'Space Mono:wght@400;700');
const P = { head: stack('Space Grotesk'), body: stack('Space Mono', 'mono'), bg: '#06141B', fg: '#E6F1F5', primary: '#36D6E7', accent: '#B4F461', surface: '#0F2530', onPrimary: '#06141B' };

/** Science Expo: the lab at night. A particle field hero, exhibit cards, a map, talks. */
export const ScienceExpo: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '10px', card: 'outline', headingWeight: 700, headingSize: 2.6, headingTracking: '-0.02em', eyebrow: 'mono', alternate: true, pad: '4.5rem' });
  const id = 'science-expo';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={command('explore')}
      variants={{ schedule: 'timeline', people: 'round', tiers: 'cards', faq: 'accordion', logos: 'wall', facts: 'cards', gallery: 'grid' }}
      groupVariants={{ exhibitors: 'grid' }}
      render={{ floorPlan: floorPlanRenderer(v, 'grid') }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 font-mono text-xs uppercase tracking-[0.15em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-accent)]', cta: 'rounded-md px-4 py-2 font-mono text-xs font-bold uppercase bg-[color:var(--dv-primary)] text-[#06141B]' } }}
      contactHeading="Contact the lab"
      hero={(
        <header className="relative isolate overflow-hidden px-5 pb-20 pt-20">
          <img aria-hidden alt="" src={art('dots', v.name, [t.bg, t.primary, t.accent])} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50 motion-safe:animate-[pulse_6s_ease-in-out_infinite]" />
          <div aria-hidden className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full blur-3xl" style={{ background: tint(t.primary, 30) }} />
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: t.accent }}>{'> '}{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Science expo'}</p>
              <h1 className="mt-5 text-[clamp(2.6rem,7vw,5.6rem)] font-bold leading-[0.98] tracking-[-0.03em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-lg text-lg" style={{ color: tint(t.fg, 75), fontFamily: t.head }}>{v.tagline}</p>}
              <p className="mt-6 font-mono text-sm" style={{ color: t.primary }}>{whenLine(v)}</p>
              {v.venueLine && <p className="font-mono text-sm" style={{ color: tint(t.fg, 60) }}>{v.venueLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.exhibitors && <Cta to={sectionId(id, 'exhibitors')} className="rounded-md px-6 py-3 font-mono text-sm font-bold uppercase" style={{ background: t.primary, color: t.bg }}>See the exhibits</Cta>}
                {v.has.floorPlan && <Cta to={sectionId(id, 'floorPlan')} className="rounded-md border px-6 py-3 font-mono text-sm font-bold uppercase" style={{ borderColor: t.accent, color: t.accent }}>Map</Cta>}
              </div>
            </div>
            {v.hero && <img src={v.hero} alt="" className="aspect-square w-full rounded-full object-cover" style={{ boxShadow: `0 0 0 6px ${t.bg}, 0 0 0 7px ${t.primary}, 0 0 60px ${tint(t.primary, 40)}` }} />}
          </div>
        </header>
      )}
    />
  );
};
