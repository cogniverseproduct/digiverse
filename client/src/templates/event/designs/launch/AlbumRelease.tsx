import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, sectionId, stack, swash, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Righteous', 'Rubik:wght@400;500;700');
const P = { head: stack('Righteous'), body: stack('Rubik'), bg: '#140F2D', fg: '#F3EEFF', primary: '#FF5E5B', accent: '#00CECB', surface: '#221B45' };

/** Album Release: a spinning record sliding from its sleeve, the artists, the release night, videos, tickets. */
export const AlbumRelease: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '16px', card: 'filled', headingWeight: 400, headingSize: 2.8, headingTracking: '0', eyebrow: 'caps', alternate: true, pad: '4.5rem' });
  const id = 'album-release';
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={swash()}
      variants={{ prose: 'lead', people: 'round', schedule: 'timeline', videos: 'grid', tiers: 'cards', cards: 'numbered', facts: 'cards', faq: 'accordion', logos: 'wall', gallery: 'mosaic' }}
      nav={{ cta: v.has.tickets ? ['Tickets', sectionId(id, 'tickets')] : undefined, cls: { link: 'rounded-full px-3 py-1.5 text-sm font-medium opacity-75 hover:opacity-100', active: '!opacity-100 bg-[#221B45]', cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="card" contactHeading="Contact"
      hero={(
        <header className="overflow-hidden px-5 pb-20 pt-14">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <div className="relative mx-auto h-72 w-72 md:h-96 md:w-96">
              <div aria-hidden className="absolute right-0 top-1/2 h-[86%] w-[86%] -translate-y-1/2 rounded-full motion-safe:animate-[spin_8s_linear_infinite]" style={{ background: `repeating-radial-gradient(circle, #0b0820 0 2px, #1a1438 2px 4px)` }}>
                <div className="absolute inset-[34%] rounded-full" style={{ background: t.primary }} /><div className="absolute inset-[48%] rounded-full" style={{ background: t.bg }} />
              </div>
              <Img src={v.hero} seed={v.name} kind="waves" colors={[t.primary, t.accent, t.surface]} className="absolute left-0 top-1/2 h-[86%] w-[86%] -translate-y-1/2 rounded-md object-cover shadow-2xl" />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.3em]" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Release'}</p>
              <h1 className="mt-4 text-[clamp(2.6rem,7vw,5.2rem)] leading-[1]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-xl" style={{ color: tint(t.fg, 80) }}>{v.tagline}</p>}
              <p className="mt-6 font-bold" style={{ color: t.primary }}>{whenLine(v)}</p>
              {v.venueLine && <p style={{ color: tint(t.fg, 65) }}>{v.venueLine}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="rounded-full px-7 py-3.5 font-bold text-white" style={{ background: t.primary }}>Get tickets</Cta>}
                {v.has.videos && <Cta to={sectionId(id, 'videos')} className="rounded-full border-2 px-7 py-3.5 font-bold" style={{ borderColor: t.accent, color: t.accent }}>Watch</Cta>}
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
