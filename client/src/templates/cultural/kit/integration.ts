import type { ContentBlock } from '../../shared/integration/schema';
import { dot, link } from '../../shared/integration/schema';
import { customBlocks } from '../../shared/integration/custom';
import type { NormalizedCultural } from './data';
import { fmtDate } from './data';

/**
 * Cultural adapter for the Dynamic Content Integration Engine: every content group of the normalised Cultural view that has data
 * becomes one `ContentBlock`, in this canonical order. Each design renders the groups it has sections for (declared and verified
 * in ../sections.ts); every other group, and the items past a design's own list length, are generated in the design's style.
 * Committee members' personal e-mail addresses and phone numbers are private and never part of a block.
 */
export const CULTURAL_GROUPS = [
  'about', 'orgInfo', 'history', 'mission', 'leadership', 'leaderProfiles',
  'schedule', 'theme', 'pastThemes', 'visitor', 'activities', 'events', 'pastEvents',
  'news', 'newsStories', 'donation', 'membership', 'sponsors', 'sponsorProfiles', 'gallery', 'videos', 'nativeNames', 'contactDetails',
] as const;
export type CulturalGroup = (typeof CULTURAL_GROUPS)[number];

export const CULTURAL_MORE: Record<string, string> = {
  gallery: 'More photos', news: 'More news', events: 'More events', pastEvents: 'More past events', pastThemes: 'More past themes', activities: 'More activities', leadership: 'More of the committee',
  sponsors: 'More sponsors', videos: 'More videos', mission: 'More about our values', schedule: 'More of the festival days',
};

const TIER: Record<string, string> = { title: 'Title sponsor', principal: 'Principal sponsor', powered_by: 'Powered by', associate: 'Associate sponsor', community: 'Community partner' };
const paragraphs = (s?: string) => (s ? s.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : []);
const fact = (label: string, value?: string | number) => (value === undefined || value === '' ? [] : [{ label, value: String(value) }]);
const titled = (title: string, native?: string) => (native ? `${title} (${native})` : title);

/** Detail groups: shown when the design leaves them out, without their own menu entry. */
const MINOR = new Set(['orgInfo', 'leaderProfiles', 'pastThemes', 'pastEvents', 'newsStories', 'sponsorProfiles', 'nativeNames', 'contactDetails']);

export function culturalBlocks(d: NormalizedCultural): ContentBlock[] {
  const out: ContentBlock[] = [];
  const add = (b: ContentBlock | null | false | '' | undefined) => { if (b) out.push(b); };

  add(d.has.about && { kind: 'prose', key: 'about', label: 'About us', paragraphs: paragraphs(d.description) });
  const info = [...fact('Our name', d.nativeName), ...fact('Motto', d.tagline), ...fact('Registration', d.registration), ...fact('Area we serve', d.operatingArea), ...fact('Headquarters', d.headquarters), ...fact('Based in', d.place), ...fact('Country', d.country)];
  add(info.length > 0 && { kind: 'facts', key: 'orgInfo', label: 'Who we are', groups: [{ items: info }] });
  add(d.has.history && { kind: 'prose', key: 'history', label: 'Our history', paragraphs: paragraphs(d.history) });
  add(d.has.mission && {
    kind: 'cards', key: 'mission', label: 'What we stand for',
    items: [...(d.mission ? [{ title: 'Mission', text: d.mission }] : []), ...(d.vision ? [{ title: 'Vision', text: d.vision }] : []), ...(d.values.length ? [{ title: 'Values', list: d.values }] : [])],
  });
  add(d.has.leadership && { kind: 'cards', key: 'leadership', label: 'Committee', items: d.leaders.map((l) => ({ title: l.name, subtitle: l.designation, meta: l.group })) });
  const profiles = d.leaders.filter((l) => l.bio || l.photo);
  add(profiles.length > 0 && { kind: 'people', key: 'leaderProfiles', label: 'Meet the committee', items: profiles.map((l) => ({ title: l.name, subtitle: l.designation, text: l.bio, image: l.photo })) });

  add(d.has.schedule && {
    kind: 'schedule', key: 'schedule', label: 'Festival schedule',
    days: d.days.map((day) => ({ label: dot(titled(day.name, day.nativeName), day.date ? fmtDate(day.date) : day.dateText, day.tithi), rows: day.rituals.map((r) => ({ time: r.time, title: titled(r.name, r.nativeName), text: r.description, tags: r.key ? ['Key ritual'] : undefined })) })),
  });
  const th = d.theme;
  add(Boolean(th) && {
    kind: 'prose', key: 'theme', label: th!.name ? titled(th!.name, th!.nativeName) : 'This year’s theme', eyebrow: th!.edition || undefined,
    paragraphs: [...paragraphs(th!.concept), ...paragraphs(th!.story)],
    facts: [...fact('Idol artisan', th!.artisan), ...fact('Pandal', th!.pandal), ...fact('Lighting', th!.lighting)],
  });
  add(Boolean(th?.past.length) && { kind: 'timeline', key: 'pastThemes', label: 'Past themes', items: th!.past.map((p) => ({ title: p.name, meta: String(p.year), text: p.description, image: p.image })) });
  const g = d.guide;
  add(Boolean(g) && {
    kind: 'facts', key: 'visitor', label: 'Visitor guide',
    groups: [
      { items: [...fact('Location', g!.location), ...fact('Landmark', g!.landmark), ...fact('Visiting hours', g!.hours), ...fact('Nearest metro', g!.metro), ...fact('Nearest railway', g!.railway), ...fact('Nearest bus stop', g!.bus), ...fact('Parking', g!.parking), ...fact('VIP passes', g!.vip), ...fact('Emergency contact', g!.emergency)] },
      ...(g!.crowd.length ? [{ label: 'Crowd guidelines', items: g!.crowd.map((c, i) => ({ label: `${i + 1}`, value: c })) }] : []),
      ...(g!.safety.length ? [{ label: 'Safety & accessibility', items: g!.safety.map((c, i) => ({ label: `${i + 1}`, value: c })) }] : []),
    ],
  });
  add(d.has.activities && { kind: 'cards', key: 'activities', label: 'Activities', items: d.activities.map((a) => ({ title: a.title, meta: dot(a.category, a.schedule), subtitle: a.venue, text: a.description, image: a.image, badge: a.registration ? 'Registration required' : undefined })) });
  const eventItem = (e: NormalizedCultural['events'][number]) => ({ title: e.title, meta: dot(e.date ? fmtDate(e.date) : '', e.endDate ? `to ${fmtDate(e.endDate)}` : '', e.time), subtitle: dot(e.category, e.venue), text: e.description, image: e.image, links: e.past ? [] : link('Register', e.url) });
  add(d.upcoming.length > 0 && { kind: 'cards', key: 'events', label: 'Upcoming events', items: d.upcoming.map(eventItem) });
  add(d.past.length > 0 && { kind: 'cards', key: 'pastEvents', label: 'Past events', items: d.past.map(eventItem) });

  add(d.has.news && { kind: 'cards', key: 'news', label: 'News', items: d.news.map((n) => ({ title: n.title, meta: dot(n.category, fmtDate(n.date)), text: n.summary })) });
  const stories = d.news.filter((n) => (n.content && n.content !== n.summary) || n.tags.length || n.image);
  add(stories.length > 0 && { kind: 'cards', key: 'newsStories', label: 'Stories', items: stories.map((n) => ({ title: n.title, meta: fmtDate(n.date), image: n.image, more: n.content !== n.summary ? n.content : undefined, list: n.tags.length ? [n.tags.join(' · ')] : undefined })) });
  const dn = d.donation;
  add(Boolean(dn) && {
    kind: 'cards', key: 'donation', label: dn!.title || 'Support us', intro: paragraphs(dn!.message),
    items: [
      ...dn!.causes.map((c) => ({ title: c.title, text: c.description, list: c.amounts.length ? [`Suggested: ${c.amounts.map((a) => a.toLocaleString('en-IN')).join(', ')}`] : undefined })),
      ...(dn!.transparency ? [{ title: 'Transparency', text: dn!.transparency }] : []),
      ...(dn!.contact ? [{ title: 'Contact for donations', text: dn!.contact }] : []),
      ...(dn!.taxNote ? [{ title: 'Tax note', text: dn!.taxNote }] : []),
    ],
  });
  const m = d.membership;
  add(Boolean(m) && { kind: 'tiers', key: 'membership', label: 'Membership', intro: paragraphs(m!.guidelines), items: m!.tiers.map((t) => ({ name: t.name, price: t.fee, features: t.benefits })) });
  add(d.has.sponsors && { kind: 'logos', key: 'sponsors', label: 'Sponsors', groups: [{ items: d.sponsors.map((s) => ({ name: s.name })) }] });
  const sp = d.sponsors.filter((s) => s.description || s.logo || s.url);
  add(sp.length > 0 && { kind: 'cards', key: 'sponsorProfiles', label: 'Our sponsors', items: sp.map((s) => ({ title: s.name, meta: TIER[s.tier] || s.tier, text: s.description, image: s.logo, links: link('Visit website', s.url) })) });
  add(d.has.gallery && { kind: 'gallery', key: 'gallery', label: 'Gallery', items: d.photos.map((p) => ({ url: p.src, caption: p.caption })) });
  add(d.has.videos && { kind: 'videos', key: 'videos', label: 'Videos', items: d.videos.map((v) => ({ embed: v.embed, thumb: v.thumb, title: v.title })) });
  // Names the client also gave in their own language, for lists whose design shows only the English name.
  const natives = [
    { label: 'Committee', items: d.leaders.filter((l) => l.nativeName).map((l) => ({ label: l.name, value: l.nativeName! })) },
    { label: 'Activities', items: d.activities.filter((a) => a.nativeTitle).map((a) => ({ label: a.title, value: a.nativeTitle! })) },
    { label: 'Events', items: d.events.filter((e) => e.nativeTitle).map((e) => ({ label: e.title, value: e.nativeTitle! })) },
    { label: 'News', items: d.news.filter((n) => n.nativeTitle).map((n) => ({ label: n.title, value: n.nativeTitle! })) },
  ].filter((g) => g.items.length);
  add(natives.length > 0 && { kind: 'facts', key: 'nativeNames', label: 'In our language', groups: natives });
  const cd = [...fact('Contact person', d.contactPerson)];
  const wa = d.whatsapp ? [{ label: 'WhatsApp', value: 'Message us on WhatsApp', url: d.whatsapp }] : [];
  add((cd.length + wa.length) > 0 && { kind: 'facts', key: 'contactDetails', label: 'Get in touch', groups: [{ items: [...cd, ...wa] }] });

  return [...out.map((b) => (MINOR.has(b.key) ? { ...b, minor: true } : b)), ...customBlocks(d.custom)];
}
