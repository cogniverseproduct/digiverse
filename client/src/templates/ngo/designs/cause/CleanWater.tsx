import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, ornament, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Quattrocento:wght@400;700', 'Quattrocento Sans:wght@400;700');
const P = { head: stack('Quattrocento', 'serif'), body: stack('Quattrocento Sans'), bg: '#F3FAFF', fg: '#0B3954', primary: '#087CA7', accent: '#FFC857', surface: '#DDEFFB' };

/** Clean Water: ripples and calm. A droplet-framed hero with expanding rings, impact, projects, stories, regions, partners. */
export const CleanWater: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '16px', card: 'filled', headingWeight: 700, headingSize: 2.6, headingTracking: '0', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem' });
  const id = 'clean-water';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('◦')}
      variants={{ cards: 'grid', stats: 'big', people: 'round', gallery: 'masonry', timeline: 'line', faq: 'accordion', prose: 'lead', logos: 'wall', facts: 'cards' }}
      groupVariants={{ stories: 'list' }}
      nav={{ cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Get in touch"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14 text-center">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            {[0, 1, 2].map((i) => <span key={i} className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full border motion-safe:animate-[ping_6s_cubic-bezier(0,0,.2,1)_infinite]" style={{ borderColor: tint(t.primary, 30), animationDelay: `${i * 2}s` }} />)}
          </div>
          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto w-56 [clip-path:path('M112_0C112_0_0_120_0_180a112_112_0_0_0_224_0C224_120_112_0_112_0Z')] md:w-56">
              <Img src={v.hero} seed={v.name} kind="waves" colors={[t.surface, t.primary, '#BFE3F7']} className="h-[292px] w-[224px] object-cover" />
            </div>
            <p className="mt-8 text-sm font-bold uppercase tracking-[0.35em]" style={{ color: t.primary }}>{v.badge || 'Water & sanitation'}</p>
            <h1 className="mt-4 text-[clamp(2.8rem,7vw,5.2rem)] font-bold leading-[1.02]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-4 max-w-xl text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
            {v.regionsLine && <p className="mt-3 text-sm font-bold uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 55) }}>{v.regionsLine}</p>}
            {v.has.programs && <Cta to={sectionId(id, 'programs')} className="mt-8 rounded-full px-8 py-3.5 font-bold" style={{ background: t.accent, color: t.fg }}>See our projects</Cta>}
          </div>
        </header>
      )}
    />
  );
};
