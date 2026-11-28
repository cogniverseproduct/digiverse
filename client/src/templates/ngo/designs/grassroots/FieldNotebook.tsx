import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Patrick Hand', 'Source Serif 4:ital,wght@0,400;0,600;1,400');
const P = { head: stack('Patrick Hand'), body: stack('Source Serif 4', 'serif'), bg: '#F7F4E9', fg: '#22313F', primary: '#2B5C8A', accent: '#D1495B', surface: '#ECE6D2' };

/** Field Notebook: ruled paper and a red pen. Projects as notebook entries, dated field notes, stories, questions. */
export const FieldNotebook: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '4px', card: 'outline', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'italic', alternate: true, pad: '4.5rem' });
  const id = 'field-notebook';
  const ruled = { backgroundImage: `linear-gradient(${tint(t.primary, 14)} 1px, transparent 1px)`, backgroundSize: '100% 2rem' };
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS}
      heading={({ title, eyebrow, intro, id: hid, index }) => (
        <div className="mb-2">
          <p className="text-sm" style={{ color: t.accent, fontFamily: t.head }}>p. {index + 1}{eyebrow ? ` — ${eyebrow}` : ''}</p>
          <h2 id={hid} className="mt-1 inline-block text-[clamp(2rem,4vw,2.8rem)] leading-none" style={{ fontFamily: t.head, color: t.primary, backgroundImage: `linear-gradient(transparent 62%, ${tint(t.accent, 25)} 62%)` }}>{title}</h2>
          {intro?.map((p, i) => <p key={i} className="mt-4 max-w-2xl text-lg leading-8">{p}</p>)}
        </div>
      )}
      variants={{ cards: 'list', timeline: 'line', faq: 'accordion', people: 'list', gallery: 'grid', stats: 'cards', prose: 'split', logos: 'roll' }}
      nav={{ cls: { link: 'px-3 py-2 text-lg opacity-75 hover:opacity-100 [font-family:"Patrick_Hand",cursive]', active: '!opacity-100 underline decoration-[color:var(--dv-accent)] decoration-2 underline-offset-4' } }}
      contactVariant="split" contactHeading="Write to us"
      hero={(
        <header className="px-5 py-12">
          <div className="relative mx-auto max-w-4xl rounded-sm px-8 py-12 shadow-lg md:px-16" style={{ background: '#FFFEF8', ...ruled }}>
            <div aria-hidden className="absolute inset-y-0 left-10 w-px md:left-12" style={{ background: tint(t.accent, 60) }} />
            <p className="text-lg" style={{ fontFamily: t.head, color: t.accent }}>{v.badge || 'Notes from the field'}{v.founded ? ` · since ${v.founded}` : ''}</p>
            <h1 className="mt-2 text-[clamp(2.6rem,7vw,4.8rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mt-3 text-xl italic leading-8">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mt-6 aspect-[16/9] w-full -rotate-1 border-8 border-white object-cover shadow-md" />}
            {(v.regionsLine || v.cityLine) && <p className="mt-6 text-lg" style={{ fontFamily: t.head }}>📍 {v.regionsLine || v.cityLine}</p>}
            <div className="mt-6 flex flex-wrap gap-4">
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="border-b-2 pb-0.5 text-xl" style={{ fontFamily: t.head, borderColor: t.accent, color: t.primary }}>See the projects →</Cta>}
              {v.has.volunteer && <Cta to={sectionId(id, 'volunteer')} className="border-b-2 pb-0.5 text-xl" style={{ fontFamily: t.head, borderColor: t.accent, color: t.primary }}>Help out →</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
