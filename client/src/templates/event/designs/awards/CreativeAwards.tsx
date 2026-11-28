import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Bungee', 'Be Vietnam Pro:wght@400;500;700');
const P = { head: stack('Bungee'), body: stack('Be Vietnam Pro'), bg: '#FFFDF5', fg: '#111111', primary: '#6D28D9', accent: '#FB7185', surface: '#F3EDFF' };

/** Creative Awards: loud and graphic. Sticker shapes, the shortlist as a bento of work cards, the jury. */
export const CreativeAwards: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '18px', card: 'outline', headingWeight: 400, headingSize: 2.4, headingTracking: '0', headingCase: 'uppercase', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'creative-awards';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      heading={({ title, eyebrow, intro, id: hid, index }) => (
        <div className="mb-2">
          <div className="flex flex-wrap items-center gap-3">
            <span aria-hidden className="grid h-12 w-12 place-items-center rounded-full text-sm text-white" style={{ background: index % 2 ? t.accent : t.primary, fontFamily: t.head }}>{String(index + 1).padStart(2, '0')}</span>
            <h2 id={hid} className="text-[clamp(1.8rem,4vw,2.6rem)] uppercase leading-none" style={{ fontFamily: t.head }}>{title}</h2>
          </div>
          {eyebrow && <p className="mt-3 text-sm font-bold uppercase tracking-[0.2em]" style={{ color: t.primary }}>{eyebrow}</p>}
          {intro?.map((p, i) => <p key={i} className="mt-4 max-w-2xl text-lg">{p}</p>)}
        </div>
      )}
      variants={{ cards: 'bento', gallery: 'masonry', people: 'round', schedule: 'timeline', tiers: 'stubs', logos: 'wall', faq: 'accordion', facts: 'cards' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'rounded-full px-3 py-1.5 text-sm font-bold hover:bg-black/5', active: '!bg-[color:var(--dv-primary)] !text-white', cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-accent)]' } }}
      contactVariant="card" contactHeading="Talk to us"
      hero={(
        <header className="relative overflow-hidden px-5 pb-16 pt-14">
          <div className="mx-auto max-w-6xl">
            <p className="inline-block rotate-[-4deg] rounded-full px-5 py-2 text-sm font-bold uppercase tracking-widest text-white" style={{ background: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Awards'}</p>
            <h1 className="mt-6 break-words text-[clamp(2.8rem,9vw,7rem)] uppercase leading-[0.92]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
            <div className="mt-8 grid items-center gap-8 md:grid-cols-[1fr_1fr]">
              <div>
                {v.tagline && <p className="text-2xl font-bold">{v.tagline}</p>}
                <p className="mt-5 inline-block rounded-2xl border-2 px-5 py-3 font-bold" style={{ borderColor: t.fg }}>{whenLine(v)}{v.venueLine && <span className="block font-medium" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</span>}</p>
                {v.has.awards && <div className="mt-6"><Cta to={sectionId(id, 'awards')} className="rounded-full px-7 py-3.5 font-bold text-white shadow-[4px_4px_0_#111]" style={{ background: t.primary }}>See the shortlist</Cta></div>}
              </div>
              <div className="relative h-72">
                {v.hero ? <img src={v.hero} alt="" className="absolute inset-0 h-full w-full rotate-2 rounded-[18px] border-2 object-cover shadow-[8px_8px_0_#111]" style={{ borderColor: t.fg }} /> : null}
                <div aria-hidden className={`absolute -right-2 -top-4 grid h-28 w-28 rotate-12 place-items-center rounded-full text-3xl ${v.hero ? '' : 'left-1/4 top-8'}`} style={{ background: t.accent, fontFamily: t.head, color: '#fff' }}>★</div>
                {!v.hero && <div aria-hidden className="absolute bottom-0 right-6 h-40 w-56 -rotate-6 rounded-[18px] border-2 shadow-[8px_8px_0_#111]" style={{ borderColor: t.fg, background: t.surface }} />}
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
