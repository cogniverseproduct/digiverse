/**
 * Social & NGO template ids. Dependency-free so the server catalog, unit tests and the preview route can import it
 * without pulling in React. The server mirrors these lists in `server/src/services/ngoCatalog.ts`; a unit test fails if they drift.
 *
 * Every id is an original DigiVerse React design (./designs/<archetype>/<PascalId>.tsx), eight per archetype.
 * Ids are kebab-case and must stay disjoint from the Sports, Cultural, Event and Portfolio ids (main.tsx routes by id).
 */
export type NgoArchetypeId = 'grassroots_ngo' | 'institutional_foundation' | 'cause_charity';

export const NGO_ARCHETYPE_IDS: readonly NgoArchetypeId[] = ['grassroots_ngo', 'institutional_foundation', 'cause_charity'];

export const NGO_ARCHETYPE_LABELS: Record<NgoArchetypeId, string> = {
  grassroots_ngo: 'Grassroots NGO',
  institutional_foundation: 'Institutional Foundation',
  cause_charity: 'Cause & Charity',
};

export const NGO_TEMPLATE_IDS_BY_ARCHETYPE = {
  grassroots_ngo: ['village-voices', 'field-notebook', 'community-kitchen', 'hands-together', 'river-commons', 'youth-collective', 'womens-circle', 'green-roots'],
  institutional_foundation: ['annual-report', 'endowment-classic', 'research-institute', 'policy-centre', 'global-trust', 'philanthropy-ledger', 'heritage-foundation', 'impact-fund'],
  cause_charity: ['urgent-appeal', 'ocean-rescue', 'animal-shelter', 'medical-relief', 'education-for-all', 'disaster-response', 'clean-water', 'hunger-free'],
} as const satisfies Record<NgoArchetypeId, readonly string[]>;

export type NgoTemplateId = (typeof NGO_TEMPLATE_IDS_BY_ARCHETYPE)[NgoArchetypeId][number];

export const ALL_NGO_TEMPLATE_IDS: readonly NgoTemplateId[] = NGO_ARCHETYPE_IDS.flatMap((a) => NGO_TEMPLATE_IDS_BY_ARCHETYPE[a]);
const CURRENT = new Set<string>(ALL_NGO_TEMPLATE_IDS);

/**
 * The first Social & NGO library (third-party HTML bundles) was retired. Projects that stored one of those ids keep working:
 * the id is mapped to the closest new design of the same archetype at render time. Stored data is never rewritten.
 * (The older `ngo_*` design cards are a different, earlier generation and keep the legacy renderer; see ngoCatalog.ts.)
 */
export const LEGACY_NGO_LIBRARY_IDS: Record<string, NgoTemplateId> = {
  'grassroots-folder-tabs': 'field-notebook',
  'grassroots-kilnfield': 'village-voices',
  'cause-open-rivers': 'clean-water',
};

export const isCurrentNgoTemplateId = (id: unknown): id is NgoTemplateId => typeof id === 'string' && CURRENT.has(id);

/** A current id, or the design a retired library id maps to. Anything else (including `ngo_*`) is undefined. */
export const resolveNgoTemplateId = (id: unknown): NgoTemplateId | undefined =>
  isCurrentNgoTemplateId(id) ? id : typeof id === 'string' && Object.prototype.hasOwnProperty.call(LEGACY_NGO_LIBRARY_IDS, id) ? LEGACY_NGO_LIBRARY_IDS[id] : undefined;

/** True for a current id or a retired library id that still renders. */
export const isNgoTemplateIdLite = (id: unknown): id is string => resolveNgoTemplateId(id) !== undefined;

export const archetypeOfNgoTemplate = (id: unknown): NgoArchetypeId | undefined => {
  const r = resolveNgoTemplateId(id);
  return r ? NGO_ARCHETYPE_IDS.find((a) => (NGO_TEMPLATE_IDS_BY_ARCHETYPE[a] as readonly string[]).includes(r)) : undefined;
};

/** The first design of each archetype (the intake's default). */
export const DEFAULT_NGO_TEMPLATE_ID: Record<NgoArchetypeId, NgoTemplateId> = Object.fromEntries(
  NGO_ARCHETYPE_IDS.map((a) => [a, NGO_TEMPLATE_IDS_BY_ARCHETYPE[a][0]]),
) as Record<NgoArchetypeId, NgoTemplateId>;
