import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, ghost, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Bebas Neue', 'Inter:wght@400;500;700');
const P = { head: stack('Bebas Neue'), body: stack('Inter'), bg: '#111111', fg: '#F7F7F7', primary: '#C6FF00', accent: '#FF3CAC', surface: '#1E1E1E', onPrimary: '#111111' };

/** Youth Collective: a protest poster. Huge condensed type, a ticker, the crew, programmes, videos. */
export const YouthCollective: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '0px', card: 'outline', headingWeight: 400, headingSize: 4, headingTracking: '0.02em', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'youth-collective';
  const ticker = [v.tagline, ...v.values, ...v.programs.map((p) => p.title)].filter(Boolean);
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ghost()}
      variants={{ cards: 'bento', people: 'poster', gallery: 'mosaic', videos: 'feature', timeline: 'line', faq: 'accordion', stats: 'big', prose: 'split', logos: 'roll' }}
      nav={{ cta: v.has.volunteer ? ['Get involved', sectionId(id, 'volunteer')] : undefined, cls: { link: 'px-3 py-2 text-lg uppercase tracking-wider opacity-70 hover:opacity-100 [font-family:"Bebas_Neue",sans-serif]', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'px-4 py-1.5 text-lg uppercase [font-family:"Bebas_Neue",sans-serif] bg-[color:var(--dv-accent)] text-white' } }}
      contactVariant="banner" contactHeading="Link up"
      hero={(
        <header className="relative overflow-hidden">
          <div className="relative px-5 pb-10 pt-14">
            {v.hero && <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale contrast-125" />}
            <div className="relative mx-auto max-w-6xl">
              <p className="inline-block px-3 py-1 text-xl uppercase tracking-wider" style={{ background: t.accent, fontFamily: t.head }}>{v.badge || 'Youth'}</p>
              <h1 className="mt-4 break-words text-[clamp(4rem,16vw,13rem)] uppercase leading-[0.82]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 max-w-2xl text-2xl font-bold">{v.tagline}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="px-8 py-3 text-2xl uppercase" style={{ background: t.primary, color: t.bg, fontFamily: t.head }}>Get involved</Cta>}
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="border-2 px-8 py-3 text-2xl uppercase" style={{ borderColor: t.fg, fontFamily: t.head }}>What we do</Cta>}
              </div>
            </div>
          </div>
          {ticker.length > 0 && (
            <div aria-hidden className="overflow-hidden whitespace-nowrap py-3" style={{ background: t.primary, color: t.bg }}>
              <div className="inline-block motion-safe:animate-[dv-marquee_30s_linear_infinite] text-2xl uppercase" style={{ fontFamily: t.head }}>
                {[...ticker, ...ticker].map((x, i) => <span key={i} className="mx-6">{x} <span style={{ color: t.accent }}>✸</span></span>)}
              </div>
              <style>{'@keyframes dv-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}'}</style>
            </div>
          )}
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center text-xl uppercase tracking-widest" style={{ fontFamily: t.head, color: tint(t.fg, 55) }}>{v.name} · {v.year}</footer>}
    />
  );
};
