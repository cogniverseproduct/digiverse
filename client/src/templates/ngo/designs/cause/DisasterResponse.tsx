import React from 'react';
import type { NgoTemplateProps } from '../../types';
import { Cta, NgoDesign, command, gfonts, ngoTheme, sectionId, stack, tint, useNgoView } from '../../kit/design';

const FONTS = gfonts('Saira Condensed:wght@600;700;800', 'Saira:wght@400;500;600');
const P = { head: stack('Saira Condensed'), body: stack('Saira'), bg: '#F5F5F5', fg: '#141414', primary: '#E85D04', accent: '#1D3557', surface: '#E9ECEF' };

/** Disaster Response: a field operations board. A status strip, situation updates first, relief centres, how to help. */
export const DisasterResponse: React.FC<NgoTemplateProps> = (props) => {
  const v = useNgoView(props);
  const t = ngoTheme(v, P, { radius: '2px', card: 'outline', headingWeight: 800, headingSize: 2.8, headingTracking: '0.01em', headingCase: 'uppercase', eyebrow: 'mono', alternate: true, pad: '4rem' });
  const id = 'disaster-response';
  const latest = v.updates[0];
  return (
    <NgoDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={command('status')}
      variants={{ cards: 'grid', stats: 'cards', timeline: 'line', people: 'list', faq: 'accordion', facts: 'table', prose: 'split', logos: 'wall', gallery: 'grid' }}
      groupVariants={{ centres: 'directory' }}
      nav={{ cta: v.has.support ? ['How to help', sectionId(id, 'support')] : undefined, cls: { link: 'px-3 py-2 text-sm font-semibold uppercase tracking-wide opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'px-4 py-2 text-sm font-bold uppercase text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="banner" contactHeading="Operations desk"
      hero={(
        <header>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-2 font-mono text-xs uppercase tracking-[0.2em] text-white" style={{ background: t.accent }}>
            <span className="inline-flex items-center gap-2"><span aria-hidden className="h-2 w-2 rounded-full motion-safe:animate-ping" style={{ background: t.primary }} />{v.badge || 'Emergency response'}</span>
            {v.regionsLine && <span>{v.regionsLine}</span>}
          </div>
          <div className="relative overflow-hidden px-5 pb-14 pt-12">
            <div aria-hidden className="absolute inset-y-0 right-0 w-1/3 opacity-10" style={{ backgroundImage: `repeating-linear-gradient(-45deg, ${t.primary} 0 16px, transparent 16px 32px)` }} />
            <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h1 className="text-[clamp(3rem,8vw,6.4rem)] font-extrabold uppercase leading-[0.9]" style={{ fontFamily: t.head }}>{v.name}</h1>
                {v.tagline && <p className="mt-4 max-w-xl text-xl font-medium">{v.tagline}</p>}
                {v.hero && <img src={v.hero} alt="" className="mt-6 aspect-[16/8] w-full object-cover" />}
                <div className="mt-6 flex flex-wrap gap-3">
                  {v.has.centres && <Cta to={sectionId(id, 'centres')} className="px-6 py-3 text-lg font-bold uppercase text-white" style={{ background: t.primary, fontFamily: t.head }}>Find a relief centre</Cta>}
                  {v.has.support && <Cta to={sectionId(id, 'support')} className="border-2 px-6 py-3 text-lg font-bold uppercase" style={{ borderColor: t.fg, fontFamily: t.head }}>How to help</Cta>}
                </div>
              </div>
              <aside className="self-start border-2 bg-white" style={{ borderColor: t.fg }}>
                <p className="px-4 py-2 font-mono text-xs uppercase tracking-[0.2em] text-white" style={{ background: t.fg }}>Latest</p>
                <div className="p-5">
                  {latest ? <>
                    {latest.date && <p className="font-mono text-xs" style={{ color: t.primary }}>{latest.date}</p>}
                    <p className="mt-1 text-2xl font-bold leading-tight" style={{ fontFamily: t.head }}>{latest.title}</p>
                    {v.has.updates && <Cta to={sectionId(id, 'updates')} className="mt-4 font-mono text-xs uppercase tracking-[0.2em]" style={{ color: t.accent }}>All updates →</Cta>}
                  </> : <p className="text-lg">{v.mission || v.about || v.name}</p>}
                </div>
                {v.stats.length > 0 && <dl className="grid grid-cols-2 border-t-2" style={{ borderColor: t.fg }}>{v.stats.slice(0, 4).map((s, i) => <div key={i} className="flex flex-col-reverse border-b p-4" style={{ borderColor: tint(t.fg, 15) }}><dt className="text-xs uppercase tracking-wide">{s.label}</dt><dd className="text-3xl font-extrabold" style={{ fontFamily: t.head, color: t.primary }}>{s.value}</dd></div>)}</dl>}
              </aside>
            </div>
          </div>
        </header>
      )}
    />
  );
};
