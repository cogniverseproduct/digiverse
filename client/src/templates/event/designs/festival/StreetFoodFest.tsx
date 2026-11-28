import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, stamp, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Bowlby One', 'Karla:wght@400;500;700');
const P = { head: stack('Bowlby One'), body: stack('Karla'), bg: '#1F2A1F', fg: '#F7F3E8', primary: '#FFB703', accent: '#FB5607', surface: '#2B3A2B', onPrimary: '#1F2A1F' };

/** Street Food Fest: market energy. A chalkboard hero, stalls as menu boards, a what's-on list and snaps. */
export const StreetFoodFest: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '10px', card: 'filled', headingWeight: 400, headingSize: 2.6, headingTracking: '0.01em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'street-food-fest';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ cards: 'list', schedule: 'list', gallery: 'mosaic', faq: 'columns', logos: 'roll', people: 'round', tiers: 'stubs', facts: 'cards' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm font-bold uppercase tracking-wider opacity-75 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Find the crew"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14" style={{ backgroundImage: `radial-gradient(${tint(t.fg, 6)} 1px, transparent 1.5px)`, backgroundSize: '18px 18px' }}>
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-block -rotate-2 px-3 py-1 text-sm font-bold uppercase tracking-widest" style={{ background: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Open air market'}</p>
              <h1 className="mt-6 break-words text-[clamp(2.8rem,8vw,6rem)] uppercase leading-[0.95]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-md text-2xl" style={{ fontStyle: 'italic' }}>{v.tagline}</p>}
              <div className="mt-7 inline-block rounded-lg border-2 border-dashed px-5 py-3 font-bold uppercase tracking-wider" style={{ borderColor: tint(t.fg, 40) }}>
                {whenLine(v)}{v.venueLine && <span className="block text-sm normal-case tracking-normal" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</span>}
              </div>
              <div className="mt-8">{v.has.schedule ? <Cta to={sectionId(id, 'schedule')} className="rounded-lg px-7 py-3 font-bold uppercase" style={{ background: t.primary, color: t.bg }}>What’s cooking</Cta> : null}</div>
            </div>
            <div className="relative">
              <div className="rotate-2 rounded-xl border-8 p-2 shadow-2xl" style={{ borderColor: '#6B4A2B', background: t.surface }}>
                {v.hero ? <img src={v.hero} alt="" className="aspect-[4/3] w-full rounded object-cover" /> : (
                  <ul className="space-y-3 p-6 text-lg" style={{ fontStyle: 'italic' }}>{(v.exhibitors.length ? v.exhibitors.map((x) => x.name) : v.days.flatMap((d) => d.slots.flatMap((s) => s.sessions.map((x) => x.title)))).slice(0, 7).map((x, i) => <li key={`${i}-${x}`}className="flex justify-between gap-4 border-b border-dashed pb-2" style={{ borderColor: tint(t.fg, 25) }}><span>{x}</span><span aria-hidden style={{ color: t.primary }}>★</span></li>)}</ul>
                )}
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
