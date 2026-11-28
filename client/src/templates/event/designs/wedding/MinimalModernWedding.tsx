import React from 'react';
import type { EventTemplateProps } from '../../types';
import { EventDesign, Img, eventTheme, gfonts, numbered, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Tenor Sans', 'Albert Sans:wght@300;400;500;600');
const P = { head: stack('Tenor Sans'), body: stack('Albert Sans'), bg: '#FFFFFF', fg: '#111111', primary: '#111111', accent: '#B5A48B', surface: '#F5F3EF' };

/** Minimal Modern: typographic restraint. A split hero, the schedule as a clean list, stay and registry as text. */
export const MinimalModernWedding: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 400, headingSize: 2.2, headingTracking: '0.12em', headingCase: 'uppercase', eyebrow: 'caps', alternate: false, rule: 'hairline', pad: '5.5rem', width: '60rem' });
  const id = 'minimal-modern-wedding';
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('—')}
      variants={{ timeline: 'line', schedule: 'table', cards: 'list', logos: 'roll', gallery: 'grid', faq: 'columns', facts: 'table', prose: 'columns' }}
      nav={{ cls: { link: 'px-3 py-2 text-xs uppercase tracking-[0.25em] opacity-55 hover:opacity-100', active: '!opacity-100' } }}
      contactVariant="split" contactHeading="Contact"
      hero={(
        <header className="grid min-h-[80vh] md:grid-cols-2">
          <div className="flex flex-col justify-between px-6 py-12 md:px-14 md:py-16">
            <p className="text-xs uppercase tracking-[0.35em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'We are getting married'}</p>
            <div className="my-12">
              <h1 className="text-[clamp(2.6rem,6vw,5rem)] uppercase leading-[1.05] tracking-[0.06em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {couple && <p className="mt-3 uppercase tracking-[0.2em]">{couple}</p>}
              {v.tagline && <p className="mt-6 max-w-sm font-light" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
            </div>
            <dl className="grid grid-cols-2 gap-6 border-t pt-6 text-sm" style={{ borderColor: tint(t.fg, 20) }}>
              {v.dateRange && <div><dt className="text-[11px] uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 55) }}>Date</dt><dd className="mt-1">{v.dateRange}{v.timeText && <span className="block">{v.timeText}{v.timezone ? ` ${v.timezone}` : ''}</span>}</dd></div>}
              {v.venueLine && <div><dt className="text-[11px] uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 55) }}>Place</dt><dd className="mt-1">{v.venueLine}</dd></div>}
            </dl>
          </div>
          <Img src={v.hero} seed={v.name} kind="stripes" colors={[t.surface, t.accent, '#E9E4DA']} className="h-full min-h-[50vh] w-full object-cover grayscale" />
        </header>
      )}
      footer={<footer className="px-5 py-12 text-center text-xs uppercase tracking-[0.35em]" style={{ color: tint(t.fg, 50) }}>{v.wedding.initials || v.name} — {v.year}</footer>}
    />
  );
};
