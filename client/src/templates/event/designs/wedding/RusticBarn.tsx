import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Amatic SC:wght@400;700', 'Josefin Sans:wght@400;600');
const P = { head: stack('Amatic SC'), body: stack('Josefin Sans'), bg: '#F3ECE2', fg: '#3A2E25', primary: '#7B4B2A', accent: '#A3B18A', surface: '#E6D9C6' };

/** Rustic Barn: kraft paper and string lights. A hand-lettered tag hero, the day, the barn, stay and registry. */
export const RusticBarn: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '8px', card: 'outline', headingWeight: 700, headingSize: 3.6, headingTracking: '0.02em', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem', width: '64rem' });
  const id = 'rustic-barn';
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  const bulbs = Array.from({ length: 13 });
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('✶')}
      variants={{ timeline: 'line', schedule: 'timeline', cards: 'grid', logos: 'wall', gallery: 'masonry', faq: 'accordion', facts: 'cards', prose: 'lead' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-widest opacity-75 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Give us a shout"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-10" style={{ backgroundImage: `repeating-linear-gradient(90deg, ${tint(t.primary, 5)} 0 2px, transparent 2px 90px)` }}>
          <div aria-hidden className="relative mx-auto mb-6 h-10 max-w-5xl">
            <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full"><path d="M0 4 Q 500 44 1000 4" fill="none" stroke={tint(t.fg, 50)} strokeWidth="1.5" /></svg>
            <div className="absolute inset-x-0 top-0 flex justify-between px-4">{bulbs.map((_, i) => <span key={i} className="mt-[calc(var(--d)*1px)] h-3 w-3 rounded-full motion-safe:animate-pulse" style={{ ['--d' as string]: String(Math.round(Math.sin((i / 12) * Math.PI) * 18)), background: '#F7D774', boxShadow: '0 0 10px #F7D774', animationDelay: `${i * 120}ms` }} />)}</div>
          </div>
          <div className="relative mx-auto max-w-2xl rotate-[-1deg] rounded-lg px-6 py-12 text-center shadow-xl md:px-12" style={{ background: '#D9C3A0', backgroundImage: `radial-gradient(${tint(t.fg, 6)} 1px, transparent 1px)`, backgroundSize: '6px 6px' }}>
            <p className="text-sm font-semibold uppercase tracking-[0.3em]" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Come celebrate'}</p>
            <h1 className="mt-3 text-[clamp(3.6rem,12vw,7rem)] font-bold leading-[0.9]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {couple && <p className="text-3xl font-bold" style={{ fontFamily: t.head }}>{couple}</p>}
            {v.tagline && <p className="mt-3 text-lg">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-6 aspect-[4/3] w-full rotate-1 rounded object-cover shadow-md" style={{ border: '8px solid #F3ECE2' }} />}
            <p className="mt-6 text-3xl font-bold" style={{ fontFamily: t.head, color: t.primary }}>{whenLine(v)}</p>
            {v.venueLine && <p className="font-semibold">{v.venueLine}</p>}
            {v.wedding.itinerary.length > 0 && <Cta to={sectionId(id, 'itinerary')} className="mt-6 rounded-md border-2 px-6 py-2.5 text-2xl font-bold" style={{ borderColor: t.fg, fontFamily: t.head }}>See the day</Cta>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center text-3xl font-bold" style={{ fontFamily: t.head, color: t.primary }}>{v.wedding.initials || v.name} · {v.year}</footer>}
    />
  );
};
