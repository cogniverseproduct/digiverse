import type { ClientRequirements } from '../types/index.js';

/**
 * The Social & NGO template library as the server knows it. It mirrors the client registry
 * (client/src/templates/ngo/ids.ts and registry.ts); server/test/unit/ngoTemplateLibrary.test.ts fails if the two ever drift apart.
 *
 * Archetypes: `grassroots_ngo`, `institutional_foundation`, `cause_charity`. Project categories: `ngo_social` and `ngo`.
 * Eight templates per archetype, each an original DigiVerse React design (see client/src/templates/ngo/NGO_TEMPLATE_SOURCES.md).
 */
export const NGO_ARCHETYPE_IDS = ['grassroots_ngo', 'institutional_foundation', 'cause_charity'] as const;
export type NgoArchetypeId = (typeof NGO_ARCHETYPE_IDS)[number];

export const NGO_TEMPLATE_IDS_BY_ARCHETYPE: Record<NgoArchetypeId, readonly string[]> = {
  grassroots_ngo: ['village-voices', 'field-notebook', 'community-kitchen', 'hands-together', 'river-commons', 'youth-collective', 'womens-circle', 'green-roots'],
  institutional_foundation: ['annual-report', 'endowment-classic', 'research-institute', 'policy-centre', 'global-trust', 'philanthropy-ledger', 'heritage-foundation', 'impact-fund'],
  cause_charity: ['urgent-appeal', 'ocean-rescue', 'animal-shelter', 'medical-relief', 'education-for-all', 'disaster-response', 'clean-water', 'hunger-free']
};

export const ALL_NGO_TEMPLATE_IDS: readonly string[] = NGO_ARCHETYPE_IDS.flatMap((a) => NGO_TEMPLATE_IDS_BY_ARCHETYPE[a]);

/**
 * Ids of the retired first library (third-party HTML bundles). Stored projects keep their id, which is never rewritten: it is
 * still a library id (so the strict normaliser and the payment-detail stripping apply) and renders the mapped design of the
 * same archetype. Mirrors LEGACY_NGO_LIBRARY_IDS in client/src/templates/ngo/ids.ts.
 */
export const RETIRED_NGO_LIBRARY_IDS: Readonly<Record<string, string>> = {
  'grassroots-folder-tabs': 'field-notebook',
  'grassroots-kilnfield': 'village-voices',
  'cause-open-rivers': 'clean-water'
};

/**
 * Ids of the original NGO design cards. Projects created with them keep their stored id and keep rendering through the legacy
 * renderer (no data is rewritten); they are accepted on update but can no longer be chosen for a new project.
 */
export const LEGACY_NGO_TEMPLATE_IDS: Record<string, NgoArchetypeId | undefined> = {
  ngo_impact: undefined,
  ngo_campaign: undefined,
  ngo_community: undefined,
  ngo_grassroots: 'grassroots_ngo',
  ngo_foundation: 'institutional_foundation',
  ngo_charity: 'cause_charity'
};

/** Project categories handled by this engine. */
export const NGO_CATEGORIES: readonly string[] = ['ngo_social', 'ngo'];
export const isNgoCategory = (category: unknown): boolean => typeof category === 'string' && NGO_CATEGORIES.includes(category);

/** True when a project's requirements belong to the Social & NGO engine. */
export const isNgoReqs = (r?: { category?: string; organizationType?: string }): boolean =>
  isNgoCategory(r?.category) || isNgoCategory(r?.organizationType);

const ARCHETYPES = new Set<string>(NGO_ARCHETYPE_IDS);
const TEMPLATES = new Set<string>(ALL_NGO_TEMPLATE_IDS);

export const isKnownNgoArchetype = (id: unknown): boolean => typeof id === 'string' && ARCHETYPES.has(id);
/** A current id, or the design a retired library id maps to; undefined for anything else (including the `ngo_*` cards). */
export const resolveNgoTemplateId = (id: unknown): string | undefined =>
  typeof id !== 'string' ? undefined : TEMPLATES.has(id) ? id : Object.prototype.hasOwnProperty.call(RETIRED_NGO_LIBRARY_IDS, id) ? RETIRED_NGO_LIBRARY_IDS[id] : undefined;

/** True for a current library id or a retired one (both render through the library engine). */
export const isNgoLibraryTemplate = (id: unknown): boolean => resolveNgoTemplateId(id) !== undefined;
export const isLegacyNgoTemplate = (id: unknown): boolean => typeof id === 'string' && Object.prototype.hasOwnProperty.call(LEGACY_NGO_TEMPLATE_IDS, id);

/** The archetype a library template (current or retired) belongs to, or undefined for unknown ids. */
export function ngoArchetypeForTemplate(templateId: unknown): NgoArchetypeId | undefined {
  const id = resolveNgoTemplateId(templateId);
  return id ? NGO_ARCHETYPE_IDS.find((a) => NGO_TEMPLATE_IDS_BY_ARCHETYPE[a].includes(id)) : undefined;
}

/** True when a project renders through a library template (as opposed to the legacy inline renderer). */
export const usesNgoLibraryTemplate = (r?: Partial<ClientRequirements>): boolean => isNgoLibraryTemplate(r?.selectedTemplate?.templateId);

/**
 * Returns a message when the NGO-specific fields are invalid, or null. Only fields that are present are checked.
 * `selectedTemplate` is shared with the other engines, so it is judged for NGO projects only: a Portfolio, Sports or Cultural
 * template id is never judged here. `existingArchetype` is the archetype already stored on the project.
 */
export function validateNgoFields(
  reqs: Partial<ClientRequirements>,
  category: string | undefined,
  existingArchetype?: string
): string | null {
  if (reqs.ngoArchetype !== undefined && !isKnownNgoArchetype(reqs.ngoArchetype)) {
    return `Unknown NGO archetype "${String(reqs.ngoArchetype)}".`;
  }
  if (!isNgoCategory(category)) return null;
  if (reqs.selectedTemplate === undefined || reqs.selectedTemplate === null) return null;

  const templateId = reqs.selectedTemplate.templateId;
  if (isLegacyNgoTemplate(templateId)) return null;
  if (!isNgoLibraryTemplate(templateId)) return `Unknown Social & NGO template "${String(templateId)}".`;

  const owner = ngoArchetypeForTemplate(templateId);
  const archetype = (reqs.ngoArchetype ?? existingArchetype) as string | undefined;
  if (archetype && owner !== archetype) return `Template "${String(templateId)}" belongs to ${owner}, not ${archetype}.`;
  return null;
}
