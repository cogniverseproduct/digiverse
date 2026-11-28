import React, { useMemo } from 'react';
import type { NgoTemplateId } from '../ids';
import type { NgoTemplateProps } from '../types';
import { NGO_SECTIONS } from '../sections';
import { normalizeNgo, type NgoView } from './data';
import { ngoBlocks, NGO_HIDE } from './integration';
import { hideGroups } from '../../shared/integration/layout';
import { DesignPage, type DesignPageProps } from '../../shared/integration/page';
import type { DesignShape, DesignTheme } from '../../shared/integration/theme';

export { Cta, sectionId } from '../../shared/integration/page';
export { Reveal, Img, initials, ext, scrollToId, gfonts, stack } from '../../shared/kit/ui';
export { art } from '../../shared/kit/art';
export { tint } from '../../shared/integration/theme';
export { numbered, command, ornament, ruled, stamp, ghost, swash } from '../../shared/integration/headings';
export type { NgoView };

export interface NgoPalette { head: string; body: string; bg: string; fg: string; primary: string; accent: string; surface: string; onPrimary?: string }

export const useNgoView = (props: NgoTemplateProps): NgoView => useMemo(() => { const v = normalizeNgo(props); return hideGroups(v, v.layout, NGO_HIDE); }, [props]);

export const ngoTheme = (v: NgoView, p: NgoPalette, shape: Partial<DesignShape>): DesignTheme => ({
  ...p, primary: v.primary || p.primary, accent: v.accent || p.accent, shape,
});

type Rest = Omit<DesignPageProps, 'prefix' | 'blocks' | 'native' | 'contact' | 'name' | 'logo' | 'isDemo' | 'theme'>;

/**
 * Social & NGO design shell: the design's own sections (../sections.ts) in its own layouts, every other group the organisation
 * filled in generated in its style, and the contact block. No payment details are ever rendered (policy).
 */
export const NgoDesign: React.FC<Rest & { id: NgoTemplateId; v: NgoView; theme: DesignTheme; contactHeading?: string; contactIntro?: string }> = ({ id, v, theme, contactHeading, contactIntro, ...rest }) => {
  const blocks = useMemo(() => ngoBlocks(v), [v]);
  return (
    <DesignPage
      {...rest}
      prefix={id}
      theme={theme}
      blocks={blocks}
      layout={v.layout}
      native={NGO_SECTIONS[id]}
      name={v.name}
      logo={v.logo}
      isDemo={v.isDemo}
      contact={{
        heading: contactHeading || 'Contact us', intro: contactIntro,
        name: v.name, person: v.contactPerson, email: v.email, phone: v.phone, tel: v.tel,
        address: [v.address, v.cityLine].filter(Boolean).join(', '), website: v.website, social: v.social,
      }}
    />
  );
};
