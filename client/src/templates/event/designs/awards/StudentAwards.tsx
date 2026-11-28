import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, art, eventTheme, gfonts, numbered, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Lilita One', 'Lexend:wght@400;500;600');
const P = { head: stack('Lilita One'), body: stack('Lexend'), bg: '#F0F7FF', fg: '#10203A', primary: '#2563EB', accent: '#F97316', surface: '#DBEAFE' };

/** Student Awards: bright and proud. A trophy hero, awards as numbered cards, the programme, photos for families. */
export const StudentAwards: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '18px', card: 'raised', headingWeight: 400, headingSize: 2.8, headingTracking: '0.01em', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'student-awards';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={numbered('★')}
      variants={{ cards: 'numbered', schedule: 'list', people: 'round', gallery: 'grid', tiers: 'cards', logos: 'wall', faq: 'accordion', facts: 'cards' }}
      nav={{ cls: { link: 'rounded-full px-3 py-1.5 text-sm font-semibold opacity-80 hover:opacity-100', active: '!opacity-100 bg-[color:var(--dv-primary)] text-white' } }}
      contactVariant="card" contactHeading="Questions from families"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14" style={{ background: t.primary, color: '#fff' }}>
          <img aria-hidden alt="" src={art('sunburst', v.name, [t.primary, tint('#ffffff', 18), t.primary])} className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="inline-block rounded-full px-4 py-1.5 text-sm font-semibold" style={{ background: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Prize day'}</p>
              <h1 className="mt-5 text-[clamp(2.8rem,8vw,5.8rem)] leading-[0.98]" style={{ fontFamily: t.head, textShadow: `0 4px 0 ${tint('#000000', 25)}` }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl text-white/90">{v.tagline}</p>}
              <p className="mt-6 inline-block rounded-2xl bg-white px-5 py-3 font-semibold" style={{ color: t.fg }}>{whenLine(v)}{v.venueLine && <span className="block text-sm font-normal" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</span>}</p>
              {v.has.awards && <div className="mt-6"><Cta to={sectionId(id, 'awards')} className="rounded-full px-7 py-3.5 text-lg text-white shadow-lg" style={{ background: t.accent, fontFamily: t.head }}>The awards</Cta></div>}
            </div>
            {v.hero ? <img src={v.hero} alt="" className="aspect-square w-full rounded-[28px] object-cover shadow-2xl ring-8 ring-white/30" /> : (
              <svg aria-hidden viewBox="0 0 120 140" className="mx-auto h-64 w-56 drop-shadow-xl motion-safe:animate-[bounce_3s_ease-in-out_infinite]"><path d="M30 10 H90 V40 C90 62 76 76 60 78 C44 76 30 62 30 40Z" fill="#FFC53D" /><path d="M30 20 H12 C12 40 22 50 32 50 M90 20 H108 C108 40 98 50 88 50" fill="none" stroke="#FFC53D" strokeWidth="6" /><rect x="52" y="78" width="16" height="22" fill="#F4A100" /><rect x="34" y="100" width="52" height="14" rx="3" fill={t.accent} /><rect x="28" y="114" width="64" height="16" rx="3" fill="#10203A" /></svg>
            )}
          </div>
        </header>
      )}
    />
  );
};
