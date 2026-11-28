import type { HideMap } from '../../shared/integration/layout';

const plainProject = (p: Record<string, unknown>) => ({ ...p, subtitle: undefined, description: p.summary, metrics: [], tech: [], tags: [], gallery: [], role: undefined, year: undefined, liveUrl: undefined, sourceUrl: undefined, caseStudyUrl: undefined });

/** What hiding a Portfolio content group removes from the normalised view (the stored data is untouched). */
export const PORTFOLIO_HIDE: HideMap = {
  about: { clear: ['bio'] },
  story: { clear: ['story'] },
  profile: { clear: ['statement', 'company', 'role', 'location', 'interests'] },
  skills: { has: ['skills'], clear: ['skills', 'skillGroups'] },
  skillDetails: { map: { skills: (s) => ({ ...s, level: '', years: undefined }), skillGroups: (g) => ({ ...g, items: g.items.map((s: object) => ({ ...s, level: '', years: undefined })) }) } },
  projects: { has: ['projects'], clear: ['projects', 'featuredProjects', 'projectCategories'] },
  projectDetails: { map: { projects: plainProject, featuredProjects: plainProject } },
  experience: { has: ['experience'], clear: ['experience'] },
  experienceDetails: { map: { experience: (e) => ({ ...e, location: undefined, tech: [], companyUrl: undefined }) } },
  education: { has: ['education'], clear: ['education'] },
  educationDetails: { map: { education: (e) => ({ ...e, location: undefined }) } },
  publications: { has: ['publications'], clear: ['publications'] },
  publicationDetails: { map: { publications: (p) => ({ ...p, authors: [], url: undefined, abstract: undefined, doi: undefined, bibtex: undefined }) } },
  services: { has: ['services'], clear: ['services'] },
  testimonials: { has: ['testimonials'], clear: ['testimonials'] },
  testimonialPhotos: { map: { testimonials: (t) => ({ ...t, avatar: undefined }) } },
  recognition: { has: ['recognition'], clear: ['recognition'] },
  recognitionDetails: { map: { recognition: (r) => ({ ...r, url: undefined }) } },
  gallery: { map: { photos: (p) => (p.fromProject ? p : null) } },
  videos: { has: ['media'], clear: ['videos'] },
  videoLinks: { clear: ['videoLinks'] },
  resume: { clear: ['resumeUrl'] },
  contactDetails: { clear: ['phone'] },
};
