import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, sectionId, stack, swash, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Baloo 2:wght@500;700;800', 'Nunito Sans:wght@400;600;700');
const P = { head: stack('Baloo 2'), body: stack('Nunito Sans'), bg: '#FFFDF8', fg: '#2D2A26', primary: '#E76F51', accent: '#2A9D8F', surface: '#FCEBDD' };

/** Community Heroes: warm and grateful. Rounded cards for each hero, hosts, moments from the year. */
export const CommunityHeroes: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '22px', card: 'filled', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'community-heroes';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ cards: 'grid', people: 'round', gallery: 'masonry', schedule: 'timeline', tiers: 'cards', logos: 'wall', faq: 'accordion', facts: 'cards', prose: 'lead' }}
      nav={{ cls: { link: 'rounded-full px-3 py-1.5 text-sm font-bold opacity-80 hover:opacity-100', active: '!opacity-100 bg-[#FCEBDD] text-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Nominate or ask"
      hero={(
        <header className="px-5 pb-16 pt-14">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold" style={{ background: tint(t.accent, 15), color: t.accent }}>♥ {[v.badge, v.edition].filter(Boolean).join(' · ') || 'Community awards'}</p>
              <h1 className="mt-5 text-[clamp(2.6rem,7vw,5rem)] font-extrabold leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-2xl" style={{ color: t.primary, fontFamily: t.head }}>{v.tagline}</p>}
              <p className="mt-6 font-bold">{whenLine(v)}</p>
              {v.venueLine && <p style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              {v.has.awards && <div className="mt-8"><Cta to={sectionId(id, 'awards')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Meet our heroes</Cta></div>}
            </div>
            <div className="relative">
              <div aria-hidden className="absolute -inset-4 rotate-3 rounded-[40px]" style={{ background: t.surface }} />
              <Img src={v.hero} seed={v.name} kind="dots" colors={[t.surface, t.primary, t.accent]} className="relative aspect-[4/3] w-full rounded-[32px] object-cover" />
            </div>
          </div>
        </header>
      )}
    />
  );
};
