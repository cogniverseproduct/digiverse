import type { NGOWebsiteData } from '../../types/ngo';
import type { ClientRequirements, GeneratedWebsite } from '../../types/admin';
import type { NgoArchetypeId, NgoTemplateId } from './ids';
import type { NgoGroup } from './kit/integration';

export type { NgoArchetypeId, NgoTemplateId };

export interface NgoTemplateTokens {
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

export interface NgoSectionConfig {
  id: NgoGroup;
  label: string;
}

export interface NgoTemplateDefinition {
  id: NgoTemplateId;
  version: string;
  archetype: NgoArchetypeId;
  categoryLabel: string;
  name: string;
  tagline: string;
  description: string;
  author: string;
  badge: string;
  /** Short design-direction line shown on cards. */
  designStyle: string;
  styleGroup: 'warm' | 'editorial' | 'institutional' | 'bold' | 'minimal' | 'playful';
  designDirection: string;
  highlights: string[];
  tokens: NgoTemplateTokens;
  /** Content groups the design renders itself (from ../sections.ts). Other groups with data are generated in its style. */
  sections: NgoSectionConfig[];
  /** Section names shown on the library card. */
  pages: string[];
  animation: { style: string; reducedMotion: 'static'; features: string[] };
  previewImage: string;
  source: { kind: 'original'; inspiration: string[]; note: string };
  getDemoData: () => { requirements: ClientRequirements; ngoData: NGOWebsiteData; website: GeneratedWebsite };
}

export interface NgoTemplateProps {
  requirements?: Partial<ClientRequirements> | null;
  ngoData?: NGOWebsiteData | null;
  website?: Partial<GeneratedWebsite> | null;
  activePage?: string;
  onNavigate?: (page: string) => void;
  /** True only inside the template library / preview route: shows the "Sample content" badge. */
  isDemo?: boolean;
}
