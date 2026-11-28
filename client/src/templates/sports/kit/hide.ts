import type { HideMap } from '../../shared/integration/layout';

/**
 * What hiding a Sports content group removes from the normalised view, so the design's own section (and its nav entry) and any
 * generated section disappear together. The stored data is untouched; only the rendered view changes.
 */
export const SPORTS_HIDE: HideMap = {
  about: { has: ['about'], clear: ['description'] },
  clubInfo: { clear: ['nickname', 'homeGround'] },
  history: { clear: ['history', 'timeline'] },
  mission: { clear: ['mission', 'vision', 'values'] },
  honours: { clear: ['clubAchievements'] },
  tournament: { has: ['tournament'], clear: ['tournament.edition', 'tournament.format', 'tournament.formatDescription', 'tournament.matchFormat', 'tournament.location'] },
  registration: { clear: ['tournament.registrationInfo', 'tournament.registrationDeadline', 'tournament.ticketInfo', 'tournament.prizeInfo'] },
  rules: { has: ['rules'], clear: ['rules'] },
  venues: { has: ['venues'], clear: ['venues'] },
  competitions: { clear: ['competitions'] },
  fixtures: { has: ['fixtures'], clear: ['fixtures', 'next'] },
  results: { has: ['results'], clear: ['results'] },
  matchReports: { map: { results: (f) => ({ ...f, summary: undefined, report: undefined, highlights: undefined }) } },
  standings: { has: ['standings'], clear: ['standings', 'standingGroups'] },
  bracket: { has: ['bracket'], clear: ['stages'] },
  teams: { has: ['teams'], clear: ['teams'] },
  players: { has: ['players'], clear: ['players'] },
  playerProfiles: { map: { players: (p) => ({ ...p, bio: undefined, photo: undefined, hasPhoto: false }) } },
  staff: { has: ['staff'], clear: ['staff'] },
  staffProfiles: { map: { staff: (s) => ({ ...s, bio: undefined, photo: undefined, hasPhoto: false, qualifications: [] }) } },
  philosophy: { clear: ['philosophy'] },
  programmes: { has: ['programmes'], clear: ['programmes'] },
  batches: { has: ['batches'], clear: ['batches'] },
  ageGroups: { clear: ['ageGroups'] },
  facilities: { has: ['facilities'], clear: ['facilities'] },
  admission: { has: ['admission'], clear: ['admission.process', 'admission.eligibility', 'admission.feeSummary', 'admission.documents', 'admission.trialInfo', 'admission.intakeDates'] },
  achievements: { has: ['achievements'], clear: ['achievements'] },
  testimonials: { has: ['testimonials'], clear: ['testimonials'] },
  news: { has: ['news'], clear: ['news'] },
  newsStories: { map: { news: (n) => ({ ...n, content: undefined, author: undefined }) } },
  sponsors: { has: ['sponsors'], clear: ['sponsors'] },
  sponsorProfiles: { map: { sponsors: (s) => ({ ...s, description: undefined }) } },
  gallery: { has: ['gallery'], clear: ['photos'] },
  videos: { has: ['videos'], clear: ['videos'] },
  contactDetails: { clear: ['contactPerson', 'whatsapp'] },
};
