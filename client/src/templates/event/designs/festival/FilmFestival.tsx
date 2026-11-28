import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Gloock', 'Manrope:wght@400;500;700');
const P = { head: stack('Gloock', 'serif'), body: stack('Manrope'), bg: '#0E0E0E', fg: '#F2EDE4', primary: '#D4AF37', accent: '#C1121F', surface: '#1A1A1A', onPrimary: '#0E0E0E' };

/** Film Festival: cinematic and classic. A letterboxed hero, screenings by day, guests and jury, competition, trailers. */
export const FilmFestival: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'flat', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem' });
  const id = 'film-festival';
  const bar = <div aria-hidden className="h-10 w-full bg-black md:h-16" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 18px, #2a2a2a 18px 30px)', backgroundSize: '30px 10px', backgroundRepeat: 'repeat-x', backgroundPosition: 'center' }} />;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('★')}
      variants={{ schedule: 'tabs', people: 'portrait', cards: 'grid', tiers: 'table', videos: 'feature', faq: 'accordion', logos: 'roll', gallery: 'strip' }}
      nav={{ cta: v.has.tickets ? ['Passes', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-xs font-bold uppercase tracking-[0.25em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'px-4 py-2 text-xs font-bold uppercase tracking-[0.25em] bg-[color:var(--dv-primary)] text-black' } }}
      contactVariant="center" contactHeading="Press & enquiries"
      hero={(
        <header>
          {bar}
          <div className="relative flex min-h-[70vh] items-center overflow-hidden px-5 py-20 text-center">
            {v.hero && <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
            <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 30%, #0E0E0E 85%)' }} />
            <div className="relative mx-auto max-w-4xl">
              <p className="text-xs font-bold uppercase tracking-[0.5em]" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Festival'}</p>
              <h1 className="mt-6 text-[clamp(2.8rem,9vw,7rem)] leading-[0.95]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mx-auto mt-6 max-w-xl text-xl" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
              <p className="mt-8 text-sm font-bold uppercase tracking-[0.3em]" style={{ color: t.primary }}>{whenLine(v)}</p>
              {v.venueLine && <p className="mt-2 text-sm uppercase tracking-[0.3em]" style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="px-7 py-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ background: t.primary, color: t.bg }}>Screenings</Cta>}
                {v.has.videos && <Cta to={sectionId(id, 'videos')} className="border px-7 py-3 text-xs font-bold uppercase tracking-[0.3em]" style={{ borderColor: tint(t.fg, 40) }}>Trailers</Cta>}
              </div>
            </div>
          </div>
          {bar}
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-xs uppercase tracking-[0.4em]" style={{ color: tint(t.fg, 50) }}>{v.name} · {v.year}</footer>}
    />
  );
};
