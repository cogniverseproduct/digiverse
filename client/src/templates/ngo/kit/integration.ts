import type { BlockItem, ContentBlock } from '../../shared/integration/schema';
import { dot, link } from '../../shared/integration/schema';
import type { NgoView } from './data';
import { customBlocks } from '../../shared/integration/custom';
import type { HideMap } from '../../shared/integration/layout';

/**
 * Social & NGO adapter for the Dynamic Content Integration Engine: every content group of an `NgoView` that has data becomes one
 * `ContentBlock`, in this canonical order. A design renders some groups itself (declared in ../sections.ts); the others are
 * generated in the design's style.
 *
 * The opening (name, tagline, badge) and the contact block (email, phone, address, city, country, website, contact person,
 * social links) are not groups: every design renders them itself, and the content-integration test checks that it does.
 * Donation tiers, bank / UPI details and donation links are never published by library sites (information only).
 */
export const NGO_GROUPS = [
  'about', 'mission', 'values', 'stats', 'programs', 'causes', 'stories', 'people', 'updates', 'volunteer', 'centres',
  'support', 'partners', 'reports', 'gallery', 'videos', 'regions', 'legal', 'faqs',
] as const;
export type NgoGroup = (typeof NGO_GROUPS)[number];

const TIER: Record<string, string> = { founder: 'Founder', board: 'Board', executive: 'Executive team', advisor: 'Advisor', team: 'Team' };
const STATUS: Record<string, string> = { active: 'Active', ongoing: 'Ongoing', completed: 'Completed' };

export const tierLabel = (t: string) => TIER[t] || '';
export const statusLabel = (s: string) => STATUS[s] || '';

export const programItem = (p: NgoView['programs'][number]): BlockItem => ({
  title: p.title, meta: dot(p.category, statusLabel(p.status)), subtitle: dot(p.beneficiaries ? `For ${p.beneficiaries}` : '', p.location),
  text: p.summary, more: p.description !== p.summary ? p.description : undefined, list: p.outcomes, image: p.image || undefined, links: link('Watch the film', p.video),
});

export const personItem = (p: NgoView['people'][number]): BlockItem => ({
  title: p.name, subtitle: p.role, meta: tierLabel(p.tier), text: p.bio, image: p.photo || undefined, links: [...link('LinkedIn', p.linkedin), ...link('X', p.twitter)],
});

export const storyItem = (s: NgoView['stories'][number]): BlockItem => ({
  title: s.title, subtitle: dot(s.name, s.location), meta: s.date, text: s.excerpt, more: s.story !== s.excerpt ? s.story : undefined, quote: s.quote && s.quote !== s.excerpt ? s.quote : undefined,
  image: s.photo || undefined, links: link('Watch the film', s.video),
});

/** Partners grouped by their tier, in the order the tiers first appear. */
export function partnerGroups(v: NgoView): Array<{ label: string; items: NgoView['partners'] }> {
  const labels = [...new Set(v.partners.map((p) => p.tier))];
  return labels.map((l) => ({ label: l, items: v.partners.filter((p) => p.tier === l) }));
}

/** Public organisation facts, in reading order. */
export function legalFacts(v: NgoView): Array<{ label: string; value: string }> {
  return [
    v.legalName && { label: 'Registered name', value: v.legalName },
    v.founded && { label: 'Founded', value: v.founded },
    v.registration && { label: 'Registration no.', value: v.registration },
    v.fcra && { label: 'FCRA registration', value: v.fcra },
    v.taxNote && { label: 'Tax exemption', value: v.taxNote },
  ].filter(Boolean) as Array<{ label: string; value: string }>;
}

export function ngoBlocks(v: NgoView): ContentBlock[] {
  const out: ContentBlock[] = [];
  const add = (b: ContentBlock | null) => { if (b) out.push(b); };

  add(v.has.about ? { kind: 'prose', key: 'about', label: 'About us', paragraphs: v.about.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) } : null);
  add(v.has.mission || v.has.vision ? {
    kind: 'cards', key: 'mission', label: 'Mission & vision',
    items: [v.mission && { title: 'Our mission', text: v.mission }, v.vision && { title: 'Our vision', text: v.vision }].filter(Boolean) as BlockItem[],
  } : null);
  add(v.has.values ? { kind: 'chips', key: 'values', label: 'What we stand for', items: v.values } : null);
  add(v.has.stats ? { kind: 'stats', key: 'stats', label: 'Our impact', items: v.stats.map((s) => ({ value: s.value, label: s.label, text: dot(s.description, s.source ? `Source: ${s.source}` : '') })) } : null);
  add(v.has.programs ? { kind: 'cards', key: 'programs', label: 'Programmes', items: v.programs.map(programItem) } : null);
  add(v.has.causes ? { kind: 'cards', key: 'causes', label: 'Causes we serve', items: v.causes.map((c) => ({ title: c.title, text: c.description, badge: c.urgent ? 'Urgent' : undefined })) } : null);
  add(v.has.stories ? { kind: 'cards', key: 'stories', label: 'Stories', items: v.stories.map(storyItem) } : null);
  add(v.has.people ? { kind: 'people', key: 'people', label: 'Our people', items: v.people.map(personItem) } : null);
  add(v.has.updates ? {
    kind: 'timeline', key: 'updates', label: 'News & updates',
    items: v.updates.map((u) => ({ title: u.title, meta: dot(u.kindLabel, u.dateText), subtitle: u.meta || undefined, text: u.summary, image: u.image || undefined, links: link('Read more', u.url) })),
  } : null);
  add(v.has.volunteer ? {
    // Headlines are client content, so they go in the intro rather than the (design-renamable) heading.
    kind: 'cards', key: 'volunteer', label: 'Volunteer with us', intro: [v.volunteer.headline, v.volunteer.description].filter(Boolean),
    items: v.volunteer.roles.map((r) => ({ title: r.name, subtitle: dot(r.department, r.location), meta: r.commitment, text: r.requirements ? `Requirements: ${r.requirements}` : undefined })),
    actions: link('Apply to volunteer', v.volunteer.applyUrl),
  } : null);
  add(v.has.centres ? {
    kind: 'cards', key: 'centres', label: 'Collection centres',
    items: v.centres.map((c) => ({
      title: c.name, subtitle: c.city, text: c.address,
      list: [c.timings && `Open: ${c.timings}`, (c.contactPerson || c.phone) && `Contact: ${dot(c.contactPerson, c.phone)}`, c.items.length > 0 && `We accept: ${c.items.join(', ')}`].filter(Boolean) as string[],
    })),
  } : null);
  add(v.has.support ? { kind: 'prose', key: 'support', label: 'Support our work', intro: v.support.headline ? [v.support.headline] : undefined, paragraphs: v.support.text ? v.support.text.split(/\n{2,}/) : [] } : null);
  add(v.has.partners ? {
    kind: 'logos', key: 'partners', label: 'Partners',
    groups: partnerGroups(v).map((g) => ({ label: g.label || undefined, items: g.items.map((p) => ({ name: p.name, logo: p.logo || undefined, url: p.url || undefined, text: p.summary || undefined })) })),
  } : null);
  add(v.has.reports ? {
    kind: 'cards', key: 'reports', label: 'Reports & documents',
    items: v.reports.map((r) => ({ title: r.title, meta: dot(r.kind, r.year), subtitle: dot(r.date, r.size), links: link('Open document', r.url) })),
  } : null);
  add(v.has.gallery ? { kind: 'gallery', key: 'gallery', label: 'Gallery', items: v.gallery } : null);
  add(v.has.videos ? { kind: 'videos', key: 'videos', label: 'Watch', items: v.videos } : null);
  add(v.regions.length ? { kind: 'chips', key: 'regions', label: 'Where we work', items: v.regions } : null);
  add(v.has.legal ? { kind: 'facts', key: 'legal', label: 'Organisation details', groups: [{ items: legalFacts(v) }] } : null);
  add(v.has.faqs ? { kind: 'faq', key: 'faqs', label: 'Questions', items: v.faqs.map((f) => ({ question: f.question, answer: f.answer, group: f.category || undefined })) } : null);

  const order = new Map<string, number>(NGO_GROUPS.map((g, i) => [g, i]));
  return [...out.sort((a, b) => (order.get(a.key) ?? 99) - (order.get(b.key) ?? 99)), ...customBlocks(v.custom)];
}

/** What hiding a group removes from the view (see EVENT_HIDE). */
export const NGO_HIDE: HideMap = {
  about: { has: ['about'], clear: ['about'] },
  mission: { has: ['mission', 'vision'], clear: ['mission', 'vision'] },
  values: { has: ['values'], clear: ['values'] },
  stats: { has: ['stats'], clear: ['stats'] },
  programs: { has: ['programs'], clear: ['programs'] },
  causes: { has: ['causes'], clear: ['causes'] },
  stories: { has: ['stories'], clear: ['stories'] },
  people: { has: ['people'], clear: ['people'] },
  updates: { has: ['updates'], clear: ['updates'] },
  volunteer: { has: ['volunteer'], clear: ['volunteer.roles'] },
  centres: { has: ['centres'], clear: ['centres'] },
  support: { has: ['support'] },
  partners: { has: ['partners'], clear: ['partners'] },
  reports: { has: ['reports'], clear: ['reports'] },
  gallery: { has: ['gallery'], clear: ['gallery'] },
  videos: { has: ['videos'], clear: ['videos'] },
  regions: { clear: ['regions', 'regionsLine'] },
  legal: { has: ['legal'] },
  faqs: { has: ['faqs'], clear: ['faqs'] },
};
