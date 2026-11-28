import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Manrope:wght@500;700;800', 'Inter Tight:wght@400;500;600');
const P = { head: stack('Manrope'), body: stack('Inter Tight'), bg: '#000000', fg: '#F5F5F7', primary: '#2997FF', accent: '#BF5AF2', surface: '#111113' };

/** Keynote Reveal: cinematic product keynote. Gradient type on black, a countdown, bento highlights, tech specs, watch live. */
export const KeynoteReveal: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '24px', card: 'filled', headingWeight: 800, headingSize: 3.4, headingTracking: '-0.04em', eyebrow: 'caps', align: 'center', alternate: false, pad: '6rem' });
  const id = 'keynote-reveal';
  const cd = useCountdownParts(v.startsAtIso);
  const grad = { backgroundImage: `linear-gradient(90deg, ${t.primary}, ${t.accent})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } as React.CSSProperties;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ cards: 'bento', facts: 'table', videos: 'feature', schedule: 'list', faq: 'accordion', prose: 'lead', logos: 'roll', people: 'cards' }}
      nav={{ cta: v.streamUrl ? ['Watch live', ''] : undefined, ctaHref: v.streamUrl || undefined, cls: { link: 'px-3 py-2 text-xs font-medium opacity-70 hover:opacity-100', active: '!opacity-100', cta: 'rounded-full px-4 py-1.5 text-xs font-semibold text-white bg-[color:var(--dv-primary)]' }, style: { background: 'rgba(0,0,0,.72)', backdropFilter: 'saturate(180%) blur(20px)' } }}
      contactVariant="center" contactHeading="Press & questions"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-24 text-center">
          <div className="mx-auto max-w-5xl">
            <p className="text-lg font-semibold" style={{ color: tint(t.fg, 70) }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Special event'}</p>
            <h1 className="mt-4 text-[clamp(3rem,10vw,7.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]" style={{ fontFamily: t.head, ...grad }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-6 max-w-2xl text-2xl font-medium" style={{ color: tint(t.fg, 85) }}>{v.tagline}</p>}
            <p className="mt-6 text-lg" style={{ color: tint(t.fg, 60) }}>{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
            {cd && <div className="mt-10 flex justify-center gap-6" aria-label="Countdown">{cd.map(([n, l]) => <div key={l}><p className="text-5xl font-extrabold tabular-nums tracking-tight" style={{ fontFamily: t.head }}>{n}</p><p className="mt-1 text-xs uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 50) }}>{l}</p></div>)}</div>}
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {v.has.product && <Cta to={sectionId(id, 'product')} className="rounded-full px-7 py-3 font-semibold text-white" style={{ background: t.primary }}>Learn more</Cta>}
              {v.has.videos && <Cta to={sectionId(id, 'videos')} className="rounded-full px-7 py-3 font-semibold" style={{ color: t.primary }}>Watch the film ›</Cta>}
            </div>
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-16 aspect-[16/9] w-full rounded-[28px] object-cover" style={{ boxShadow: `0 40px 120px -20px ${tint(t.accent, 45)}` }} />}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-xs" style={{ color: tint(t.fg, 45), borderTop: `1px solid ${tint(t.fg, 12)}` }}>{v.name} · {v.year}</footer>}
    />
  );
};
