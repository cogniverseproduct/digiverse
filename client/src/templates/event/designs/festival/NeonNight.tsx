import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, ghost, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Krona One', 'Rubik:wght@400;500;700');
const P = { head: stack('Krona One'), body: stack('Rubik'), bg: '#07000F', fg: '#F5E9FF', primary: '#FF2BD6', accent: '#00F0FF', surface: '#170827', onPrimary: '#07000F' };

/** Neon Night: after dark. Glowing type on black, the line-up as glowing tiles, nights as tabs, an aftermovie. */
export const NeonNight: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 400, headingSize: 2.2, headingTracking: '0.06em', headingCase: 'uppercase', eyebrow: 'mono', alternate: true, pad: '5rem' });
  const id = 'neon-night';
  const glow = (c: string) => `0 0 6px ${c}, 0 0 22px ${c}, 0 0 48px ${tint(c, 60)}`;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ghost()}
      variants={{ people: 'portrait', schedule: 'tabs', tiers: 'cards', gallery: 'mosaic', videos: 'feature', faq: 'accordion', logos: 'roll' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-accent)]', cta: 'border border-[color:var(--dv-primary)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[color:var(--dv-primary)]' }, style: { background: tint(t.bg, 85) } }}
      contactHeading="Get in touch"
      hero={(
        <header className="relative isolate flex min-h-[86vh] items-center overflow-hidden px-5 py-20">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30" />}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(60% 50% at 20% 30%, ${tint(t.primary, 35)}, transparent), radial-gradient(50% 50% at 85% 70%, ${tint(t.accent, 25)}, transparent)` }} />
          <div className="mx-auto w-full max-w-6xl">
            <p className="font-mono text-xs uppercase tracking-[0.4em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' // ') || 'Live'}</p>
            <h1 className="mt-6 break-words text-[clamp(2.4rem,8vw,6.5rem)] font-normal uppercase leading-[0.95] tracking-[0.05em] motion-safe:animate-[pulse_4s_ease-in-out_infinite]" style={{ fontFamily: t.head, color: '#fff', textShadow: glow(t.primary) }}>{v.name}</h1>
            {v.tagline && <p className="mt-6 max-w-xl text-xl" style={{ color: tint(t.fg, 85) }}>{v.tagline}</p>}
            <p className="mt-6 font-mono text-sm uppercase tracking-[0.2em]" style={{ color: t.accent, textShadow: glow(t.accent) }}>{whenLine(v)}</p>
            {v.venueLine && <p className="mt-1 font-mono text-sm uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
            <div className="mt-10 flex flex-wrap gap-4">
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="px-8 py-3.5 text-sm font-bold uppercase tracking-[0.25em]" style={{ background: t.primary, color: t.bg, boxShadow: glow(t.primary) }}>Tickets</Cta>}
              {v.has.speakers && <Cta to={sectionId(id, 'speakers')} className="border px-8 py-3.5 text-sm font-bold uppercase tracking-[0.25em]" style={{ borderColor: t.accent, color: t.accent }}>Line-up</Cta>}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center font-mono text-xs uppercase tracking-[0.3em]" style={{ color: tint(t.fg, 50) }}>{v.name} · {v.year}</footer>}
    />
  );
};
