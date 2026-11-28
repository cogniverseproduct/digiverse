import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Limelight', 'Raleway:wght@400;500;700');
const P = { head: stack('Limelight', 'serif'), body: stack('Raleway'), bg: '#12100E', fg: '#EFE3C8', primary: '#C9A04E', accent: '#9E2B25', surface: '#1E1A16', onPrimary: '#12100E' };

/** Jazz Club: smoky art deco. A deco-framed hero, performers on a programme card, sets by evening, reservations. */
export const JazzClub: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '2px', card: 'outline', headingWeight: 400, headingSize: 2.6, headingTracking: '0.04em', eyebrow: 'italic', align: 'center', alternate: true, pad: '5rem', width: '64rem' });
  const id = 'jazz-club';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('◆')}
      variants={{ people: 'list', schedule: 'list', tiers: 'table', faq: 'columns', logos: 'roll', gallery: 'grid', cards: 'list' }}
      nav={{ cta: v.has.tickets ? ['Reserve', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-xs uppercase tracking-[0.25em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'border border-[color:var(--dv-primary)] px-4 py-2 text-xs uppercase tracking-[0.25em] text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="The house"
      hero={(
        <header className="relative overflow-hidden px-5 py-16 md:py-24">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 sepia" />}
          <div className="relative mx-auto max-w-3xl p-2" style={{ border: `1px solid ${t.primary}` }}>
            <div className="px-6 py-12 text-center md:px-14" style={{ border: `3px double ${t.primary}` }}>
              <svg aria-hidden viewBox="0 0 120 30" className="mx-auto h-8 w-32"><path d="M0 28 L60 2 L120 28 M20 28 L60 10 L100 28 M40 28 L60 18 L80 28" fill="none" stroke={t.primary} strokeWidth="1.5" /></svg>
              <p className="mt-6 text-xs uppercase tracking-[0.45em]" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Live music'}</p>
              <h1 className="mt-5 text-[clamp(2.6rem,8vw,5.5rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 text-lg italic" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
              <div aria-hidden className="mx-auto my-8 h-px w-40" style={{ background: t.primary }} />
              <p className="uppercase tracking-[0.25em]">{whenLine(v)}</p>
              {v.venueLine && <p className="mt-2 text-sm uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="mt-9 px-8 py-3 text-xs uppercase tracking-[0.35em]" style={{ background: t.primary, color: t.bg }}>Reserve a table</Cta>}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-xs uppercase tracking-[0.35em]" style={{ color: tint(t.fg, 50), borderTop: `1px solid ${tint(t.primary, 30)}` }}>{v.name} · {v.year}</footer>}
    />
  );
};
