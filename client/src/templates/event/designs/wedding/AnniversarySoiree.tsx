import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, ruled, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Gilda Display', 'Spectral:ital,wght@0,300;0,400;0,600;1,400');
const P = { head: stack('Gilda Display', 'serif'), body: stack('Spectral', 'serif'), bg: '#F7F2EE', fg: '#2E2A3B', primary: '#5B3A6E', accent: '#C08497', surface: '#EDE3EB' };

/** Anniversary Soirée: framed and intimate. A portrait in an oval frame, the years as a timeline, the evening. */
export const AnniversarySoiree: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'italic', alternate: true, rule: 'hairline', pad: '5rem', width: '64rem' });
  const id = 'anniversary-soiree';
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ruled(1)}
      variants={{ timeline: 'line', schedule: 'list', cards: 'list', logos: 'roll', gallery: 'grid', faq: 'columns', facts: 'table', prose: 'split' }}
      nav={{ cls: { link: 'px-3 py-2 text-base italic opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="With love, from"
      hero={(
        <header className="px-5 pb-16 pt-14">
          <div className="mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1fr_1.1fr]">
            <div className="mx-auto w-full max-w-sm rounded-[50%] p-3" style={{ border: `1px solid ${t.accent}` }}>
              <Img src={v.hero} seed={v.name} kind="rings" colors={[t.surface, t.accent, t.primary]} className="aspect-[4/5] w-full rounded-[50%] object-cover" />
            </div>
            <div>
              <p className="text-lg italic" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'An anniversary'}</p>
              <h1 className="mt-3 text-[clamp(2.8rem,7vw,5rem)] leading-[1.02]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {couple && <p className="mt-2 text-xl italic">{couple}</p>}
              {v.tagline && <p className="mt-5 text-2xl font-light italic leading-snug">{v.tagline}</p>}
              <div className="mt-8 border-l-2 pl-5" style={{ borderColor: t.accent }}>
                <p className="font-semibold uppercase tracking-[0.15em]">{whenLine(v)}</p>
                {v.venueLine && <p className="mt-1 italic" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
              </div>
              {v.wedding.itinerary.length > 0 && <Cta to={sectionId(id, 'itinerary')} className="mt-8 px-7 py-3 text-sm uppercase tracking-[0.25em] text-white" style={{ background: t.primary }}>The evening</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
