import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, floorPlanRenderer, gfonts, numbered, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Rajdhani:wght@500;600;700', 'Inter:wght@400;500;600;700');
const P = { head: stack('Rajdhani'), body: stack('Inter'), bg: '#F2F4F7', fg: '#101828', primary: '#0047AB', accent: '#F79009', surface: '#E4E7EC' };

/** Expo Hall: organised and practical. A hall-grid hero, the show at a glance, a searchable exhibitor directory, the floor plan. */
export const ExpoHall: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '6px', card: 'outline', headingWeight: 700, headingSize: 2.6, headingTracking: '0.01em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, accentBar: true, pad: '4.5rem' });
  const id = 'expo-hall';
  const halls = Array.from(new Set(v.exhibitors.map((x) => x.hall).filter(Boolean)));
  const glance = ([['Dates', v.dateRange], ['Open', [v.timeText, v.timezone].filter(Boolean).join(' ')], ['Exhibitors', v.exhibitors.length ? String(v.exhibitors.length) : ''], ['Halls', halls.length ? String(halls.length) : ''], ['Venue', v.venueLine]] as const).filter(([, x]) => x);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('/')}
      variants={{ schedule: 'tabs', tiers: 'cards', logos: 'wall', faq: 'accordion', facts: 'table', people: 'list', prose: 'split' }}
      groupVariants={{ exhibitors: 'directory' }}
      render={{ floorPlan: floorPlanRenderer(v, 'grid') }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wide opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'rounded-md px-4 py-2 text-sm font-bold uppercase tracking-wide text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Visitor & exhibitor enquiries"
      hero={(
        <header className="relative overflow-hidden px-5 pb-14 pt-14" style={{ backgroundImage: `linear-gradient(${tint(t.primary, 9)} 1px, transparent 1px), linear-gradient(90deg, ${tint(t.primary, 9)} 1px, transparent 1px)`, backgroundSize: '48px 48px' }}>
          <div className="mx-auto max-w-6xl">
            <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <p className="inline-flex rounded px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white" style={{ background: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Trade show'}</p>
                <h1 className="mt-5 text-[clamp(2.8rem,7vw,5.6rem)] font-bold uppercase leading-[0.92]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
                {v.tagline && <p className="mt-4 max-w-xl text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  {v.has.exhibitors && <Cta to={sectionId(id, 'exhibitors')} className="rounded-md px-6 py-3 font-bold uppercase tracking-wide text-white" style={{ background: t.primary }}>Find exhibitors</Cta>}
                  {v.has.floorPlan && <Cta to={sectionId(id, 'floorPlan')} className="rounded-md border-2 px-6 py-3 font-bold uppercase tracking-wide" style={{ borderColor: t.primary, color: t.primary }}>Floor plan</Cta>}
                </div>
              </div>
              {v.hero && <img src={v.hero} alt="" className="aspect-[4/3] w-full rounded-md object-cover shadow-lg" />}
            </div>
            {glance.length > 0 && (
              <dl className="mt-12 grid grid-cols-2 overflow-hidden rounded-md border bg-white md:grid-cols-5" style={{ borderColor: tint(t.fg, 14) }}>
                {glance.map(([l, x]) => <div key={l} className="border-b border-r p-4 last:border-r-0" style={{ borderColor: tint(t.fg, 10) }}><dt className="text-xs font-bold uppercase tracking-[0.15em]" style={{ color: t.accent }}>{l}</dt><dd className="mt-1 text-lg font-bold" style={{ fontFamily: t.head }}>{x}</dd></div>)}
              </dl>
            )}
          </div>
        </header>
      )}
    />
  );
};
