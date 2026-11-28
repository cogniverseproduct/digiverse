import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ruled, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400', 'Schibsted Grotesk:wght@400;500;700');
const P = { head: stack('Newsreader', 'serif'), body: stack('Schibsted Grotesk'), bg: '#FBFBF8', fg: '#121417', primary: '#0B3D2E', accent: '#9A7B4F', surface: '#EEF0EA' };

/** Investor Day: financial-paper restraint. A newspaper-column hero, a timed programme table, the webcast panel. */
export const InvestorDay: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 600, headingSize: 2.5, headingTracking: '-0.01em', eyebrow: 'caps', alternate: false, rule: 'hairline', pad: '4rem' });
  const id = 'investor-day';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ruled(1)}
      variants={{ schedule: 'table', people: 'index', faq: 'columns', facts: 'table', prose: 'columns', logos: 'roll', cards: 'list' }}
      nav={{ cta: v.streamUrl ? ['Webcast', ''] : undefined, ctaHref: v.streamUrl || undefined, cls: { link: 'px-3 py-2 text-sm opacity-70 hover:opacity-100', active: '!opacity-100 font-bold', cta: 'border px-4 py-1.5 text-sm font-bold border-[color:var(--dv-primary)] text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Investor relations"
      hero={(
        <header className="px-5 pb-12 pt-10">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-y-2 py-2 text-xs font-bold uppercase tracking-[0.2em]" style={{ borderColor: t.fg }}>
              <span>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Investor day'}</span><span>{[v.dateRange, v.timeText, v.timezone].filter(Boolean).join(' · ')}</span>
            </div>
            <h1 className="mt-8 text-center text-[clamp(2.6rem,7vw,5.6rem)] font-semibold leading-[1]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-4 max-w-2xl text-center text-2xl italic" style={{ fontFamily: t.head }}>{v.tagline}</p>}
            <div className="mt-10 grid gap-8 border-t pt-8 md:grid-cols-3" style={{ borderColor: tint(t.fg, 25) }}>
              <div className="md:col-span-2">{v.hero ? <img src={v.hero} alt="" className="aspect-[16/9] w-full object-cover grayscale-[40%]" /> : <p className="text-lg leading-8 first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-none" style={{ fontFamily: t.head }}>{v.description || v.tagline || v.name}</p>}</div>
              <aside className="space-y-4 text-sm">
                {v.venueLine && <p><span className="block text-xs font-bold uppercase tracking-widest" style={{ color: t.accent }}>Venue</span>{v.venueLine}</p>}
                {v.virtualMode && <p><span className="block text-xs font-bold uppercase tracking-widest" style={{ color: t.accent }}>Format</span>{v.virtualMode}</p>}
                {v.organizer && <p><span className="block text-xs font-bold uppercase tracking-widest" style={{ color: t.accent }}>Host</span>{v.organizer}</p>}
                {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="mt-2 px-5 py-2.5 text-sm font-bold text-white" style={{ background: t.primary }}>Programme</Cta>}
              </aside>
            </div>
          </div>
        </header>
      )}
    />
  );
};
