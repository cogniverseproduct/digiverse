import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, ghost, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Abril Fatface', 'Mulish:wght@400;600;700');
const P = { head: stack('Abril Fatface', 'serif'), body: stack('Mulish'), bg: '#12060A', fg: '#FFF5F5', primary: '#C1121F', accent: '#FDF0D5', surface: '#24090F' };

/** Red Carpet: premiere night. Velvet and spotlights, nominees front and centre, presenters, the carpet gallery. */
export const RedCarpet: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '4px', card: 'filled', headingWeight: 400, headingSize: 3, headingTracking: '0', eyebrow: 'caps', alternate: true, pad: '5rem' });
  const id = 'red-carpet';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ghost()}
      variants={{ cards: 'grid', people: 'poster', gallery: 'mosaic', videos: 'feature', tiers: 'cards', logos: 'roll', faq: 'accordion', facts: 'cards' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wider opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-accent)]', cta: 'rounded px-4 py-2 text-sm font-bold uppercase tracking-wider text-white bg-[color:var(--dv-primary)]' } }}
      contactHeading="Press office"
      hero={(
        <header className="relative isolate flex min-h-[85vh] items-center overflow-hidden px-5 py-20" style={{ background: `repeating-linear-gradient(90deg, #3A0610 0 22px, #2A040B 22px 44px)` }}>
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />}
          <div aria-hidden className="absolute inset-x-0 top-0 -z-0 h-full" style={{ background: `conic-gradient(from 180deg at 30% -10%, transparent 160deg, ${tint(t.accent, 18)} 175deg, transparent 190deg), conic-gradient(from 180deg at 70% -10%, transparent 170deg, ${tint(t.accent, 18)} 185deg, transparent 200deg)` }} />
          <div aria-hidden className="absolute bottom-0 left-1/2 -z-0 h-1/3 w-40 -translate-x-1/2 [clip-path:polygon(35%_0,65%_0,100%_100%,0_100%)]" style={{ background: t.primary }} />
          <div className="relative mx-auto w-full max-w-5xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.4em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Premiere'}</p>
            <h1 className="mt-6 text-[clamp(3rem,10vw,7.5rem)] leading-[0.95]" style={{ fontFamily: t.head, textShadow: '0 6px 40px rgba(0,0,0,.5)' }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-6 max-w-xl text-xl" style={{ color: tint(t.fg, 85) }}>{v.tagline}</p>}
            <p className="mt-8 font-bold uppercase tracking-[0.25em]" style={{ color: t.accent }}>{whenLine(v)}</p>
            {v.venueLine && <p className="mt-1 uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {v.has.awards && <Cta to={sectionId(id, 'awards')} className="rounded px-8 py-3.5 font-bold uppercase tracking-widest text-white" style={{ background: t.primary }}>The nominees</Cta>}
              {v.has.videos && <Cta to={sectionId(id, 'videos')} className="rounded border px-8 py-3.5 font-bold uppercase tracking-widest" style={{ borderColor: t.accent, color: t.accent }}>Watch</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
