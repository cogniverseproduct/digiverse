import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, numbered, sectionId, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('IBM Plex Serif:wght@400;600;700', 'IBM Plex Sans:wght@400;500;600');
const P = { head: stack('IBM Plex Serif', 'serif'), body: stack('IBM Plex Sans'), bg: '#FFFFFF', fg: '#161616', primary: '#14325C', accent: '#E0A800', surface: '#F2F4F8' };

/** Industry Honours: professional recognition. Key dates, numbered categories with shortlists, judges, partners. */
export const IndustryHonours: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 600, headingSize: 2.4, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, accentBar: true, pad: '4.5rem' });
  const id = 'industry-honours';
  const nominees = v.awards.reduce((n, a) => n + a.nominees.length, 0);
  const stats = ([['Categories', v.awards.length ? String(v.awards.length) : ''], ['Shortlisted', nominees ? String(nominees) : ''], ['Ceremony', v.dateRange], ['Venue', v.venueLine]] as const).filter(([, x]) => x);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('.')}
      variants={{ cards: 'numbered', people: 'list', schedule: 'table', tiers: 'table', logos: 'wall', faq: 'accordion', facts: 'table', prose: 'split' }}
      nav={{ cta: v.has.tickets ? ['Book', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded px-4 py-2 text-sm font-semibold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-semibold text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Awards team"
      hero={(
        <header style={{ background: t.primary, color: '#fff' }}>
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: t.accent }}><span aria-hidden className="h-2 w-2 rounded-full" style={{ background: t.accent }} />{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Industry awards'}</p>
              <h1 className="mt-5 text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[1.05]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 max-w-xl text-xl text-white/80">{v.tagline}</p>}
              {(v.timeText || v.timezone) && <p className="mt-3 text-white/70">{[v.timeText, v.timezone].filter(Boolean).join(' · ')}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.awards && <Cta to={sectionId(id, 'awards')} className="rounded px-6 py-3 font-semibold" style={{ background: t.accent, color: t.fg }}>See the shortlists</Cta>}
                {v.bookingUrl && <Cta href={v.bookingUrl} className="rounded border border-white/50 px-6 py-3 font-semibold">Book places</Cta>}
              </div>
            </div>
            <div>
              {v.hero && <img src={v.hero} alt="" className="mb-4 aspect-[16/10] w-full rounded object-cover" />}
              {stats.length > 0 && <dl className="grid grid-cols-2 gap-px overflow-hidden rounded" style={{ background: tint('#ffffff', 20) }}>{stats.map(([l, x]) => <div key={l} className="p-4" style={{ background: t.primary }}><dt className="text-xs uppercase tracking-[0.15em] text-white/60">{l}</dt><dd className="mt-1 font-semibold" style={{ fontFamily: t.head }}>{x}</dd></div>)}</dl>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
