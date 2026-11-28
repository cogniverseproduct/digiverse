import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, sectionId, stack, swash, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Syne:wght@500;700;800', 'DM Sans:wght@400;500;700');
const P = { head: stack('Syne'), body: stack('DM Sans'), bg: '#F0EDE6', fg: '#1B1B1B', primary: '#2F4BFF', accent: '#FF8BA7', surface: '#E3DED3' };

/** Design Expo: the contemporary design scene. Expressive wide type, tilted tiles, exhibitors as a bento grid. */
export const DesignExpo: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '22px', card: 'filled', headingWeight: 800, headingSize: 3, headingTracking: '-0.03em', eyebrow: 'caps', alternate: true, pad: '5rem' });
  const id = 'design-expo';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ people: 'round', schedule: 'timeline', gallery: 'masonry', tiers: 'cards', faq: 'accordion', logos: 'wall', prose: 'lead' }}
      groupVariants={{ exhibitors: 'bento' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'rounded-full px-3 py-1.5 text-sm font-medium hover:bg-black/5', active: '!bg-[#1B1B1B] !text-white', cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Say hello"
      hero={(
        <header className="overflow-hidden px-5 pb-20 pt-14">
          <div className="mx-auto max-w-6xl">
            <p className="text-sm font-bold uppercase tracking-[0.25em]" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Design expo'}</p>
            <h1 className="mt-4 break-words text-[clamp(3rem,10vw,8.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            <div className="mt-10 grid items-center gap-8 md:grid-cols-[1fr_1.2fr]">
              <div>
                {v.tagline && <p className="text-2xl font-medium">{v.tagline}</p>}
                <p className="mt-5 inline-block rounded-full px-5 py-2 font-bold" style={{ background: t.accent }}>{whenLine(v)}</p>
                {v.venueLine && <p className="mt-3" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
                {v.has.exhibitors && <div className="mt-8"><Cta to={sectionId(id, 'exhibitors')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Meet the makers</Cta></div>}
              </div>
              <div className="relative h-72 md:h-96">
                <div className="absolute left-0 top-6 h-[78%] w-[62%] -rotate-6 overflow-hidden rounded-[22px] shadow-xl"><Img src={v.hero} seed={v.name} kind="blocks" colors={[t.primary, t.accent, t.surface, t.fg]} className="h-full w-full object-cover" /></div>
                <div aria-hidden className="absolute right-4 top-0 h-40 w-40 rotate-12 rounded-[40px]" style={{ background: t.accent }} />
                <div aria-hidden className="absolute bottom-0 right-16 h-28 w-28 rounded-full" style={{ background: t.primary }} />
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
