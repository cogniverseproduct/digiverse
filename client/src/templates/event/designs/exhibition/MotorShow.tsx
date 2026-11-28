import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ghost, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Michroma', 'Saira:wght@400;500;700');
const P = { head: stack('Michroma'), body: stack('Saira'), bg: '#0C0C0E', fg: '#F2F2F2', primary: '#E10600', accent: '#C0C0C0', surface: '#1A1A1E' };

/** Motor Show: automotive sleekness. Speed lines, marques on stand, premieres, films. */
export const MotorShow: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '2px', card: 'outline', headingWeight: 400, headingSize: 2.2, headingTracking: '0.06em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '5rem' });
  const id = 'motor-show';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ghost()}
      variants={{ gallery: 'strip', videos: 'feature', schedule: 'tabs', tiers: 'cards', faq: 'accordion', logos: 'roll', people: 'portrait' }}
      groupVariants={{ exhibitors: 'grid', highlights: 'numbered' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] opacity-65 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white bg-[color:var(--dv-primary)] [clip-path:polygon(8px_0,100%_0,calc(100%-8px)_100%,0_100%)]' } }}
      contactHeading="Press & trade"
      hero={(
        <header className="relative isolate flex min-h-[80vh] items-end overflow-hidden px-5 pb-16 pt-24">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-55" />}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `linear-gradient(0deg, ${t.bg} 8%, transparent 60%), repeating-linear-gradient(100deg, transparent 0 46px, ${tint(t.fg, 5)} 46px 48px)` }} />
          <div aria-hidden className="absolute left-0 top-1/3 -z-10 h-1 w-2/3 motion-safe:animate-[pulse_3s_ease-in-out_infinite]" style={{ background: `linear-gradient(90deg, transparent, ${t.primary})` }} />
          <div className="mx-auto w-full max-w-6xl">
            <p className="text-xs font-bold uppercase tracking-[0.4em]" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' / ') || 'Motor show'}</p>
            <h1 className="mt-5 max-w-5xl break-words text-[clamp(2rem,6vw,4.8rem)] uppercase leading-[1.05] tracking-[0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-5 max-w-xl text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <p className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="px-8 py-3 text-xs font-bold uppercase tracking-[0.3em] text-white [clip-path:polygon(10px_0,100%_0,calc(100%-10px)_100%,0_100%)]" style={{ background: t.primary }}>Book tickets</Cta>}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-xs uppercase tracking-[0.35em]" style={{ color: tint(t.fg, 45), borderTop: `2px solid ${t.primary}` }}>{v.name} · {v.year}</footer>}
    />
  );
};
