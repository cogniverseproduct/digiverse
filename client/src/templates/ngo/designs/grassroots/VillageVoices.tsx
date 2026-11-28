import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, sectionId, stack, swash, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Kalam:wght@400;700', 'Mukta:wght@400;500;700');
const P = { head: stack('Kalam'), body: stack('Mukta'), bg: '#FBF6EC', fg: '#2E2418', primary: '#B5542C', accent: '#E3A72F', surface: '#F1E4CC' };

/** Village Voices: handwritten warmth. A photo pinned to a wall, the work, voices from the community, the team, join us. */
export const VillageVoices: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '14px', card: 'filled', headingWeight: 700, headingSize: 2.8, headingTracking: '0', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'village-voices';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ cards: 'grid', people: 'round', gallery: 'masonry', timeline: 'line', faq: 'accordion', stats: 'cards', prose: 'lead', logos: 'wall' }}
      groupVariants={{ stories: 'list' }}
      nav={{ cta: v.has.volunteer ? ['Join us', sectionId(id, 'volunteer')] : undefined, cls: { link: 'px-3 py-2 text-base font-medium opacity-75 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Come and say namaste"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-12" style={{ backgroundImage: `radial-gradient(${tint(t.primary, 10)} 1.2px, transparent 1.2px)`, backgroundSize: '16px 16px' }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-block -rotate-2 rounded-md px-3 py-1 text-sm font-bold" style={{ background: t.accent }}>{v.badge || 'Community'}</p>
              <h1 className="mt-5 text-[clamp(2.8rem,7vw,5.2rem)] font-bold leading-[1]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 max-w-lg text-2xl" style={{ fontFamily: t.head }}>{v.tagline}</p>}
              {(v.regionsLine || v.cityLine) && <p className="mt-4 font-medium" style={{ color: tint(t.fg, 70) }}>{v.regionsLine || v.cityLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded-full px-7 py-3 font-bold text-white" style={{ background: t.primary }}>Our work</Cta>}
                {v.has.stories && <Cta to={sectionId(id, 'stories')} className="rounded-full border-2 px-7 py-3 font-bold" style={{ borderColor: t.primary, color: t.primary }}>Hear their voices</Cta>}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className="rotate-2 bg-white p-3 pb-12 shadow-xl">
                <Img src={v.hero} seed={v.name} kind="sunburst" colors={[t.surface, t.accent, t.primary]} className="aspect-[4/3] w-full object-cover" />
                <p className="mt-3 text-center text-xl" style={{ fontFamily: t.head }}>{v.shortName || v.name}</p>
              </div>
              <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3" style={{ background: tint(t.accent, 70) }} />
            </div>
          </div>
        </header>
      )}
    />
  );
};
