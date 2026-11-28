import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, ornament, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Sorts Mill Goudy:ital@0;1', 'Lora:ital,wght@0,400;0,600;1,400');
const P = { head: stack('Sorts Mill Goudy', 'serif'), body: stack('Lora', 'serif'), bg: '#F9F6EF', fg: '#22201C', primary: '#3D2B56', accent: '#A67C2E', surface: '#EEE7D7' };

/** Endowment Classic: a century-old foundation. A bordered frontispiece, purpose, grant programmes, trustees, publications. */
export const EndowmentClassic: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '2px', card: 'outline', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'italic', align: 'center', alternate: true, pad: '5rem', width: '64rem' });
  const id = 'endowment-classic';
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('❦')}
      variants={{ cards: 'list', people: 'portrait', stats: 'cards', timeline: 'line', faq: 'accordion', facts: 'table', prose: 'lead', logos: 'roll', gallery: 'grid' }}
      groupVariants={{ mission: 'numbered' }}
      nav={{ cls: { link: 'px-3 py-2 text-base italic opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Correspondence"
      hero={(
        <header className="px-5 py-14">
          <div className="mx-auto max-w-3xl p-2" style={{ border: `1px solid ${t.accent}` }}>
            <div className="px-6 py-14 text-center md:px-14" style={{ border: `4px double ${t.accent}` }}>
              {v.logo ? <img src={v.logo} alt="" className="mx-auto h-20 w-20 object-contain" /> : <p aria-hidden className="text-4xl" style={{ color: t.accent }}>❦</p>}
              <p className="mt-6 text-sm uppercase tracking-[0.4em]" style={{ color: t.accent }}>{v.badge || (v.founded ? `Established ${v.founded}` : 'Foundation')}</p>
              <h1 className="mt-5 text-[clamp(2.6rem,7vw,4.8rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mx-auto mt-5 max-w-lg text-xl italic">{v.tagline}</p>}
              {v.hero && <img src={v.hero} alt="" className="mx-auto mt-8 aspect-[16/9] w-full object-cover sepia-[20%]" />}
              {v.has.programs && <Cta to={sectionId(id, 'programs')} className="mt-8 border-b pb-1 text-lg italic" style={{ borderColor: t.accent, color: t.primary }}>Our grant programmes</Cta>}
            </div>
          </div>
          {v.founded && v.badge && <p className="mt-4 text-center text-sm italic" style={{ color: tint(t.fg, 60) }}>Established {v.founded}</p>}
        </header>
      )}
    />
  );
};
