import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, ornament, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Cormorant Infant:ital,wght@0,400;0,600;1,400', 'Nunito Sans:wght@400;600;700');
const P = { head: stack('Cormorant Infant', 'serif'), body: stack('Nunito Sans'), bg: '#FBF7F2', fg: '#3B3A36', primary: '#7D8F69', accent: '#D8A7A7', surface: '#F1EADF' };

/** Garden Romance: soft florals. A framed invitation hero with a countdown, the story as a timeline, the day, stay and registry. */
export const GardenRomance: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '999px', card: 'outline', headingWeight: 400, headingSize: 3, headingTracking: '0', eyebrow: 'italic', align: 'center', alternate: true, pad: '5rem', width: '64rem' });
  const id = 'garden-romance';
  const cd = useCountdownParts(v.startsAtIso);
  const couple = v.wedding.coupleNames && v.wedding.coupleNames !== v.name ? v.wedding.coupleNames : '';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('✿')}
      variants={{ timeline: 'alternate', schedule: 'timeline', cards: 'grid', logos: 'wall', gallery: 'masonry', faq: 'accordion', facts: 'cards', prose: 'lead' }}
      nav={{ cls: { link: 'px-3 py-2 text-base italic opacity-75 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Questions for us"
      hero={(
        <header className="relative overflow-hidden px-5 py-16">
          <img aria-hidden alt="" src={art('petals', v.name, [t.bg, tint(t.accent, 55), tint(t.primary, 45)])} className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="relative mx-auto max-w-2xl rounded-t-[999px] border px-6 pb-14 pt-24 text-center md:px-14" style={{ borderColor: tint(t.primary, 45), background: tint(t.bg, 88) }}>
            <p className="text-lg italic" style={{ color: t.primary, fontFamily: t.head }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'The wedding of'}</p>
            <h1 className="mt-5 text-[clamp(3rem,9vw,5.8rem)] leading-[0.95]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {couple && <p className="mt-3 text-xl italic" style={{ fontFamily: t.head }}>{couple}</p>}
            {v.tagline && <p className="mt-4 text-lg" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-[4/5] w-2/3 rounded-t-full object-cover" />}
            <div aria-hidden className="mx-auto my-8 flex items-center justify-center gap-3" style={{ color: t.accent }}><span className="h-px w-12" style={{ background: t.accent }} />✿<span className="h-px w-12" style={{ background: t.accent }} /></div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em]">{whenLine(v)}</p>
            {v.venueLine && <p className="mt-2 italic" style={{ fontFamily: t.head, fontSize: '1.2rem' }}>{v.venueLine}</p>}
            {cd && <div className="mt-8 flex justify-center gap-5" aria-label="Countdown">{cd.map(([n, l]) => <div key={l}><p className="text-3xl" style={{ fontFamily: t.head, color: t.primary }}>{n}</p><p className="text-[11px] uppercase tracking-widest" style={{ color: tint(t.fg, 60) }}>{l}</p></div>)}</div>}
            {v.wedding.itinerary.length > 0 && <Cta to={sectionId(id, 'itinerary')} className="mt-8 rounded-full px-7 py-3 text-sm font-bold uppercase tracking-[0.2em] text-white" style={{ background: t.primary }}>The day</Cta>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-12 text-center text-xl italic" style={{ fontFamily: t.head, color: t.primary }}>{v.wedding.initials || v.name} · {v.year}</footer>}
    />
  );
};
