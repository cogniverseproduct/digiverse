import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, sectionId, stack, swash, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Shrikhand', 'Nunito:wght@400;600;800');
const P = { head: stack('Shrikhand'), body: stack('Nunito'), bg: '#FFF4D6', fg: '#2B2118', primary: '#F26B1D', accent: '#2E8B57', surface: '#FFE29A' };

const Wave: React.FC<{ color: string; flip?: boolean }> = ({ color, flip }) => (
  <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className={`block h-10 w-full ${flip ? 'rotate-180' : ''}`}><path d="M0 30 C 240 60, 480 0, 720 30 S 1200 60, 1440 30 V60 H0Z" fill={color} /></svg>
);

/** Open Air Fields: sunshine and grass. A sunburst hero, wavy dividers, rounded line-up cards and a day timetable. */
export const OpenAirFields: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '24px', card: 'raised', headingWeight: 400, headingSize: 3, headingTracking: '0', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'open-air-fields';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ people: 'round', schedule: 'tabs', tiers: 'cards', gallery: 'masonry', faq: 'accordion', logos: 'wall', facts: 'cards' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-extrabold text-white', active: '!opacity-100 font-extrabold text-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Say hi"
      hero={(
        <header className="relative">
          <div className="relative overflow-hidden px-5 pb-24 pt-16 text-center md:pt-24" style={{ background: t.surface }}>
            <img aria-hidden alt="" src={v.hero || art('sunburst', v.name, [t.surface, tint(t.primary, 45), tint('#ffffff', 60), t.primary])} className="absolute inset-0 h-full w-full object-cover opacity-70" />
            <div className="relative mx-auto max-w-4xl">
              <p className="inline-block rounded-full bg-white/90 px-4 py-1.5 text-sm font-extrabold uppercase tracking-widest" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Festival'}</p>
              <h1 className="mt-6 text-[clamp(3rem,10vw,7.5rem)] leading-[0.95]" style={{ fontFamily: t.head, color: t.primary, textShadow: '3px 3px 0 #fff' }}>{v.name}</h1>
              {v.tagline && <p className="mx-auto mt-5 max-w-xl rounded-2xl bg-white/85 px-5 py-3 text-xl font-semibold">{v.tagline}</p>}
              <p className="mt-5 text-lg font-extrabold">{whenLine(v)}</p>
              {v.venueLine && <p className="font-semibold" style={{ color: tint(t.fg, 75) }}>{v.venueLine}</p>}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-full px-8 py-3.5 text-lg font-extrabold text-white shadow-lg transition hover:-translate-y-0.5" style={{ background: t.primary }}>Get tickets</Cta>}
                {v.has.speakers && <Cta to={sectionId(id, 'speakers')} className="rounded-full bg-white px-8 py-3.5 text-lg font-extrabold" style={{ color: t.accent }}>Line-up</Cta>}
              </div>
            </div>
          </div>
          <div className="-mt-10"><Wave color={t.bg} /></div>
        </header>
      )}
      footer={<footer><Wave color={t.accent} /><div className="px-5 pb-8 text-center font-extrabold text-white" style={{ background: t.accent }}>{v.name} · see you in the fields · {v.year}</div></footer>}
    />
  );
};
