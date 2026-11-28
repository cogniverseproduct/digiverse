import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, floorPlanRenderer, gfonts, sectionId, stamp, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Oswald:wght@400;600;700', 'Libre Franklin:wght@400;500;700');
const P = { head: stack('Oswald'), body: stack('Libre Franklin'), bg: '#EDEDED', fg: '#1A1A1A', primary: '#F2B705', accent: '#D7263D', surface: '#DADADA', onPrimary: '#1A1A1A' };

const Hazard: React.FC<{ h?: string }> = ({ h = 'h-4' }) => <div aria-hidden className={`${h} w-full`} style={{ backgroundImage: 'repeating-linear-gradient(-45deg, #F2B705 0 18px, #1A1A1A 18px 36px)' }} />;

/** Industrial Trade Fair: heavy duty. Hazard stripes, exhibitors listed by hall, the halls, the fairground. */
export const IndustrialTradeFair: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'filled', headingWeight: 700, headingSize: 3, headingTracking: '0.02em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'industrial-trade-fair';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ schedule: 'table', tiers: 'stubs', facts: 'table', faq: 'columns', logos: 'wall', people: 'list' }}
      groupVariants={{ exhibitors: 'list' }}
      render={{ floorPlan: floorPlanRenderer(v, 'stripes') }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wider opacity-75 hover:opacity-100', active: '!opacity-100 underline decoration-[color:var(--dv-primary)] decoration-4 underline-offset-8', cta: 'px-4 py-2 text-sm font-bold uppercase tracking-wider bg-[#1A1A1A] text-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Fair office"
      hero={(
        <header>
          <Hazard />
          <div className="relative overflow-hidden px-5 pb-16 pt-14" style={{ background: '#1A1A1A', color: '#EDEDED' }}>
            {v.hero && <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale" />}
            <div className="relative mx-auto max-w-6xl">
              <p className="inline-block px-3 py-1 text-sm font-bold uppercase tracking-[0.2em]" style={{ background: t.accent, color: '#fff' }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Trade fair'}</p>
              <h1 className="mt-6 max-w-5xl break-words text-[clamp(3rem,10vw,8rem)] font-bold uppercase leading-[0.9]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-2xl text-2xl font-medium uppercase" style={{ fontFamily: t.head }}>{v.tagline}</p>}
              <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t-4 pt-5 text-lg font-bold uppercase tracking-wider" style={{ borderColor: t.primary, fontFamily: t.head }}>
                <span>{whenLine(v)}</span>{v.venueLine && <span style={{ color: t.primary }}>{v.venueLine}</span>}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.exhibitors && <Cta to={sectionId(id, 'exhibitors')} className="px-7 py-3 text-lg font-bold uppercase" style={{ background: t.primary, color: '#1A1A1A', fontFamily: t.head }}>Exhibitors</Cta>}
                {v.has.floorPlan && <Cta to={sectionId(id, 'floorPlan')} className="border-2 px-7 py-3 text-lg font-bold uppercase" style={{ borderColor: t.primary, color: t.primary, fontFamily: t.head }}>Halls</Cta>}
              </div>
            </div>
          </div>
          <Hazard />
        </header>
      )}
      footer={<footer><Hazard h="h-3" /><div className="px-5 py-6 text-center text-sm font-bold uppercase tracking-[0.3em]" style={{ background: '#1A1A1A', color: tint('#EDEDED', 70), fontFamily: t.head }}>{v.name} · {v.year}</div></footer>}
    />
  );
};
