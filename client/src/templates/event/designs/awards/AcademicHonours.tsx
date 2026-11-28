import React from 'react';
import type { EventTemplateProps } from '../../types';
import { EventDesign, Img, eventTheme, gfonts, ornament, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Crimson Pro:ital,wght@0,400;0,600;0,700;1,400', 'Libre Franklin:wght@400;500;600');
const P = { head: stack('Crimson Pro', 'serif'), body: stack('Libre Franklin'), bg: '#FAF8F3', fg: '#1E1B18', primary: '#1F3B2D', accent: '#8F6B29', surface: '#EFEAE0' };

/** Academic Honours: ceremonial and dignified. A crest-and-scroll hero, honours as a list, the order of ceremony, guest notes. */
export const AcademicHonours: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '2px', card: 'ruled', headingWeight: 600, headingSize: 2.6, headingTracking: '0', eyebrow: 'italic', align: 'center', alternate: true, rule: 'hairline', pad: '4.5rem', width: '62rem' });
  return (
    <EventDesign
      id="academic-honours" v={v} theme={t} fonts={FONTS} heading={ornament('❖')}
      variants={{ cards: 'list', people: 'index', schedule: 'table', tiers: 'table', logos: 'roll', faq: 'columns', facts: 'table', prose: 'lead' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm opacity-70 hover:opacity-100', active: '!opacity-100 font-semibold text-[color:var(--dv-primary)]' } }}
      contactVariant="center" contactHeading="Ceremonies office"
      hero={(
        <header className="px-5 py-16 text-center">
          <div className="mx-auto max-w-3xl">
            {v.logo ? <img src={v.logo} alt="" className="mx-auto h-24 w-24 object-contain" /> : (
              <svg aria-hidden viewBox="0 0 80 96" className="mx-auto h-24 w-20"><path d="M40 4 L76 16 V48 C76 72 58 86 40 92 C22 86 4 72 4 48 V16Z" fill={t.primary} stroke={t.accent} strokeWidth="3" /><path d="M24 40 h32 M24 52 h32 M40 28 v40" stroke={t.accent} strokeWidth="3" /></svg>
            )}
            <p className="mt-6 text-sm italic" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Prize-giving'}</p>
            <h1 className="mt-3 text-[clamp(2.8rem,7vw,5rem)] font-semibold leading-[1.02]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.tagline && <p className="mt-4 text-2xl italic" style={{ fontFamily: t.head }}>{v.tagline}</p>}
            <div className="mx-auto mt-8 max-w-xl border-y-2 py-4" style={{ borderColor: t.accent }}>
              <p className="font-semibold uppercase tracking-[0.2em]">{whenLine(v)}</p>
              {v.venueLine && <p className="mt-1 text-sm" style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
            </div>
            {v.hero && <Img src={v.hero} colors={[t.surface, t.primary, t.accent]} className="mx-auto mt-10 aspect-[21/9] w-full object-cover" />}
          </div>
        </header>
      )}
    />
  );
};
