import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, sectionId, stack, stamp, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Bitter:wght@500;700;800', 'Work Sans:wght@400;500;600');
const P = { head: stack('Bitter', 'serif'), body: stack('Work Sans'), bg: '#FFF9F0', fg: '#2A2420', primary: '#D1461C', accent: '#3B7D4F', surface: '#FCE8D5' };

/** Community Kitchen: a menu board. What we cook up, drop-off points, volunteer shifts, news. */
export const CommunityKitchen: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '10px', card: 'filled', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.01em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'community-kitchen';
  const menu = v.programs.map((p) => p.title).filter(Boolean).slice(0, 6);
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={stamp()}
      variants={{ cards: 'grid', timeline: 'line', faq: 'accordion', people: 'round', gallery: 'mosaic', stats: 'big', prose: 'split', facts: 'cards', logos: 'wall' }}
      groupVariants={{ programs: 'list', centres: 'directory' }}
      nav={{ cta: v.has.volunteer ? ['Volunteer', sectionId(id, 'volunteer')] : undefined, cls: { cta: 'rounded-md px-4 py-2 text-sm font-bold text-white bg-[color:var(--dv-accent)]', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Find the kitchen"
      hero={(
        <header className="px-5 pb-16 pt-12">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: t.accent }}>{v.badge || 'Neighbourhood kitchen'}</p>
              <h1 className="mt-4 text-[clamp(2.6rem,7vw,5rem)] font-extrabold leading-[1]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
              {v.cityLine && <p className="mt-3 font-medium">{v.cityLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.centres && <Cta to={sectionId(id, 'centres')} className="rounded-md px-6 py-3 font-bold text-white" style={{ background: t.primary }}>Drop-off points</Cta>}
                {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-md border-2 px-6 py-3 font-bold" style={{ borderColor: t.accent, color: t.accent }}>Cook with us</Cta>}
              </div>
            </div>
            <div className="rounded-xl border-[10px] p-6 shadow-xl" style={{ borderColor: '#8B5E3C', background: '#24302A', color: '#F4EDE0' }}>
              {v.hero && <img src={v.hero} alt="" className="mb-5 aspect-[16/9] w-full rounded object-cover" />}
              <p className="text-center text-sm font-semibold uppercase tracking-[0.3em]" style={{ color: t.accent === '#3B7D4F' ? '#9BD3A8' : t.accent }}>Today we serve</p>
              {menu.length > 0 ? (
                <ul className="mt-4 space-y-2 text-lg" style={{ fontFamily: t.head }}>{menu.map((m, i) => <li key={i} className="flex items-baseline gap-3"><span className="flex-1">{m}</span><span aria-hidden className="flex-1 border-b border-dotted border-white/40" /><span aria-hidden>♥</span></li>)}</ul>
              ) : <p className="mt-4 text-center text-2xl" style={{ fontFamily: t.head }}>{v.shortName || v.name}</p>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
