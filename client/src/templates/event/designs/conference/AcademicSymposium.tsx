import React from 'react';
import type { EventTemplateProps } from '../../types';
import { EventDesign, eventTheme, gfonts, numbered, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('EB Garamond:ital,wght@0,400;0,500;0,600;1,400', 'Source Serif 4:ital,wght@0,400;0,600;1,400');
const P = { head: stack('EB Garamond', 'serif'), body: stack('Source Serif 4', 'serif'), bg: '#FBF9F4', fg: '#1F1B16', primary: '#6B1E2E', accent: '#A88A3D', surface: '#F1ECE0' };

/** Academic Symposium: set like a printed programme. Title page, numbered sections (§), invited lectures as a contents list, ruled tables. */
export const AcademicSymposium: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 500, headingSize: 2.4, headingTracking: '0', eyebrow: 'italic', alternate: false, rule: 'hairline', width: '62rem', pad: '4.5rem' });
  return (
    <EventDesign
      id="academic-symposium" v={v} theme={t} fonts={FONTS} heading={numbered('§')}
      variants={{ people: 'index', schedule: 'table', cards: 'list', faq: 'columns', prose: 'columns', logos: 'roll' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm italic opacity-75 hover:opacity-100', active: '!opacity-100 underline decoration-1 underline-offset-8' } }}
      contactVariant="center" contactHeading="Correspondence"
      hero={(
        <header className="px-5 py-20 text-center md:py-28" style={{ borderBottom: `1px solid ${tint(t.fg, 25)}` }}>
          <div className="mx-auto max-w-3xl">
            {v.logo && <img src={v.logo} alt="" className="mx-auto mb-8 h-16 w-16 object-contain" />}
            <p className="text-sm uppercase tracking-[0.35em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Symposium'}</p>
            <div aria-hidden className="mx-auto my-8 h-px w-24" style={{ background: t.primary }} />
            <h1 className="text-[clamp(2.4rem,6vw,4.6rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mt-6 text-xl italic leading-relaxed" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
            <div aria-hidden className="mx-auto my-8 h-px w-24" style={{ background: t.primary }} />
            <p className="text-lg">{whenLine(v)}</p>
            {v.venueLine && <p className="mt-1 italic" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
            {v.hero && <img src={v.hero} alt="" className="mx-auto mt-10 aspect-[16/7] w-full object-cover grayscale-[30%]" style={{ border: `1px solid ${tint(t.fg, 25)}`, padding: '6px' }} />}
            {v.organizer && <p className="mt-6 text-sm uppercase tracking-[0.25em]" style={{ color: tint(t.fg, 65) }}>Convened by {v.organizer}</p>}
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-10 text-center text-sm italic" style={{ borderTop: `1px solid ${tint(t.fg, 20)}`, color: tint(t.fg, 65) }}>{v.name} · {v.year}</footer>}
    />
  );
};
