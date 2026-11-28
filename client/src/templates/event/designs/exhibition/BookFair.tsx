import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Libre Caslon Text:ital,wght@0,400;0,700;1,400', 'Crimson Pro:ital,wght@0,400;0,600;1,400');
const P = { head: stack('Libre Caslon Text', 'serif'), body: stack('Crimson Pro', 'serif'), bg: '#F8F1E4', fg: '#2A1E14', primary: '#7A2E1D', accent: '#2F5D62', surface: '#EDE1C9' };

/** Book Fair: bookish warmth. A title-page hero, publishers on stands, authors, the reading programme. */
export const BookFair: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '2px', card: 'ruled', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'italic', align: 'center', alternate: true, rule: 'hairline', pad: '4.5rem', width: '64rem' });
  const id = 'book-fair';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('❧')}
      variants={{ people: 'portrait', schedule: 'list', tiers: 'table', faq: 'accordion', logos: 'roll', prose: 'columns', facts: 'table' }}
      groupVariants={{ exhibitors: 'list' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-base italic opacity-75 hover:opacity-100', active: '!opacity-100 underline underline-offset-8', cta: 'px-4 py-2 text-sm uppercase tracking-[0.2em] text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Correspondence"
      hero={(
        <header className="px-5 py-14">
          <div className="mx-auto max-w-3xl px-6 py-14 text-center md:px-16" style={{ background: '#FFFDF8', boxShadow: `0 1px 0 ${tint(t.fg, 10)}, 10px 10px 0 ${t.surface}`, border: `1px solid ${tint(t.fg, 14)}` }}>
            <p className="text-sm uppercase tracking-[0.4em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'A book fair'}</p>
            <div aria-hidden className="mx-auto my-8 h-px w-24" style={{ background: t.primary }} />
            <h1 className="text-[clamp(2.6rem,7vw,5rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-6 max-w-md text-2xl italic">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-[3/2] w-full object-cover sepia-[25%]" />}
            <div aria-hidden className="mx-auto my-8 h-px w-24" style={{ background: t.primary }} />
            <p className="text-lg uppercase tracking-[0.2em]">{whenLine(v)}</p>
            {v.venueLine && <p className="mt-1 italic" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
            {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="mt-8 border-b-2 pb-1 text-lg italic" style={{ borderColor: t.primary, color: t.primary }}>Read the programme</Cta>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center italic" style={{ color: tint(t.fg, 60) }}>~ {v.name} · {v.year} ~</footer>}
    />
  );
};
