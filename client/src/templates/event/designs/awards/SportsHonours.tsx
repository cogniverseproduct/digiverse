import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, stamp, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Teko:wght@500;600;700', 'Barlow Semi Condensed:wght@400;500;600');
const P = { head: stack('Teko'), body: stack('Barlow Semi Condensed'), bg: '#0B132B', fg: '#F1F5F9', primary: '#FFB400', accent: '#00B4D8', surface: '#1C2541', onPrimary: '#0B132B' };

/** Sports Honours: broadcast graphics. A lower-third hero, award cards like stat panels, the run of show, highlights. */
export const SportsHonours: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '4px', card: 'raised', headingWeight: 600, headingSize: 3.6, headingTracking: '0.02em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'sports-honours';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ cards: 'grid', people: 'portrait', schedule: 'log', videos: 'feature', tiers: 'stubs', logos: 'wall', faq: 'accordion', facts: 'cards' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-lg font-semibold uppercase tracking-wide opacity-70 hover:opacity-100 [font-family:Teko,sans-serif]', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'px-4 py-1.5 text-lg font-semibold uppercase [font-family:Teko,sans-serif] bg-[color:var(--dv-primary)] text-[#0B132B] [clip-path:polygon(0_0,100%_0,92%_100%,0_100%)]' } }}
      contactVariant="banner" contactHeading="Get in touch"
      hero={(
        <header className="relative isolate flex min-h-[78vh] items-end overflow-hidden">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-60" />}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `linear-gradient(0deg, ${t.bg} 10%, transparent 70%), linear-gradient(115deg, ${tint(t.accent, 30)} 0 20%, transparent 20%)` }} />
          <div className="mx-auto w-full max-w-6xl px-5 pb-14">
            <div className="inline-flex [clip-path:polygon(0_0,100%_0,96%_100%,0_100%)]" style={{ background: t.primary, color: t.bg }}>
              <p className="px-5 py-1.5 text-xl font-semibold uppercase tracking-wide" style={{ fontFamily: t.head }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Awards night'}</p>
            </div>
            <h1 className="mt-3 text-[clamp(3.6rem,12vw,9rem)] font-bold uppercase leading-[0.82]" style={{ fontFamily: t.head }}>{v.name}</h1>
            <div className="mt-4 flex max-w-3xl flex-wrap items-stretch overflow-hidden" style={{ background: t.surface }}>
              <div className="px-4 py-2" style={{ background: t.accent, color: t.bg, fontFamily: t.head }}><span className="text-xl font-semibold uppercase">Live</span></div>
              <p className="flex-1 px-4 py-2 text-lg">{v.tagline || whenLine(v)}</p>
            </div>
            <p className="mt-3 text-lg uppercase tracking-wide" style={{ color: tint(t.fg, 75) }}>{v.tagline ? whenLine(v) : ''}{v.venueLine ? `${v.tagline ? ' · ' : ''}${v.venueLine}` : ''}</p>
            {v.has.awards && <div className="mt-6"><Cta to={sectionId(id, 'awards')} className="px-8 py-2 text-2xl font-semibold uppercase [clip-path:polygon(0_0,100%_0,94%_100%,0_100%)]" style={{ background: t.primary, color: t.bg, fontFamily: t.head }}>The awards</Cta></div>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-6 text-center text-xl uppercase tracking-widest" style={{ fontFamily: t.head, color: tint(t.fg, 55) }}>{v.name} · {v.year}</footer>}
    />
  );
};
