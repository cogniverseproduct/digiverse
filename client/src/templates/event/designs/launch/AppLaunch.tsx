import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Onest:wght@400;600;800', 'Plus Jakarta Sans:wght@400;500;700');
const P = { head: stack('Onest'), body: stack('Plus Jakarta Sans'), bg: '#F7F7FB', fg: '#14142B', primary: '#5B5BD6', accent: '#00C2A8', surface: '#ECECF8' };

/** App Launch: a phone in a device frame beside the pitch, features as cards, details, the launch stream. */
export const AppLaunch: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '20px', card: 'raised', headingWeight: 800, headingSize: 2.6, headingTracking: '-0.03em', eyebrow: 'caps', align: 'center', alternate: true, pad: '5rem' });
  const id = 'app-launch';
  const pr = v.product;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS}
      variants={{ cards: 'grid', facts: 'cards', videos: 'grid', faq: 'accordion', prose: 'lead', schedule: 'list', logos: 'wall' }}
      nav={{ cta: pr.url ? [pr.ctaText || 'Get the app', ''] : undefined, ctaHref: pr.url || undefined, cls: { cta: 'rounded-full px-5 py-2 text-sm font-bold text-white bg-[color:var(--dv-primary)]', active: '!opacity-100 text-[color:var(--dv-primary)] font-semibold' } }}
      contactVariant="card" contactHeading="Say hello"
      hero={(
        <header className="relative overflow-hidden px-5 pb-20 pt-16">
          <div aria-hidden className="absolute -right-40 top-10 h-[30rem] w-[30rem] rounded-full blur-3xl" style={{ background: tint(t.accent, 25) }} />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-bold shadow-sm" style={{ color: t.primary }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'Launching'}</p>
              <h1 className="mt-6 text-[clamp(2.6rem,7vw,5.2rem)] font-extrabold leading-[1] tracking-[-0.04em]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-lg text-xl" style={{ color: tint(t.fg, 70) }}>{v.tagline}</p>}
              <p className="mt-6 font-semibold" style={{ color: t.primary }}>{whenLine(v)}{v.venueLine ? ` · ${v.venueLine}` : ''}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                {v.has.product && <Cta to={sectionId(id, 'product')} className="rounded-full px-7 py-3.5 font-bold text-white shadow-lg" style={{ background: t.primary }}>See what’s new</Cta>}
                {v.streamUrl && <Cta href={v.streamUrl} className="rounded-full bg-white px-7 py-3.5 font-bold shadow-sm">Watch the launch</Cta>}
              </div>
            </div>
            <div className="mx-auto w-64 rounded-[44px] p-3 shadow-2xl md:w-72" style={{ background: '#14142B' }}>
              <div className="overflow-hidden rounded-[34px]" style={{ background: t.surface }}>
                <div aria-hidden className="mx-auto mt-3 h-5 w-24 rounded-full" style={{ background: '#14142B' }} />
                <Img src={v.hero} seed={v.name} kind="blocks" colors={[t.surface, t.primary, t.accent, '#FFFFFF']} className="mt-3 aspect-[9/17] w-full object-cover" />
              </div>
            </div>
          </div>
        </header>
      )}
    />
  );
};
