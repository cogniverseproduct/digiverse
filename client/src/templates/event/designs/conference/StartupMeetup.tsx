import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, stamp, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Bricolage Grotesque:opsz,wght@12..96,500;12..96,800', 'Figtree:wght@400;500;700');
const P = { head: stack('Bricolage Grotesque'), body: stack('Figtree'), bg: '#FFF7EC', fg: '#1C1917', primary: '#FF5A36', accent: '#7B61FF', surface: '#FFE7C7' };

/** Startup Meetup: stickers on cream paper. Stamp headings, a run-of-show timeline, ticket stubs and a photo wall. */
export const StartupMeetup: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '22px', card: 'filled', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.03em', eyebrow: 'caps', alternate: false, pad: '4.5rem' });
  const id = 'startup-meetup';
  const sticker = 'inline-block rounded-full px-4 py-2 text-sm font-bold shadow-[3px_3px_0_0_#1C1917] border-2 border-[#1C1917]';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ people: 'cards', schedule: 'timeline', tiers: 'stubs', gallery: 'masonry', faq: 'accordion', logos: 'roll', cards: 'bento' }}
      nav={{ cta: v.has.tickets ? ['Grab a spot', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded-full border-2 border-[#1C1917] px-4 py-2 text-sm font-bold shadow-[2px_2px_0_0_#1C1917]', active: '!opacity-100 font-bold' } }}
      contactVariant="card" contactHeading="Say hello"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-16 md:pt-24">
          <span aria-hidden className="absolute -right-10 top-10 h-48 w-48 rotate-12 rounded-[40%] md:h-72 md:w-72" style={{ background: t.accent }} />
          <span aria-hidden className="absolute bottom-6 left-[55%] h-24 w-24 -rotate-6 rounded-full" style={{ background: t.primary }} />
          <div className="relative mx-auto max-w-6xl">
            <div className="flex flex-wrap gap-3">
              {(v.badge || v.edition) && <span className={`${sticker} -rotate-3`} style={{ background: '#fff' }}>{[v.badge, v.edition].filter(Boolean).join(' · ')}</span>}
              {whenLine(v) && <span className={`${sticker} rotate-2`} style={{ background: t.surface }}>{whenLine(v)}</span>}
              {v.venueLine && <span className={`${sticker} -rotate-1`} style={{ background: '#fff' }}>{v.venueLine}</span>}
            </div>
            <h1 className="mt-8 max-w-4xl text-[clamp(2.8rem,8vw,6.2rem)] font-extrabold leading-[0.95] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-6 max-w-xl text-xl">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mt-8 aspect-[16/9] w-full max-w-2xl -rotate-1 rounded-[22px] border-2 border-[#1C1917] object-cover shadow-[6px_6px_0_0_#1C1917]" />}
            <div className="mt-9 flex flex-wrap gap-4">
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-full border-2 border-[#1C1917] px-7 py-3 font-bold text-white shadow-[4px_4px_0_0_#1C1917] transition hover:-translate-y-0.5" style={{ background: t.primary }}>I’m in</Cta>}
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-full border-2 border-[#1C1917] bg-white px-7 py-3 font-bold shadow-[4px_4px_0_0_#1C1917]">What’s on</Cta>}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center text-sm font-bold" style={{ background: t.fg, color: t.bg }}>{v.name} · made with love · {v.year}</footer>}
    />
  );
};
