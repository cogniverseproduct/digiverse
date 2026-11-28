import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, art, gfonts, ngoTheme, numbered, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Zilla Slab:wght@500;600;700', 'Lato:wght@400;700');
const P = { head: stack('Zilla Slab', 'serif'), body: stack('Lato'), bg: '#F1F7F6', fg: '#18332F', primary: '#1F6F78', accent: '#F2A541', surface: '#DCEDEA' };

/** River Commons: contour lines and river teal. Impact numbers in the hero, projects, stories, where we work. */
export const RiverCommons: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '8px', card: 'outline', headingWeight: 700, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, accentBar: true, pad: '4.5rem' });
  const id = 'river-commons';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('/')}
      variants={{ cards: 'grid', stats: 'big', timeline: 'line', people: 'cards', gallery: 'strip', faq: 'accordion', prose: 'split', logos: 'wall' }}
      groupVariants={{ stories: 'list' }}
      nav={{ cls: { cta: 'rounded px-4 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Get in touch"
      hero={(
        <header className="relative overflow-hidden">
          <img aria-hidden alt="" src={art('topo', v.name, [t.surface, tint(t.primary, 45), tint(t.accent, 50)])} className="absolute inset-0 h-full w-full object-cover opacity-70" />
          <div className="relative mx-auto grid max-w-6xl items-end gap-10 px-5 pb-14 pt-16 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: t.primary }}>{v.badge || 'Rivers & communities'}</p>
              <h1 className="mt-4 text-[clamp(2.8rem,7vw,5.4rem)] font-bold leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 max-w-lg text-xl">{v.tagline}</p>}
              {v.regionsLine && <p className="mt-3 text-sm font-bold uppercase tracking-[0.15em]" style={{ color: t.primary }}>{v.regionsLine}</p>}
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="mt-8 rounded px-6 py-3 font-bold text-white" style={{ background: t.primary }}>Our projects</Cta>}
            </div>
            <div>
              {v.hero && <img src={v.hero} alt="" className="aspect-[4/3] w-full rounded-lg object-cover shadow-xl" />}
              {v.stats.length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {v.stats.slice(0, 4).map((s, i) => <div key={i} className="flex flex-col-reverse rounded-lg bg-white/90 p-4 shadow-sm"><dt className="text-xs font-bold uppercase tracking-wider" style={{ color: tint(t.fg, 65) }}>{s.label}</dt><dd className="text-3xl font-bold" style={{ fontFamily: t.head, color: t.primary }}>{s.value}</dd></div>)}
                </dl>
              )}
            </div>
          </div>
        </header>
      )}
    />
  );
};
