import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Marcellus SC', 'Josefin Slab:wght@400;600');
const P = { head: stack('Marcellus SC', 'serif'), body: stack('Josefin Slab', 'serif'), bg: '#0B0B0B', fg: '#F4EBD0', primary: '#D4AF37', accent: '#2E8B7A', surface: '#171717', onPrimary: '#0B0B0B' };

const Fan: React.FC<{ color: string; className?: string }> = ({ color, className }) => (
  <svg aria-hidden viewBox="0 0 200 100" className={className}><g fill="none" stroke={color} strokeWidth="1.2">{[90, 70, 50, 30].map((r) => <path key={r} d={`M${100 - r} 100 A ${r} ${r} 0 0 1 ${100 + r} 100`} />)}{Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return <line key={i} x1="100" y1="100" x2={100 - 90 * Math.cos(a)} y2={100 - 90 * Math.sin(a)} />; })}</g></svg>
);

/** Art Deco Gala: 1920s glamour. Gilded fans and stepped frames on onyx, the evening, accommodation, registry. */
export const ArtDecoGala: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'outline', headingWeight: 400, headingSize: 2.6, headingTracking: '0.1em', headingCase: 'uppercase', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem', width: '64rem' });
  const id = 'art-deco-gala';
  const cd = useCountdownParts(v.startsAtIso);
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('◆')}
      variants={{ timeline: 'alternate', schedule: 'list', cards: 'grid', logos: 'roll', gallery: 'grid', faq: 'accordion', facts: 'table', prose: 'lead' }}
      nav={{ cls: { link: 'px-3 py-2 text-xs uppercase tracking-[0.3em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Enquiries"
      hero={(
        <header className="px-5 py-14">
          <div className="relative mx-auto max-w-3xl p-3" style={{ border: `1px solid ${t.primary}` }}>
            <div className="relative px-6 py-14 text-center md:px-14" style={{ border: `3px solid ${t.primary}`, clipPath: 'polygon(24px 0, calc(100% - 24px) 0, 100% 24px, 100% calc(100% - 24px), calc(100% - 24px) 100%, 24px 100%, 0 calc(100% - 24px), 0 24px)' }}>
              <Fan color={t.primary} className="mx-auto h-16 w-32" />
              <p className="mt-6 text-xs uppercase tracking-[0.5em]" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'The pleasure of your company'}</p>
              <h1 className="mt-6 text-[clamp(2.4rem,7vw,4.8rem)] uppercase leading-[1.05] tracking-[0.08em]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {couple && <p className="mt-2 uppercase tracking-[0.2em]">{couple}</p>}
              {v.tagline && <p className="mt-5 text-lg" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
              {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-[3/4] w-1/2 object-cover grayscale-[30%]" style={{ border: `2px solid ${t.primary}` }} />}
              <div aria-hidden className="mx-auto my-8 flex items-center justify-center gap-2" style={{ color: t.primary }}><span className="h-px w-16" style={{ background: t.primary }} />◆<span className="h-px w-16" style={{ background: t.primary }} /></div>
              <p className="uppercase tracking-[0.25em]">{whenLine(v)}</p>
              {v.venueLine && <p className="mt-2 text-sm uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              {cd && <div className="mt-8 flex justify-center gap-4" aria-label="Countdown">{cd.map(([n, l]) => <div key={l}><p className="text-3xl" style={{ fontFamily: t.head, color: t.primary }}>{n}</p><p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: tint(t.fg, 55) }}>{l}</p></div>)}</div>}
              {v.wedding.itinerary.length > 0 && <Cta to={sectionId(id, 'itinerary')} className="mt-8 px-8 py-3 text-xs uppercase tracking-[0.4em]" style={{ background: t.primary, color: t.bg }}>The evening</Cta>}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-xs uppercase tracking-[0.5em]" style={{ color: t.primary, borderTop: `1px solid ${tint(t.primary, 40)}` }}>{v.wedding.initials || v.name} · {v.year}</footer>}
    />
  );
};
