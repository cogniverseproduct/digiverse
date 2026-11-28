import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Rozha One', 'Hind:wght@400;500;600');
const P = { head: stack('Rozha One', 'serif'), body: stack('Hind'), bg: '#FFF8EE', fg: '#3A0D12', primary: '#8E1B2C', accent: '#D4A017', surface: '#F7E6C4' };

const Mandala: React.FC<{ color: string; className?: string }> = ({ color, className }) => (
  <svg aria-hidden viewBox="0 0 200 200" className={className}>
    <g fill="none" stroke={color} strokeWidth="1.2">
      {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx="100" cy="55" rx="14" ry="42" transform={`rotate(${i * 22.5} 100 100)`} />)}
      <circle cx="100" cy="100" r="30" /><circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="18" />
    </g>
  </svg>
);

/** Royal Indian Wedding: regal and ornate. Mandala frames, gold on maroon, every celebration with its dress code. */
export const RoyalIndianWedding: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '12px', card: 'outline', headingWeight: 400, headingSize: 3, headingTracking: '0', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem', width: '64rem' });
  const id = 'royal-indian-wedding';
  const cd = useCountdownParts(v.startsAtIso);
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('❈')}
      variants={{ timeline: 'line', schedule: 'list', cards: 'grid', logos: 'wall', gallery: 'mosaic', faq: 'accordion', facts: 'cards' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wider opacity-80 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-accent)]' }, style: { background: t.primary, color: '#FFF8EE' } }}
      contactVariant="center" contactHeading="Family contact"
      hero={(
        <header className="relative overflow-hidden px-5 py-16 text-center" style={{ background: `radial-gradient(circle at 50% 40%, #A3263A, ${t.primary} 70%)`, color: '#FFF8EE' }}>
          <Mandala color={tint(t.accent, 45)} className="absolute -left-24 -top-24 h-80 w-80 motion-safe:animate-[spin_90s_linear_infinite]" />
          <Mandala color={tint(t.accent, 45)} className="absolute -bottom-24 -right-24 h-80 w-80 motion-safe:animate-[spin_90s_linear_infinite_reverse]" />
          <div className="relative mx-auto max-w-3xl rounded-[28px] border-2 px-6 py-14 md:px-12" style={{ borderColor: t.accent, boxShadow: `inset 0 0 0 6px ${t.primary}, inset 0 0 0 7px ${tint(t.accent, 60)}` }}>
            <Mandala color={t.accent} className="mx-auto h-20 w-20" />
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.35em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Shubh Vivah'}</p>
            <h1 className="mt-5 text-[clamp(2.8rem,8vw,5.5rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.accent }}>{v.name}</h1>
            {couple && <p className="mt-2 text-xl" style={{ fontFamily: t.head }}>{couple}</p>}
            {v.tagline && <p className="mx-auto mt-4 max-w-lg text-lg opacity-90">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-square w-56 rounded-full object-cover" style={{ boxShadow: `0 0 0 4px ${t.accent}` }} />}
            <p className="mt-8 text-lg font-semibold uppercase tracking-[0.2em]">{whenLine(v)}</p>
            {v.venueLine && <p className="mt-1 opacity-85">{v.venueLine}</p>}
            {cd && <div className="mt-8 flex justify-center gap-3" aria-label="Countdown">{cd.map(([n, l]) => <div key={l} className="min-w-16 rounded-lg border px-3 py-2" style={{ borderColor: tint(t.accent, 60) }}><p className="text-2xl" style={{ fontFamily: t.head, color: t.accent }}>{n}</p><p className="text-[10px] uppercase tracking-widest opacity-80">{l}</p></div>)}</div>}
            {v.wedding.itinerary.length > 0 && <Cta to={sectionId(id, 'itinerary')} className="mt-8 rounded-full px-8 py-3 font-semibold uppercase tracking-[0.2em]" style={{ background: t.accent, color: t.primary }}>Celebrations</Cta>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center" style={{ background: t.primary, color: t.accent, fontFamily: t.head }}>{v.wedding.initials || v.name} · {v.year}</footer>}
    />
  );
};
