import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, eventTheme, gfonts, ornament, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Prata', 'Lora:ital,wght@0,400;0,600;1,400');
const P = { head: stack('Prata', 'serif'), body: stack('Lora', 'serif'), bg: '#F6F0E6', fg: '#2B2622', primary: '#2F3E46', accent: '#C66B3D', surface: '#EADFCF' };

/** Book Launch: a bookshop evening. A 3D book cover beside the invitation, the author, the evening, seats. */
export const BookLaunch: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '2px', card: 'ruled', headingWeight: 400, headingSize: 2.6, headingTracking: '0', eyebrow: 'italic', alternate: true, rule: 'hairline', pad: '4.5rem', width: '64rem' });
  const id = 'book-launch';
  const title = v.product.name || v.name;
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={ornament('~')}
      variants={{ prose: 'split', people: 'portrait', schedule: 'list', tiers: 'table', faq: 'accordion', facts: 'table', cards: 'list', logos: 'roll' }}
      nav={{ cta: v.has.tickets ? ['Seats', sectionId(id, 'tickets')] : undefined, cls: { link: 'px-3 py-2 text-base italic opacity-70 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-accent)]', cta: 'px-4 py-2 text-sm uppercase tracking-[0.15em] text-white bg-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="The bookshop"
      hero={(
        <header className="px-5 pb-16 pt-14">
          <div className="mx-auto grid max-w-5xl items-center gap-14 md:grid-cols-[1fr_1.2fr]">
            <div className="mx-auto [perspective:1200px]">
              <div className="relative w-56 [transform:rotateY(-18deg)] md:w-64" style={{ transformStyle: 'preserve-3d' }}>
                <div className="relative aspect-[2/3] overflow-hidden shadow-[18px_18px_40px_rgba(0,0,0,.3)]" style={{ background: t.primary }}>
                  {v.hero ? <img src={v.hero} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <Img seed={title} kind="topo" colors={[t.primary, tint(t.accent, 60), tint('#ffffff', 30)]} className="absolute inset-0 h-full w-full object-cover" />}
                  <div className="absolute inset-x-0 bottom-0 p-5" style={{ background: `linear-gradient(0deg, ${tint('#000000', 65)}, transparent)` }}>
                    <p className="text-2xl leading-tight text-white" style={{ fontFamily: t.head }}>{title}</p>
                  </div>
                  <div aria-hidden className="absolute inset-y-0 left-0 w-3" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.35), transparent)' }} />
                </div>
              </div>
            </div>
            <div>
              <p className="text-lg italic" style={{ color: t.accent }}>{[v.badge, v.edition].filter(Boolean).join(' · ') || 'You are invited'}</p>
              <h1 className="mt-3 text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.05]" style={{ fontFamily: t.head, color: t.primary }}>{v.name}</h1>
              {v.tagline && <p className="mt-4 text-2xl italic">{v.tagline}</p>}
              <div className="mt-8 space-y-1 border-l-2 pl-5" style={{ borderColor: t.accent }}>
                <p className="font-semibold">{whenLine(v)}</p>
                {v.venueLine && <p className="italic" style={{ color: tint(t.fg, 70) }}>{v.venueLine}</p>}
              </div>
              {v.has.tickets && <Cta to={sectionId(id, 'tickets')} className="mt-8 px-7 py-3 text-sm uppercase tracking-[0.2em] text-white" style={{ background: t.accent }}>Reserve a seat</Cta>}
            </div>
          </div>
        </header>
      )}
    />
  );
};
