import type { ClientRequirements } from '../types/index.js';

/**
 * The Event template library as the server knows it. It mirrors the client registry
 * (client/src/templates/event/ids.ts and registry.ts); server/test/unit/eventTemplateLibrary.test.ts fails if the two ever drift apart.
 *
 * Categories (fixed): conference_seminar, festival_concert, corporate_business, exhibition_trade, wedding_private, award_ceremony,
 * launch_reveal. Project category: `event`. Eight templates per category.
 * Every template is an original DigiVerse React design (see client/src/templates/event/EVENT_TEMPLATE_SOURCES.md).
 */
export const EVENT_CATEGORY_IDS = [
  'conference_seminar', 'festival_concert', 'corporate_business', 'exhibition_trade', 'wedding_private', 'award_ceremony', 'launch_reveal'
] as const;
export type EventCategoryId = (typeof EVENT_CATEGORY_IDS)[number];

export const EVENT_TEMPLATE_IDS_BY_CATEGORY: Record<EventCategoryId, readonly string[]> = {
  conference_seminar: ['summit-keynote', 'academic-symposium', 'developer-conf', 'leadership-forum', 'medical-congress', 'startup-meetup', 'global-forum', 'design-week'],
  festival_concert: ['headliner-poster', 'open-air-fields', 'neon-night', 'jazz-club', 'classical-season', 'folk-roots', 'street-food-fest', 'film-festival'],
  corporate_business: ['boardroom-summit', 'annual-general-meeting', 'offsite-retreat', 'partner-conference', 'town-hall', 'sales-kickoff', 'investor-day', 'training-workshop'],
  exhibition_trade: ['expo-hall', 'industrial-trade-fair', 'white-cube-art-fair', 'design-expo', 'motor-show', 'career-fair', 'book-fair', 'science-expo'],
  wedding_private: ['garden-romance', 'royal-indian-wedding', 'minimal-modern-wedding', 'beach-destination', 'rustic-barn', 'art-deco-gala', 'milestone-birthday', 'anniversary-soiree'],
  award_ceremony: ['gala-gold', 'red-carpet', 'industry-honours', 'academic-honours', 'sports-honours', 'creative-awards', 'community-heroes', 'student-awards'],
  launch_reveal: ['keynote-reveal', 'countdown-drop', 'app-launch', 'book-launch', 'vehicle-unveil', 'collection-drop', 'album-release', 'hardware-specs']
};

export const ALL_EVENT_TEMPLATE_IDS: readonly string[] = EVENT_CATEGORY_IDS.flatMap((c) => EVENT_TEMPLATE_IDS_BY_CATEGORY[c]);

/**
 * Ids of the retired first library (third-party HTML bundles). Stored projects keep their id, which is never rewritten: it is
 * still a library id (so the strict normaliser applies) and renders the mapped design of the same category. Mirrors
 * LEGACY_EVENT_TEMPLATE_IDS in client/src/templates/event/ids.ts.
 */
export const RETIRED_EVENT_TEMPLATE_IDS: Readonly<Record<string, string>> = {
  'conference-shift26': 'summit-keynote',
  'festival-ondo': 'open-air-fields',
  'festival-cutshort': 'film-festival',
  'exhibition-nocturna': 'white-cube-art-fair',
  'exhibition-wrenfield': 'expo-hall',
  'wedding-evermore': 'garden-romance',
  'launch-aube': 'keynote-reveal'
};

/** Project category handled by this engine. */
export const isEventCategory = (category: unknown): boolean => category === 'event';

/** True when a project's requirements belong to the Event engine. */
export const isEventReqs = (r?: { category?: string; organizationType?: string }): boolean =>
  isEventCategory(r?.category) || isEventCategory(r?.organizationType);

const CATEGORIES = new Set<string>(EVENT_CATEGORY_IDS);
const TEMPLATES = new Set<string>(ALL_EVENT_TEMPLATE_IDS);

export const isKnownEventCategory = (id: unknown): boolean => typeof id === 'string' && CATEGORIES.has(id);

/** A current id, or the design a retired id maps to; undefined for anything else. */
export const resolveEventTemplateId = (id: unknown): string | undefined =>
  typeof id !== 'string' ? undefined : TEMPLATES.has(id) ? id : Object.prototype.hasOwnProperty.call(RETIRED_EVENT_TEMPLATE_IDS, id) ? RETIRED_EVENT_TEMPLATE_IDS[id] : undefined;

/** True for a current library id or a retired one (both render through the library engine). */
export const isEventLibraryTemplate = (id: unknown): boolean => resolveEventTemplateId(id) !== undefined;

/** The category a library template (current or retired) belongs to, or undefined for unknown ids. */
export function eventCategoryForTemplate(templateId: unknown): EventCategoryId | undefined {
  const id = resolveEventTemplateId(templateId);
  return id ? EVENT_CATEGORY_IDS.find((c) => EVENT_TEMPLATE_IDS_BY_CATEGORY[c].includes(id)) : undefined;
}

/** True when a project renders through a library template (as opposed to the legacy inline renderer). */
export const usesEventLibraryTemplate = (r?: Partial<ClientRequirements>): boolean => isEventLibraryTemplate(r?.selectedTemplate?.templateId);

/**
 * Returns a message when the event-specific fields are invalid, or null. Only fields that are present are checked.
 * `selectedTemplate` is shared with the other engines, so it is judged for Event projects only. `existingCategory` is the event
 * category already stored on the project. An unknown event category is rejected (it is never silently replaced).
 */
export function validateEventFields(
  reqs: Partial<ClientRequirements>,
  category: string | undefined,
  existingCategory?: string
): string | null {
  if (reqs.eventCategory !== undefined && !isKnownEventCategory(reqs.eventCategory)) {
    return `Unknown event category "${String(reqs.eventCategory)}".`;
  }
  if (!isEventCategory(category)) return null;
  if (reqs.selectedTemplate === undefined || reqs.selectedTemplate === null) return null;

  const templateId = reqs.selectedTemplate.templateId;
  if (!isEventLibraryTemplate(templateId)) return `Unknown Event template "${String(templateId)}".`;

  const owner = eventCategoryForTemplate(templateId);
  const eventCategory = (reqs.eventCategory ?? existingCategory) as string | undefined;
  if (eventCategory && owner !== eventCategory) return `Template "${String(templateId)}" belongs to ${owner}, not ${eventCategory}.`;
  return null;
}
