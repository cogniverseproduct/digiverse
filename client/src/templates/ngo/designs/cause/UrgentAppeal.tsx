import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, sectionId, stack, stamp, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Barlow Condensed:wght@600;700;800', 'Barlow:wght@400;500;600');
const P = { head: stack('Barlow Condensed'), body: stack('Barlow'), bg: '#FFFFFF', fg: '#111111', primary: '#D62828', accent: '#F77F00', surface: '#FFF1E6' };

/** Urgent Appeal: direct and urgent. A bold appeal banner, the situation, impact, needs, the latest, how to help. */
export const UrgentAppeal: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '4px', card: 'filled', headingWeight: 800, headingSize: 3, headingTracking: '0', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'urgent-appeal';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ cards: 'grid', stats: 'big', timeline: 'line', people: 'list', faq: 'accordion', facts: 'cards', prose: 'split', logos: 'wall', gallery: 'mosaic' }}
      groupVariants={{ causes: 'numbered' }}
      nav={{ cta: v.has.support ? ['How to help', sectionId(id, 'support')] : undefined, cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wide opacity-75 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'rounded px-4 py-2 text-sm font-bold uppercase text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Contact the appeal team"
      hero={(
        <header>
          <div className="px-5 py-2 text-center text-sm font-bold uppercase tracking-[0.25em] text-white" style={{ background: t.primary }}>{v.badge || 'Appeal'}{v.regionsLine ? ` · ${v.regionsLine}` : ''}</div>
          <div className="relative isolate overflow-hidden px-5 py-16 md:py-24">
            {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />}
            <div aria-hidden className="absolute inset-0 -z-10" style={{ background: v.hero ? `linear-gradient(90deg, rgba(17,17,17,.9) 35%, rgba(17,17,17,.35))` : t.fg }} />
            <div className="mx-auto max-w-6xl text-white">
              <h1 className="max-w-4xl text-[clamp(3rem,9vw,7rem)] font-extrabold uppercase leading-[0.9]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-2xl text-2xl font-semibold" style={{ color: t.accent }}>{v.tagline}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.support && <Cta to={sectionId(id, 'support')} className="rounded px-8 py-4 text-xl font-bold uppercase" style={{ background: t.primary, fontFamily: t.head }}>How you can help</Cta>}
                {v.has.updates && <Cta to={sectionId(id, 'updates')} className="rounded border-2 border-white px-8 py-4 text-xl font-bold uppercase" style={{ fontFamily: t.head }}>Latest updates</Cta>}
              </div>
            </div>
          </div>
          {v.stats.length > 0 && (
            <dl className="grid grid-cols-2 md:grid-cols-4" style={{ background: t.surface }}>
              {v.stats.slice(0, 4).map((s, i) => <div key={i} className="flex flex-col-reverse border-r px-5 py-5 last:border-r-0" style={{ borderColor: tint(t.primary, 20) }}><dt className="text-sm font-semibold uppercase tracking-wide">{s.label}</dt><dd className="text-4xl font-extrabold" style={{ fontFamily: t.head, color: t.primary }}>{s.value}</dd></div>)}
            </dl>
          )}
        </header>
      )}
    />
  );
};
