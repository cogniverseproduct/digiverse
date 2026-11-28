import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, art, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Epilogue:wght@500;700;800', 'Inter:wght@400;500;600');
const P = { head: stack('Epilogue'), body: stack('Inter'), bg: '#F6F8FB', fg: '#0A2540', primary: '#0A2540', accent: '#00B3A4', surface: '#E7EEF6' };

/** Global Trust: modern and global. A navy gradient hero with reach figures, programmes, regions, partners, reports. */
export const GlobalTrust: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '14px', card: 'raised', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.03em', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem' });
  const id = 'global-trust';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ cards: 'grid', stats: 'big', people: 'cards', timeline: 'alternate', faq: 'accordion', facts: 'cards', prose: 'lead', logos: 'wall', gallery: 'mosaic' }}
      groupVariants={{ reports: 'list', mission: 'bento' }}
      nav={{ cta: v.has.programs ? ['Our work', sectionId(id, 'programs')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-semibold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-semibold text-[color:var(--dv-accent)]' } }}
      contactVariant="card" contactHeading="Talk to us"
      hero={(
        <header className="relative isolate overflow-hidden px-5 pb-20 pt-20 text-white" style={{ background: `linear-gradient(135deg, ${t.primary} 30%, #0E4A6E)` }}>
          <img aria-hidden alt="" src={art('rings', v.name, [t.primary, tint(t.accent, 50), tint('#ffffff', 15)])} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="inline-flex rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]" style={{ background: tint(t.accent, 25), color: '#7FF5EA' }}>{v.badge || 'Foundation'}</p>
              <h1 className="mt-6 text-[clamp(2.6rem,7vw,5rem)] font-extrabold leading-[1] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-lg text-xl text-white/80">{v.tagline}</p>}
              {v.regionsLine && <p className="mt-4 text-sm font-semibold uppercase tracking-[0.15em] text-white/60">{v.regionsLine}</p>}
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="mt-8 rounded-full px-7 py-3.5 font-semibold" style={{ background: t.accent, color: t.primary }}>Explore programmes</Cta>}
            </div>
            <div>
              {v.hero && <img src={v.hero} alt="" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-2xl" />}
              {v.stats.length > 0 && (
                <dl className={`grid grid-cols-2 gap-3 ${v.hero ? '-mt-10 px-4' : ''}`}>
                  {v.stats.slice(0, 4).map((s, i) => <div key={i} className="flex flex-col-reverse rounded-xl bg-white p-4 shadow-lg" style={{ color: t.fg }}><dt className="text-xs font-medium" style={{ color: tint(t.fg, 60) }}>{s.label}</dt><dd className="text-3xl font-extrabold tracking-tight" style={{ fontFamily: t.head, color: t.accent }}>{s.value}</dd></div>)}
                </dl>
              )}
            </div>
          </div>
        </header>
      )}
    />
  );
};
