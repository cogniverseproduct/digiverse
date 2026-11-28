import type { ClientRequirements, GeneratedWebsite } from '../../../types/admin';
import { applyNative } from '../../../templates/shared/integration/native';
import { normalizeSports } from '../../../templates/sports/kit/data';
import { sportsBlocks, SPORTS_MORE } from '../../../templates/sports/kit/integration';
import { SPORTS_NATIVE } from '../../../templates/sports/sections';
import { getSportsTemplateById } from '../../../templates/sports/registry';
import { coverageItems } from '../wizard/coverageItems';

/** How the selected Sports design will show the intake's content (review step). */
export function sportsCoverage(reqs: ClientRequirements) {
  const def = getSportsTemplateById(reqs.selectedTemplate?.templateId);
  if (!def || !reqs.sportsData) return null;
  const website = { selectedTemplate: reqs.selectedTemplate } as unknown as GeneratedWebsite;
  const d = normalizeSports({ requirements: reqs, sportsData: reqs.sportsData, website }, { ignoreLayout: true });
  const { blocks, native } = applyNative(sportsBlocks(d), SPORTS_NATIVE[def.id] || {}, SPORTS_MORE);
  return coverageItems(blocks, native);
}
