import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, ornament, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;1,9..144,400', 'Commissioner:wght@400;500;600');
const P = { head: stack('Fraunces', 'serif'), body: stack('Commissioner'), bg: '#FBF3F0', fg: '#3B1F2B', primary: '#9C2C5E', accent: '#E9A23B', surface: '#F5E1DA' };

/** Women’s Circle: editorial warmth. A circular portrait, mission, programmes, her stories, the circle. */
export const WomensCircle: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '999px', card: 'outline', headingWeight: 400, headingSize: 3, headingTracking: '-0.02em', eyebrow: 'italic', align: 'center', alternate: true, pad: '5rem', width: '64rem' });
  const id = 'womens-circle';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('○')}
      variants={{ cards: 'list', people: 'round', gallery: 'grid', timeline: 'alternate', faq: 'accordion', stats: 'big', prose: 'lead', logos: 'roll' }}
      groupVariants={{ mission: 'numbered' }}
      nav={{ cta: v.has.volunteer ? ['Join', sectionId(id, 'volunteer')] : undefined, cls: { link: 'px-3 py-2 text-base italic opacity-75 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'rounded-full px-5 py-2 text-sm font-semibold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Reach the circle"
      hero={(
        <header className="px-5 pb-16 pt-14">
          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1fr_1.1fr]">
            <div className="relative mx-auto aspect-square w-full max-w-sm">
              <div aria-hidden className="absolute inset-0 rounded-full" style={{ border: `2px solid ${t.accent}`, transform: 'translate(14px, -10px)' }} />
              <Img src={v.hero} seed={v.name} kind="petals" colors={[t.surface, t.primary, t.accent]} className="relative h-full w-full rounded-full object-cover" />
            </div>
            <div>
              <p className="text-lg italic" style={{ color: t.primary }}>{v.badge || 'Women & girls'}</p>
              <h1 className="mt-3 text-[clamp(2.8rem,7vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.03em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 text-2xl italic leading-snug" style={{ fontFamily: t.head, color: tint(t.fg, 80) }}>{v.tagline}</p>}
              {(v.regionsLine || v.cityLine) && <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: tint(t.fg, 60) }}>{v.regionsLine || v.cityLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.stories && <Cta to={sectionId(id, 'stories')} className="rounded-full px-7 py-3 font-semibold text-white" style={{ background: t.primary }}>Read her stories</Cta>}
                {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-full border px-7 py-3 font-semibold" style={{ borderColor: t.primary, color: t.primary }}>Join the circle</Cta>}
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
