import type { NativeSpec } from '../shared/integration/native';
import type { PortfolioTemplateId } from './types';

/**
 * What each Portfolio design renders itself: a content group it shows completely (`true`) or the number of list items it shows.
 * Every other group with data, and the items past those numbers, are generated in the design's style (kit/supplements.tsx).
 *
 * Measured by rendering each design with the sentinel dataset and verified on every test run
 * (server/test/unit/contentIntegration.test.ts): a design can never be declared to show content it does not render.
 */
export const PORTFOLIO_NATIVE: Record<PortfolioTemplateId, NativeSpec> = {
  'engineer-blueprint': { about: true, story: true, skills: true, skillDetails: true, projects: true, experience: true, education: true, publications: true },
  'editorial-ux': { about: true, story: true, skills: true, skillDetails: true, projects: true, experience: true, testimonials: 1 },
  'photo-fullscreen': { about: true, story: true, skills: true, gallery: true },
  'graphic-bold': { about: true, skills: true, projects: true, testimonials: true },
  'motion-immersive': { about: true, skills: true, projects: true, videos: 1 },
  'freelancer-services': { about: true, projects: true, services: true, testimonials: true },
  'graduate-profile': { about: true, skills: true, skillDetails: true, projects: true, experience: true, education: true, publications: true, recognition: 3, resume: true, contactDetails: true },
  'data-ai-lab': { about: true, skills: true, skillDetails: true, projects: true, experience: true, publications: true },
  'architect-minimal': { about: true, story: true, skills: true, projects: 4, testimonials: true },
  'creator-media': { about: true, projects: true, testimonials: true, videos: true },
};
