import type { NativeSpec } from '../shared/integration/native';
import type { SportsTemplateId } from './types';

/**
 * What each Sports design renders itself: a content group it shows completely (`true`) or the number of list items it shows.
 * Every other group with data, and the items past those numbers, are generated in the design's style (kit/supplements.tsx).
 *
 * Measured by rendering each design with the sentinel dataset and verified on every test run
 * (server/test/unit/contentIntegration.test.ts): a design can never be declared to show content it does not render.
 */
export const SPORTS_NATIVE: Record<SportsTemplateId, NativeSpec> = {
  'premier-elite-club': { about: true, clubInfo: true, history: true, mission: 2, honours: true, fixtures: true, standings: true, players: true, staff: true, news: 3, sponsors: true, gallery: 8 },
  'matchday-modern': { about: true, results: 6, standings: true, players: true, sponsors: true, gallery: 8 },
  'willow-and-wicket': { about: true, history: true, honours: true, results: 4, standings: true, players: 1, news: 4, sponsors: true, gallery: 8 },
  'floodlight-night': { results: 6, standings: true, players: 1, news: 3, sponsors: true, gallery: 8 },
  'club-journal': { about: true, mission: 1, honours: true, results: 4, standings: true, players: true, news: 1, sponsors: true, gallery: 12 },
  'clean-sheet': { about: true, mission: 2, honours: true, results: 6, standings: true, players: true, staff: true, news: 3, sponsors: true, gallery: 8 },
  'community-pitch': { about: true, mission: 1, results: 4, teams: true, news: 3, sponsors: true, gallery: 8 },
  'multi-sport-union': { about: true, results: 5, standings: true, news: 3, sponsors: true, gallery: 8 },
  'championship-portal': { registration: true, news: 3, sponsors: true, gallery: 8 },
  'cup-night-football': { rules: true, fixtures: 6, results: 6, standings: true, bracket: true, sponsors: true, gallery: 8 },
  'cricket-league-centre': { about: true, rules: true, fixtures: true, results: 6, standings: true, sponsors: true, gallery: 8 },
  'bracket-board': { about: true, rules: 6, fixtures: true, standings: true, bracket: true, sponsors: true, gallery: 8 },
  'global-games': { about: true, rules: true, fixtures: 1, standings: true, bracket: true, sponsors: true, gallery: 8 },
  'tournament-gazette': { about: true, rules: true, fixtures: true, results: true, standings: true, bracket: true, sponsors: true, gallery: 12 },
  'fixtures-results-desk': { about: true, rules: true, fixtures: true, results: true, standings: true, bracket: true, sponsors: true, gallery: 8 },
  'knockout-minimal': { about: true, rules: true, fixtures: 6, results: 6, standings: true, bracket: true, sponsors: true, gallery: 8 },
  'premier-academy': { about: true, staff: true, philosophy: true, programmes: true, facilities: true, admission: true, achievements: true, testimonials: 2, gallery: 8 },
  'pitch-academy': { about: true, staff: true, programmes: true, ageGroups: true, facilities: true, gallery: 8 },
  'coaching-crease': { about: true, staff: true, staffProfiles: true, philosophy: true, programmes: true, facilities: true, admission: true, testimonials: 2, gallery: 8 },
  'rising-stars': { about: true, staff: true, programmes: true, ageGroups: true, facilities: true, testimonials: 2, gallery: 8 },
  'learn-and-play': { about: true, mission: 1, staff: true, staffProfiles: true, philosophy: true, programmes: true, admission: true, testimonials: 2, gallery: 6 },
  'performance-lab': { about: true, staff: true, programmes: true, facilities: true, testimonials: 2, gallery: 8 },
  'coaching-institute': { about: true, mission: 2, staff: true, philosophy: true, programmes: true, facilities: true, admission: true, achievements: true, testimonials: 2, gallery: 8 },
  'multi-sport-campus': { about: true, staff: true, programmes: true, facilities: true, testimonials: 2, gallery: 8 },
};
