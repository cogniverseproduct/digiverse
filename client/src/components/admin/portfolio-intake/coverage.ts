import type { ClientRequirements, GeneratedWebsite } from '../../../types/admin';
import { applyNative } from '../../../templates/shared/integration/native';
import { normalizePortfolio } from '../../../templates/portfolio/kit/data';
import { portfolioBlocks, PORTFOLIO_MORE } from '../../../templates/portfolio/kit/integration';
import { PORTFOLIO_NATIVE } from '../../../templates/portfolio/sections';
import { getPortfolioTemplateById } from '../../../templates/portfolio/registry';
import { coverageItems } from '../wizard/coverageItems';

/** How the selected Portfolio design will show the intake's content (review step). */
export function portfolioCoverage(reqs: ClientRequirements) {
  const def = getPortfolioTemplateById(reqs.selectedTemplate?.templateId);
  if (!def || !reqs.portfolioData) return null;
  const website = { selectedTemplate: reqs.selectedTemplate } as unknown as GeneratedWebsite;
  const d = normalizePortfolio({ requirements: reqs, portfolioData: reqs.portfolioData, website, activePage: 'home', onNavigate: () => {} }, { ignoreLayout: true });
  const { blocks, native } = applyNative(portfolioBlocks(d), PORTFOLIO_NATIVE[def.id as keyof typeof PORTFOLIO_NATIVE] || {}, PORTFOLIO_MORE);
  return coverageItems(blocks, native);
}
