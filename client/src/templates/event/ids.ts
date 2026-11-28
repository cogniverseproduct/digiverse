/**
 * Event template ids. Dependency-free so the server catalog, unit tests and the preview route can import it without React.
 * The server mirrors these lists in `server/src/services/eventCatalog.ts`; a unit test fails if they drift.
 *
 * Every id is an original DigiVerse React design (./designs/<category>/<PascalId>.tsx), eight per category. Ids are kebab-case
 * and must stay disjoint from the Sports, Cultural, Social & NGO and Portfolio ids (main.tsx routes the preview page by id).
 */
export type EventCategoryId =
  | 'conference_seminar' | 'festival_concert' | 'corporate_business' | 'exhibition_trade'
  | 'wedding_private' | 'award_ceremony' | 'launch_reveal';

export const EVENT_CATEGORY_IDS: readonly EventCategoryId[] = [
  'conference_seminar', 'festival_concert', 'corporate_business', 'exhibition_trade', 'wedding_private', 'award_ceremony', 'launch_reveal',
];

export const EVENT_CATEGORY_LABELS: Record<EventCategoryId, string> = {
  conference_seminar: 'Conference & Seminar',
  festival_concert: 'Festival & Concert',
  corporate_business: 'Corporate & Business Events',
  exhibition_trade: 'Exhibition & Trade Fair',
  wedding_private: 'Wedding & Private Events',
  award_ceremony: 'Award Ceremony & Special Events',
  launch_reveal: 'Launch & Product Reveal',
};

export const EVENT_TEMPLATE_IDS_BY_CATEGORY = {
  conference_seminar: ['summit-keynote', 'academic-symposium', 'developer-conf', 'leadership-forum', 'medical-congress', 'startup-meetup', 'global-forum', 'design-week'],
  festival_concert: ['headliner-poster', 'open-air-fields', 'neon-night', 'jazz-club', 'classical-season', 'folk-roots', 'street-food-fest', 'film-festival'],
  corporate_business: ['boardroom-summit', 'annual-general-meeting', 'offsite-retreat', 'partner-conference', 'town-hall', 'sales-kickoff', 'investor-day', 'training-workshop'],
  exhibition_trade: ['expo-hall', 'industrial-trade-fair', 'white-cube-art-fair', 'design-expo', 'motor-show', 'career-fair', 'book-fair', 'science-expo'],
  wedding_private: ['garden-romance', 'royal-indian-wedding', 'minimal-modern-wedding', 'beach-destination', 'rustic-barn', 'art-deco-gala', 'milestone-birthday', 'anniversary-soiree'],
  award_ceremony: ['gala-gold', 'red-carpet', 'industry-honours', 'academic-honours', 'sports-honours', 'creative-awards', 'community-heroes', 'student-awards'],
  launch_reveal: ['keynote-reveal', 'countdown-drop', 'app-launch', 'book-launch', 'vehicle-unveil', 'collection-drop', 'album-release', 'hardware-specs'],
} as const satisfies Record<EventCategoryId, readonly string[]>;

export type EventTemplateId = (typeof EVENT_TEMPLATE_IDS_BY_CATEGORY)[EventCategoryId][number];

export const ALL_EVENT_TEMPLATE_IDS: readonly EventTemplateId[] = EVENT_CATEGORY_IDS.flatMap((c) => EVENT_TEMPLATE_IDS_BY_CATEGORY[c]);
const CURRENT = new Set<string>(ALL_EVENT_TEMPLATE_IDS);

/**
 * The first Event library (third-party HTML bundles bound by a selector engine) was retired. Projects that stored one of those
 * ids keep working: the id is mapped to the closest new design of the same category at render time. Stored data is never rewritten.
 */
export const LEGACY_EVENT_TEMPLATE_IDS: Record<string, EventTemplateId> = {
  'conference-shift26': 'summit-keynote',
  'festival-ondo': 'open-air-fields',
  'festival-cutshort': 'film-festival',
  'exhibition-nocturna': 'white-cube-art-fair',
  'exhibition-wrenfield': 'expo-hall',
  'wedding-evermore': 'garden-romance',
  'launch-aube': 'keynote-reveal',
};

export const isCurrentEventTemplateId = (id: unknown): id is EventTemplateId => typeof id === 'string' && CURRENT.has(id);

/** A current id, or the design a retired id maps to. Anything else is undefined. */
export const resolveEventTemplateId = (id: unknown): EventTemplateId | undefined =>
  isCurrentEventTemplateId(id) ? id : typeof id === 'string' && Object.prototype.hasOwnProperty.call(LEGACY_EVENT_TEMPLATE_IDS, id) ? LEGACY_EVENT_TEMPLATE_IDS[id] : undefined;

/** True for a current id or a retired one that still renders (what stored projects may carry). */
export const isEventTemplateIdLite = (id: unknown): id is string => resolveEventTemplateId(id) !== undefined;

export const categoryOfEventTemplate = (id: unknown): EventCategoryId | undefined => {
  const r = resolveEventTemplateId(id);
  return r ? EVENT_CATEGORY_IDS.find((c) => (EVENT_TEMPLATE_IDS_BY_CATEGORY[c] as readonly string[]).includes(r)) : undefined;
};

/** The first design of each category (the intake's default). */
export const DEFAULT_EVENT_TEMPLATE_ID: Record<EventCategoryId, EventTemplateId> = Object.fromEntries(
  EVENT_CATEGORY_IDS.map((c) => [c, EVENT_TEMPLATE_IDS_BY_CATEGORY[c][0]]),
) as Record<EventCategoryId, EventTemplateId>;
