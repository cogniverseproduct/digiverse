import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Outfit:wght@400;600;800', 'Hanken Grotesk:wght@400;500;700');
const P = { head: stack('Outfit'), body: stack('Hanken Grotesk'), bg: '#F5F7FB', fg: '#0E1A2B', primary: '#2D5BFF', accent: '#FF7A59', surface: '#E7ECFB' };

/** Partner Conference: modern SaaS. A soft-gradient hero with registration, an agenda by track, registration cards, sponsor tiers. */
export const PartnerConference: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '16px', card: 'raised', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.03em', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem' });
  const id = 'partner-conference';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ people: 'cards', schedule: 'tabs', cards: 'bento', tiers: 'cards', logos: 'wall', faq: 'accordion', prose: 'lead' }}
      nav={{ cta: v.has.tickets ? ['Register', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 text-[color:var(--dv-primary)] font-semibold' } }}
      contactVariant="card" contactHeading="Talk to the partner team"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-20 text-center md:pt-28">
          <div aria-hidden className="absolute inset-0 -z-0 motion-safe:animate-[pulse_8s_ease-in-out_infinite]" style={{ background: `radial-gradient(40% 50% at 25% 20%, ${tint(t.primary, 22)}, transparent), radial-gradient(35% 45% at 80% 30%, ${tint(t.accent, 25)}, transparent)` }} />
          <div className="relative mx-auto max-w-4xl">
            <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] shadow-sm" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Partner conference'}</p>
            <h1 className="mt-6 text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[1] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-5 max-w-2xl text-xl" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
            <p className="mt-6 font-semibold" style={{ color: t.primary }}>{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-full px-8 py-3.5 font-bold text-white shadow-lg" style={{ background: t.primary, boxShadow: `0 12px 30px -10px ${t.primary}` }}>Register now</Cta>}
              {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-full bg-white px-8 py-3.5 font-bold shadow-sm">Explore the agenda</Cta>}
            </div>
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-14 aspect-[16/7] w-full rounded-2xl object-cover shadow-2xl" />}
          </div>
        </header>
      )}
    />
  );
};
