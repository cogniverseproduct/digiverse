import React from 'react';
import type { EventTemplateProps } from '../../types';
import { EventDesign, eventTheme, gfonts, numbered, stack, tint, useEventView } from '../../kit/design';

const FONTS = gfonts('Merriweather:wght@400;700;900', 'Mulish:wght@400;600;700');
const P = { head: stack('Merriweather', 'serif'), body: stack('Mulish'), bg: '#F7F8FA', fg: '#1D2733', primary: '#234E70', accent: '#5B8E7D', surface: '#E8EDF2' };

/** Annual General Meeting: formal and trustworthy. A notice-of-meeting document, a numbered order of business, online attendance. */
export const AnnualGeneralMeeting: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '2px', card: 'outline', headingWeight: 700, headingSize: 2, headingTracking: '0', eyebrow: 'caps', alternate: false, rule: 'hairline', width: '60rem', pad: '4rem' });
  const rows = ([['Date', v.dateRange], ['Time', [v.timeText, v.timezone].filter(Boolean).join(' ')], ['Place', v.venueFull], ['Attendance', v.virtualMode ? `${v.virtualMode === 'Hybrid' ? 'In person and online' : 'Online'}` : '']] as const).filter(([, x]) => x);
  return (
    <EventDesign
      id="annual-general-meeting" v={v} theme={t} fonts={FONTS} heading={numbered('.')}
      variants={{ schedule: 'table', people: 'list', faq: 'accordion', facts: 'table', prose: 'split', logos: 'roll', cards: 'list' }}
      nav={{ cls: { link: 'px-3 py-2 text-sm opacity-75 hover:opacity-100', active: '!opacity-100 font-bold' } }}
      contactVariant="split" contactHeading="Company secretary"
      hero={(
        <header className="px-5 py-14">
          <div className="mx-auto max-w-[60rem] border bg-white px-6 py-10 shadow-sm md:px-14 md:py-14" style={{ borderColor: tint(t.fg, 14) }}>
            <div className="flex items-start justify-between gap-6">
              <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: t.accent }}>{v.badge || 'Notice of meeting'}</p>
              {v.logo && <img src={v.logo} alt="" className="h-12 w-12 object-contain" />}
            </div>
            <h1 className="mt-6 text-[clamp(2rem,5vw,3.4rem)] font-black leading-tight" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            {v.edition && <p className="mt-2 font-semibold" style={{ color: tint(t.fg, 70) }}>{v.edition}</p>}
            {v.tagline && <p className="mt-4 text-lg">{v.tagline}</p>}
            {v.hero && <img src={v.hero} alt="" className="mt-6 aspect-[3/1] w-full object-cover" />}
            <dl className="mt-8 border-t" style={{ borderColor: tint(t.fg, 18) }}>
              {rows.map(([l, x]) => <div key={l} className="grid gap-1 border-b py-3 sm:grid-cols-[160px_1fr]" style={{ borderColor: tint(t.fg, 12) }}><dt className="text-sm font-bold uppercase tracking-wider" style={{ color: tint(t.fg, 60) }}>{l}</dt><dd className="font-semibold">{x}</dd></div>)}
            </dl>
            {v.organizer && <p className="mt-8 text-sm italic" style={{ color: tint(t.fg, 70) }}>Issued by {v.organizer}</p>}
          </div>
        </header>
      )}
    />
  );
};
