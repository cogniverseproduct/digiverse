import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, sectionId, stack, stamp, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Comfortaa:wght@500;700', 'Mulish:wght@400;600;700');
const P = { head: stack('Comfortaa'), body: stack('Mulish'), bg: '#FFFBEB', fg: '#1F2937', primary: '#7C3AED', accent: '#F59E0B', surface: '#FEF3C7' };

/** Education For All: bright classroom. A chalk-and-pencil hero, programmes, impact, stories, teach with us, partners. */
export const EducationForAll: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '20px', card: 'raised', headingWeight: 700, headingSize: 2.4, headingTracking: '-0.02em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'education-for-all';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ cards: 'grid', stats: 'cards', people: 'round', gallery: 'mosaic', timeline: 'alternate', faq: 'accordion', prose: 'lead', logos: 'wall', facts: 'cards' }}
      groupVariants={{ programs: 'numbered' }}
      nav={{ cta: v.has.volunteer ? ['Teach with us', sectionId(id, 'volunteer')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Get in touch"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-bold" style={{ background: t.surface, color: '#92400E' }}>✏️ {v.badge || 'Education'}</p>
              <h1 className="mt-5 text-[clamp(2.6rem,6.5vw,4.8rem)] font-bold leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
              {v.regionsLine && <p className="mt-3 font-semibold">{v.regionsLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Our programmes</Cta>}
                {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-full px-7 py-3.5 font-bold" style={{ background: t.accent, color: t.fg }}>Teach with us</Cta>}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-[20px] border-[12px] p-3 shadow-xl" style={{ borderColor: '#B7791F', background: '#264D3C' }}>
                <Img src={v.hero} seed={v.name} kind="confetti" colors={['#264D3C', '#FFFFFF', t.accent, '#A7F3D0']} className="aspect-[4/3] w-full rounded-lg object-cover" />
              </div>
              <div aria-hidden className="absolute -bottom-4 left-8 h-3 w-40 -rotate-3 rounded-full" style={{ background: `linear-gradient(90deg, ${t.accent} 85%, #FCA5A5 85%)` }} />
            </div>
          </div>
        </header>
      )}
    />
  );
};
