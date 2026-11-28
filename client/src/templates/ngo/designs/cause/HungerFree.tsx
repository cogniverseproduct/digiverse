import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, sectionId, stack, swash, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Kanit:wght@500;600;700', 'Sarabun:wght@400;500;600');
const P = { head: stack('Kanit'), body: stack('Sarabun'), bg: '#FFFAF2', fg: '#2B1D0E', primary: '#E36414', accent: '#0F4C5C', surface: '#FBE6CF' };

/** Hunger Free: warm and generous. A bowl-shaped hero image, impact, programmes, food points, volunteers, news. */
export const HungerFree: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '18px', card: 'filled', headingWeight: 700, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'hunger-free';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ cards: 'grid', stats: 'big', people: 'round', gallery: 'mosaic', timeline: 'line', faq: 'accordion', prose: 'split', logos: 'wall', facts: 'cards' }}
      groupVariants={{ centres: 'directory' }}
      nav={{ cta: v.has.volunteer ? ['Volunteer', sectionId(id, 'volunteer')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Talk to us"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14" style={{ background: `radial-gradient(70% 60% at 80% 40%, ${t.surface}, ${t.bg})` }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-flex rounded-full px-4 py-1.5 text-sm font-semibold text-white" style={{ background: t.accent }}>{v.badge || 'Food support'}</p>
              <h1 className="mt-5 text-[clamp(2.8rem,7vw,5.2rem)] font-bold leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
              {v.cityLine && <p className="mt-3 font-semibold" style={{ color: t.accent }}>{v.cityLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.centres && <Cta to={sectionId(id, 'centres')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Find a food point</Cta>}
                {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-full border-2 px-7 py-3.5 font-bold" style={{ borderColor: t.accent, color: t.accent }}>Volunteer</Cta>}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <Img src={v.hero} seed={v.name} kind="sunburst" colors={[t.surface, t.primary, '#F7B267']} className="aspect-square w-full rounded-b-full rounded-t-[24px] object-cover shadow-2xl" />
              <div aria-hidden className="absolute -bottom-3 left-1/2 h-4 w-1/2 -translate-x-1/2 rounded-full" style={{ background: tint(t.fg, 15) }} />
            </div>
          </div>
        </header>
      )}
    />
  );
};
