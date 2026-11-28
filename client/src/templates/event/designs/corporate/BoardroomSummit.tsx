import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Libre Baskerville:wght@400;700', 'Public Sans:wght@400;500;600;700');
const P = { head: stack('Libre Baskerville', 'serif'), body: stack('Public Sans'), bg: '#FFFFFF', fg: '#1B2430', primary: '#22313F', accent: '#B08D57', surface: '#F2F4F7' };

/** Boardroom Summit: composed and corporate. Key facts beside the title, a timed agenda, executive speakers, logistics. */
export const BoardroomSummit: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 700, headingSize: 2.2, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, accentBar: true, pad: '4.5rem' });
  const id = 'boardroom-summit';
  const facts = ([['Date', v.dateRange], ['Time', v.timeText], ['Time zone', v.timezone], ['Venue', v.venueLine], ['Host', v.organizer]] as const).filter(([, x]) => x);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ people: 'list', schedule: 'table', faq: 'accordion', facts: 'table', logos: 'wall', cards: 'grid', tiers: 'table' }}
      eyebrows={{ about: 'Overview', speakers: 'Who is speaking', schedule: 'Timings', venue: 'Location', travel: 'Arrival', faqs: 'Before you come' }}
      nav={{ cta: v.has.schedule ? ['Agenda', sectionId(id, 'schedule')] : undefined, cls: { cta: 'rounded px-4 py-2 text-sm font-semibold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-semibold' } }}
      contactVariant="split" contactHeading="Event office"
      hero={(
        <header className="px-5 pb-16 pt-14" style={{ background: `linear-gradient(180deg, ${t.surface} 0%, ${t.bg} 100%)` }}>
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Summit'}</p>
              <h1 className="mt-4 text-[clamp(2.4rem,5.5vw,4.4rem)] font-bold leading-[1.08]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-xl text-xl leading-relaxed" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded px-6 py-3 font-semibold text-white" style={{ background: t.primary }}>View the agenda</Cta>}
                {v.bookingUrl && <Cta href={v.bookingUrl} className="rounded border px-6 py-3 font-semibold" style={{ borderColor: t.primary, color: t.primary }}>Register</Cta>}
              </div>
              {v.hero && <Img src={v.hero} colors={[t.surface, t.primary, t.accent]} className="mt-10 aspect-[21/9] w-full rounded object-cover" />}
            </div>
            <dl className="self-start rounded border bg-white p-6 shadow-sm" style={{ borderColor: tint(t.fg, 12) }}>
              {facts.map(([l, x]) => (
                <div key={l} className="border-b py-3 last:border-0" style={{ borderColor: tint(t.fg, 10) }}>
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: t.accent }}>{l}</dt>
                  <dd className="mt-1 font-semibold">{x}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>
      )}
    />
  );
};
