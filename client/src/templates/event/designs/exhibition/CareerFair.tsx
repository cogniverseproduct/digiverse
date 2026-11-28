import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Poppins:wght@400;600;700', 'Karla:wght@400;500;700');
const P = { head: stack('Poppins'), body: stack('Karla'), bg: '#FFFFFF', fg: '#1F2937', primary: '#2563EB', accent: '#F59E0B', surface: '#EFF6FF' };

/** Career Fair: encouraging and clear. A friendly hero with a quick count, a searchable employer directory, talks. */
export const CareerFair: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '16px', card: 'raised', headingWeight: 700, headingSize: 2.4, headingTracking: '-0.02em', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'career-fair';
  const sectors = Array.from(new Set(v.exhibitors.map((x) => x.category).filter(Boolean)));
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ schedule: 'list', people: 'cards', faq: 'accordion', tiers: 'cards', logos: 'wall', facts: 'cards', prose: 'lead' }}
      groupVariants={{ exhibitors: 'directory' }}
      nav={{ cta: v.has.exhibitors ? ['Employers', sectionId(id, 'exhibitors')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 text-[color:var(--dv-primary)] font-bold' } }}
      contactVariant="card" contactHeading="Questions? We can help"
      hero={(
        <header className="px-5 pb-16 pt-16" style={{ background: `linear-gradient(160deg, ${t.surface}, ${t.bg} 70%)` }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="inline-flex rounded-full px-4 py-1.5 text-sm font-bold" style={{ background: tint(t.accent, 20), color: '#92400E' }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Careers fair'}</p>
              <h1 className="mt-5 text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[1.05] tracking-[-0.03em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
              <p className="mt-6 font-bold" style={{ color: t.primary }}>{whenLine(v)}</p>
              {v.venueLine && <p style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.exhibitors && <Cta to={sectionId(id, 'exhibitors')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Browse employers</Cta>}
                {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-full border-2 px-7 py-3.5 font-bold" style={{ borderColor: t.primary, color: t.primary }}>Talks</Cta>}
              </div>
            </div>
            <div className="relative">
              {v.hero && <img src={v.hero} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xl" />}
              {(v.exhibitors.length > 0 || sectors.length > 0) && (
                <div className={`${v.hero ? 'absolute -bottom-6 -left-4' : ''} flex gap-3`}>
                  {v.exhibitors.length > 0 && <div className="rounded-2xl bg-white px-5 py-4 shadow-lg"><p className="text-3xl font-bold" style={{ fontFamily: t.head, color: t.primary }}>{v.exhibitors.length}</p><p className="text-sm font-medium">employers</p></div>}
                  {sectors.length > 0 && <div className="rounded-2xl px-5 py-4 shadow-lg" style={{ background: t.accent }}><p className="text-3xl font-bold" style={{ fontFamily: t.head }}>{sectors.length}</p><p className="text-sm font-medium">sectors</p></div>}
                </div>
              )}
            </div>
          </div>
        </header>
      )}
    />
  );
};
