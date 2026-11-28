import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Cinzel:wght@400;600;700', 'Montserrat:wght@400;500;600');
const P = { head: stack('Cinzel', 'serif'), body: stack('Montserrat'), bg: '#0A0A0A', fg: '#F5EFE0', primary: '#C9A227', accent: '#E8D9A8', surface: '#161410', onPrimary: '#0A0A0A' };

/** Gala Gold: black tie. Gold-foil type on black, the categories with nominees, the evening, tables, sponsors. */
export const GalaGold: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'outline', headingWeight: 600, headingSize: 2.6, headingTracking: '0.12em', headingCase: 'uppercase', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem' });
  const id = 'gala-gold';
  const foil = { backgroundImage: `linear-gradient(100deg, #8A6D1A, ${t.primary} 30%, #F6E7A9 50%, ${t.primary} 70%, #8A6D1A)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } as React.CSSProperties;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('✦')}
      variants={{ cards: 'list', people: 'portrait', schedule: 'list', tiers: 'cards', logos: 'roll', faq: 'accordion', facts: 'table', prose: 'lead' }}
      nav={{ cta: v.has.tickets ? ['Tables', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-xs uppercase tracking-[0.3em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'border border-[color:var(--dv-primary)] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Enquiries"
      hero={(
        <header className="relative isolate overflow-hidden px-5 py-24 text-center">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25" />}
          <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `radial-gradient(50% 60% at 50% 0%, ${tint(t.primary, 25)}, transparent 70%)` }} />
          <div className="mx-auto max-w-4xl">
            <p className="text-xs uppercase tracking-[0.5em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Awards gala'}</p>
            <h1 className="mt-8 text-[clamp(2.6rem,8vw,6rem)] font-bold uppercase leading-[1.02] tracking-[0.06em]" style={{ fontFamily: t.head, ...foil }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-6 max-w-xl text-lg" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
            <div aria-hidden className="mx-auto my-10 flex items-center justify-center gap-4" style={{ color: t.primary }}><span className="h-px w-24" style={{ background: `linear-gradient(90deg, transparent, ${t.primary})` }} />✦<span className="h-px w-24" style={{ background: `linear-gradient(90deg, ${t.primary}, transparent)` }} /></div>
            <p className="text-sm uppercase tracking-[0.35em]">{whenLine(v)}</p>
            {v.venueLine && <p className="mt-2 text-sm uppercase tracking-[0.35em]" style={{ color: tint(t.fg, 60) }}>{v.venueLine}</p>}
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {v.has.awards && <Cta to={sectionId(id, 'awards')} className="px-8 py-3 text-xs font-semibold uppercase tracking-[0.35em]" style={{ background: t.primary, color: t.bg }}>The categories</Cta>}
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="border px-8 py-3 text-xs uppercase tracking-[0.35em]" style={{ borderColor: t.primary, color: t.primary }}>Book a table</Cta>}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-xs uppercase tracking-[0.5em]" style={{ color: t.primary, borderTop: `1px solid ${tint(t.primary, 30)}` }}>{v.name} · {v.year}</footer>}
    />
  );
};
