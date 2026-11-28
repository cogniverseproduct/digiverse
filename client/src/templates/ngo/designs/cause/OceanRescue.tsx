import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, art, gfonts, ngoTheme, sectionId, stack, swash, useNgoView } from '../../kit/design';

const FONTS = gfonts('Josefin Sans:wght@400;600;700', 'Karla:wght@400;500;700');
const P = { head: stack('Josefin Sans'), body: stack('Karla'), bg: '#F1F8FB', fg: '#0B2A3C', primary: '#006D77', accent: '#FF8C61', surface: '#D8ECF2' };

const Wave: React.FC<{ fill: string; className?: string }> = ({ fill, className }) => (
  <svg aria-hidden viewBox="0 0 1440 90" preserveAspectRatio="none" className={className}><path d="M0 45 C 240 90, 480 0, 720 45 S 1200 90, 1440 45 V90 H0Z" fill={fill} /></svg>
);

/** Ocean Rescue: under the waves. A deep-water hero with rising bubbles, impact, missions, rescue stories, volunteers. */
export const OceanRescue: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '18px', card: 'raised', headingWeight: 700, headingSize: 2.6, headingTracking: '0.01em', headingCase: 'uppercase', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'ocean-rescue';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ cards: 'grid', stats: 'big', people: 'round', gallery: 'strip', timeline: 'alternate', faq: 'accordion', prose: 'lead', logos: 'wall', facts: 'cards' }}
      groupVariants={{ stories: 'list' }}
      nav={{ cta: v.has.volunteer ? ['Volunteer', sectionId(id, 'volunteer')] : undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-accent)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Contact the crew"
      hero={(
        <header className="relative isolate overflow-hidden text-white" style={{ background: `linear-gradient(180deg, #0A8F9B, ${t.primary} 45%, #01323A)` }}>
          <img aria-hidden alt="" src={v.hero || art('waves', v.name, ['#01323A', t.primary, '#0A8F9B'])} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40 mix-blend-luminosity" />
          {Array.from({ length: 10 }, (_, i) => <span key={i} aria-hidden className="absolute bottom-0 -z-0 rounded-full border border-white/40 motion-safe:animate-[dv-bubble_9s_linear_infinite]" style={{ left: `${(i * 37) % 100}%`, width: 8 + (i % 4) * 6, height: 8 + (i % 4) * 6, animationDelay: `${i * 0.9}s` }} />)}
          <style>{'@keyframes dv-bubble{from{transform:translateY(0);opacity:.8}to{transform:translateY(-80vh);opacity:0}}'}</style>
          <div className="relative mx-auto max-w-4xl px-5 pb-32 pt-24 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.35em] text-white/80">{v.badge || 'Ocean conservation'}</p>
            <h1 className="mt-5 text-[clamp(2.8rem,8vw,5.8rem)] font-bold uppercase leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mx-auto mt-5 max-w-xl text-xl text-white/90">{v.tagline}</p>}
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded-full px-7 py-3.5 font-bold" style={{ background: t.accent, color: t.fg }}>Our missions</Cta>}
              {v.has.stories && <Cta to={sectionId(id, 'stories')} className="rounded-full border-2 border-white px-7 py-3.5 font-bold">Rescue stories</Cta>}
            </div>
          </div>
          <Wave fill={t.bg} className="absolute bottom-0 h-16 w-full" />
        </header>
      )}
    />
  );
};
