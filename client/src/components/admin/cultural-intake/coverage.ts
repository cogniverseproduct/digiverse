import type { ClientRequirements, GeneratedWebsite } from '../../../types/admin';
import { applyNative } from '../../../templates/shared/integration/native';
import { normalizeCultural } from '../../../templates/cultural/kit/data';
import { culturalBlocks, CULTURAL_MORE } from '../../../templates/cultural/kit/integration';
import { CULTURAL_NATIVE } from '../../../templates/cultural/sections';
import { getCulturalTemplateById } from '../../../templates/cultural/registry';
import { coverageItems } from '../wizard/coverageItems';

/** How the selected Cultural design will show the intake's content (review step). */
export function culturalCoverage(reqs: ClientRequirements) {
  const def = getCulturalTemplateById(reqs.selectedTemplate?.templateId);
  if (!def || !reqs.culturalData) return null;
  const website = { selectedTemplate: reqs.selectedTemplate } as unknown as GeneratedWebsite;
  const d = normalizeCultural({ requirements: reqs, culturalData: reqs.culturalData, website }, { ignoreLayout: true });
  const { blocks, native } = applyNative(culturalBlocks(d), CULTURAL_NATIVE[def.id] || {}, CULTURAL_MORE);
  return coverageItems(blocks, native);
}
