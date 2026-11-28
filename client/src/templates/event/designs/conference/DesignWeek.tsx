import React from 'react';
import type { EventTemplateProps } from '../../types';
import { EventDesign, eventTheme, gfonts, ruled, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Archivo Black', 'Archivo:wght@400;500;700');
const P = { head: stack('Archivo Black'), body: stack('Archivo'), bg: '#FFFFFF', fg: '#111111', primary: '#FF2E1F', accent: '#FFD400', surface: '#F2F2F2', onPrimary: '#FFFFFF' };

/** Design Week: International Typographic Style. Giant date numerals on a visible grid, a numbered index of speakers, hard rules. */
export const DesignWeek: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 400, headingSize: 3.4, headingTracking: '-0.03em', headingCase: 'uppercase', eyebrow: 'caps', alternate: false, rule: 'thick', pad: '4rem' });
  const day = v.startDate ? String(new Date(`${v.startDate}T12:00:00`).getDate()).padStart(2, '0') : '';
  const month = v.startDate ? String(new Date(`${v.startDate}T12:00:00`).getMonth() + 1).padStart(2, '0') : '';
  return (
    <EventDesign
      id="design-week" v={v} theme={t} fonts={FONTS} heading={ruled(6)}
      variants={{ people: 'index', schedule: 'table', gallery: 'mosaic', tiers: 'table', faq: 'columns', logos: 'roll', cards: 'numbered' }}
      nav={{ cls: { link: 'px-2 py-2 text-xs font-bold uppercase tracking-wider', active: '!opacity-100 bg-[color:var(--dv-accent)]' }, style: { background: '#fff', borderBottom: '4px solid #111' } }}
      contactVariant="split" contactHeading="Contact"
      hero={(
        <header className="px-5 pb-10 pt-10" style={{ backgroundImage: `linear-gradient(90deg, ${tint(t.fg, 7)} 1px, transparent 1px)`, backgroundSize: 'calc(100% / 12) 100%' }}>
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em]">{[v.badge, v.edition].filter(Boolean).join(' / ') || 'Design week'}</p>
              <h1 className="mt-4 break-words text-[clamp(3rem,10vw,8.5rem)] uppercase leading-[0.85] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-6 max-w-xl text-2xl font-medium leading-tight">{v.tagline}</p>}
              {v.hero && <img src={v.hero} alt="" className="mt-8 aspect-[16/8] w-full object-cover grayscale contrast-125" />}
            </div>
            <div className="flex flex-col justify-between gap-6 lg:col-span-4">
              {day && <p aria-hidden className="text-[clamp(4rem,9vw,7.25rem)] leading-[0.8] tracking-[-0.06em]" style={{ fontFamily: t.head, color: t.primary }}>{day}<span style={{ color: t.fg }}>.{month}</span></p>}
              <div className="border-t-4 pt-3" style={{ borderColor: t.fg }}>
                <p className="text-lg font-bold">{whenLine(v)}</p>
                {v.venueLine && <p className="mt-1">{v.venueLine}</p>}
                <span className="mt-3 inline-block px-2 py-1 text-xs font-bold uppercase" style={{ background: t.accent }}>{v.cityLine || v.organizer || v.name}</span>
              </div>
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-6 text-xs font-bold uppercase tracking-wider" style={{ background: t.fg, color: '#fff' }}><div className="mx-auto flex max-w-6xl justify-between gap-4"><span>{v.name}</span><span>{v.year}</span></div></footer>}
    />
  );
};
