import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, command, eventTheme, gfonts, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Orbitron:wght@500;700;900', 'Exo 2:wght@400;500;700');
const P = { head: stack('Orbitron'), body: stack('Exo 2'), bg: '#050505', fg: '#E5FFE5', primary: '#39FF14', accent: '#FF2079', surface: '#101410', onPrimary: '#050505' };

/** Countdown Drop: hype. A giant countdown, glitchy type, features as a list, the teaser. */
export const CountdownDrop: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'outline', headingWeight: 700, headingSize: 2.2, headingTracking: '0.06em', headingCase: 'uppercase', eyebrow: 'mono', alternate: true, pad: '5rem' });
  const id = 'countdown-drop';
  const cd = useCountdownParts(v.startsAtIso);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={command('drop')}
      variants={{ cards: 'numbered', videos: 'feature', faq: 'accordion', facts: 'table', prose: 'lead', schedule: 'log', gallery: 'mosaic' }}
      nav={{ cls: { link: 'px-3 py-2 font-mono text-xs uppercase tracking-[0.2em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Hit us up"
      hero={(
        <header className="relative isolate flex min-h-[90vh] flex-col items-center justify-center overflow-hidden px-5 py-20 text-center">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25 grayscale" />}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ backgroundImage: `repeating-linear-gradient(0deg, ${tint(t.primary, 6)} 0 1px, transparent 1px 4px)` }} />
          <p className="font-mono text-xs uppercase tracking-[0.5em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' // ') || 'Drop'}</p>
          <h1 className="relative mt-6 break-words text-[clamp(3rem,13vw,10rem)] font-black uppercase leading-[0.9]" style={{ fontFamily: t.head, color: t.primary, textShadow: `3px 0 ${t.accent}, -3px 0 ${tint('#00E5FF', 80)}` }}>{v.name}</h1>
          {v.tagline && <p className="mt-6 max-w-xl text-xl font-medium uppercase tracking-wider">{v.tagline}</p>}
          {cd ? (
            <div className="mt-12 grid grid-cols-4 gap-2 md:gap-4" aria-label="Countdown to the drop">
              {cd.map(([n, l]) => <div key={l} className="border px-3 py-4 md:px-6" style={{ borderColor: t.primary }}><p className="text-4xl font-black tabular-nums md:text-7xl" style={{ fontFamily: t.head, color: t.primary }}>{n}</p><p className="mt-1 font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: tint(t.fg, 60) }}>{l}</p></div>)}
            </div>
          ) : null}
          <p className="mt-8 font-mono text-sm uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 75) }}>{whenLine(v)}{v.venueLine ? ` @ ${v.venueLine}` : ''}</p>
          {v.has.product && <Cta to={sectionId(id, 'product')} className="mt-10 px-10 py-4 font-bold uppercase tracking-[0.3em]" style={{ background: t.primary, color: t.bg, fontFamily: t.head }}>Get notified</Cta>}
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center font-mono text-xs uppercase tracking-[0.4em]" style={{ color: tint(t.fg, 45) }}>{v.name} · {v.year}</footer>}
    />
  );
};
