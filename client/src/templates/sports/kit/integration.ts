import type { BlockItem, ContentBlock } from '../../shared/integration/schema';
import { compact, dot, link } from '../../shared/integration/schema';
import { customBlocks } from '../../shared/integration/custom';
import type { NFixture, NormalizedSports } from './data';
import { fmtDate, fmtRange, fmtTime, scoreText } from './data';

/**
 * Sports adapter for the Dynamic Content Integration Engine: every content group of the normalised Sports view that has data
 * becomes one `ContentBlock`, in this canonical order. Each design renders the groups it has sections for (declared and verified
 * in ../sections.ts); every other group, and the items past a design's own list length, are generated in the design's style.
 *
 * Detail groups (`playerProfiles`, `staffProfiles`, `matchReports`, `newsStories`, `sponsorProfiles`) carry the long content a
 * roster, a results list, a news grid or a sponsor strip has no room for, so a native compact section never hides it.
 * The opening facts (name, tagline) and the contact block (email, phone, address, social links) are not groups: every design
 * renders them itself.
 */
export const SPORTS_GROUPS = [
  'about', 'clubInfo', 'history', 'mission', 'honours',
  'tournament', 'registration', 'rules', 'venues', 'competitions',
  'fixtures', 'results', 'matchReports', 'standings', 'bracket',
  'teams', 'players', 'playerProfiles', 'staff', 'staffProfiles',
  'philosophy', 'programmes', 'batches', 'ageGroups', 'facilities', 'admission', 'achievements', 'testimonials',
  'news', 'newsStories', 'sponsors', 'sponsorProfiles', 'gallery', 'videos', 'contactDetails',
] as const;
export type SportsGroup = (typeof SPORTS_GROUPS)[number];

/** Headings for the items past a design's own list length. */
export const SPORTS_MORE: Record<string, string> = {
  gallery: 'More photos', news: 'More news', fixtures: 'More fixtures', results: 'More results', testimonials: 'More from our families',
  players: 'More of the squad', teams: 'More teams', staff: 'More coaches & staff', rules: 'More rules', mission: 'More about our values',
  programmes: 'More programmes', facilities: 'More facilities', achievements: 'More achievements', venues: 'More venues', videos: 'More videos',
};

const paragraphs = (s?: string) => (s ? s.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean) : []);
const fact = (label: string, value?: string | number, url?: string) => (value === undefined || value === '' ? [] : [{ label, value: String(value), ...(url ? { url } : {}) }]);
const when = (d: Date | null) => dot(fmtDate(d), fmtTime(d));

const fixtureItem = (f: NFixture): BlockItem => ({ title: `${f.homeName} v ${f.awayName}`, meta: when(f.date), subtitle: dot(f.competition, f.round, f.venue), badge: f.live ? 'Live' : f.status === 'postponed' ? 'Postponed' : undefined });
const resultItem = (f: NFixture): BlockItem => ({ title: `${f.homeName} ${scoreText(f)} ${f.awayName}`, meta: fmtDate(f.date), subtitle: f.competition });

/** Detail groups: shown when the design leaves them out, without their own menu entry. */
const MINOR = new Set(['clubInfo', 'matchReports', 'playerProfiles', 'staffProfiles', 'newsStories', 'sponsorProfiles', 'contactDetails']);

export function sportsBlocks(d: NormalizedSports): ContentBlock[] {
  const out: ContentBlock[] = [];
  const add = (b: ContentBlock | null | false | '' | undefined) => { if (b) out.push(b); };

  add(d.has.about && { kind: 'prose', key: 'about', label: 'About us', paragraphs: paragraphs(d.description) });
  const info = [...fact('Nickname', d.nickname), ...fact('Home ground', d.homeGround), ...fact('Based in', d.location), ...fact('Founded', d.founded), ...fact('Sports', d.sports.length > 1 ? d.sports.join(', ') : undefined)];
  add((d.nickname || d.homeGround || d.location) ? { kind: 'facts', key: 'clubInfo', label: 'The club', groups: [{ items: info }] } : null);
  add((d.history || d.timeline.length > 0) && (d.timeline.length
    ? { kind: 'timeline', key: 'history', label: 'Our history', intro: paragraphs(d.history), items: d.timeline.map((t) => ({ title: t.title, meta: t.year, text: t.description })) }
    : { kind: 'prose', key: 'history', label: 'Our history', paragraphs: paragraphs(d.history) }));
  add((d.mission || d.vision || d.values.length > 0) && {
    kind: 'cards', key: 'mission', label: 'What we stand for',
    items: [
      ...(d.mission ? [{ title: 'Mission', text: d.mission }] : []),
      ...(d.vision ? [{ title: 'Vision', text: d.vision }] : []),
      ...(d.values.length ? [{ title: 'Values', list: d.values }] : []),
    ],
  });
  add(d.clubAchievements.length > 0 && { kind: 'chips', key: 'honours', label: 'Honours', items: d.clubAchievements });

  const t = d.tournament;
  const tf = [...fact('Edition', t.edition), ...fact('Format', t.format), ...fact('How it works', t.formatDescription), ...fact('Match format', t.matchFormat), ...fact('Dates', fmtRange(t.start, t.end)), ...fact('Location', t.location)];
  add(Boolean(t.edition || t.format || t.formatDescription || t.matchFormat || t.location) && { kind: 'facts', key: 'tournament', label: 'The tournament', groups: [{ items: tf }] });
  const rf = [...fact('Registration', t.registrationInfo), ...fact('Deadline', t.registrationDeadline), ...fact('Tickets', t.ticketInfo), ...fact('Prizes', t.prizeInfo)];
  add(rf.length > 0 && { kind: 'facts', key: 'registration', label: 'Registration & tickets', groups: [{ items: rf }] });
  add(d.has.rules && { kind: 'timeline', key: 'rules', label: 'Rules', items: d.rules.map((r, i) => ({ title: r, meta: `Rule ${i + 1}` })) });
  add(d.has.venues && { kind: 'cards', key: 'venues', label: 'Venues', items: d.venues.map((v) => ({ title: v.name, subtitle: v.address, meta: v.capacity ? `Capacity ${v.capacity.toLocaleString('en-GB')}` : undefined, text: v.notes, image: v.image })) });
  add(d.competitions.length > 0 && { kind: 'cards', key: 'competitions', label: 'Competitions', items: d.competitions.map((c) => ({ title: c.name, meta: dot(c.season, fmtRange(c.start ? new Date(c.start) : null, c.end ? new Date(c.end) : null)), subtitle: c.venue, text: c.description })) });

  add(d.has.fixtures && { kind: 'cards', key: 'fixtures', label: 'Fixtures', items: d.fixtures.map(fixtureItem) });
  add(d.has.results && { kind: 'cards', key: 'results', label: 'Results', items: d.results.map(resultItem) });
  // Result details a compact results list has no room for: where and in which round it was played, the summary, report and highlights.
  const reports = d.results.filter((f) => f.summary || f.report || f.highlights || f.venue || f.round);
  add(reports.length > 0 && { kind: 'cards', key: 'matchReports', label: 'Match reports', items: reports.map((f) => ({ title: `${f.homeName} ${scoreText(f)} ${f.awayName}`, meta: fmtDate(f.date), subtitle: dot(f.round, f.venue), text: f.summary, more: f.report, links: link('Watch highlights', f.highlights) })) });
  add(d.has.standings && { kind: 'facts', key: 'standings', label: 'Standings', groups: d.standingGroups.map((g) => ({ label: g.competition, items: g.rows.map((r) => ({ label: `${r.position}. ${r.name}`, value: `${r.points} pts · P${r.played} W${r.won} D${r.drawn} L${r.lost}` })) })) });
  add(d.has.bracket && {
    kind: 'cards', key: 'bracket', label: 'Knockout stages',
    items: d.stages.filter((s) => s.matches.length).map((s) => ({ title: s.name, children: s.matches.map((m) => ({ title: `${m.home || 'To be decided'} v ${m.away || 'To be decided'}`, subtitle: dot(typeof m.homeScore === 'number' && typeof m.awayScore === 'number' ? `${m.homeScore}–${m.awayScore}` : '', when(m.date), m.venue) })) })),
  });

  add(d.has.teams && { kind: 'cards', key: 'teams', label: 'Teams', items: d.teams.map((x) => ({ title: x.name, meta: dot(x.sport, x.ageGroup, x.gender), text: x.description, image: x.logo })) });
  add(d.has.players && { kind: 'cards', key: 'players', label: 'Squad', items: d.players.map((p) => ({ title: p.name, meta: dot(typeof p.number === 'number' ? `#${p.number}` : '', p.position) })) });
  const profiles = d.players.filter((p) => p.bio || p.photo);
  add(profiles.length > 0 && { kind: 'people', key: 'playerProfiles', label: 'Player profiles', items: profiles.map((p) => ({ title: p.name, subtitle: dot(p.position, p.team), text: p.bio, image: p.photo, list: p.stats.map((s) => `${s.label}: ${s.value}`) })) });
  add(d.has.staff && { kind: 'cards', key: 'staff', label: 'Coaches & staff', items: d.staff.map((s) => ({ title: s.name, subtitle: s.role })) });
  const staffProfiles = d.staff.filter((s) => s.bio || s.photo || s.qualifications.length);
  add(staffProfiles.length > 0 && { kind: 'people', key: 'staffProfiles', label: 'Meet the coaches', items: staffProfiles.map((s) => ({ title: s.name, subtitle: s.role, text: s.bio, image: s.photo, list: s.qualifications })) });

  add(Boolean(d.philosophy) && { kind: 'prose', key: 'philosophy', label: 'Our philosophy', paragraphs: paragraphs(d.philosophy) });
  add(d.has.programmes && { kind: 'cards', key: 'programmes', label: 'Programmes', items: d.programmes.map((p) => ({ title: p.title, meta: dot(p.sport, p.ageGroup, p.duration), subtitle: p.coach ? `Coach: ${p.coach}` : undefined, text: p.description, list: p.highlights, badge: p.fee })) });
  add(d.has.batches && { kind: 'cards', key: 'batches', label: 'Training batches', items: d.batches.map((b) => ({ title: b.name, meta: dot(b.days.join(', '), b.start && b.end ? `${b.start}–${b.end}` : b.start), subtitle: dot(b.programme, b.ageGroup, b.venue), text: compact([b.coach ? `Coach: ${b.coach}` : '', b.capacity ? `Up to ${b.capacity} players` : '']).join('. ') || undefined })) });
  add(d.ageGroups.length > 0 && { kind: 'chips', key: 'ageGroups', label: 'Age groups', items: d.ageGroups });
  add(d.has.facilities && { kind: 'cards', key: 'facilities', label: 'Facilities', items: d.facilities.map((f) => ({ title: f.name, text: f.description, image: f.image })) });
  const a = d.admission;
  add(d.has.admission && { kind: 'facts', key: 'admission', label: 'Admissions', groups: [{ items: [...fact('How to join', a.process), ...fact('Eligibility', a.eligibility), ...fact('Fees', a.feeSummary), ...fact('Trials', a.trialInfo), ...fact('Intake dates', a.intakeDates), ...fact('Documents', a.documents.join(', '))] }] });
  add(d.has.achievements && { kind: 'timeline', key: 'achievements', label: 'Achievements', items: d.achievements.map((x) => ({ title: x.title, meta: x.year, text: x.description })) });
  add(d.has.testimonials && { kind: 'cards', key: 'testimonials', label: 'What families say', items: d.testimonials.map((x) => ({ title: x.author, subtitle: x.role, quote: x.quote })) });

  add(d.has.news && { kind: 'cards', key: 'news', label: 'News', items: d.news.map((n) => ({ title: n.title, meta: dot(n.category, fmtDate(n.date)), text: n.summary, image: n.image })) });
  const stories = d.news.filter((n) => n.content || n.author);
  add(stories.length > 0 && { kind: 'cards', key: 'newsStories', label: 'Stories', items: stories.map((n) => ({ title: n.title, meta: dot(n.author ? `By ${n.author}` : '', fmtDate(n.date)), more: n.content })) });
  add(d.has.sponsors && { kind: 'logos', key: 'sponsors', label: 'Sponsors & partners', groups: [{ items: d.sponsors.map((s) => ({ name: s.name })) }] });
  const sponsorProfiles = d.sponsors.filter((s) => s.description || s.logo || s.level || s.url);
  add(sponsorProfiles.length > 0 && { kind: 'cards', key: 'sponsorProfiles', label: 'Our partners', items: sponsorProfiles.map((s) => ({ title: s.name, meta: s.level, text: s.description, image: s.logo, links: link('Visit website', s.url) })) });
  add(d.has.gallery && { kind: 'gallery', key: 'gallery', label: 'Gallery', items: d.photos.map((p) => ({ url: p.src, caption: p.caption })) });
  add(d.has.videos && { kind: 'videos', key: 'videos', label: 'Videos', items: d.videos.map((v) => ({ embed: v.embed, thumb: v.thumb, title: v.title })) });
  const cd = [...fact('Contact person', d.contactPerson), ...fact('WhatsApp', d.whatsapp ? 'Message us on WhatsApp' : undefined, d.whatsapp)];
  add(cd.length > 0 && { kind: 'facts', key: 'contactDetails', label: 'Get in touch', groups: [{ items: cd }] });

  return [...out.map((b) => (MINOR.has(b.key) ? { ...b, minor: true } : b)), ...customBlocks(d.custom)];
}
