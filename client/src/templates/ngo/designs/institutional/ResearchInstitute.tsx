import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, art, gfonts, ngoTheme, ruled, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Spectral:ital,wght@0,400;0,600;1,400', 'IBM Plex Sans:wght@400;500;600');
const P = { head: stack('Spectral', 'serif'), body: stack('IBM Plex Sans'), bg: '#FCFCFD', fg: '#1C2430', primary: '#26547C', accent: '#EF476F', surface: '#EEF2F7' };

/** Research Institute: academic and precise. An abstract-figure hero, research areas, people, publications, news. */
export const ResearchInstitute: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 600, headingSize: 2.4, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'research-institute';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ruled(1)}
      variants={{ cards: 'grid', people: 'list', timeline: 'line', stats: 'cards', faq: 'accordion', facts: 'table', prose: 'split', logos: 'wall', gallery: 'grid' }}
      groupVariants={{ reports: 'directory', programs: 'numbered' }}
      nav={{ cta: v.has.reports ? ['Publications', sectionId(id, 'reports')] : undefined, cls: { link: 'px-3 py-2 text-sm opacity-70 hover:opacity-100', active: '!opacity-100 font-semibold text-[color:var(--dv-primary)]', cta: 'rounded px-4 py-2 text-sm font-semibold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Contact"
      hero={(
        <header className="border-b px-5 pb-14 pt-12" style={{ borderColor: tint(t.fg, 12) }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em]" style={{ color: t.accent }}>{v.badge || 'Research'}</p>
              <h1 className="mt-4 text-[clamp(2.6rem,6vw,4.6rem)] font-semibold leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-xl text-xl italic leading-relaxed" style={{ fontFamily: t.head }}>{v.tagline}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded px-6 py-3 text-sm font-semibold text-white" style={{ background: t.primary }}>Research areas</Cta>}
                {v.has.reports && <Cta to={sectionId(id, 'reports')} className="rounded border px-6 py-3 text-sm font-semibold" style={{ borderColor: t.primary, color: t.primary }}>Latest publications</Cta>}
              </div>
            </div>
            <figure className="rounded border bg-white p-4 shadow-sm" style={{ borderColor: tint(t.fg, 12) }}>
              <img src={v.hero || art('grid', v.name, [t.surface, t.primary, t.accent])} alt="" className="aspect-[4/3] w-full object-cover" />
              <figcaption className="mt-3 text-xs" style={{ color: tint(t.fg, 60) }}><span className="font-semibold" style={{ color: t.accent }}>Fig. 1</span> — {v.shortName || v.name}{v.founded ? `, since ${v.founded}` : ''}</figcaption>
            </figure>
          </div>
        </header>
      )}
    />
  );
};
