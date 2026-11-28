import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, gfonts, ngoTheme, numbered, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Old Standard TT:ital,wght@0,400;0,700;1,400', 'Karla:wght@400;500;700');
const P = { head: stack('Old Standard TT', 'serif'), body: stack('Karla'), bg: '#FFFDF7', fg: '#1F1F1F', primary: '#1E3D33', accent: '#B5651D', surface: '#F2ECDD' };

/** Philanthropy Ledger: an accounts book. Ruled columns, the ledger of figures, grants, co-funders, accounts, registration. */
export const PhilanthropyLedger: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 700, headingSize: 2.4, headingTracking: '0', eyebrow: 'caps', alternate: true, rule: 'hairline', pad: '4.5rem' });
  const id = 'philanthropy-ledger';
  const lines = { backgroundImage: `linear-gradient(${tint(t.primary, 10)} 1px, transparent 1px)`, backgroundSize: '100% 2.25rem' };
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('§')}
      variants={{ cards: 'list', stats: 'cards', people: 'index', timeline: 'line', faq: 'columns', facts: 'table', prose: 'columns', logos: 'roll', gallery: 'grid' }}
      groupVariants={{ reports: 'directory' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm opacity-70 hover:opacity-100', active: '!opacity-100 font-bold text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Trustees’ office"
      hero={(
        <header className="px-5 py-14">
          <div className="mx-auto max-w-5xl border-2 shadow-sm" style={{ borderColor: t.primary, background: '#FFFEFA' }}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 px-6 py-3 text-xs font-bold uppercase tracking-[0.25em]" style={{ borderColor: t.primary, color: t.primary }}>
              <span>{v.badge || 'Ledger'}</span><span>{[v.founded && `Est. ${v.founded}`, v.registration && `Reg. ${v.registration}`].filter(Boolean).join(' · ') || v.year}</span>
            </div>
            <div className="grid md:grid-cols-[1.4fr_1fr]">
              <div className="border-b-2 px-6 py-10 md:border-b-0 md:border-r-2 md:px-10" style={{ borderColor: t.primary, ...lines }}>
                <h1 className="text-[clamp(2.4rem,6vw,4.4rem)] font-bold leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
                {v.tagline && <p className="mt-4 text-xl italic" style={{ fontFamily: t.head }}>{v.tagline}</p>}
                {v.hero && <img src={v.hero} alt="" className="mt-6 aspect-[16/9] w-full object-cover" />}
                {v.has.programs && <Cta to={sectionId(id, 'programs')} className="mt-6 px-6 py-2.5 text-sm font-bold uppercase tracking-wide text-white" style={{ background: t.primary }}>Grants made</Cta>}
              </div>
              <dl className="font-mono text-sm" style={lines}>
                {v.stats.length > 0 ? v.stats.map((s, i) => (
                  <div key={i} className="flex items-baseline justify-between gap-4 border-b px-6 py-3" style={{ borderColor: tint(t.primary, 15) }}><dt>{s.label}</dt><dd className="text-lg font-bold tabular-nums" style={{ color: t.accent }}>{s.value}</dd></div>
                )) : <p className="px-6 py-6 italic" style={{ fontFamily: t.head }}>{v.mission || v.about}</p>}
              </dl>
            </div>
          </div>
        </header>
      )}
    />
  );
};
