/**
 * Cultural "sentinel" dataset: every client-facing field carries a unique ZQ token and every group of both archetypes (cultural
 * society and puja committee) is filled, so the same dataset can be rendered through all 10 Cultural designs (spec test 5) and every
 * token must appear on the page. Lists are longer than any design's native length, so items past it must still reach the page.
 * Committee members' personal e-mail addresses and phone numbers are private: they carry CULTURAL_PRIVATE and must never be rendered.
 */
export const CULTURAL_PRIVATE = 'privleader';

const u = (p: string) => `https://zq.example/${p}`;
const n = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
const pad = (i: number) => String(i).padStart(2, '0');

export function culturalSentinel(websiteType: 'puja_committee' | 'cultural_society' = 'puja_committee') {
  const culturalData = {
    schemaVersion: '1.0',
    websiteType,
    festivalType: 'durga_puja',
    organization: {
      name: 'ZQ-Org Name', nativeName: 'ZQ-NativeName', type: websiteType, establishedYear: 1951, registrationNumber: 'ZQ-RegNo',
      tagline: 'ZQ-Tagline', description: 'ZQ-About-1 first paragraph.\n\nZQ-About-2 second <b>ZQ-HTML</b> paragraph.',
      history: 'ZQ-History', mission: 'ZQ-Mission', vision: 'ZQ-Vision', coreValues: ['ZQ-Value1', 'ZQ-Value2'],
      headquarters: 'ZQ-HQ', city: 'ZQ-City', state: 'ZQ-State', country: 'ZQ-Country', contactPerson: 'ZQ-ContactPerson',
      contactEmail: 'zq-org@zq.example', contactPhone: '+00 111 222 3333', operatingArea: 'ZQ-OperatingArea',
      socialLinks: { facebook: u('zq-fb'), instagram: u('zq-ig'), whatsapp: 'https://wa.me/000111222' },
    },
    branding: { primaryLogoUrl: u('zq-logo.png'), coverImageUrl: u('zq-cover.jpg'), primaryColor: '#7A1414', accentColor: '#F1A23A', typographyStyle: 'heritage' },
    leadership: n(12).map((i) => ({
      id: `l${i}`, name: `ZQ-Leader${i}`, nativeName: `ZQ-LeaderNative${i}`, designation: `ZQ-Designation${i}`,
      roleCategory: (['executive', 'advisory', 'organizer', 'volunteer', 'religious'] as const)[i % 5], profileImageUrl: u(`zq-leader${i}.jpg`),
      bio: `ZQ-LeaderBio${i}`, email: `${CULTURAL_PRIVATE}${i}@hidden.invalid`, phone: `+99 ${CULTURAL_PRIVATE} ${i}`, displayOrder: i,
    })),
    activities: n(8).map((i) => ({
      id: `a${i}`, title: `ZQ-Activity${i}`, titleNative: `ZQ-ActivityNative${i}`, category: `ZQ-ActCat${i}`, description: `ZQ-ActivityDesc${i}`,
      schedule: `ZQ-ActSchedule${i}`, venue: `ZQ-ActVenue${i}`, featuredImageUrl: u(`zq-activity${i}.jpg`), isUpcoming: i % 2 === 0, registrationRequired: i === 1,
    })),
    events: [
      ...n(6).map((i) => ({ id: `e${i}`, title: `ZQ-Event${i}`, titleNative: `ZQ-EventNative${i}`, category: `ZQ-EventCat${i}`, description: `ZQ-EventDesc${i}`, startDate: `2099-${pad(i)}-10`, endDate: `2099-${pad(i)}-11`, time: `ZQ-EventTime${i}`, venue: `ZQ-EventVenue${i}`, featuredImageUrl: u(`zq-event${i}.jpg`), registrationUrl: u(`zq-register${i}`), isFeatured: i === 1, status: 'upcoming' })),
      ...n(4).map((i) => ({ id: `pe${i}`, title: `ZQ-PastEvent${i}`, category: `ZQ-PastCat${i}`, description: `ZQ-PastDesc${i}`, startDate: `2001-${pad(i)}-10`, time: `ZQ-PastTime${i}`, venue: `ZQ-PastVenue${i}`, status: 'completed' })),
    ],
    gallery: n(14).map((i) => ({ id: `g${i}`, title: `ZQ-PhotoTitle${i}`, category: `ZQ-PhotoCat`, imageUrl: u(`zq-photo${i}.jpg`), caption: `ZQ-Caption${i}` })),
    sponsors: n(6).map((i) => ({ id: `sp${i}`, name: `ZQ-Sponsor${i}`, tier: (['title', 'principal', 'powered_by', 'associate', 'community', 'community'] as const)[i - 1], logoUrl: u(`zq-sponsor${i}.png`), websiteUrl: u(`zq-sponsor${i}`), description: `ZQ-SponsorDesc${i}` })),
    news: n(6).map((i) => ({ id: `n${i}`, title: `ZQ-News${i}`, titleNative: `ZQ-NewsNative${i}`, publishedAt: `2030-${pad(i)}-01`, category: `ZQ-NewsCat${i}`, summary: `ZQ-NewsSummary${i}`, content: `ZQ-NewsBody${i}`, coverImageUrl: u(`zq-news${i}.jpg`), tags: [`ZQ-Tag${i}`], isPublished: true })),
    donationInfo: {
      campaignTitle: 'ZQ-CampaignTitle', appealMessage: 'ZQ-Appeal',
      causes: n(3).map((i) => ({ id: `c${i}`, title: `ZQ-Cause${i}`, description: `ZQ-CauseDesc${i}`, suggestedAmounts: [501, 1001] })),
      transparencyNote: 'ZQ-Transparency', contactForDonations: 'ZQ-DonationContact', taxExemptionNote: 'ZQ-TaxNote',
    },
    membershipInfo: { enabled: true, membershipTypes: n(3).map((i) => ({ name: `ZQ-Tier${i}`, fee: `ZQ-Fee${i}`, benefits: [`ZQ-Benefit${i}`] })), guidelines: 'ZQ-Guidelines' },
    pujaSchedule: n(6).map((i) => ({
      id: `d${i}`, dayName: `ZQ-Day${i}`, dayNameNative: `ZQ-DayNative${i}`, date: `2099-10-${pad(i + 10)}`, tithiInfo: `ZQ-Tithi${i}`,
      rituals: n(2).map((k) => ({ time: `ZQ-RitualTime${i}-${k}`, name: `ZQ-Ritual${i}-${k}`, nameNative: `ZQ-RitualNative${i}-${k}`, description: `ZQ-RitualDesc${i}-${k}`, isKeyRitual: k === 1 })),
    })),
    pujaTheme: {
      currentThemeName: 'ZQ-ThemeName', currentThemeNameNative: 'ZQ-ThemeNative', editionYear: 'ZQ-Edition', themeConcept: 'ZQ-ThemeConcept', themeStory: 'ZQ-ThemeStory',
      idolArtisan: 'ZQ-Artisan', pandalArchitecture: 'ZQ-Pandal', lightingConcept: 'ZQ-Lighting',
      themeImages: n(3).map((i) => ({ url: u(`zq-theme${i}.jpg`), caption: `ZQ-ThemeCaption${i}`, category: 'pandal' })),
      pastThemes: n(2).map((i) => ({ year: 2000 + i, themeName: `ZQ-PastTheme${i}`, description: `ZQ-PastThemeDesc${i}`, imageUrl: u(`zq-pasttheme${i}.jpg`) })),
    },
    visitorGuide: {
      pandalLocation: 'ZQ-PandalLocation', landmark: 'ZQ-Landmark', nearestMetro: 'ZQ-Metro', nearestRailway: 'ZQ-Railway', nearestBusStop: 'ZQ-Bus',
      parkingInfo: 'ZQ-Parking', visitingHours: 'ZQ-Hours', vipPassInfo: 'ZQ-VipPass', crowdGuidelines: ['ZQ-Crowd1', 'ZQ-Crowd2'],
      safetyAccessibility: ['ZQ-Safety1', 'ZQ-Safety2'], emergencyContactPhone: 'ZQ-Emergency',
    },
    dataAvailability: { leadership: true, activities: true, events: true, gallery: true, sponsors: true, news: true, pujaSchedule: true, pujaTheme: true, visitorGuide: true, donationInfo: true, membership: true },
  };
  const requirements = {
    organizationName: 'ZQ-Org Name', category: websiteType, contactEmail: 'zq-org@zq.example', contactPhone: '+00 111 222 3333', address: 'ZQ-Address',
    youtubeUrls: ['https://www.youtube.com/watch?v=zqvid000001'], youtubePlaylistUrls: ['https://www.youtube.com/playlist?list=PLzqplaylist1'],
  };
  const website = {
    culturalData,
    featuredVideos: [{ id: 'fv1', provider: 'youtube', embedUrl: 'https://www.youtube.com/embed/zqvid000002', videoId: 'zqvid000002', title: 'ZQ-VideoTitle' }],
  };
  return { requirements, culturalData, website };
}
