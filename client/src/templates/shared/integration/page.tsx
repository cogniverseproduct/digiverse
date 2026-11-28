import React from 'react';
import { Globe, Mail, MapPin, Phone, User } from 'lucide-react';
import type { ContentBlock } from './schema';
import { orderBlocks, visibleBlocks, type ContentLayout } from './layout';
import type { DesignTheme } from './theme';
import { shapeOf, themeVars, tint } from './theme';
import { BlockSection, buildSupplements, ruleCss, variantFor, type BlockVariants, type Ctx, type HeadingRenderer } from './blocks';
import { DemoBadge, Nav, SocialRow, initials, scrollToId, useFonts, type NavCls } from '../kit/ui';

/**
 * The page shell every Event and Social & NGO design is built on (the "3-line contract" of the integration engine, done once):
 *
 *  - the design's own sections render in the order and under the names declared in the engine's sections.ts, each marked
 *    `data-dv-section="<group>"`, using the design's chosen layout variant or its own custom renderer;
 *  - every other group with data is generated in the design's style (`data-dv-supplement`) and placed before contact;
 *  - the navigation lists both, then Contact;
 *  - the contact block (`data-dv-contact`) always shows every contact detail the client gave.
 *
 * Designs supply their identity: fonts, palette and shape (theme), hero, heading treatment, variants, navigation look and footer.
 */

export interface ContactInfo {
  heading: string;
  intro?: string;
  /** Organisation or organiser name. */
  name?: string;
  person?: string;
  email?: string;
  phone?: string;
  /** `tel:` href for the phone number. */
  tel?: string;
  address?: string;
  website?: string;
  social: Array<{ key: string; label: string; url: string }>;
}

export type SectionRenderer = (b: ContentBlock, c: Ctx) => React.ReactNode;

export interface DesignPageProps {
  /** Short, unique id prefix for the design's section ids. */
  prefix: string;
  /** Google Fonts stylesheet URL the design uses (SIL OFL fonts only). */
  fonts: string;
  theme: DesignTheme;
  blocks: readonly ContentBlock[];
  /** Admin's section visibility and order (Content Manager). Hidden groups are omitted; `order` applies to native and generated sections. */
  layout?: ContentLayout;
  /** The design's native groups with its own section names (from sections.ts). */
  native: ReadonlyArray<readonly [string, string]>;
  variants?: BlockVariants;
  /** Per-group layout override (wins over `variants`). */
  groupVariants?: Record<string, string>;
  /** Fully custom bodies for some native groups. A custom body must still show every field of the block (tested). */
  render?: Record<string, SectionRenderer>;
  eyebrows?: Record<string, string>;
  heading?: HeadingRenderer;
  /** Background of native sections: alternate the design's surface (default from shape), or a function per index. */
  band?: (index: number, group: string) => string | undefined;
  nav: { brand?: React.ReactNode; cls?: Partial<NavCls>; cta?: [string, string]; ctaHref?: string; style?: React.CSSProperties };
  hero: React.ReactNode;
  /** Optional strip between the hero and the first section (a marquee, a facts bar). */
  afterHero?: React.ReactNode;
  contact: ContactInfo;
  contactVariant?: 'split' | 'center' | 'banner' | 'card';
  footer?: React.ReactNode;
  isDemo?: boolean;
  logo?: string;
  name: string;
  rootClass?: string;
  rootStyle?: React.CSSProperties;
}

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export const sectionId = (prefix: string, group: string) => `${prefix}-${group}`;

/** Contact block: every detail the client gave, in the design's tokens. */
export const ContactBlock: React.FC<{ info: ContactInfo; c: Ctx; variant: NonNullable<DesignPageProps['contactVariant']>; heading?: HeadingRenderer; id: string; index: number }> = ({ info, c, variant, heading, id, index }) => {
  const { t, s } = c;
  const rows: Array<[React.ReactNode, React.ReactNode]> = [];
  if (info.name) rows.push([<User key="i" className="h-4 w-4" />, <span className="font-semibold">{info.name}</span>]);
  if (info.person) rows.push([<User key="i" className="h-4 w-4" />, <span>{info.person}</span>]);
  if (info.email) rows.push([<Mail key="i" className="h-4 w-4" />, <a href={`mailto:${info.email}`} className="underline underline-offset-4">{info.email}</a>]);
  if (info.phone) rows.push([<Phone key="i" className="h-4 w-4" />, info.tel ? <a href={info.tel} className="underline underline-offset-4">{info.phone}</a> : <span>{info.phone}</span>]);
  if (info.address) rows.push([<MapPin key="i" className="h-4 w-4" />, <span>{info.address}</span>]);
  if (info.website) rows.push([<Globe key="i" className="h-4 w-4" />, <a href={info.website} {...ext} className="underline underline-offset-4">{info.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>]);
  const head = heading
    ? heading({ title: info.heading, intro: info.intro ? [info.intro] : undefined, id: `${id}-h`, index, c })
    : (
      <div className={variant === 'center' || variant === 'banner' ? 'mx-auto max-w-2xl text-center' : ''}>
        <h2 id={`${id}-h`} className="leading-[1.08]" style={{ fontFamily: t.head, fontWeight: s.headingWeight, letterSpacing: s.headingTracking, textTransform: s.headingCase, fontSize: `clamp(1.8rem, 4.2vw, ${s.headingSize}rem)` }}>{info.heading}</h2>
        {info.intro && <p className="mt-4 text-lg leading-8" style={{ color: tint(t.fg, 80) }}>{info.intro}</p>}
      </div>
    );
  const list = (
    <ul className={`space-y-3 ${variant === 'center' || variant === 'banner' ? 'mx-auto w-fit text-left' : ''}`}>
      {rows.map(([icon, body], i) => <li key={i} className="flex items-start gap-3"><span aria-hidden className="mt-1 shrink-0" style={{ color: variant === 'banner' ? 'inherit' : t.accent }}>{icon}</span><span className="min-w-0 break-words">{body}</span></li>)}
    </ul>
  );
  const social = info.social.length > 0 && (
    <SocialRow socials={info.social.map((x) => ({ key: x.key, label: x.label, url: x.url })) as never} showLabel className={`mt-6 ${variant === 'center' || variant === 'banner' ? 'justify-center' : ''}`}
      itemClass="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold transition hover:opacity-80" />
  );
  if (variant === 'split') {
    return (
      <div className="mx-auto grid gap-10 px-5 lg:grid-cols-2" style={{ maxWidth: s.width }}>
        <div>{head}</div>
        <div style={{ borderRadius: s.radius, border: `1px solid ${tint(t.fg, 18)}`, padding: '1.75rem' }}>{list}{social}</div>
      </div>
    );
  }
  if (variant === 'card') {
    return (
      <div className="mx-auto px-5" style={{ maxWidth: s.width }}>
        <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_1fr] md:p-12" style={{ background: t.surface, borderRadius: s.radius }}>
          <div>{head}</div><div>{list}{social}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto px-5" style={{ maxWidth: s.width }}>
      {head}
      <div className="mt-8">{list}</div>
      {social}
    </div>
  );
};

const DEFAULT_NAV = (t: DesignTheme): NavCls => ({
  bar: 'sticky top-0 z-40 backdrop-blur',
  link: 'rounded-md px-3 py-2 text-sm font-medium opacity-80 transition hover:opacity-100',
  active: '!opacity-100 underline underline-offset-8',
  mobileBtn: 'rounded-md p-2',
  mobilePanel: 'border-t',
  cta: 'items-center px-4 py-2 text-sm font-semibold',
  inner: undefined,
  ...(t ? {} : {}),
});

export const DesignPage: React.FC<DesignPageProps> = (p) => {
  useFonts(p.fonts);
  const { theme: t } = p;
  const s = shapeOf(t);
  const c: Ctx = { t, s };
  const shown = visibleBlocks(p.blocks, p.layout);
  const byKey = new Map(shown.map((b) => [b.key, b] as [string, ContentBlock]));
  const natives = orderBlocks(p.native.map(([g, l]) => ({ key: g, l })), p.layout?.order).map((x) => [x.key, x.l] as const)
    .map(([group, label]) => {
      const b = byKey.get(group);
      return b ? { ...b, label, eyebrow: p.eyebrows?.[group] ?? b.eyebrow } as ContentBlock : null;
    })
    .filter(Boolean) as ContentBlock[];
  const sup = buildSupplements(p.blocks, p.native.map(([g]) => g), t, p.prefix, { heading: p.heading, startIndex: natives.length, layout: p.layout });
  const contactId = sectionId(p.prefix, 'contact');
  const navItems: [string, string][] = [...natives.map((b) => [b.label, sectionId(p.prefix, b.key)] as [string, string]), ...sup.nav, ['Contact', contactId]];
  const navCls = { ...DEFAULT_NAV(t), ...(p.nav.cls || {}) };
  const brand = p.nav.brand ?? (
    <button type="button" onClick={() => scrollToId(`${p.prefix}-top`)} className="flex min-w-0 max-w-[15rem] shrink-0 items-center gap-2.5 font-bold" style={{ fontFamily: t.head }}>
      {p.logo ? <img src={p.logo} alt="" className="h-8 w-8 shrink-0 object-contain" /> : <span aria-hidden className="grid h-8 min-w-8 shrink-0 place-items-center overflow-hidden px-1 text-[11px] leading-none" style={{ background: t.primary, color: 'var(--dv-on-primary)', borderRadius: s.radius }}>{initials(p.name, 2)}</span>}
      <span className="truncate">{p.name}</span>
    </button>
  );
  const band = (i: number, g: string) => (p.band ? p.band(i, g) : s.alternate && i % 2 === 1 ? t.surface : undefined);

  return (
    <div id={`${p.prefix}-top`} data-dv-design={p.prefix} className={`min-h-screen overflow-x-clip antialiased ${p.rootClass || ''}`} style={{ ...themeVars(t), background: t.bg, color: t.fg, fontFamily: t.body, ...(p.rootStyle || {}) }}>
      <DemoBadge show={p.isDemo} label="Sample content – your details replace this" />
      <Nav brand={brand} items={navItems} cls={navCls} cta={p.nav.cta} ctaHref={p.nav.ctaHref} style={{ background: tint(t.bg, 88), color: t.fg, borderBottom: `1px solid ${tint(t.fg, 12)}`, ...(p.nav.style || {}) }} />
      <main>
        {p.hero}
        {p.afterHero}
        {natives.map((b, i) => {
          const id = sectionId(p.prefix, b.key);
          const custom = p.render?.[b.key];
          return (
            <section key={b.key} id={id} data-dv-section={b.key} aria-labelledby={`${id}-h`} className="scroll-mt-20" style={{ background: band(i, b.key), paddingBlock: s.pad, ...ruleCss(s.rule, t.fg) }}>
              <BlockSection theme={t} heading={p.heading} block={b} id={id} index={i} variant={p.groupVariants?.[b.key] ?? variantFor(p.variants, b)} body={custom ? custom(b, c) : undefined} />
            </section>
          );
        })}
        {sup.node}
        <section id={contactId} data-dv-contact="" aria-labelledby={`${contactId}-h`} className="scroll-mt-20" style={{ paddingBlock: s.pad, ...ruleCss(s.rule, t.fg), ...(p.contactVariant === 'banner' ? { background: t.primary, color: 'var(--dv-on-primary)' } : {}) }}>
          <ContactBlock info={p.contact} c={p.contactVariant === 'banner' ? { t: { ...t, fg: t.onPrimary || '#ffffff', accent: t.onPrimary || '#ffffff' }, s } : c} variant={p.contactVariant || 'split'} heading={p.contactVariant === 'banner' ? undefined : p.heading} id={contactId} index={natives.length + sup.nav.length} />
        </section>
      </main>
      {p.footer ?? (
        <footer className="px-5 py-8 text-center text-sm" style={{ borderTop: `1px solid ${tint(t.fg, 12)}`, color: tint(t.fg, 70) }}>
          © {new Date().getFullYear()} {p.name}
        </footer>
      )}
    </div>
  );
};

/** Small helper for designs: a primary button that scrolls to a section or opens an external link. */
export const Cta: React.FC<{ href?: string; to?: string; children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ href, to, children, className = '', style }) => (
  href
    ? <a href={href} {...ext} className={`inline-flex items-center justify-center ${className}`} style={style}>{children}</a>
    : <button type="button" onClick={() => to && scrollToId(to)} className={`inline-flex items-center justify-center ${className}`} style={style}>{children}</button>
);
