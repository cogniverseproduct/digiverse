import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, numbered, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Libre Bodoni:ital,wght@0,400;0,700;1,400', 'Public Sans:wght@400;500;600');
const P = { head: stack('Libre Bodoni', 'serif'), body: stack('Public Sans'), bg: '#FFFFFF', fg: '#111827', primary: '#0B3B60', accent: '#E3B04B', surface: '#F3F4F6' };

/** Annual Report: a printed report cover. The letter, the year in numbers, programmes, reports, leadership, governance. */
export const AnnualReport: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 700, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, rule: 'hairline', pad: '5rem' });
  const id = 'annual-report';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('.')}
      variants={{ cards: 'list', stats: 'big', people: 'index', timeline: 'line', faq: 'columns', facts: 'table', prose: 'columns', logos: 'wall', gallery: 'grid' }}
      groupVariants={{ reports: 'directory' }}
      nav={{ cta: v.has.reports ? ['Reports', sectionId(id, 'reports')] : undefined, cls: { link: 'px-3 py-2 text-sm opacity-70 hover:opacity-100', active: '!opacity-100 font-semibold', cta: 'px-4 py-2 text-sm font-semibold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Contact the foundation"
      hero={(
        <header className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col justify-between gap-12 px-6 py-14 md:px-14" style={{ background: t.primary, color: '#fff' }}>
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.3em]"><span style={{ color: t.accent }}>{v.badge || 'Annual report'}</span><span>{v.year}</span></div>
            <div>
              <p aria-hidden className="text-[clamp(5rem,14vw,11rem)] leading-none" style={{ fontFamily: t.head, color: tint(t.accent, 85) }}>{v.year}</p>
              <h1 className="mt-4 text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.05]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 max-w-md text-lg italic text-white/80" style={{ fontFamily: t.head }}>{v.tagline}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              {v.has.stats && <Cta to={sectionId(id, 'stats')} className="px-6 py-3 text-sm font-semibold" style={{ background: t.accent, color: t.fg }}>The year in numbers</Cta>}
              {v.has.reports && <Cta to={sectionId(id, 'reports')} className="border border-white/50 px-6 py-3 text-sm font-semibold">Download reports</Cta>}
            </div>
          </div>
          <Img src={v.hero} seed={v.name} kind="blocks" colors={[t.surface, t.primary, t.accent, '#D1D5DB']} className="h-full min-h-[40vh] w-full object-cover" />
        </header>
      )}
    />
  );
};
