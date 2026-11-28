import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Familjen Grotesk:wght@500;600;700', 'Figtree:wght@400;500;600');
const P = { head: stack('Familjen Grotesk'), body: stack('Figtree'), bg: '#FFFFFF', fg: '#0F172A', primary: '#16A34A', accent: '#0EA5E9', surface: '#F1F5F9' };

/** Impact Fund: data first. A dashboard hero with metric tiles and bars, the thesis, portfolio, partners, reports. */
export const ImpactFund: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '12px', card: 'outline', headingWeight: 700, headingSize: 2.4, headingTracking: '-0.03em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'impact-fund';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ cards: 'grid', stats: 'cards', people: 'list', timeline: 'line', faq: 'accordion', facts: 'table', prose: 'split', logos: 'wall', gallery: 'grid' }}
      groupVariants={{ reports: 'directory', mission: 'bento', programs: 'directory' }}
      nav={{ cta: v.has.reports ? ['Reports', sectionId(id, 'reports')] : undefined, cls: { cta: 'rounded-lg px-4 py-2 text-sm font-semibold text-white bg-[#0F172A]', active: '!opacity-100 font-semibold text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Contact the fund"
      hero={(
        <header className="px-5 pb-14 pt-14" style={{ background: `linear-gradient(180deg, ${t.surface}, ${t.bg})` }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm" style={{ color: t.primary }}><span aria-hidden className="h-2 w-2 rounded-full motion-safe:animate-pulse" style={{ background: t.primary }} />{v.badge || 'Impact fund'}</p>
              <h1 className="mt-5 text-[clamp(2.6rem,6vw,4.6rem)] font-bold leading-[1.02] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 max-w-lg text-xl" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="mt-8 rounded-lg px-6 py-3 font-semibold text-white" style={{ background: t.primary }}>See the portfolio</Cta>}
            </div>
            <div className="rounded-2xl border bg-white p-5 shadow-xl" style={{ borderColor: tint(t.fg, 10) }}>
              {v.hero && <img src={v.hero} alt="" className="mb-4 aspect-[16/8] w-full rounded-xl object-cover" />}
              {v.stats.length > 0 ? (
                <dl className="grid grid-cols-2 gap-3">
                  {v.stats.slice(0, 4).map((s, i) => (
                    <div key={i} className="flex flex-col-reverse rounded-xl border-t-4 p-4" style={{ background: t.surface, borderColor: i % 2 ? t.accent : t.primary }}>
                      <dt className="text-xs font-medium" style={{ color: tint(t.fg, 60) }}>{s.label}</dt>
                      <dd className="text-3xl font-bold tracking-tight" style={{ fontFamily: t.head }}>{s.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : <p className="text-lg" style={{ fontFamily: t.head }}>{v.mission || v.shortName || v.name}</p>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
