import React from 'react';
import type { EventTemplateProps } from '../../types';
import { Cta, EventDesign, Img, command, eventTheme, gfonts, sectionId, stack, tint, useEventView, whenLine } from '../../kit/design';

const FONTS = gfonts('Chakra Petch:wght@500;600;700', 'IBM Plex Mono:wght@400;500');
const P = { head: stack('Chakra Petch'), body: stack('IBM Plex Mono', 'mono'), bg: '#F5F5F2', fg: '#1A1A1A', primary: '#FF4F00', accent: '#0057FF', surface: '#E8E8E3' };

/** Hardware Specs: an engineering blueprint. Dimension lines around the product, features, a full specification sheet. */
export const HardwareSpecs: React.FC<EventTemplateProps> = (props) => {
  const v = useEventView(props);
  const t = eventTheme(v, P, { radius: '0px', card: 'outline', headingWeight: 700, headingSize: 2.4, headingTracking: '-0.01em', headingCase: 'uppercase', eyebrow: 'mono', alternate: true, pad: '4.5rem' });
  const id = 'hardware-specs';
  const grid = { backgroundImage: `linear-gradient(${tint(t.accent, 10)} 1px, transparent 1px), linear-gradient(90deg, ${tint(t.accent, 10)} 1px, transparent 1px)`, backgroundSize: '24px 24px' };
  return (
    <EventDesign
      id={id} v={v} theme={t} fonts={FONTS} heading={command('spec')}
      variants={{ cards: 'numbered', facts: 'table', videos: 'feature', faq: 'accordion', prose: 'split', schedule: 'table', logos: 'roll' }}
      nav={{ cls: { link: 'px-3 py-2 font-mono text-xs uppercase tracking-[0.15em] opacity-65 hover:opacity-100', active: '!opacity-100 text-[color:var(--dv-primary)]' } }}
      contactVariant="split" contactHeading="Contact"
      hero={(
        <header className="px-5 pb-14 pt-12" style={grid}>
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: t.accent }}>[ {[v.badge, v.edition].filter(Boolean).join(' · ') || 'Spec sheet'} ]</p>
              <h1 className="mt-5 text-[clamp(2.6rem,7vw,5.4rem)] font-bold uppercase leading-[0.95]" style={{ fontFamily: t.head }}>{v.name}</h1>
              {v.tagline && <p className="mt-5 max-w-md font-mono text-sm leading-7" style={{ color: tint(t.fg, 75) }}>{v.tagline}</p>}
              <p className="mt-6 font-mono text-sm">{whenLine(v)}{v.venueLine ? ` — ${v.venueLine}` : ''}</p>
              {v.product.specs.length > 0 && <Cta to={sectionId(id, 'specs')} className="mt-8 px-6 py-3 font-mono text-sm font-medium uppercase text-white" style={{ background: t.primary }}>Full specifications →</Cta>}
            </div>
            <figure className="relative mx-6 my-8">
              <Img src={v.hero} seed={v.name} kind="grid" colors={[t.surface, t.accent, t.primary]} className="aspect-[4/3] w-full border object-cover" style={{ borderColor: t.fg }} />
              <div aria-hidden className="absolute -top-6 left-0 right-0 flex items-center gap-2 font-mono text-[10px]" style={{ color: t.accent }}><span className="h-px flex-1" style={{ background: t.accent }} />W<span className="h-px flex-1" style={{ background: t.accent }} /></div>
              <div aria-hidden className="absolute -right-6 bottom-0 top-0 flex flex-col items-center gap-2 font-mono text-[10px]" style={{ color: t.accent }}><span className="w-px flex-1" style={{ background: t.accent }} />H<span className="w-px flex-1" style={{ background: t.accent }} /></div>
              <span aria-hidden className="absolute -left-2 -top-2 h-4 w-4 rounded-full border-2" style={{ borderColor: t.primary, background: t.bg }} />
            </figure>
          </div>
        </header>
      )}
    />
  );
};
