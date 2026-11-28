import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, ruled, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Literata:ital,opsz,wght@0,7..72,400;0,7..72,700;1,7..72,400', 'Source Sans 3:wght@400;600;700');
const P = { head: stack('Literata', 'serif'), body: stack('Source Sans 3'), bg: '#FFFFFF', fg: '#1A1A1A', primary: '#9B1D20', accent: '#3D5A80', surface: '#F4F1EC' };

/** Policy Centre: a newspaper front page. Masthead, mandate, analysis as articles, papers, experts. */
export const PolicyCentre: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 700, headingSize: 2.4, headingTracking: '-0.01em', eyebrow: 'caps', alternate: false, rule: 'hairline', pad: '4rem' });
  const id = 'policy-centre';
  const lead = v.updates[0];
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ruled(3)}
      variants={{ cards: 'list', people: 'index', timeline: 'line', stats: 'cards', faq: 'columns', facts: 'table', prose: 'columns', logos: 'roll', gallery: 'grid' }}
      groupVariants={{ reports: 'directory', mission: 'numbered' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wide opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Media & enquiries"
      hero={(
        <header className="px-5 pb-10 pt-8">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b py-2 text-xs font-semibold uppercase tracking-[0.2em]" style={{ borderColor: t.fg }}>
              <span style={{ color: t.primary }}>{v.badge || 'Policy research'}</span><span>{v.cityLine || v.year}</span>
            </div>
            <h1 className="border-b-4 py-6 text-center text-[clamp(2.6rem,8vw,6rem)] font-bold leading-[0.95] tracking-[-0.02em]" style={{ fontFamily: t.head, borderColor: t.fg }}>{v.name}</h1>
            {v.tagline && <p className="border-b py-3 text-center text-lg italic" style={{ fontFamily: t.head, borderColor: tint(t.fg, 25) }}>{v.tagline}</p>}
            <div className="mt-8 grid gap-8 md:grid-cols-[2fr_1fr]">
              <div>{v.hero && <img src={v.hero} alt="" className="aspect-[16/9] w-full object-cover grayscale-[30%]" />}</div>
              <aside className="border-l pl-6" style={{ borderColor: tint(t.fg, 20) }}>
                {lead ? <>
                  <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: t.primary }}>Latest analysis</p>
                  <p className="mt-2 text-2xl font-bold leading-tight" style={{ fontFamily: t.head }}>{lead.title}</p>
                </> : null}
                {v.has.updates && <Cta to={sectionId(id, 'updates')} className="mt-5 text-sm font-bold uppercase tracking-wide" style={{ color: t.accent }}>Read the analysis →</Cta>}
                {v.has.reports && <Cta to={sectionId(id, 'reports')} className="mt-3 block text-sm font-bold uppercase tracking-wide" style={{ color: t.accent }}>Papers →</Cta>}
              </aside>
            </div>
          </div>
        </header>
      )}
    />
  );
};
