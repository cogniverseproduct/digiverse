import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, sectionId, stack, swash, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Gelasio:ital,wght@0,500;0,700;1,500', 'Mulish:wght@400;600;700');
const P = { head: stack('Gelasio', 'serif'), body: stack('Mulish'), bg: '#F3F7EE', fg: '#1E2D1A', primary: '#4A7C2C', accent: '#C88A2B', surface: '#E2ECD5' };

const Leaf: React.FC<{ className?: string; color: string }> = ({ className, color }) => (
  <svg aria-hidden viewBox="0 0 100 100" className={className}><path d="M50 95 C 20 70, 10 40, 50 5 C 90 40, 80 70, 50 95Z" fill={color} /><path d="M50 95 V 20" stroke="rgba(255,255,255,.5)" strokeWidth="2" /></svg>
);

/** Green Roots: leaf and earth. Impact numbers, projects, what we protect, volunteers, partners. */
export const GreenRoots: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '16px', card: 'filled', headingWeight: 700, headingSize: 2.8, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'green-roots';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ cards: 'grid', stats: 'cards', people: 'round', gallery: 'masonry', timeline: 'line', faq: 'accordion', prose: 'lead', logos: 'wall' }}
      groupVariants={{ causes: 'bento' }}
      nav={{ cta: v.has.volunteer ? ['Volunteer', sectionId(id, 'volunteer')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Get in touch"
      hero={(
        <header className="relative overflow-hidden">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div aria-hidden className="absolute inset-0" style={{ background: v.hero ? `linear-gradient(90deg, ${tint(t.fg, 85)} 10%, ${tint(t.fg, 20)})` : t.primary }} />
          <Leaf color={tint(t.accent, 45)} className="absolute -right-10 top-6 h-64 w-64 rotate-[25deg]" />
          <Leaf color={tint('#ffffff', 12)} className="absolute bottom-0 right-40 h-40 w-40 -rotate-12" />
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 text-white">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold backdrop-blur">🌱 {v.badge || 'Environment'}</p>
            <h1 className="mt-5 max-w-3xl text-[clamp(2.8rem,7vw,5.4rem)] font-bold leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-4 max-w-xl text-xl italic text-white/90" style={{ fontFamily: t.head }}>{v.tagline}</p>}
            {v.regionsLine && <p className="mt-3 text-sm font-semibold uppercase tracking-[0.15em] text-white/75">{v.regionsLine}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded-full px-7 py-3 font-bold" style={{ background: t.accent, color: t.fg }}>Our projects</Cta>}
              {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-full border-2 border-white px-7 py-3 font-bold">Plant with us</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
