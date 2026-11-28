import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, ornament, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Vollkorn:ital,wght@0,400;0,600;0,700;1,400', 'Lato:wght@400;700');
const P = { head: stack('Vollkorn', 'serif'), body: stack('Lato'), bg: '#F5F0E6', fg: '#2D241B', primary: '#6E3B1F', accent: '#2F6F5E', surface: '#E8DDC8' };

/** Heritage Foundation: a museum wall. An arched gallery frame, history, purpose, projects, the collection, trustees. */
export const HeritageFoundation: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 600, headingSize: 2.8, headingTracking: '0', eyebrow: 'italic', align: 'center', alternate: true, pad: '5rem', width: '64rem' });
  const id = 'heritage-foundation';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('⁂')}
      variants={{ cards: 'grid', gallery: 'masonry', people: 'portrait', stats: 'cards', timeline: 'alternate', faq: 'accordion', facts: 'table', prose: 'lead', logos: 'roll' }}
      groupVariants={{ mission: 'numbered' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm uppercase tracking-[0.15em] opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Visit & contact"
      hero={(
        <header className="px-5 pb-16 pt-12">
          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.1fr]">
            <div className="mx-auto w-full max-w-sm rounded-t-[999px] p-3 shadow-xl" style={{ background: t.primary }}>
              <Img src={v.hero} seed={v.name} kind="arcs" colors={[t.surface, t.primary, t.accent]} className="aspect-[3/4] w-full rounded-t-[999px] object-cover" />
              <p className="py-3 text-center text-xs uppercase tracking-[0.3em] text-white/80">{v.founded ? `Since ${v.founded}` : v.shortName || v.name}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em]" style={{ color: t.accent }}>{v.badge || 'Heritage & conservation'}</p>
              <h1 className="mt-4 text-[clamp(2.8rem,7vw,5rem)] font-semibold leading-[1.02]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 text-2xl italic leading-snug" style={{ fontFamily: t.head }}>{v.tagline}</p>}
              {v.cityLine && <p className="mt-4 text-sm uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 60) }}>{v.cityLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="px-6 py-3 text-sm uppercase tracking-[0.2em] text-white" style={{ background: t.primary }}>Our projects</Cta>}
                {v.has.gallery && <Cta to={sectionId(id, 'gallery')} className="border px-6 py-3 text-sm uppercase tracking-[0.2em]" style={{ borderColor: t.primary, color: t.primary }}>The collection</Cta>}
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
