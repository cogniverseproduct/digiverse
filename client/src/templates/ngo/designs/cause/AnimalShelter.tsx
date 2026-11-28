import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, Img, NgoDesign, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Sniglet:wght@400;800', 'Nunito Sans:wght@400;600;700');
const P = { head: stack('Sniglet'), body: stack('Nunito Sans'), bg: '#FFF8F0', fg: '#3D2C1E', primary: '#E07A5F', accent: '#81B29A', surface: '#F4E3D3' };

const Paw: React.FC<{ className?: string; color: string }> = ({ className, color }) => (
  <svg aria-hidden viewBox="0 0 64 64" className={className}><g fill={color}><ellipse cx="32" cy="42" rx="14" ry="12" /><circle cx="14" cy="26" r="6" /><circle cx="25" cy="16" r="6" /><circle cx="39" cy="16" r="6" /><circle cx="50" cy="26" r="6" /></g></svg>
);

/** Animal Shelter: soft and friendly. Paw prints, what we do, happy tails, volunteering, drop-off points. */
export const AnimalShelter: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '26px', card: 'filled', headingWeight: 800, headingSize: 2.6, headingTracking: '0', eyebrow: 'caps', align: 'center', alternate: true, pad: '4.5rem' });
  const id = 'animal-shelter';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS}
      heading={({ title, eyebrow, intro, id: hid }) => (
        <div className="mb-2 text-center">
          <Paw color={t.primary} className="mx-auto h-8 w-8" />
          <h2 id={hid} className="mt-2 text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-tight" style={{ fontFamily: t.head }}>{title}</h2>
          {eyebrow && <p className="mt-2 text-sm font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>{eyebrow}</p>}
          {intro?.map((p, i) => <p key={i} className="mx-auto mt-4 max-w-2xl text-lg">{p}</p>)}
        </div>
      )}
      variants={{ cards: 'grid', stats: 'cards', people: 'round', gallery: 'masonry', timeline: 'line', faq: 'accordion', prose: 'lead', logos: 'wall', facts: 'cards' }}
      groupVariants={{ centres: 'list' }}
      nav={{ cta: v.has.volunteer ? ['Volunteer', sectionId(id, 'volunteer')] : undefined, cls: { link: 'rounded-full px-3 py-1.5 text-sm font-bold opacity-80 hover:opacity-100', active: '!opacity-100 bg-[#F4E3D3]', cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Visit the shelter"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14">
          <Paw color={tint(t.accent, 25)} className="absolute left-6 top-10 h-16 w-16 -rotate-12" />
          <Paw color={tint(t.primary, 18)} className="absolute bottom-10 right-10 h-24 w-24 rotate-12" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="inline-flex rounded-full px-4 py-1.5 text-sm font-bold text-white" style={{ background: t.accent }}>{v.badge || 'Animal welfare'}</p>
              <h1 className="mt-5 text-[clamp(2.8rem,7vw,5rem)] font-extrabold leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
              {v.cityLine && <p className="mt-3 font-semibold">{v.cityLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.stories && <Cta to={sectionId(id, 'stories')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Happy tails</Cta>}
                {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="rounded-full bg-white px-7 py-3.5 font-bold shadow" style={{ color: t.primary }}>Volunteer</Cta>}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div aria-hidden className="absolute -inset-3 rounded-[48%_52%_45%_55%] motion-safe:animate-[pulse_6s_ease-in-out_infinite]" style={{ background: t.surface }} />
              <Img src={v.hero} seed={v.name} kind="dots" colors={[t.surface, t.primary, t.accent]} className="relative aspect-square w-full rounded-[44%_56%_50%_50%] object-cover" />
            </div>
          </div>
        </header>
      )}
    />
  );
};
