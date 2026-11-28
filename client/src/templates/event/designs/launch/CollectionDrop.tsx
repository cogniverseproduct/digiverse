import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, numbered, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Italiana', 'Jost:wght@300;400;500');
const P = { head: stack('Italiana', 'serif'), body: stack('Jost'), bg: '#F2EFEA', fg: '#121212', primary: '#121212', accent: '#B8860B', surface: '#E6E0D6' };

/** Collection Drop: fashion editorial. A magazine-cover hero, looks as a list, the lookbook, the show. */
export const CollectionDrop: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 400, headingSize: 3.2, headingTracking: '0.04em', headingCase: 'uppercase', eyebrow: 'caps', alternate: false, rule: 'hairline', pad: '6rem' });
  const id = 'collection-drop';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('—')}
      variants={{ cards: 'list', gallery: 'masonry', schedule: 'list', prose: 'columns', facts: 'table', faq: 'columns', logos: 'roll', videos: 'feature' }}
      nav={{ cls: { link: 'px-3 py-2 text-xs uppercase tracking-[0.3em] opacity-60 hover:opacity-100', active: '!opacity-100' } }}
      contactVariant="split" contactHeading="Studio"
      hero={(
        <header className="relative">
          <div className="relative mx-auto max-w-6xl px-5 pt-8">
            <h1 className="relative z-10 text-center text-[clamp(3rem,12vw,10rem)] uppercase leading-[0.85] tracking-[0.02em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            <div className="relative -mt-[4vw] grid gap-6 md:grid-cols-[1fr_2fr_1fr]">
              <div className="order-2 self-end pb-6 text-xs uppercase tracking-[0.3em] md:order-1">
                <p style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'New collection'}</p>
                <p className="mt-3">{whenLine(v)}</p>
                {v.venueLine && <p className="mt-1" style={{ color: tint(t.fg, 60) }}>{v.venueLine}</p>}
              </div>
              <Img src={v.hero} seed={v.name} kind="stripes" colors={[t.surface, t.accent, '#D8D0C2']} className="order-1 aspect-[3/4] w-full object-cover md:order-2" />
              <div className="order-3 self-end pb-6 text-right">
                {v.tagline && <p className="text-xl font-light italic">{v.tagline}</p>}
                {v.has.gallery && <Cta to={sectionId(id, 'gallery')} className="mt-5 border-b pb-1 text-xs uppercase tracking-[0.3em]" style={{ borderColor: t.fg }}>View the lookbook</Cta>}
              </div>
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-12 text-center text-xs uppercase tracking-[0.4em]" style={{ color: tint(t.fg, 50) }}>{v.name} · {v.year}</footer>}
    />
  );
};
