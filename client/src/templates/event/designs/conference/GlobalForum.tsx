import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, numbered, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Sora:wght@400;600;700', 'Noto Sans:wght@400;500;700');
const P = { head: stack('Sora'), body: stack('Noto Sans'), bg: '#F4F6FA', fg: '#0B1B2B', primary: '#1446A0', accent: '#00A6A6', surface: '#E5EBF5' };

/** Global Forum: diplomatic and open. Contour-line hero with the time zone, a join-online panel, programme themes and day tabs. */
export const GlobalForum: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '12px', card: 'raised', headingWeight: 700, headingSize: 2.4, headingTracking: '-0.02em', eyebrow: 'caps', alternate: true, pad: '5rem' });
  const id = 'global-forum';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('/')}
      variants={{ people: 'round', schedule: 'tabs', cards: 'numbered', faq: 'accordion', logos: 'wall', facts: 'cards' }}
      nav={{ cta: v.streamUrl ? ['Watch online', ''] : undefined, ctaHref: v.streamUrl || undefined, cls: { cta: 'rounded-full px-4 py-2 text-sm font-semibold text-white', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Get in touch"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-20 text-white md:pt-28" style={{ background: t.primary }}>
          <img aria-hidden alt="" src={v.hero || art('topo', v.name, [t.primary, tint('#ffffff', 35), t.accent])} className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-screen" />
          <div className="relative mx-auto max-w-6xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em]" style={{ color: '#9FF3F3' }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Forum'}</p>
            <h1 className="mt-5 max-w-4xl text-[clamp(2.5rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-tight" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-5 max-w-2xl text-xl text-white/85">{v.tagline}</p>}
            <dl className="mt-10 grid max-w-3xl gap-px overflow-hidden rounded-xl bg-white/20 sm:grid-cols-3">
              {([['Dates', v.dateRange], ['Time', v.timeText], ['Time zone', v.timezone]] as const).filter(([, x]) => x).map(([l, x]) => (
                <div key={l} className="bg-[#0b2f73]/70 p-5 backdrop-blur"><dt className="text-xs uppercase tracking-[0.2em] text-white/70">{l}</dt><dd className="mt-1 text-lg font-semibold">{x}</dd></div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-full bg-white px-6 py-3 font-semibold" style={{ color: t.primary }}>Programme</Cta>}
              {v.has.virtual && <Cta to={sectionId(id, 'virtual')} className="rounded-full border border-white/60 px-6 py-3 font-semibold">{v.virtualMode === 'Hybrid' ? 'Attend in person or online' : 'Join online'}</Cta>}
            </div>
            {v.venueLine && <p className="mt-6 text-sm text-white/75">{v.venueLine}</p>}
          </div>
        </header>
      )}
    />
  );
};
