import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Instrument Serif:ital@0;1', 'Instrument Sans:wght@400;500;600');
const P = { head: stack('Instrument Serif', 'serif'), body: stack('Instrument Sans'), bg: '#FFFFFF', fg: '#0A0A0A', primary: '#0A0A0A', accent: '#FF4F00', surface: '#F4F4F4' };

const Dot: React.FC<{ size?: string }> = ({ size = 'h-3 w-3' }) => <span aria-hidden className={`inline-block ${size} shrink-0 rounded-full`} style={{ background: '#FF4F00' }} />;

/** White Cube Art Fair: gallery minimalism. Lots of white, wall-label typography, one orange dot. */
export const WhiteCubeArtFair: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'ruled', headingWeight: 400, headingSize: 3, headingTracking: '-0.01em', eyebrow: 'none', alternate: false, rule: 'hairline', pad: '6rem' });
  const id = 'white-cube-art-fair';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      heading={({ title, eyebrow, intro, id: hid }) => (
        <div className="mb-2">
          <h2 id={hid} className="flex items-center gap-4 text-[clamp(2rem,4vw,3rem)] leading-none" style={{ fontFamily: t.head }}><Dot />{title}</h2>
          {eyebrow && <p className="mt-3 text-sm" style={{ color: tint(t.fg, 60) }}>{eyebrow}</p>}
          {intro?.map((p, i) => <p key={i} className="mt-4 max-w-2xl text-lg leading-8">{p}</p>)}
        </div>
      )}
      variants={{ gallery: 'grid', schedule: 'list', tiers: 'table', faq: 'accordion', logos: 'roll', people: 'index', prose: 'columns', facts: 'table' }}
      groupVariants={{ exhibitors: 'list' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-sm opacity-60 hover:opacity-100', active: '!opacity-100', cta: 'border border-black px-4 py-1.5 text-sm' } }}
      contactVariant="split" contactHeading="Visit"
      hero={(
        <header className="px-5 pb-20 pt-24">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center gap-3 text-sm" style={{ color: tint(t.fg, 60) }}><Dot />{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Art fair'}</div>
            <h1 className="mt-10 max-w-4xl text-[clamp(3.2rem,9vw,8rem)] leading-[0.9] tracking-[-0.02em]" style={{ fontFamily: t.head }}>{v.name}</h1>
            {v.tagline && <p className="mt-6 max-w-xl text-2xl italic" style={{ fontFamily: t.head, color: tint(t.fg, 70) }}>{v.tagline}</p>}
            <div className="mt-16 grid gap-10 md:grid-cols-[1fr_2fr]">
              <div className="space-y-1 text-sm">
                <p>{whenLine(v)}</p>
                {v.venueLine && <p style={{ color: tint(t.fg, 60) }}>{v.venueLine}</p>}
                {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="mt-6 border-b border-black pb-0.5 text-sm">Tickets →</Cta>}
              </div>
              {v.hero && <img src={v.hero} alt="" className="aspect-[3/2] w-full object-cover" />}
            </div>
          </div>
        </header>
      )}
      footer={<footer className="px-5 py-12 text-center text-sm" style={{ color: tint(t.fg, 50) }}>{v.name} · {v.year}</footer>}
    />
  );
};
