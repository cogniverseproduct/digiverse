import type { EventWebsiteData } from '../../types/event';
import type { ClientRequirements, GeneratedWebsite } from '../../types/admin';
import type { EventCategoryId, EventTemplateId } from './ids';
import type { EventGroup } from './kit/integration';

export type { EventCategoryId, EventTemplateId };

export interface EventTemplateTokens {
  primaryColor: string;
  accentColor: string;
  /** Panel / alternate-band colour of the design. */
  secondaryColor: string;
  background: string;
  textColor: string;
  /** Google Fonts family names (SIL OFL), exactly as the design loads them. */
  headingFont: string;
  fontFamily: string;
  layoutPreset: string;
}

export interface EventSectionConfig {
  id: EventGroup;
  label: string;
}

export interface EventTemplateDefinition {
  id: EventTemplateId;
  version: string;
  category: EventCategoryId;
  categoryLabel: string;
  name: string;
  tagline: string;
  description: string;
  author: string;
  badge: string;
  /** Short design-direction line shown on cards. */
  designStyle: string;
  styleGroup: 'dark' | 'light' | 'editorial' | 'bold' | 'minimal' | 'playful';
  designDirection: string;
  highlights: string[];
  tokens: EventTemplateTokens;
  /** Content groups the design renders itself (from ../sections.ts). Other groups with data are generated in its style. */
  sections: EventSectionConfig[];
  /** Section names shown on the library card. */
  pages: string[];
  animation: { style: string; reducedMotion: 'static'; features: string[] };
  /** Screenshot used by the gallery (public path), captured from the real preview route. */
  previewImage: string;
  /** Where the design comes from; mirrors the licence record (LICENSES.md). */
  source: { kind: 'original'; inspiration: string[]; note: string };
  getDemoData: () => { requirements: ClientRequirements; eventData: EventWebsiteData; website: GeneratedWebsite };
}

export interface EventTemplateProps {
  requirements?: Partial<ClientRequirements> | null;
  eventData?: EventWebsiteData | null;
  website?: Partial<GeneratedWebsite> | null;
  activePage?: string;
  onNavigate?: (page: string) => void;
  /** True only inside the template library / preview route: shows the "Sample content" badge. */
  isDemo?: boolean;
}
