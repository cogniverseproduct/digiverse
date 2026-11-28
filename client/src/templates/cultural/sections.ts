import type { NativeSpec } from '../shared/integration/native';
import type { CulturalTemplateId } from './types';

/**
 * What each Cultural design renders itself: a content group it shows completely (`true`) or the number of list items it shows.
 * Every other group with data, and the items past those numbers, are generated in the design's style (kit/supplements.tsx).
 *
 * Measured by rendering each design with the sentinel dataset and verified on every test run
 * (server/test/unit/contentIntegration.test.ts): a design can never be declared to show content it does not render.
 */
export const CULTURAL_NATIVE: Record<CulturalTemplateId, NativeSpec> = {
  'cultural-heritage': { about: true, history: true, mission: true, leadership: true, news: 5, membership: true, sponsors: true, gallery: 12, videos: true, contactDetails: true },
  'arts-literature-society': { about: true, leadership: true, leaderProfiles: true, activities: true, news: 5, membership: true, sponsors: true, gallery: 10, videos: true },
  'dance-music-association': { leadership: true, leaderProfiles: true, activities: true, pastEvents: 3, membership: true, sponsors: true, gallery: 12, videos: true },
  'community-cultural-association': { about: true, leadership: true, news: true, membership: true, sponsors: true, gallery: 12, videos: true },
  'modern-festival-organization': { membership: true, sponsors: true, gallery: 10, videos: true },
  'traditional-durga-puja': { leadership: true, schedule: true, theme: true, visitor: true, activities: true, news: 5, donation: true, sponsors: true, gallery: 12, videos: true, contactDetails: true },
  'premium-modern-durga-puja': { leadership: true, theme: true, visitor: true, news: 4, donation: true, sponsors: true, gallery: 10, videos: true, contactDetails: true },
  'community-puja-committee': { leadership: true, schedule: true, visitor: true, news: 5, donation: true, sponsors: true, gallery: 12, videos: true, contactDetails: true },
  'heritage-traditional-puja': { about: true, history: true, mission: true, leadership: true, schedule: true, theme: true, visitor: true, news: 4, donation: true, sponsors: true, gallery: 12, videos: true, contactDetails: true },
  'festival-experience-celebration': { leadership: true, schedule: true, visitor: true, activities: true, news: 4, donation: true, sponsors: true, gallery: 10, videos: true, contactDetails: true },
};
