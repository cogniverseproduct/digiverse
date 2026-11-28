import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, ghost, gfonts, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Big Shoulders Display:wght@700;900', 'Barlow:wght@400;500;700');
const P = { head: stack('Big Shoulders Display'), body: stack('Barlow'), bg: '#0A0F1E', fg: '#F4F7FF', primary: '#FFCC00', accent: '#FF3D57', surface: '#131A2E', onPrimary: '#0A0F1E' };

/** Sales Kickoff: game-day energy. A stadium hero with a scoreboard countdown, headliners, the game plan by day. */
export const SalesKickoff: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '6px', card: 'raised', headingWeight: 900, headingSize: 3.4, headingTracking: '0.01em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'sales-kickoff';
  const cd = useCountdownParts(v.startsAtIso);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ghost()}
      variants={{ people: 'portrait', schedule: 'tabs', gallery: 'mosaic', faq: 'accordion', logos: 'roll', facts: 'cards', prose: 'lead' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm font-bold uppercase tracking-wider opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Team HQ"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-16" style={{ background: `repeating-linear-gradient(-12deg, ${t.bg} 0 60px, ${t.surface} 60px 120px)` }}>
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
          <div className="relative mx-auto max-w-6xl">
            <p className="inline-block -skew-x-12 px-4 py-1 text-sm font-bold uppercase tracking-widest" style={{ background: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Kickoff'}</p>
            <h1 className="mt-6 text-[clamp(3.4rem,12vw,9rem)] font-black uppercase italic leading-[0.85]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mt-5 max-w-2xl text-2xl font-bold uppercase">{v.tagline}</p>}
            <p className="mt-4 text-lg" style={{ color: tint(t.fg, 75) }}>{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
            {cd && (
              <div className="mt-10 inline-grid grid-cols-4 gap-1 rounded-md p-1" style={{ background: '#000' }} aria-label="Time until kickoff">
                {cd.map(([n, l]) => <div key={l} className="min-w-[4.5rem] rounded px-3 py-2 text-center" style={{ background: t.surface }}><p className="text-4xl font-black tabular-nums" style={{ fontFamily: t.head, color: t.primary }}>{n}</p><p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: tint(t.fg, 60) }}>{l}</p></div>)}
              </div>
            )}
            {v.has.schedule && <div className="mt-8"><Cta to={sectionId(id, 'schedule')} className="-skew-x-12 px-8 py-3 text-lg font-black uppercase" style={{ background: t.primary, color: t.bg, fontFamily: t.head }}>The game plan</Cta></div>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center text-sm font-bold uppercase tracking-[0.3em]" style={{ color: tint(t.fg, 55) }}>{v.name} · {v.year}</footer>}
    />
  );
};
