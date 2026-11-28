import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Red Hat Display:wght@500;700;900', 'Red Hat Text:wght@400;500;700');
const P = { head: stack('Red Hat Display'), body: stack('Red Hat Text'), bg: '#FFFFFF', fg: '#151515', primary: '#C2410C', accent: '#0F766E', surface: '#F5F5F4' };

/** Town Hall: direct and simple. One column, a huge date and time, how to join, a short agenda. */
export const TownHall: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '12px', card: 'filled', headingWeight: 900, headingSize: 2.4, headingTracking: '-0.03em', eyebrow: 'caps', alternate: false, rule: 'hairline', width: '52rem', pad: '4rem' });
  const id = 'town-hall';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ schedule: 'list', people: 'list', faq: 'accordion', facts: 'cards', prose: 'split', logos: 'roll' }}
      nav={{ cta: v.streamUrl ? ['Join', ''] : undefined, ctaHref: v.streamUrl || undefined, cls: { cta: 'rounded-full px-4 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold' } }}
      contactVariant="center" contactHeading="Questions in advance?"
      hero={(
        <header className="px-5 pb-12 pt-16">
          <div className="mx-auto max-w-[52rem]">
            <p className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'All hands'}</p>
            <h1 className="mt-3 text-[clamp(2.6rem,7vw,4.8rem)] font-black leading-[1] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {v.dateRange && <div className="rounded-xl p-6" style={{ background: t.primary, color: '#fff' }}><p className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">When</p><p className="mt-2 text-3xl font-black" style={{ fontFamily: t.head }}>{v.dateRange}</p>{(v.timeText || v.timezone) && <p className="mt-1 text-lg font-medium">{[v.timeText, v.timezone].filter(Boolean).join(' · ')}</p>}</div>}
              <div className="rounded-xl p-6" style={{ background: t.surface }}><p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>Where</p><p className="mt-2 text-2xl font-black" style={{ fontFamily: t.head }}>{v.venueLine || v.virtualMode || '—'}</p>{v.virtualMode && v.venueLine && <p className="mt-1">{v.virtualMode}</p>}</div>
            </div>
            {v.hero && <img src={v.hero} alt="" className="mt-6 aspect-[21/9] w-full rounded-xl object-cover" />}
            <div className="mt-8 flex flex-wrap gap-3">
              {v.has.virtual && <Cta to={sectionId(id, 'virtual')} className="rounded-full px-6 py-3 font-bold text-white" style={{ background: t.accent }}>How to join</Cta>}
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-full border-2 px-6 py-3 font-bold" style={{ borderColor: t.fg }}>Agenda</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
