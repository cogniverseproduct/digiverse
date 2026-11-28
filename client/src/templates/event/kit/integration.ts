import type { ContentBlock, BlockItem } from '../../shared/integration/schema';
import { dot, link } from '../../shared/integration/schema';
import type { EventView } from './data';
import { customBlocks } from '../../shared/integration/custom';
import type { HideMap } from '../../shared/integration/layout';

/**
 * Event adapter for the Dynamic Content Integration Engine: every content group of an `EventView` that has data becomes one
 * `ContentBlock`, in this canonical order. A design renders some groups itself (declared in ../sections.ts); the others are
 * generated in the design's style, so no group the organiser filled in is ever missing from the site.
 *
 * The opening facts (name, tagline, edition, badge, dates, time, time zone) and the contact block (organiser, email, phone,
 * social links) are not groups: every design must render them itself, and the content-integration test checks that it does.
 */
export const EVENT_GROUPS = [
  'about', 'virtual', 'speakers', 'schedule', 'tracks', 'tickets', 'exhibitors', 'floorPlan', 'awards',
  'story', 'itinerary', 'hotels', 'registry', 'product', 'highlights', 'specs',
  'sponsors', 'gallery', 'videos', 'venue', 'travel', 'faqs',
] as const;
export type EventGroup = (typeof EVENT_GROUPS)[number];

const ROLE_LABEL: Record<string, string> = {
  keynote_speaker: 'Keynote', headliner_artist: 'Headliner', performer: 'Performer', executive: 'Executive', host: 'Host', jury: 'Jury',
};
const TIER_LABEL: Record<string, string> = {
  title: 'Title partner', diamond: 'Diamond', platinum: 'Platinum', gold: 'Gold', silver: 'Silver', partner: 'Partners', media: 'Media partners',
};
const TIER_ORDER = ['title', 'diamond', 'platinum', 'gold', 'silver', 'partner', 'media'];

/** "Keynote · Tokens that last" for a speaker; the organiser's own role key is shown only when it means something to a visitor. */
export const roleLabel = (kind: string) => ROLE_LABEL[kind] || '';

/** Sponsors grouped by tier in tier order; an unknown tier is kept under its own name. */
export function sponsorGroups(v: EventView): Array<{ tier: string; label: string; items: EventView['sponsors'] }> {
  const tiers = [...TIER_ORDER, ...v.sponsors.map((s) => s.tier).filter((t) => !TIER_ORDER.includes(t))];
  return [...new Set(tiers)]
    .map((tier) => ({ tier, label: TIER_LABEL[tier] || tier || 'Partners', items: v.sponsors.filter((s) => s.tier === tier) }))
    .filter((g) => g.items.length > 0);
}

/** The person's lines as one item; used by generated sections and available to designs. */
export const speakerItem = (p: EventView['speakers'][number]): BlockItem => ({
  title: p.name, subtitle: p.role, meta: dot(roleLabel(p.kind), p.topic), text: p.bio, image: p.photo || undefined, badge: p.featured ? 'Featured' : undefined, links: link('Profile', p.url),
});

export function eventBlocks(v: EventView): ContentBlock[] {
  const out: ContentBlock[] = [];
  const add = (b: ContentBlock | null) => { if (b) out.push(b); };

  add(v.has.description ? { kind: 'prose', key: 'about', label: 'About the event', paragraphs: v.description.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) } : null);
  add(v.has.virtual ? {
    kind: 'facts', key: 'virtual', label: v.virtualMode === 'Hybrid' ? 'Join in person or online' : 'Join online',
    groups: [{ items: [...(v.virtualMode ? [{ label: 'Format', value: v.virtualMode }] : []), ...(v.streamUrl ? [{ label: 'Live stream', value: 'Watch the stream', url: v.streamUrl }] : [])] }],
  } : null);
  add(v.has.speakers ? { kind: 'people', key: 'speakers', label: 'Speakers', items: v.speakers.map(speakerItem) } : null);
  add(v.has.schedule ? {
    kind: 'schedule', key: 'schedule', label: 'Programme',
    days: v.days.map((d) => ({
      label: d.heading,
      rows: d.slots.flatMap((sl) => sl.sessions.map((s) => ({
        time: s.timeRange || s.time, title: s.title, meta: dot(s.who, s.track, s.place), text: s.description, tags: [...(s.kindN === 2 ? ['Keynote'] : []), ...s.tags],
      }))),
    })),
  } : null);
  add(v.tracks.length ? { kind: 'cards', key: 'tracks', label: 'Tracks', items: v.tracks.map((t) => ({ title: t.name, text: t.description })) } : null);
  add(v.has.tickets ? {
    kind: 'tiers', key: 'tickets', label: 'Tickets',
    items: v.tickets.map((t) => ({ name: t.name, price: t.price, text: t.description, features: t.features, badge: t.badge, url: t.url, urlLabel: 'Book', available: t.available })),
  } : null);
  add(v.has.exhibitors ? {
    kind: 'cards', key: 'exhibitors', label: 'Exhibitors',
    items: v.exhibitors.map((x) => ({
      title: x.name, meta: x.category, subtitle: dot(x.booth ? `Booth ${x.booth}` : '', x.hall), text: x.description, image: x.image || x.logo || undefined,
      list: x.specs, links: link('Website', x.url),
    })),
  } : null);
  add(v.has.floorPlan ? { kind: 'facts', key: 'floorPlan', label: 'Floor plan', groups: [{ items: [{ label: 'Venue layout', value: 'Open the floor plan', url: v.floorPlanUrl }] }] } : null);
  add(v.has.awards ? {
    kind: 'cards', key: 'awards', label: 'Award categories',
    items: v.awards.map((a) => ({
      title: a.name, text: a.description, meta: a.sponsor ? `Presented by ${a.sponsor}` : undefined,
      children: a.nominees.map((n) => ({ title: n.title, subtitle: n.subtitle, image: n.image || undefined, badge: n.winner ? 'Winner' : undefined })),
    })),
  } : null);

  const w = v.wedding;
  // The couple's display name, plus either partner's name when the display name does not already contain it.
  const partners = [w.partnerOne, w.partnerTwo].filter((p) => p && !w.coupleNames.includes(p));
  const couple = w.coupleNames ? [w.coupleNames, partners.join(' & ')].filter(Boolean).join(' · ') : partners.join(' & ');
  add(w.milestones.length ? {
    kind: 'timeline', key: 'story', label: 'Our story', eyebrow: couple || undefined,
    items: w.milestones.map((m) => ({ title: m.title, meta: m.date, text: m.text, image: m.image || undefined })),
  } : couple ? { kind: 'prose', key: 'story', label: 'The couple', paragraphs: [couple] } : null);
  add(w.itinerary.length ? {
    kind: 'schedule', key: 'itinerary', label: 'The celebrations',
    days: [{ label: v.dateRange || 'On the day', rows: w.itinerary.map((c) => ({ time: c.time, title: c.name, meta: dot(c.venue, c.dress ? `Dress code: ${c.dress}` : ''), text: c.description })) }],
  } : null);
  add(w.hotels.length ? {
    kind: 'cards', key: 'hotels', label: 'Where to stay',
    items: w.hotels.map((h) => ({ title: h.name, subtitle: h.distance, text: h.address, list: [h.code ? `Booking code: ${h.code}` : '', h.deadline ? `Book by ${h.deadline}` : ''].filter(Boolean), links: link('Book a room', h.url) })),
  } : null);
  add(w.registry.length ? { kind: 'logos', key: 'registry', label: 'Gift registry', groups: [{ items: w.registry.map((r) => ({ name: r.name, url: r.url })) }] } : null);

  const pr = v.product;
  add(pr.name || pr.headline || pr.tagline ? {
    // The product name is content, so it is a paragraph rather than the (design-renamable) heading.
    kind: 'prose', key: 'product', label: 'The product', intro: pr.tagline ? [pr.tagline] : undefined,
    paragraphs: Array.from(new Set([pr.name, pr.headline, pr.subheadline].filter(Boolean))),
    actions: [...link(pr.ctaText || 'Find out more', pr.url), ...link('Watch the film', pr.video)],
  } : null);
  add(pr.highlights.length ? {
    kind: 'cards', key: 'highlights', label: 'Highlights',
    items: pr.highlights.map((h) => ({ title: h.title, subtitle: h.subtitle, text: h.description, badge: h.metric || undefined, image: h.image || undefined })),
  } : null);
  add(pr.specs.length ? { kind: 'facts', key: 'specs', label: 'Specifications', groups: pr.specs.map((g) => ({ label: g.group, items: g.items })) } : null);

  add(v.has.sponsors ? {
    kind: 'logos', key: 'sponsors', label: 'Partners & sponsors',
    groups: sponsorGroups(v).map((g) => ({ label: g.label, items: g.items.map((s) => ({ name: s.name, logo: s.logo || undefined, url: s.url || undefined })) })),
  } : null);
  add(v.has.gallery ? { kind: 'gallery', key: 'gallery', label: 'Gallery', items: v.gallery.map((g) => ({ url: g.url, caption: dot(g.caption, g.category) })) } : null);
  add(v.has.videos ? { kind: 'videos', key: 'videos', label: 'Watch', items: v.videos } : null);
  add(v.has.venue || v.has.map || v.cityLine ? {
    kind: 'facts', key: 'venue', label: 'Venue',
    groups: [{ items: [
      ...(v.venueName ? [{ label: 'Venue', value: v.venueName }] : []),
      ...(v.venueAddress ? [{ label: 'Address', value: v.venueAddress }] : []),
      ...(v.cityLine ? [{ label: 'City', value: v.cityLine }] : []),
      ...(v.mapUrl ? [{ label: 'Map', value: 'Open the map', url: v.mapUrl }] : []),
    ] }],
  } : null);
  add(v.has.travel ? { kind: 'facts', key: 'travel', label: 'Getting there', groups: [{ items: v.travel.map((x) => ({ label: x.label, value: x.text })) }] } : null);
  add(v.has.faqs ? { kind: 'faq', key: 'faqs', label: 'Questions', items: v.faqs.map((f) => ({ question: f.question, answer: f.answer, group: f.category || undefined })) } : null);

  const order = new Map<string, number>(EVENT_GROUPS.map((g, i) => [g, i]));
  return [...out.sort((a, b) => (order.get(a.key) ?? 99) - (order.get(b.key) ?? 99)), ...customBlocks(v.custom)];
}

/**
 * What hiding a group removes from the view (so a hero or nav that reads the view omits it too). Groups that also feed the
 * opening facts (venue, product) are hidden at section level only.
 */
export const EVENT_HIDE: HideMap = {
  about: { has: ['description'], clear: ['description'] },
  virtual: { has: ['virtual'], clear: ['virtualMode', 'streamUrl'] },
  speakers: { has: ['speakers'], clear: ['speakers', 'featuredSpeakers'] },
  schedule: { has: ['schedule'], clear: ['days'] },
  tracks: { clear: ['tracks'] },
  tickets: { has: ['tickets'], clear: ['tickets'] },
  exhibitors: { has: ['exhibitors'], clear: ['exhibitors'] },
  floorPlan: { has: ['floorPlan'], clear: ['floorPlanUrl'] },
  awards: { has: ['awards'], clear: ['awards'] },
  story: { clear: ['wedding.milestones'] },
  itinerary: { clear: ['wedding.itinerary'] },
  hotels: { clear: ['wedding.hotels'] },
  registry: { clear: ['wedding.registry'] },
  highlights: { clear: ['product.highlights'] },
  specs: { clear: ['product.specs'] },
  sponsors: { has: ['sponsors'], clear: ['sponsors', 'topSponsors', 'otherSponsors'] },
  gallery: { has: ['gallery'], clear: ['gallery'] },
  videos: { has: ['videos'], clear: ['videos'] },
  travel: { has: ['travel'], clear: ['travel'] },
  faqs: { has: ['faqs'], clear: ['faqs'] },
};
