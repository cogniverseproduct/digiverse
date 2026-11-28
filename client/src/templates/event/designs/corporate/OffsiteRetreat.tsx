import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, sectionId, stack, swash, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Young Serif', 'Plus Jakarta Sans:wght@400;500;700');
const P = { head: stack('Young Serif', 'serif'), body: stack('Plus Jakarta Sans'), bg: '#F4F1EA', fg: '#23302A', primary: '#3E5C45', accent: '#D98E48', surface: '#E5E0D3' };

/** Offsite Retreat: outdoors and unhurried. A landscape hero, a day-by-day itinerary, where we stay and what to pack. */
export const OffsiteRetreat: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '18px', card: 'filled', headingWeight: 400, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'offsite-retreat';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ schedule: 'timeline', gallery: 'strip', faq: 'columns', facts: 'cards', people: 'round', prose: 'lead', logos: 'roll' }}
      nav={{ cta: v.has.schedule ? ['Itinerary', sectionId(id, 'schedule')] : undefined, cls: { cta: 'rounded-full px-4 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold' } }}
      contactVariant="card" contactHeading="Questions? Ask us"
      hero={(
        <header className="relative overflow-hidden">
          <img src={v.hero || art('waves', v.name, [t.primary, tint(t.accent, 70), tint('#ffffff', 25)])} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${tint('#000000', 10)}, ${tint(t.primary, 85)})` }} />
          <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute bottom-0 h-20 w-full"><path d="M0 120 L0 70 L180 30 L360 80 L540 20 L760 90 L980 40 L1200 85 L1440 35 L1440 120Z" fill={t.bg} /></svg>
          <div className="relative mx-auto max-w-6xl px-5 pb-32 pt-24 text-white md:pt-32">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Team retreat'}</p>
            <h1 className="mt-4 max-w-3xl text-[clamp(2.6rem,7vw,5.5rem)] leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-5 max-w-xl text-xl text-white/90">{v.tagline}</p>}
            <p className="mt-6 inline-block rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
            {v.has.schedule && <div className="mt-8"><Cta to={sectionId(id, 'schedule')} className="rounded-full px-7 py-3 font-bold" style={{ background: t.accent, color: '#fff' }}>See the plan</Cta></div>}
          </div>
        </header>
      )}
    />
  );
};
