import React from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Lexend:wght@400;500;600;700', 'Source Sans 3:wght@400;600;700');
const P = { head: stack('Lexend'), body: stack('Source Sans 3'), bg: '#F6FAFB', fg: '#0E2A33', primary: '#0E7C86', accent: '#E4572E', surface: '#E3F1F3' };

/** Medical Congress: clinical clarity. A calm hero with key-fact tiles, a scientific programme in day tabs, faculty in circles. */
export const MedicalCongress: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '10px', card: 'outline', headingWeight: 600, headingSize: 2.3, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, accentBar: true, pad: '4.5rem' });
  const id = 'medical-congress';
  const facts: Array<[React.ReactNode, string, string]> = [
    [<CalendarDays key="d" className="h-5 w-5" />, 'Dates', v.dateRange],
    [<Clock key="t" className="h-5 w-5" />, 'Time', [v.timeText, v.timezone].filter(Boolean).join(' · ')],
    [<MapPin key="p" className="h-5 w-5" />, 'Venue', v.venueLine],
  ].filter(([, , x]) => x) as Array<[React.ReactNode, string, string]>;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ people: 'round', schedule: 'tabs', tiers: 'table', faq: 'accordion', cards: 'grid', logos: 'wall' }}
      nav={{ cta: v.has.tickets ? ['Register', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded-md px-4 py-2 text-sm font-semibold text-white', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Congress secretariat"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-16 md:pt-24" style={{ background: `linear-gradient(180deg, ${t.surface}, ${t.bg})` }}>
          <svg aria-hidden viewBox="0 0 600 120" className="absolute right-0 top-10 hidden w-[42rem] opacity-25 md:block"><path d="M0 60 H180 L210 20 L240 100 L270 40 L290 60 H600" fill="none" stroke={t.primary} strokeWidth="3" /></svg>
          <div className="relative mx-auto max-w-6xl">
            <p className="inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]" style={{ background: tint(t.primary, 12), color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Congress'}</p>
            <h1 className="mt-5 max-w-4xl text-[clamp(2.4rem,6vw,4.4rem)] font-semibold leading-[1.05] tracking-tight" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-5 max-w-2xl text-xl leading-relaxed" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mt-8 aspect-[21/8] w-full rounded-xl object-cover" />}
            {facts.length > 0 && (
              <dl className="mt-10 grid gap-4 sm:grid-cols-3">
                {facts.map(([icon, label, value]) => (
                  <div key={label} className="flex items-start gap-3 rounded-xl border bg-white p-5" style={{ borderColor: tint(t.fg, 12) }}>
                    <span className="mt-0.5" style={{ color: t.primary }}>{icon}</span>
                    <div><dt className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: tint(t.fg, 60) }}>{label}</dt><dd className="mt-1 font-semibold">{value}</dd></div>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-md px-6 py-3 font-semibold text-white" style={{ background: t.primary }}>Scientific programme</Cta>}
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-md border px-6 py-3 font-semibold" style={{ borderColor: t.primary, color: t.primary }}>Registration</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
