import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ruled, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Anton', 'Work Sans:wght@400;500;700');
const P = { head: stack('Anton'), body: stack('Work Sans'), bg: '#F3E9D2', fg: '#141414', primary: '#E63B2E', accent: '#1D3A8A', surface: '#E8D9B5' };

/** Headliner Poster: a screen-printed gig poster. The line-up is set by billing, ink on warm paper, ticket stubs. */
export const HeadlinerPoster: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'flat', headingWeight: 400, headingSize: 3.6, headingTracking: '0.01em', headingCase: 'uppercase', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'headliner-poster';
  const acts = v.speakers.map((s) => s.name);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ruled(5)}
      variants={{ people: 'poster', schedule: 'table', tiers: 'stubs', faq: 'columns', logos: 'roll', gallery: 'grid', cards: 'grid' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-sm font-bold uppercase tracking-wider', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'px-4 py-2 text-sm font-bold uppercase tracking-wider text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Contact"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-12 text-center" style={{ backgroundImage: `radial-gradient(${tint(t.fg, 10)} 1px, transparent 1.2px)`, backgroundSize: '7px 7px' }}>
          <div className="mx-auto max-w-5xl border-[6px] p-6 md:p-12" style={{ borderColor: t.fg }}>
            <p className="text-sm font-bold uppercase tracking-[0.35em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Live'}</p>
            <h1 className="mt-4 break-words text-[clamp(3.4rem,13vw,10rem)] uppercase leading-[0.85]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-5 max-w-2xl text-xl font-medium">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-[16/8] w-full object-cover mix-blend-multiply grayscale contrast-125" />}
            {acts.length > 0 && <p className="mx-auto mt-8 max-w-4xl text-2xl uppercase leading-tight md:text-4xl" style={{ fontFamily: t.head }}>{acts.join(' · ')}</p>}
            <div className="mt-8 border-t-[6px] pt-5 text-lg font-bold uppercase tracking-wider md:text-2xl" style={{ borderColor: t.fg, fontFamily: t.head }}>{whenLine(v)}{v.venueLine && <span style={{ color: t.accent }}> — {v.venueLine}</span>}</div>
            {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="mt-6 px-8 py-3 text-lg uppercase tracking-wider text-white" style={{ background: t.primary, fontFamily: t.head }}>Get tickets</Cta>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-6 text-center text-sm font-bold uppercase tracking-widest" style={{ background: t.fg, color: t.bg }}>{v.name} · {v.year}</footer>}
    />
  );
};
