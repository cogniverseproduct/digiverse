import type { ContentBlock } from '../../shared/integration/schema';
import { compact, dot, link } from '../../shared/integration/schema';
import { customBlocks } from '../../shared/integration/custom';
import type { NormalizedPortfolio } from './data';

/**
 * Portfolio adapter for the Dynamic Content Integration Engine: every content group of the normalised Portfolio view that has
 * data becomes one `ContentBlock`, in this canonical order. Each design renders the groups it has sections for (declared and
 * verified in ../sections.ts); every other group, and the items past a design's own list length, are generated in its style.
 *
 * Lists are split into the fields designs commonly show (`projects`) and the secondary fields fewer designs show
 * (`projectDetails`), so a design that shows the essentials keeps its own section and only the details are added.
 */
export const PORTFOLIO_GROUPS = [
  'about', 'story', 'profile', 'skills', 'skillDetails', 'projects', 'projectDetails', 'experience', 'experienceDetails', 'education', 'educationDetails',
  'publications', 'publicationDetails', 'services', 'testimonials', 'testimonialPhotos', 'recognition', 'recognitionDetails', 'gallery', 'videos', 'videoLinks', 'resume', 'contactDetails',
] as const;
export type PortfolioGroup = (typeof PORTFOLIO_GROUPS)[number];

export const PORTFOLIO_MORE: Record<string, string> = {
  projects: 'More work', gallery: 'More photographs', videos: 'More videos', testimonials: 'More kind words', publications: 'More publications',
  services: 'More services', experience: 'Earlier experience', skills: 'More skills', recognition: 'More recognition', education: 'More education',
};

const paragraphs = (s?: string) => (s ? s.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : []);
const fact = (label: string, value?: string | number) => (value === undefined || value === '' ? [] : [{ label, value: String(value) }]);

/** Detail groups: shown when the design leaves them out, without their own menu entry. */
const MINOR = new Set(['story', 'profile', 'skillDetails', 'projectDetails', 'experienceDetails', 'educationDetails', 'publicationDetails', 'testimonialPhotos', 'recognitionDetails', 'contactDetails']);

export function portfolioBlocks(d: NormalizedPortfolio): ContentBlock[] {
  const out: ContentBlock[] = [];
  const add = (b: ContentBlock | null | false | '' | undefined) => { if (b) out.push(b); };

  add(Boolean(d.bio) && { kind: 'prose', key: 'about', label: 'About', paragraphs: paragraphs(d.bio) });
  add(Boolean(d.story) && { kind: 'prose', key: 'story', label: 'My story', paragraphs: paragraphs(d.story) });
  const profile = [...fact('In a sentence', d.statement), ...fact('Role', d.role), ...fact('Company', d.company), ...fact('Based in', d.location)];
  add((profile.length > 0 || d.interests.length > 0) && {
    kind: 'facts', key: 'profile', label: 'Profile',
    groups: [...(profile.length ? [{ items: profile }] : []), ...(d.interests.length ? [{ label: 'Interests', items: d.interests.map((x, i) => ({ label: `${i + 1}`, value: x })) }] : [])],
  });

  add(d.has.skills && { kind: 'chips', key: 'skills', label: 'Skills', items: d.skills.map((s) => s.name) });
  const rated = d.skills.some((s) => s.level || s.years) || d.skillGroups.length > 1;
  add(rated && { kind: 'cards', key: 'skillDetails', label: 'Skills in depth', items: d.skillGroups.map((g) => ({ title: g.name, list: g.items.map((s) => dot(s.name, s.level, s.years ? `${s.years} yrs` : '')) })) });

  add(d.has.projects && { kind: 'cards', key: 'projects', label: 'Work', items: d.projects.map((p) => ({ title: p.title, text: p.summary, image: p.hasRealImage ? p.image : undefined })) });
  const deep = d.projects.filter((p) => p.category || p.subtitle || (p.description && p.description !== p.summary) || p.metrics.length || p.tech.length || p.tags.length || p.gallery.length || p.role || p.year || p.liveUrl || p.sourceUrl || p.caseStudyUrl);
  add(deep.length > 0 && {
    kind: 'cards', key: 'projectDetails', label: 'Project notes',
    items: deep.map((p) => ({
      title: p.title, subtitle: p.subtitle, meta: dot(p.category, p.role, p.year), more: p.description !== p.summary ? p.description : undefined,
      list: compact([...p.metrics.map((m) => `${m.label}: ${m.value}`), p.tech.length ? p.tech.join(' · ') : '', p.tags.length ? p.tags.join(' · ') : '']),
      links: [...link('Live', p.liveUrl), ...link('Source', p.sourceUrl), ...link('Case study', p.caseStudyUrl), ...p.gallery.map((g, i) => ({ label: `Image ${i + 1}`, url: g }))],
    })),
  });

  add(d.has.experience && { kind: 'timeline', key: 'experience', label: 'Experience', items: d.experience.map((e) => ({ title: e.role, subtitle: e.company, meta: e.period, text: e.description, list: e.highlights })) });
  const xd = d.experience.filter((e) => e.location || e.tech.length || e.companyUrl);
  add(xd.length > 0 && { kind: 'cards', key: 'experienceDetails', label: 'Where I worked', items: xd.map((e) => ({ title: dot(e.role, e.company), meta: e.location, list: e.tech.length ? [e.tech.join(' · ')] : undefined, links: link(e.company || 'Website', e.companyUrl) })) });
  add(d.has.education && { kind: 'timeline', key: 'education', label: 'Education', items: d.education.map((e) => ({ title: e.degree, subtitle: e.institution, meta: e.year, text: e.honors })) });
  const ed = d.education.filter((e) => e.location);
  add(ed.length > 0 && { kind: 'cards', key: 'educationDetails', label: 'Where I studied', items: ed.map((e) => ({ title: dot(e.degree, e.institution), meta: e.location })) });

  add(d.has.publications && { kind: 'cards', key: 'publications', label: 'Publications', items: d.publications.map((p) => ({ title: p.title, meta: dot(p.type, p.venue, p.year) })) });
  const pd = d.publications.filter((p) => p.authors.length || p.url || p.abstract || p.doi || p.bibtex);
  add(pd.length > 0 && { kind: 'cards', key: 'publicationDetails', label: 'About the publications', items: pd.map((p) => ({ title: p.title, subtitle: p.authors.join(', ') || undefined, text: p.abstract, list: compact([p.doi ? `DOI ${p.doi}` : '', p.bibtex]), links: link('Read', p.url) })) });
  add(d.has.services && { kind: 'tiers', key: 'services', label: 'Services', items: d.services.map((s) => ({ name: s.title, price: s.price, text: dot(s.description, s.timeline), features: s.deliverables, badge: s.featured ? 'Featured' : undefined })) });
  add(d.has.testimonials && { kind: 'cards', key: 'testimonials', label: 'Kind words', items: d.testimonials.map((t) => ({ title: t.author, subtitle: t.role, quote: t.quote, meta: t.rating ? `${t.rating}/5` : undefined })) });
  const faces = d.testimonials.filter((t) => t.avatar);
  add(faces.length > 0 && { kind: 'people', key: 'testimonialPhotos', label: 'People I have worked with', items: faces.map((t) => ({ title: t.author, subtitle: t.role, image: t.avatar })) });
  add(d.has.recognition && { kind: 'cards', key: 'recognition', label: 'Certifications & awards', items: d.recognition.map((r) => ({ title: r.title, meta: dot(r.kind === 'award' ? 'Award' : 'Certification', r.issuer, r.year), text: r.description })) });
  const rl = d.recognition.filter((r) => r.url);
  add(rl.length > 0 && { kind: 'cards', key: 'recognitionDetails', label: 'Credentials', items: rl.map((r) => ({ title: r.title, links: [{ label: r.kind === 'award' ? 'View' : 'Verify credential', url: r.url! }] })) });
  // Project images are shown with their projects (and listed in the project notes), so a generated gallery holds the other photos.
  const own = d.photos.filter((p) => !p.fromProject);
  add(own.length > 0 && { kind: 'gallery', key: 'gallery', label: 'Gallery', items: own.map((p) => ({ url: p.src, caption: p.title })) });
  add(d.videos.length > 0 && { kind: 'videos', key: 'videos', label: 'Videos', items: d.videos.map((v) => ({ embed: v.embed, thumb: v.thumb, title: v.title })) });
  add(d.videoLinks.length > 0 && { kind: 'cards', key: 'videoLinks', label: 'More to watch', items: d.videoLinks.map((v) => ({ title: v.title, links: [{ label: 'Watch', url: v.url }] })) });
  add(Boolean(d.resumeUrl) && { kind: 'prose', key: 'resume', label: 'Curriculum vitae', paragraphs: [], actions: link('Download CV', d.resumeUrl) });
  add(Boolean(d.phone) && { kind: 'facts', key: 'contactDetails', label: 'Get in touch', groups: [{ items: [{ label: 'Phone', value: d.phone!, url: `tel:${d.phone!.replace(/[^\d+]/g, '')}` }] }] });

  return [...out.map((b) => (MINOR.has(b.key) ? { ...b, minor: true } : b)), ...customBlocks(d.custom)];
}
