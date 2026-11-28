import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, numbered, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Public Sans:wght@500;700;800', 'Source Serif 4:ital,wght@0,400;0,600;1,400');
const P = { head: stack('Public Sans'), body: stack('Source Serif 4', 'serif'), bg: '#FFFFFF', fg: '#102A43', primary: '#C81D25', accent: '#087E8B', surface: '#F0F4F8' };

/**
 * Medical Relief: clinical clarity. A heartbeat line (deliberately not a cross: protected emblems are never used), impact,
 * programmes, field updates, leadership, reports.
 */
export const MedicalRelief: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '8px', card: 'outline', headingWeight: 800, headingSize: 2.4, headingTracking: '-0.02em', eyebrow: 'caps', alternate: true, accentBar: true, pad: '4.5rem' });
  const id = 'medical-relief';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('.')}
      variants={{ cards: 'grid', stats: 'cards', people: 'list', timeline: 'line', faq: 'accordion', facts: 'table', prose: 'split', logos: 'wall', gallery: 'grid' }}
      groupVariants={{ reports: 'directory' }}
      nav={{ cta: v.has.support ? ['How to help', sectionId(id, 'support')] : undefined, cls: { cta: 'rounded-md px-4 py-2 text-sm font-bold text-white bg-[color:var(--dv-accent)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Contact"
      hero={(
        <header className="px-5 pb-14 pt-12" style={{ background: t.surface }}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: t.accent }}>{v.badge || 'Medical relief'}</p>
              <h1 className="mt-4 text-[clamp(2.6rem,6vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.03em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              <svg aria-hidden viewBox="0 0 400 40" className="mt-5 h-8 w-full max-w-md"><path d="M0 20 H140 L155 4 L170 36 L185 10 L195 28 L205 20 H400" fill="none" stroke={t.primary} strokeWidth="3" strokeLinejoin="round" className="motion-safe:[stroke-dasharray:600] motion-safe:animate-[dv-ecg_3s_linear_infinite]" /></svg>
              <style>{'@keyframes dv-ecg{from{stroke-dashoffset:600}to{stroke-dashoffset:0}}'}</style>
              {v.tagline && <p className="mt-4 max-w-lg text-xl italic" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
              {v.regionsLine && <p className="mt-3 text-sm font-bold uppercase tracking-[0.15em]" style={{ color: tint(t.fg, 60) }}>{v.regionsLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="rounded-md px-6 py-3 font-bold text-white" style={{ background: t.primary }}>Our programmes</Cta>}
                {v.has.updates && <Cta to={sectionId(id, 'updates')} className="rounded-md border-2 px-6 py-3 font-bold" style={{ borderColor: t.accent, color: t.accent }}>Field updates</Cta>}
              </div>
            </div>
            <Img src={v.hero} seed={v.name} kind="grid" colors={['#FFFFFF', t.accent, t.primary]} className="aspect-[4/3] w-full rounded-lg object-cover shadow-lg" />
          </div>
        </header>
      )}
    />
  );
};
