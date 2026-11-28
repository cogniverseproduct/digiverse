import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Alegreya:ital,wght@0,500;0,800;1,500', 'Alegreya Sans:wght@400;500;700');
const P = { head: stack('Alegreya', 'serif'), body: stack('Alegreya Sans'), bg: '#F5EEDC', fg: '#2C2416', primary: '#8C3B1F', accent: '#3F6B4F', surface: '#E9DCC0' };

/** Folk Roots: hand-printed warmth. A linocut-style hero, musicians as woodcut cards, the gathering's programme. */
export const FolkRoots: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '6px', card: 'outline', headingWeight: 800, headingSize: 2.8, headingTracking: '0', eyebrow: 'italic', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'folk-roots';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('❦')}
      variants={{ people: 'cards', schedule: 'timeline', tiers: 'cards', gallery: 'masonry', faq: 'accordion', logos: 'roll', prose: 'lead' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-base font-medium opacity-75 hover:opacity-100', active: '!opacity-100 underline decoration-wavy underline-offset-8', cta: 'rounded-md px-4 py-2 font-bold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Write to us"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14 text-center">
          <img aria-hidden alt="" src={art('topo', v.name, [t.bg, tint(t.primary, 40), tint(t.accent, 40)])} className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="relative mx-auto max-w-3xl">
            <p className="text-lg italic" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'A gathering'}</p>
            <h1 className="mt-3 text-[clamp(3rem,9vw,6.5rem)] font-extrabold leading-[0.95]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mt-5 text-2xl italic" style={{ fontFamily: t.head }}>{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-[16/9] w-full rounded-md object-cover sepia-[35%]" style={{ border: `6px solid ${t.surface}`, outline: `2px solid ${t.primary}` }} />}
            <p className="mt-8 text-lg font-bold">{whenLine(v)}</p>
            {v.venueLine && <p className="italic" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
            {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="mt-8 rounded-md px-7 py-3 font-bold text-white" style={{ background: t.primary }}>See the programme</Cta>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center italic" style={{ background: t.primary, color: t.bg }}>{v.name} · {v.year}</footer>}
    />
  );
};
