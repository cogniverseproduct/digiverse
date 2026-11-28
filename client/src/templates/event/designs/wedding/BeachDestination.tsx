import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, sectionId, stack, swash, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Yeseva One', 'Quicksand:wght@400;500;700');
const P = { head: stack('Yeseva One', 'serif'), body: stack('Quicksand'), bg: '#F7FBFC', fg: '#1C3D4A', primary: '#1B8A9A', accent: '#F4A261', surface: '#E6F4F1' };

/** Beach Destination: sea glass and sunsets. A full-bleed shoreline hero, the weekend, getting there and where to stay. */
export const BeachDestination: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '20px', card: 'filled', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'beach-destination';
  const cd = useCountdownParts(v.startsAtIso);
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ timeline: 'alternate', schedule: 'timeline', cards: 'grid', logos: 'wall', gallery: 'strip', faq: 'accordion', facts: 'cards', prose: 'lead' }}
      nav={{ cls: { link: 'rounded-full px-3 py-1.5 text-sm font-semibold opacity-80 hover:opacity-100', active: '!opacity-100 bg-[#E6F4F1]' } }}
      contactVariant="card" contactHeading="Ask us anything"
      hero={(
        <header className="relative isolate overflow-hidden">
          <img src={v.hero || art('waves', v.name, [tint(t.accent, 70), t.primary, '#BFE6E0', '#FFFFFF'])} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `linear-gradient(180deg, ${tint('#0b2a33', 15)}, ${tint('#0b2a33', 55)})` }} />
          <div className="mx-auto flex min-h-[82vh] max-w-4xl flex-col items-center justify-center px-5 py-24 text-center text-white">
            <p className="rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.3em] backdrop-blur">{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Join us by the sea'}</p>
            <h1 className="mt-6 text-[clamp(3rem,9vw,6.5rem)] leading-[1]" style={{ fontFamily: t.head, textShadow: '0 2px 20px rgba(0,0,0,.25)' }}>{v.name}</h1>
            {couple && <p className="mt-2 text-xl" style={{ fontFamily: t.head }}>{couple}</p>}
            {v.tagline && <p className="mt-4 max-w-xl text-lg font-medium">{v.tagline}</p>}
            <p className="mt-6 text-lg font-bold">{whenLine(v)}</p>
            {v.venueLine && <p className="font-medium opacity-90">{v.venueLine}</p>}
            {cd && <div className="mt-8 flex gap-3" aria-label="Countdown">{cd.map(([n, l]) => <div key={l} className="min-w-16 rounded-2xl bg-white/20 px-3 py-2 backdrop-blur"><p className="text-2xl font-bold">{n}</p><p className="text-[10px] uppercase tracking-widest">{l}</p></div>)}</div>}
            {v.has.travel && <Cta to={sectionId(id, 'travel')} className="mt-8 rounded-full px-8 py-3 font-bold" style={{ background: t.accent, color: '#1C3D4A' }}>Getting there</Cta>}
          </div>
          <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute bottom-0 h-14 w-full"><path d="M0 40 C 360 80, 720 0, 1080 40 S 1440 40, 1440 40 V80 H0Z" fill={t.bg} /></svg>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center font-semibold" style={{ background: t.primary, color: '#fff' }}>{v.wedding.initials || v.name} · {v.year}</footer>}
    />
  );
};
