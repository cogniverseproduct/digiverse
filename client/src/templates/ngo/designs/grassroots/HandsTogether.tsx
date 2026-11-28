import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Fredoka:wght@500;600;700', 'Nunito:wght@400;600;700');
const P = { head: stack('Fredoka'), body: stack('Nunito'), bg: '#F8FBFF', fg: '#1D2B3A', primary: '#3A7BD5', accent: '#FFB830', surface: '#E6F0FB' };

/** Hands Together: friendly and rounded. Blob shapes, mission cards, programmes, the team, volunteer roles. */
export const HandsTogether: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '24px', card: 'raised', headingWeight: 700, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'hands-together';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ cards: 'grid', people: 'round', gallery: 'masonry', timeline: 'alternate', faq: 'accordion', stats: 'cards', prose: 'lead', logos: 'wall' }}
      groupVariants={{ mission: 'numbered' }}
      nav={{ cta: v.has.volunteer ? ['Volunteer', sectionId(id, 'volunteer')] : undefined, cls: { link: 'rounded-full px-3 py-1.5 text-sm font-bold opacity-80 hover:opacity-100', active: '!opacity-100 bg-[#E6F0FB] text-[color:var(--dv-primary)]', cta: 'rounded-full px-5 py-2 text-sm font-bold text-[#1D2B3A] bg-[color:var(--dv-accent)]' } }}
      contactVariant="card" contactHeading="Say hello"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-14 text-center">
          <div aria-hidden className="absolute -left-20 top-10 h-72 w-72 rounded-[40%_60%_55%_45%] motion-safe:animate-[pulse_7s_ease-in-out_infinite]" style={{ background: tint(t.accent, 35) }} />
          <div aria-hidden className="absolute -right-24 bottom-0 h-80 w-80 rounded-[60%_40%_45%_55%]" style={{ background: tint(t.primary, 20) }} />
          <div className="relative mx-auto max-w-3xl">
            <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-bold shadow-sm" style={{ color: t.primary }}>🤝 {v.badge || 'Community'}</p>
            <h1 className="mt-6 text-[clamp(2.8rem,8vw,5.6rem)] font-bold leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-5 max-w-xl text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded-full px-7 py-3.5 font-bold text-white shadow-lg" style={{ background: t.primary }}>What we do</Cta>}
              {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-full bg-white px-7 py-3.5 font-bold shadow" style={{ color: t.primary }}>Lend a hand</Cta>}
            </div>
            <Img src={v.hero} seed={v.name} kind="dots" colors={[t.surface, t.primary, t.accent]} className="mx-auto mt-12 aspect-[16/8] w-full rounded-[32px] object-cover shadow-xl" />
          </div>
        </header>
      )}
    />
  );
};
