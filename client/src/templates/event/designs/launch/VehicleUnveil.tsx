import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, ghost, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Audiowide', 'Titillium Web:wght@400;600;700');
const P = { head: stack('Audiowide'), body: stack('Titillium Web'), bg: '#0E1116', fg: '#E8EDF2', primary: '#00A3FF', accent: '#FF6B00', surface: '#161B22', onPrimary: '#0E1116' };

/** Vehicle Unveil: speed and light. A motion-blurred hero, big performance numbers, specifications, film and gallery. */
export const VehicleUnveil: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '6px', card: 'outline', headingWeight: 400, headingSize: 2.6, headingTracking: '0.04em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '5rem' });
  const id = 'vehicle-unveil';
  const metrics = v.product.highlights.filter((h) => h.metric).slice(0, 3);
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ghost()}
      variants={{ cards: 'grid', facts: 'table', videos: 'feature', gallery: 'strip', prose: 'lead', faq: 'accordion', schedule: 'list', logos: 'roll' }}
      nav={{ cls: { link: 'px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] opacity-65 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactHeading="Press & test drives"
      hero={(
        <header className="relative isolate overflow-hidden">
          <div className="relative flex min-h-[78vh] items-end px-5 pb-12 pt-24">
            {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-60" />}
            <div aria-hidden className="absolute inset-0 -z-10" style={{ background: `linear-gradient(0deg, ${t.bg} 5%, transparent 55%), repeating-linear-gradient(180deg, transparent 0 14px, ${tint(t.primary, 6)} 14px 15px)` }} />
            <div aria-hidden className="absolute left-0 top-1/2 -z-10 h-px w-full motion-safe:animate-pulse" style={{ background: `linear-gradient(90deg, transparent, ${t.primary}, transparent)` }} />
            <div className="mx-auto w-full max-w-6xl">
              <p className="text-xs font-bold uppercase tracking-[0.45em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' / ') || 'Unveil'}</p>
              <h1 className="mt-4 break-words text-[clamp(2.6rem,9vw,7rem)] uppercase italic leading-[0.95]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-2xl" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.25em]" style={{ color: t.primary }}>{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
              {v.has.product && <div className="mt-8"><Cta to={sectionId(id, 'product')} className="px-8 py-3 text-sm font-bold uppercase tracking-[0.25em] [clip-path:polygon(12px_0,100%_0,calc(100%-12px)_100%,0_100%)]" style={{ background: t.primary, color: t.bg }}>Discover</Cta></div>}
            </div>
          </div>
          {metrics.length > 0 && (
            <dl className="mx-auto grid max-w-6xl grid-cols-1 gap-px px-5 pb-10 sm:grid-cols-3">
              {metrics.map((m, i) => <div key={i} className="flex flex-col-reverse border-t-2 py-4" style={{ borderColor: t.primary }}><dt className="mt-1 text-sm uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 60) }}>{m.title}</dt><dd className="text-4xl" style={{ fontFamily: t.head }}>{m.metric}</dd></div>)}
            </dl>
          )}
        </header>
      )}
    />
  );
};
