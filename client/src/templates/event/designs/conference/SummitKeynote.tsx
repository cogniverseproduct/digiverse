import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, sectionId, stack, tint, useCountdownParts, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Unbounded:wght@400;600;800', 'Inter:wght@400;500;600;700');
const P = { head: stack('Unbounded'), body: stack('Inter'), bg: '#0B1020', fg: '#EEF2FF', primary: '#7C5CFF', accent: '#22E1C3', surface: '#141B34' };

/** Summit Keynote: a night-sky tech summit. Glowing grid hero with a live countdown; speakers as portraits; the schedule in day tabs. */
export const SummitKeynote: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '14px', card: 'raised', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.02em', eyebrow: 'mono', alternate: true, pad: '5.5rem' });
  const cd = useCountdownParts(v.startsAtIso);
  const id = 'summit-keynote';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ people: 'portrait', schedule: 'tabs', tiers: 'cards', logos: 'wall', faq: 'accordion', cards: 'numbered' }}
      eyebrows={{ speakers: '// line-up', schedule: '// agenda', tickets: '// passes', sponsors: '// partners', venue: '// location', faqs: '// support' }}
      nav={{ cta: v.has.tickets ? ['Get tickets', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-semibold text-white', active: '!opacity-100 text-[color:var(--dv-accent)]' }, style: { background: tint(t.bg, 80) } }}
      contactHeading="Talk to the team"
      hero={(
        <header className="relative isolate overflow-hidden px-5 pb-24 pt-20 md:pt-28" style={{ backgroundImage: `linear-gradient(${tint(t.primary, 14)} 1px, transparent 1px), linear-gradient(90deg, ${tint(t.primary, 14)} 1px, transparent 1px)`, backgroundSize: '48px 48px' }}>
          <div aria-hidden className="absolute -left-40 top-10 -z-10 h-[28rem] w-[28rem] rounded-full blur-3xl motion-safe:animate-pulse" style={{ background: tint(t.primary, 45) }} />
          <div aria-hidden className="absolute -right-32 bottom-0 -z-10 h-[22rem] w-[22rem] rounded-full blur-3xl" style={{ background: tint(t.accent, 30) }} />
          {v.hero && <Img src={v.hero} colors={[t.bg, t.primary, t.accent]} className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25" />}
          <div className="mx-auto max-w-6xl">
            <p className="inline-flex flex-wrap items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ borderColor: tint(t.accent, 50), color: t.accent }}>
              {[v.badge, v.edition].filter(Boolean).join(' · ') || 'Summit'}
            </p>
            <h1 className="mt-6 max-w-5xl text-[clamp(2.6rem,8vw,6.5rem)] font-extrabold leading-[0.95] tracking-tight" style={{ fontFamily: t.head }}>
              {v.name}
            </h1>
            {v.tagline && <p className="mt-6 max-w-2xl text-xl leading-relaxed" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
            <p className="mt-6 font-mono text-sm" style={{ color: t.accent }}>{whenLine(v)}{v.venueLine && <span style={{ color: tint(t.fg, 70) }}> · {v.venueLine}</span>}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-full px-7 py-3 font-semibold text-white shadow-[0_0_40px_-8px] transition hover:-translate-y-0.5" style={{ background: t.primary, boxShadow: `0 0 40px -8px ${t.primary}` }}>Get your pass</Cta>}
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-full border px-7 py-3 font-semibold" style={{ borderColor: tint(t.fg, 30) }}>See the agenda</Cta>}
            </div>
            {cd && (
              <dl className="mt-14 grid max-w-xl grid-cols-4 gap-3" aria-label="Time until the event starts">
                {cd.map(([n, l]) => (
                  <div key={l} className="rounded-2xl border px-3 py-4 text-center backdrop-blur" style={{ borderColor: tint(t.primary, 40), background: tint(t.surface, 70) }}>
                    <dd className="text-3xl font-extrabold tabular-nums md:text-4xl" style={{ fontFamily: t.head }}>{n}</dd>
                    <dt className="mt-1 text-[10px] uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 60) }}>{l}</dt>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center font-mono text-xs" style={{ color: tint(t.fg, 55), borderTop: `1px solid ${tint(t.primary, 30)}` }}>© {v.year} {v.name}{v.organizer ? ` · ${v.organizer}` : ''}</footer>}
    />
  );
};
