import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, sectionId, stack, stamp, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Rubik Mono One', 'Rubik:wght@400;500;700');
const P = { head: stack('Rubik Mono One'), body: stack('Rubik'), bg: '#FFF0F6', fg: '#2D0A31', primary: '#FF006E', accent: '#3A86FF', surface: '#FFD6E8' };

/** Milestone Birthday: confetti and big numbers. A party hero with a countdown, the plan, where, throwbacks. */
export const MilestoneBirthday: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '24px', card: 'raised', headingWeight: 400, headingSize: 2.2, headingTracking: '-0.01em', headingCase: 'uppercase', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'milestone-birthday';
  const cd = useCountdownParts(v.startsAtIso);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ timeline: 'alternate', schedule: 'timeline', cards: 'bento', logos: 'wall', gallery: 'mosaic', faq: 'accordion', facts: 'cards', prose: 'lead' }}
      nav={{ cls: { link: 'rounded-full px-3 py-1.5 text-sm font-bold opacity-80 hover:opacity-100', active: '!opacity-100 bg-[color:var(--dv-primary)] text-white' } }}
      contactVariant="card" contactHeading="RSVP questions?"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-16 text-center">
          <img aria-hidden alt="" src={art('confetti', v.name, [t.bg, t.primary, t.accent, '#FFBE0B', '#8338EC'])} className="absolute inset-0 h-full w-full object-cover opacity-80" />
          <div className="relative mx-auto max-w-4xl">
            <p className="inline-block -rotate-3 rounded-full px-5 py-2 text-sm font-bold uppercase tracking-widest text-white" style={{ background: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || "You're invited"}</p>
            <h1 className="mt-6 break-words text-[clamp(2.4rem,8vw,5.8rem)] uppercase leading-[1]" style={{ fontFamily: t.head, color: t.primary, textShadow: `4px 4px 0 ${t.accent}` }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-6 max-w-xl rounded-2xl bg-white/85 px-5 py-3 text-xl font-bold">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-square w-60 rotate-3 rounded-[32px] object-cover shadow-xl" style={{ border: '8px solid #fff' }} />}
            <p className="mt-8 inline-block rounded-2xl bg-white px-6 py-3 text-lg font-bold shadow">{whenLine(v)}{v.venueLine && <span className="block text-base font-medium" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</span>}</p>
            {cd && <div className="mt-8 flex justify-center gap-3" aria-label="Countdown">{cd.map(([n, l]) => <div key={l} className="min-w-16 rounded-2xl px-3 py-2 text-white shadow" style={{ background: t.primary }}><p className="text-2xl" style={{ fontFamily: t.head }}>{n}</p><p className="text-[10px] font-bold uppercase tracking-widest">{l}</p></div>)}</div>}
            {v.wedding.itinerary.length > 0 && <div className="mt-8"><Cta to={sectionId(id, 'itinerary')} className="rounded-full px-8 py-3.5 text-lg font-bold text-white shadow-lg" style={{ background: t.accent }}>The plan</Cta></div>}
          </div>
        </header>
      )}
    />
  );
};
