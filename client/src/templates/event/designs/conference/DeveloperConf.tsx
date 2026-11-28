import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, command, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('JetBrains Mono:wght@400;600;800', 'IBM Plex Sans:wght@400;500;600');
const MONO = stack('JetBrains Mono', 'mono');
const P = { head: MONO, body: stack('IBM Plex Sans'), bg: '#0D1117', fg: '#C9D1D9', primary: '#3FB950', accent: '#F778BA', surface: '#161B22', onPrimary: '#0D1117' };

/** Developer Conf: a terminal. Sections are shell commands, the schedule is a timestamped log, passes are plans. */
export const DeveloperConf: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '6px', card: 'outline', headingWeight: 800, headingSize: 2.2, headingTracking: '-0.02em', eyebrow: 'mono', mono: MONO, alternate: true, pad: '4.5rem' });
  const id = 'developer-conf';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={command('cat')}
      variants={{ people: 'list', schedule: 'log', tiers: 'table', faq: 'accordion', logos: 'wall', cards: 'list', facts: 'table' }}
      nav={{ cta: v.has.tickets ? ['./register', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 font-mono text-xs opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]', cta: 'rounded-md border border-[color:var(--dv-primary)] px-3 py-1.5 font-mono text-xs text-[color:var(--dv-primary)]' } }}
      contactHeading="Contact" contactIntro={undefined}
      hero={(
        <header className="relative isolate px-5 pb-20 pt-16">
          {v.hero && <img src={v.hero} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-15 grayscale" />}
          <div className="mx-auto max-w-5xl overflow-hidden rounded-lg border" style={{ borderColor: tint(t.fg, 18), background: t.surface }}>
            <div className="flex items-center gap-2 border-b px-4 py-2.5" style={{ borderColor: tint(t.fg, 15) }}>
              <span className="h-3 w-3 rounded-full bg-[#FF5F56]" /><span className="h-3 w-3 rounded-full bg-[#FFBD2E]" /><span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              <span className="ml-3 truncate font-mono text-xs" style={{ color: tint(t.fg, 55) }}>~/{v.shortName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
            </div>
            <div className="p-6 font-mono text-sm leading-7 md:p-10 md:text-base">
              <p style={{ color: tint(t.fg, 55) }}>$ ./conf --info</p>
              {(v.badge || v.edition) && <p style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ')}</p>}
              <h1 className="my-4 break-words text-[clamp(2.2rem,7vw,5rem)] font-extrabold leading-[1] tracking-tight" style={{ color: t.primary }}>{v.name}<span aria-hidden className="motion-safe:animate-pulse">_</span></h1>
              {v.tagline && <p className="font-sans text-lg" style={{ fontFamily: t.body }}>{v.tagline}</p>}
              <p className="mt-4"><span style={{ color: t.accent }}>when</span>  {whenLine(v)}</p>
              {v.venueLine && <p><span style={{ color: t.accent }}>where</span> {v.venueLine}</p>}
              {v.virtualMode && <p><span style={{ color: t.accent }}>mode</span>  {v.virtualMode}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-md px-5 py-2.5 text-sm font-bold" style={{ background: t.primary, color: t.onPrimary }}>$ get --pass</Cta>}
                {v.has.schedule && <Cta to={sectionId(id, 'schedule')} className="rounded-md border px-5 py-2.5 text-sm" style={{ borderColor: tint(t.fg, 30) }}>$ tail schedule.log</Cta>}
              </div>
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-8 text-center font-mono text-xs" style={{ color: tint(t.fg, 50), borderTop: `1px solid ${tint(t.fg, 12)}` }}>exit 0 · © {v.year} {v.name}</footer>}
    />
  );
};
