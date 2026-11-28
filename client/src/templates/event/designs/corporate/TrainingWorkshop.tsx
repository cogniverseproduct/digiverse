import React from 'react';
import { Check } from 'lucide-react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, numbered, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Urbanist:wght@500;700;800', 'Atkinson Hyperlegible:wght@400;700');
const P = { head: stack('Urbanist'), body: stack('Atkinson Hyperlegible'), bg: '#FFFFFF', fg: '#1E293B', primary: '#4F46E5', accent: '#10B981', surface: '#EEF2FF' };

/** Training Workshop: clear and encouraging. Learning outcomes up front, sessions as numbered modules, enrolment options. */
export const TrainingWorkshop: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '14px', card: 'outline', headingWeight: 800, headingSize: 2.4, headingTracking: '-0.02em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'training-workshop';
  const learn = v.tracks.length ? v.tracks.map((x) => x.name) : v.days.flatMap((d) => d.slots.flatMap((s) => s.sessions.map((x) => x.title)));
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('—')}
      variants={{ schedule: 'timeline', people: 'round', tiers: 'cards', faq: 'accordion', cards: 'numbered', logos: 'wall', prose: 'split' }}
      nav={{ cta: v.has.tickets ? ['Enrol', sectionId(id, 'tickets')] : undefined, cls: { cta: 'rounded-lg px-4 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 text-[color:var(--dv-primary)] font-bold' } }}
      contactVariant="card" contactHeading="Questions about the course"
      hero={(
        <header className="px-5 pb-16 pt-16">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="inline-flex rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-[0.15em]" style={{ background: t.surface, color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Workshop'}</p>
              <h1 className="mt-5 text-[clamp(2.4rem,6vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
              <p className="mt-5 font-bold" style={{ color: t.primary }}>{whenLine(v)}</p>
              {v.venueLine && <p style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-lg px-6 py-3 font-bold text-white" style={{ background: t.primary }}>Enrol now</Cta>}
                {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-lg border-2 px-6 py-3 font-bold" style={{ borderColor: t.primary, color: t.primary }}>See the sessions</Cta>}
              </div>
            </div>
            <div className="rounded-2xl p-7" style={{ background: t.surface }}>
              {v.hero && <img src={v.hero} alt="" className="mb-6 aspect-[16/9] w-full rounded-xl object-cover" />}
              {learn.length > 0 && <>
                <p className="text-sm font-bold uppercase tracking-[0.15em]" style={{ color: t.primary }}>In this workshop</p>
                <ul className="mt-4 space-y-3">{learn.map((x, i) => <li key={`${x}-${i}`} className="flex gap-3"><span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white" style={{ background: t.accent }}><Check className="h-4 w-4" /></span><span className="font-semibold">{x}</span></li>)}</ul>
              </>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
