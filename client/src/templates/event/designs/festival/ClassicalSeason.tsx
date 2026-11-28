import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, numbered, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Bodoni Moda:ital,opsz,wght@0,6..96,400;0,6..96,700;1,6..96,400', 'Jost:wght@400;500');
const P = { head: stack('Bodoni Moda', 'serif'), body: stack('Jost'), bg: '#FAF7F2', fg: '#1A1A1A', primary: '#1F3A5F', accent: '#B23A48', surface: '#EFE8DC' };

/** Classical Season: concert-hall refinement. A Didone title, concerts as a programme list, artists, visiting notes. */
export const ClassicalSeason: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 400, headingSize: 3, headingTracking: '-0.01em', eyebrow: 'italic', alternate: true, rule: 'hairline', pad: '5rem' });
  const id = 'classical-season';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('·')}
      variants={{ people: 'portrait', schedule: 'list', tiers: 'table', faq: 'accordion', logos: 'roll', prose: 'lead', cards: 'list', facts: 'table' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-sm opacity-70 hover:opacity-100', active: '!opacity-100 italic', cta: 'px-4 py-2 text-sm uppercase tracking-[0.2em] text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Box office"
      hero={(
        <header className="px-5 pb-16 pt-12">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-sm italic" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'The season'}</p>
              <h1 className="mt-4 text-[clamp(3rem,8vw,6.5rem)] leading-[0.95]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-6 max-w-lg text-2xl italic leading-snug" style={{ fontFamily: t.head }}>{v.tagline}</p>}
              <div className="mt-8 border-y py-4" style={{ borderColor: tint(t.fg, 25) }}>
                <p className="uppercase tracking-[0.2em]">{whenLine(v)}</p>
                {v.venueLine && <p className="mt-1 text-sm uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 60) }}>{v.venueLine}</p>}
              </div>
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="mt-8 px-7 py-3 text-sm uppercase tracking-[0.2em] text-white" style={{ background: t.primary }}>The concerts</Cta>}
            </div>
            <Img src={v.hero} seed={v.name} kind="arcs" colors={[t.surface, t.primary, t.accent]} className="aspect-[4/5] w-full object-cover" />
          </div>
        </header>
      )}
    />
  );
};
