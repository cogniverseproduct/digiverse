/**
 * Sports "sentinel" dataset: every client-facing field carries a unique ZQ token, and every group of every archetype is filled,
 * so the same dataset can be rendered through all 24 Sports designs (spec test 5) and every token must appear on the page.
 * Lists are longer than any design's native cap, so items past a cap must still reach the page.
 */
export const SPORTS_PRIVATE = 'PRIVZQ';

const u = (p: string) => `https://zq.example/${p}`;
const n = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

export function sportsSentinel() {
  const sportsData = {
    schemaVersion: '1.0',
    club: {
      organizationName: 'ZQ-Club Name', sportTypes: ['football'], tagline: 'ZQ-Tagline', description: 'ZQ-About-1 first paragraph.\n\nZQ-About-2 second <b>ZQ-HTML</b> paragraph.',
      foundedYear: 1901, homeGround: 'ZQ-HomeGround', headquarters: 'ZQ-HQ', nickname: 'ZQ-Nickname', mission: 'ZQ-Mission', vision: 'ZQ-Vision',
      values: ['ZQ-Value1', 'ZQ-Value2'], history: 'ZQ-History', historyTimeline: [{ year: 'ZQ-Y1', title: 'ZQ-TimelineTitle', description: 'ZQ-TimelineDesc' }],
      achievements: ['ZQ-ClubAchievement'], logoUrl: u('zq-logo.png'), coverImageUrl: u('zq-cover.jpg'),
    },
    teams: [
      { id: 't1', name: 'ZQ-Team1', sport: 'football', description: 'ZQ-Team1Desc', ageGroup: 'ZQ-Team1Age', genderCategory: 'ZQ-Team1Gender', isActive: true },
      { id: 't2', name: 'ZQ-Team2', sport: 'football', description: 'ZQ-Team2Desc', ageGroup: 'ZQ-Team2Age', isActive: true },
    ],
    players: n(14).map((i) => ({
      id: `p${i}`, teamId: i % 2 ? 't1' : 't2', fullName: `ZQ-Player${i}`, jerseyNumber: i, position: `ZQ-Pos${i}`, biography: `ZQ-PlayerBio${i}`,
      profileImageUrl: u(`zq-player${i}.jpg`), status: 'active', statistics: { appearances: 10 + i, goals: i },
    })),
    staff: n(3).map((i) => ({ id: `s${i}`, fullName: `ZQ-Staff${i}`, role: `ZQ-StaffRole${i}`, biography: `ZQ-StaffBio${i}`, qualifications: [`ZQ-Qual${i}`], profileImageUrl: u(`zq-staff${i}.jpg`) })),
    competitions: [{ id: 'c1', name: 'ZQ-Competition', sport: 'football', competitionType: 'league', season: 'ZQ-Season', description: 'ZQ-CompDesc', venue: 'ZQ-CompVenue', startDate: '2031-01-01', endDate: '2031-06-01' }],
    fixtures: [
      ...n(8).map((i) => ({ id: `f${i}`, competitionId: 'c1', teamId: 't1', opponentName: `ZQ-Opponent${i}`, scheduledAt: `2099-0${(i % 9) + 1}-1${i % 9}T15:00:00Z`, venue: `ZQ-FxVenue${i}`, homeOrAway: i % 2 ? 'home' : 'away', status: 'scheduled', round: `ZQ-Round${i}` })),
      ...n(8).map((i) => ({ id: `r${i}`, competitionId: 'c1', teamId: 't1', opponentName: `ZQ-ResultOpp${i}`, scheduledAt: `2020-0${(i % 9) + 1}-1${i % 9}T15:00:00Z`, venue: `ZQ-RsVenue${i}`, homeOrAway: 'home', status: 'completed', homeScore: 2, awayScore: 1, resultSummary: `ZQ-Summary${i}`, matchReport: `ZQ-Report${i}`, matchHighlightsUrl: u(`zq-highlights${i}`) })),
    ],
    standings: n(4).map((i) => ({ competitionId: 'c1', teamId: `x${i}`, teamName: `ZQ-TableTeam${i}`, position: i, played: 10, won: 5, drawn: 3, lost: 2, points: 18 - i })),
    matchEvents: [],
    sponsors: n(6).map((i) => ({ id: `sp${i}`, name: `ZQ-Sponsor${i}`, sponsorshipLevel: `ZQ-Level${i}`, description: `ZQ-SponsorDesc${i}`, websiteUrl: u(`zq-sponsor${i}`), logoUrl: u(`zq-sponsor${i}.png`), displayOrder: i })),
    news: n(6).map((i) => ({ id: `n${i}`, title: `ZQ-News${i}`, summary: `ZQ-NewsSummary${i}`, content: `ZQ-NewsBody${i}`, publishedAt: `2030-0${i}-01`, coverImageUrl: u(`zq-news${i}.jpg`), category: `ZQ-NewsCat${i}`, author: `ZQ-Author${i}`, isPublished: true })),
    pages: [], sections: [],
    tournamentStages: [{ id: 'st1', name: 'ZQ-Stage', stageOrder: 1, stageType: 'knockout', status: 'upcoming', matches: [{ id: 'm1', roundName: 'ZQ-RoundName', homeTeamName: 'ZQ-BracketHome', awayTeamName: 'ZQ-BracketAway', venue: 'ZQ-BracketVenue', status: 'scheduled', scheduledAt: '2099-05-01T10:00:00Z' }] }],
    academyProgrammes: n(3).map((i) => ({ id: `pr${i}`, title: `ZQ-Programme${i}`, sport: 'football', ageGroup: `ZQ-ProgAge${i}`, duration: `ZQ-Duration${i}`, description: `ZQ-ProgDesc${i}`, feeStructure: `ZQ-Fee${i}`, curriculumHighlights: [`ZQ-Highlight${i}`], coachIds: ['s1'], isActive: true })),
    trainingBatches: n(3).map((i) => ({ id: `b${i}`, programmeId: 'pr1', name: `ZQ-Batch${i}`, ageGroup: `ZQ-BatchAge${i}`, daysOfWeek: ['Monday', 'Thursday'], startTime: `0${i}:00`, endTime: `0${i}:45`, venue: `ZQ-BatchVenue${i}`, coachName: `ZQ-BatchCoach${i}`, maxCapacity: 20 })),
    tournamentInfo: {
      edition: 'ZQ-Edition', format: 'knockout', formatDescription: 'ZQ-FormatDesc', matchFormat: 'ZQ-MatchFormat', startDate: '2099-05-01', endDate: '2099-05-10', location: 'ZQ-Location',
      registrationDeadline: 'ZQ-Deadline', registrationInfo: 'ZQ-RegInfo', prizeInfo: 'ZQ-Prize', ticketInfo: 'ZQ-Tickets', rules: n(8).map((i) => `ZQ-Rule${i}`),
      venues: [{ id: 'v1', name: 'ZQ-Venue', address: 'ZQ-VenueAddr', capacity: 5000, notes: 'ZQ-VenueNotes', imageUrl: u('zq-venue.jpg') }],
    },
    academyInfo: {
      philosophy: 'ZQ-Philosophy', ageGroups: ['ZQ-AgeGroup'],
      facilities: [{ id: 'fa1', name: 'ZQ-Facility', description: 'ZQ-FacilityDesc', imageUrl: u('zq-facility.jpg') }],
      admission: { process: 'ZQ-Process', eligibility: 'ZQ-Eligibility', feeSummary: 'ZQ-FeeSummary', documentsRequired: ['ZQ-Document'], trialInfo: 'ZQ-Trial', intakeDates: 'ZQ-Intake' },
      achievements: [{ id: 'a1', title: 'ZQ-Achievement', year: 'ZQ-AchYear', description: 'ZQ-AchDesc' }],
      testimonials: n(4).map((i) => ({ id: `te${i}`, quote: `ZQ-Quote${i}`, author: `ZQ-QuoteAuthor${i}`, role: `ZQ-QuoteRole${i}` })),
    },
    gallery: n(14).map((i) => ({ id: `g${i}`, url: u(`zq-photo${i}.jpg`), caption: `ZQ-Caption${i}`, category: 'ZQ-PhotoCat' })),
    dataAvailability: {},
  };
  const requirements = {
    organizationName: 'ZQ-Club Name', category: 'sports', contactEmail: 'zq-club@zq.example', contactPhone: '+00 123 456 7890', address: 'ZQ-Address',
    contactPerson: 'ZQ-ContactPerson', socialLinks: { instagram: u('zq-ig'), facebook: u('zq-fb'), whatsapp: 'https://wa.me/000123456' },
    youtubeUrls: ['https://www.youtube.com/watch?v=zqvid000001'], youtubePlaylistUrls: ['https://www.youtube.com/playlist?list=PLzqplaylist1'],
  };
  const website = {
    sportsData,
    featuredVideos: [{ id: 'fv1', provider: 'youtube', embedUrl: 'https://www.youtube.com/embed/zqvid000002', videoId: 'zqvid000002', title: 'ZQ-VideoTitle' }],
  };
  return { requirements, sportsData, website };
}
