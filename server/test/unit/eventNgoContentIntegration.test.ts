/**
 * Event and Social & NGO: Dynamic Content Integration Engine, verified by rendering every design.
 *
 * Every design (56 Event, 24 NGO) is rendered to static markup with:
 *  - a full "sentinel" dataset in which every client-facing field carries a unique token: every token must appear in the page
 *    (natively or in a generated section), so no valid client data is discarded by any design;
 *  - the same dataset across all designs of the engine (the dataset holds every group of every category);
 *  - a minimal dataset (name + email): no generated sections, no empty sections, no sample content;
 *  - unsafe input: `javascript:` URLs never reach the markup, markup in text is escaped, private fields are never rendered.
 * It also checks that each populated group appears exactly once (native `data-dv-section` or generated `data-dv-supplement`),
 * that the native groups are exactly the registry's declared sections, and that the design root carries the registry tokens.
 *
 * DV_DESIGNS=<id,id> limits the run to some designs while a batch is being built; the full run requires every design file.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '../../../client');
const req = createRequire(path.join(CLIENT, 'package.json'));
const React = req('react') as typeof import('react');
const { renderToStaticMarkup } = req('react-dom/server') as typeof import('react-dom/server');

const T = path.join(CLIENT, 'src/templates');
const imp = (p: string) => import(pathToFileURL(path.join(T, p)).href);

const eventIds = await imp('event/ids.ts');
const ngoIds = await imp('ngo/ids.ts');
const eventReg = await imp('event/registry.ts');
const ngoReg = await imp('ngo/registry.ts');
const eventSections = await imp('event/sections.ts');
const ngoSections = await imp('ngo/sections.ts');
const eventData = await imp('event/kit/data.ts');
const ngoData = await imp('ngo/kit/data.ts');
const eventInt = await imp('event/kit/integration.ts');
const ngoInt = await imp('ngo/kit/integration.ts');
const eventDemo = await imp('event/demos/demoData.ts');
const ngoDemo = await imp('ngo/demos/demoData.ts');

const pascal = (id: string) => id.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const EVENT_FOLDER: Record<string, string> = {
  conference_seminar: 'conference', festival_concert: 'festival', corporate_business: 'corporate', exhibition_trade: 'exhibition',
  wedding_private: 'wedding', award_ceremony: 'awards', launch_reveal: 'launch',
};
const NGO_FOLDER: Record<string, string> = { grassroots_ngo: 'grassroots', institutional_foundation: 'institutional', cause_charity: 'cause' };

const only = (process.env.DV_DESIGNS || '').split(',').map((s) => s.trim()).filter(Boolean);
const pick = (ids: readonly string[]) => (only.length ? ids.filter((id) => only.includes(id)) : [...ids]);

async function loadDesign(kind: 'event' | 'ngo', id: string) {
  const folder = kind === 'event' ? EVENT_FOLDER[eventIds.categoryOfEventTemplate(id)] : NGO_FOLDER[ngoIds.archetypeOfNgoTemplate(id)];
  const file = path.join(T, kind, 'designs', folder, `${pascal(id)}.tsx`);
  assert.ok(fs.existsSync(file), `${kind} design file missing for ${id}: ${path.relative(T, file)}`);
  const mod = await import(pathToFileURL(file).href);
  const C = mod[pascal(id)];
  assert.equal(typeof C, 'function', `${file} must export ${pascal(id)}`);
  return C as React.ComponentType<Record<string, unknown>>;
}

const render = (C: React.ComponentType<Record<string, unknown>>, props: Record<string, unknown>) => renderToStaticMarkup(React.createElement(C, props));

/** React's text/attribute escaping, so expected strings can be compared with the markup. */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

/** Every string leaf containing the sentinel marker, with its path (for readable failures). */
function sentinels(o: unknown, marker: RegExp, at = '', out: Array<[string, string]> = []): Array<[string, string]> {
  if (typeof o === 'string') { if (marker.test(o)) out.push([at, o]); }
  else if (Array.isArray(o)) o.forEach((x, i) => sentinels(x, marker, `${at}[${i}]`, out));
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => sentinels(v, marker, at ? `${at}.${k}` : k, out));
  return out;
}

const PRIVATE = 'PRIVZQ';

/* ----------------------------------------------- Event sentinel dataset ---------------------------------------------- */
function eventFixture(category: string) {
  const u = (p: string) => `https://zq.example/${p}`;
  const data = {
    schemaVersion: '1.0', category,
    profile: {
      name: 'ZQ-Name Summit', edition: 'ZQ-Edition', tagline: 'ZQ-Tagline line', description: 'ZQ-About-1 first paragraph.\n\nZQ-About-2 second <b>ZQ-HTML</b> paragraph.',
      startDate: '2031-05-01', endDate: '2031-05-03', time: 'ZQ-Time', startTime: '09:00', endTime: '18:00', timezone: 'ZQ-TZ',
      venueName: 'ZQ-VenueName', venueAddress: 'ZQ-VenueAddress', city: 'ZQ-City', country: 'ZQ-Country',
      isHybrid: true, virtualStreamUrl: u('zq-stream'),
      organizerName: 'ZQ-Organizer', organizerEmail: 'zq-organizer@zq.example', organizerPhone: '+00 111 222 3334',
      socialLinks: { twitter: u('zq-tw'), linkedin: u('zq-li'), instagram: u('zq-ig'), youtube: u('zq-yt'), facebook: u('zq-fb') },
    },
    branding: { primaryColor: '', accentColor: '', typographyStyle: 'modern', logoUrl: u('zq-logo.png'), coverImageUrl: u('zq-cover.jpg'), badgeText: 'ZQ-Badge' },
    speakers: [
      { id: 's1', name: 'ZQ-Speaker1 Name', role: 'keynote_speaker', title: 'ZQ-Sp1Title', organization: 'ZQ-Sp1Org', bio: 'ZQ-Sp1Bio', topic: 'ZQ-Sp1Topic', photoUrl: u('zq-sp1.jpg'), isFeatured: true, socialUrl: u('zq-sp1-link'), displayOrder: 1 },
      { id: 's2', name: 'ZQ-Speaker2 Name', role: 'speaker', title: 'ZQ-Sp2Title', organization: 'ZQ-Sp2Org', bio: 'ZQ-Sp2Bio', topic: 'ZQ-Sp2Topic', isFeatured: false, socialUrl: 'javascript:alert(1)', displayOrder: 2 },
    ],
    tracks: [{ id: 't1', name: 'ZQ-Track1', description: 'ZQ-Track1Desc', color: '#123456' }],
    sessions: [
      { id: 'x1', title: 'ZQ-Session1', description: 'ZQ-Session1Desc', day: 'ZQ-Day1', date: '2031-05-01', startTime: '09:00 AM', endTime: '10:00 AM', trackId: 't1', stage: 'ZQ-Stage', room: 'ZQ-Room', speakerIds: ['s1'], isKeynote: true, tags: ['ZQ-Tag'] },
      { id: 'x2', title: 'ZQ-Session2', description: 'ZQ-Session2Desc', day: 'ZQ-Day2', date: '2031-05-02', startTime: '11:00 AM', endTime: '12:00 PM', speakerIds: ['s2'], isKeynote: false },
    ],
    tickets: [
      { id: 'k1', name: 'ZQ-Ticket1', price: 'ZQ-Price1', currency: 'USD', description: 'ZQ-Ticket1Desc', features: ['ZQ-Feature1'], badge: 'ZQ-TicketBadge', isAvailable: true, registrationUrl: u('zq-book') },
      { id: 'k2', name: 'ZQ-Ticket2', price: 'ZQ-Price2', currency: 'USD', description: 'ZQ-Ticket2Desc', features: [], isAvailable: true, registrationUrl: 'javascript:alert(2)' },
    ],
    exhibitors: [{ id: 'e1', name: 'ZQ-Exhibitor', category: 'ZQ-ExCat', boothNumber: 'ZQ-Booth', hallSector: 'ZQ-Hall', description: 'ZQ-ExDesc', imageUrl: u('zq-ex.jpg'), specHighlights: ['ZQ-ExSpec'], websiteUrl: u('zq-ex-site') }],
    awardCategories: [{ id: 'a1', name: 'ZQ-Award', description: 'ZQ-AwardDesc', sponsorName: 'ZQ-AwardSponsor', nominees: [{ id: 'n1', categoryId: 'a1', title: 'ZQ-Nominee', subtitle: 'ZQ-NomineeSub', isWinner: true, imageUrl: u('zq-nom.jpg') }] }],
    weddingStory: {
      coupleNames: 'ZQ-Couple', partnerOne: 'ZQ-PartnerOne', partnerTwo: 'ZQ-PartnerTwo',
      storyMilestones: [{ id: 'm1', title: 'ZQ-Milestone', date: 'ZQ-MilestoneDate', text: 'ZQ-MilestoneText', imageUrl: u('zq-ms.jpg') }],
      ceremonyItinerary: [{ id: 'c1', time: 'ZQ-CerTime', eventName: 'ZQ-Ceremony', venue: 'ZQ-CerVenue', dressCode: 'ZQ-Dress', description: 'ZQ-CerDesc' }],
      hotelBlocks: [{ id: 'h1', hotelName: 'ZQ-Hotel', address: 'ZQ-HotelAddr', bookingCode: 'ZQ-Code', link: u('zq-hotel'), deadline: 'ZQ-Deadline', distanceToVenue: 'ZQ-Distance' }],
      registryLinks: [{ storeName: 'ZQ-Registry', url: u('zq-registry') }],
    },
    productLaunch: {
      productName: 'ZQ-Product', tagline: 'ZQ-ProductTagline', heroHeadline: 'ZQ-Headline', heroSubheadline: 'ZQ-Subheadline', revealVideoUrl: u('zq-film'),
      bentoHighlights: [{ id: 'b1', title: 'ZQ-Highlight', subtitle: 'ZQ-HighlightSub', description: 'ZQ-HighlightDesc', metric: 'ZQ-Metric', imageUrl: u('zq-hl.jpg') }],
      techSpecs: [{ group: 'ZQ-SpecGroup', items: [{ label: 'ZQ-SpecLabel', value: 'ZQ-SpecValue' }] }],
      preorderCtaText: 'ZQ-Cta', preorderUrl: u('zq-preorder'),
    },
    sponsors: [{ id: 'p1', name: 'ZQ-Sponsor', tier: 'gold', websiteUrl: u('zq-sponsor') }, { id: 'p2', name: 'ZQ-SponsorLogo', tier: 'media', logoUrl: u('zq-sponsor.png') }],
    venue: { venueName: 'ZQ-VenueName', address: 'ZQ-VenueAddress', city: 'ZQ-City', country: 'ZQ-Country', mapEmbedUrl: u('zq-map'), metroTransit: 'ZQ-Transit', parkingInfo: 'ZQ-Parking', airportInfo: 'ZQ-Airport', floorPlanUrl: u('zq-floorplan'), wheelchairAccessible: true },
    faqs: [{ id: 'f1', question: 'ZQ-Question?', answer: 'ZQ-Answer', category: 'ZQ-FaqCat' }],
    gallery: [{ id: 'g1', title: 'ZQ-PhotoTitle', type: 'photo', url: u('zq-photo.jpg'), caption: 'ZQ-Caption', category: 'ZQ-PhotoCat' }],
    rsvpSubmissions: [{ id: 'r1', guestName: `${PRIVATE}-Guest`, guestEmail: 'privzq@zq.example', attending: 'attending', plusOnes: 1, createdAt: '2031-01-01' }],
    dataAvailability: { speakers: true, schedule: true, tickets: true, exhibitors: true, awards: true, weddingStory: true, productLaunch: true, sponsors: true, venue: true, faqs: true, gallery: true },
  };
  const website = { eventData: data, featuredVideos: [{ provider: 'youtube', embedUrl: 'https://www.youtube.com/embed/zqvid01', videoId: 'zqvid01', title: 'ZQ-Video' }] };
  const requirements = { organizationName: 'ZQ-Name Summit', additionalImages: [u('zq-extra.jpg')] };
  return { eventData: data, website, requirements };
}

/** Values the normaliser transforms on purpose, checked separately (ids, enum keys, dates). */
const EVENT_SKIP = /(\.id|\.role|\.tier|\.currency|\.type|\.provider|videoId|trackId|speakerIds|\.date|startDate|endDate|\.day|rsvpSubmissions)/;

/* ------------------------------------------------ NGO sentinel dataset ----------------------------------------------- */
function ngoFixture(archetype: string) {
  const u = (p: string) => `https://zq.example/${p}`;
  const data = {
    schemaVersion: '1.0', archetype,
    profile: {
      name: 'ZQ-Org Name', legalRegisteredName: 'ZQ-LegalName', registrationNumber: 'ZQ-RegNo', fcraRegistrationNumber: 'ZQ-Fcra', foundedYear: 'ZQ-Founded',
      tagline: 'ZQ-Tagline', missionStatement: 'ZQ-Mission', visionStatement: 'ZQ-Vision', coreValues: ['ZQ-Value'], aboutDescription: 'ZQ-About-1 first.\n\nZQ-About-2 second <b>ZQ-HTML</b>.',
      taxExemptionNotice: 'ZQ-TaxNote', operationalRegions: ['ZQ-Region'], headquartersAddress: 'ZQ-Address', city: 'ZQ-City', country: 'ZQ-Country',
      contactEmail: 'zq-org@zq.example', contactPhone: '+00 555 666 7778', websiteUrl: u('zq-site'), contactPerson: 'ZQ-ContactPerson',
      socialLinks: { facebook: u('zq-fb'), instagram: u('zq-ig'), linkedin: u('zq-li'), youtube: u('zq-yt') },
    },
    branding: { primaryColor: '', accentColor: '', typographyStyle: 'humanist', logoUrl: u('zq-logo.png'), coverImageUrl: u('zq-cover.jpg'), badgeText: 'ZQ-Badge' },
    programs: [{ id: 'p1', title: 'ZQ-Program', category: 'ZQ-ProgCat', shortSummary: 'ZQ-ProgSummary', fullDescription: 'ZQ-ProgDesc', beneficiaryGroup: 'ZQ-Beneficiaries', locations: ['ZQ-ProgLocation'], outcomes: ['ZQ-Outcome'], imageUrl: u('zq-prog.jpg'), status: 'active' }],
    impactStats: [{ id: 's1', value: 'ZQ-StatValue', label: 'ZQ-StatLabel', description: 'ZQ-StatDesc', isVerified: true, verificationSource: 'ZQ-StatSource' }],
    campaigns: [{ id: 'c1', title: 'ZQ-Campaign', tagline: 'ZQ-CampaignTagline', description: 'ZQ-CampaignDesc', currency: 'INR', status: 'urgent', imageUrl: u('zq-camp.jpg') }],
    causes: [{ id: 'q1', title: 'ZQ-Cause', description: 'ZQ-CauseDesc', icon: '', urgencyLevel: 'high' }],
    leadership: [{ id: 'l1', name: 'ZQ-Person', role: 'ZQ-PersonRole', tier: 'founder', bio: 'ZQ-PersonBio', photoUrl: u('zq-person.jpg'), socials: { linkedin: u('zq-person-li'), twitter: u('zq-person-tw') } }],
    volunteering: { enabled: true, headline: 'ZQ-VolHeadline', description: 'ZQ-VolDesc', opportunities: [{ id: 'o1', roleName: 'ZQ-Role', department: 'ZQ-Dept', location: 'ZQ-RoleLoc', commitment: 'ZQ-Commitment', requirements: ['ZQ-Requirement'] }], applicationUrl: u('zq-apply') },
    volunteerSubmissions: [{ id: 'v1', applicantName: `${PRIVATE}-Applicant`, applicantEmail: 'privzq@zq.example', applicantPhone: '000', roleInterest: 'x', city: 'x', availability: 'x', createdAt: '2031-01-01' }],
    collectionCenters: [{ id: 'cc1', centerName: 'ZQ-Centre', city: 'ZQ-CentreCity', address: 'ZQ-CentreAddr', contactPerson: 'ZQ-CentrePerson', contactPhone: '+00 999 888 7776', timings: 'ZQ-Timings', acceptedItems: ['ZQ-Item'] }],
    donationModel: {
      headline: `${PRIVATE}-DonationHeadline`, donationTiers: [{ id: 'd1', amount: 500, currency: 'INR', label: `${PRIVATE}-Tier`, impactEquivalence: 'x' }], customAmountAllowed: true, taxDeductible: true,
      eightyGRegNumber: `${PRIVATE}-80G`, enquiryOnly: false, outboundDonationUrl: 'https://pay.example/privzq',
      directTransferDetails: { bankName: `${PRIVATE}-Bank`, accountName: `${PRIVATE}-AccName`, accountNumber: '000111222333', ifscCode: `${PRIVATE}0001`, upiId: 'privzq@upi' },
    },
    donationEnquiries: [{ id: 'de1', donorName: `${PRIVATE}-Donor`, donorEmail: 'privzq-donor@zq.example', currency: 'INR', frequency: 'one_time', panNumber: `${PRIVATE}PAN`, createdAt: '2031-01-01' }],
    stories: [{ id: 'st1', title: 'ZQ-Story', beneficiaryName: 'ZQ-StoryName', location: 'ZQ-StoryLoc', excerpt: 'ZQ-Excerpt', fullStory: 'ZQ-FullStory', quote: 'ZQ-Quote', photoUrl: u('zq-story.jpg'), date: 'ZQ-StoryDate' }],
    reports: [{ id: 'r1', title: 'ZQ-Report', financialYear: 'ZQ-FY', type: 'annual_report', fileUrl: u('zq-report.pdf'), fileSize: 'ZQ-Size', publishDate: '2031-02-01' }],
    partners: [{ id: 'pa1', name: 'ZQ-Partner', tier: 'csr_partner', websiteUrl: u('zq-partner'), contributionSummary: 'ZQ-PartnerSummary' }],
    faqs: [{ id: 'f1', question: 'ZQ-Question?', answer: 'ZQ-Answer', category: 'ZQ-FaqCat' }],
    gallery: [{ id: 'g1', title: 'ZQ-PhotoTitle', type: 'photo', url: u('zq-photo.jpg'), caption: 'ZQ-Caption' }],
    updates: [{ id: 'up1', title: 'ZQ-Update', kind: 'news', date: '2031-03-01', summary: 'ZQ-UpdateSummary', imageUrl: u('zq-update.jpg'), linkUrl: u('zq-update-link') }],
    supportInfo: { headline: 'ZQ-SupportHeadline', text: 'ZQ-SupportText' },
    dataAvailability: { programs: true, impactStats: true, campaigns: true, causes: true, leadership: true, volunteering: true, collectionCenters: true, donationModel: true, stories: true, reports: true, partners: true, faqs: true, gallery: true },
  };
  const website = { ngoData: data, featuredVideos: [{ provider: 'youtube', embedUrl: 'https://www.youtube.com/embed/zqvid02', videoId: 'zqvid02', title: 'ZQ-Video' }] };
  const requirements = { organizationName: 'ZQ-Org Name', additionalImages: [u('zq-extra.jpg')] };
  return { ngoData: data, website, requirements };
}
const NGO_SKIP = /(\.id|\.tier|\.currency|\.type|\.provider|videoId|\.status|\.kind|urgencyLevel|publishDate|\.date$|updates\[\d+\]\.date|campaigns\[\d+\]\.(startDate|endDate))/;

/* -------------------------------------------------------- checks ------------------------------------------------------- */
const attr = (html: string, name: string) => [...html.matchAll(new RegExp(`${name}="([^"]+)"`, 'g'))].map((m) => m[1]);

function checkCoverage(kind: 'event' | 'ngo', id: string, html: string, expected: Array<[string, string]>, blocks: Array<{ key: string }>, native: string[], tokens: Record<string, string>) {
  // Multi-paragraph text is rendered paragraph by paragraph.
  const missing = expected.flatMap(([p, v]) => v.split(/\n{2,}/).map((x) => [p, x.trim()] as [string, string])).filter(([, v]) => !html.includes(esc(v)));
  assert.deepEqual(missing, [], `${kind} ${id}: client data missing from the page`);

  const nativeMarks = attr(html, 'data-dv-section');
  const supMarks = attr(html, 'data-dv-supplement');
  for (const b of blocks) {
    const n = nativeMarks.filter((k) => k === b.key).length + supMarks.filter((k) => k === b.key).length;
    assert.equal(n, 1, `${kind} ${id}: group "${b.key}" must render exactly once (native ${nativeMarks.includes(b.key)}, generated ${supMarks.includes(b.key)})`);
  }
  const populated = new Set(blocks.map((b) => b.key));
  assert.deepEqual(nativeMarks.sort(), native.filter((g) => populated.has(g)).sort(), `${kind} ${id}: native sections must be exactly the registry's declared groups`);
  assert.deepEqual(supMarks.sort(), [...populated].filter((g) => !native.includes(g)).sort(), `${kind} ${id}: every other populated group must be generated`);

  // Design tokens: the design root and every generated section carry the registry tokens.
  const style = (html.match(/data-dv-design="[^"]+"[^>]*style="([^"]+)"/) || html.match(/style="([^"]+)"[^>]*data-dv-design=/) || [])[1] || '';
  assert.ok(style.includes(`--dv-primary:${tokens.primaryColor}`), `${kind} ${id}: root primary token ${tokens.primaryColor} (style: ${style.slice(0, 200)})`);
  assert.ok(style.includes(`--dv-accent:${tokens.accentColor}`), `${kind} ${id}: root accent token ${tokens.accentColor}`);
  assert.ok(style.includes(`--dv-bg:${tokens.background}`), `${kind} ${id}: root background token ${tokens.background}`);
  assert.ok(style.includes(`--dv-fg:${tokens.textColor}`), `${kind} ${id}: root text token ${tokens.textColor}`);
  assert.ok(style.includes(`--dv-surface:${tokens.secondaryColor}`), `${kind} ${id}: root surface token ${tokens.secondaryColor}`);
  assert.ok(style.includes(esc(`'${tokens.headingFont}'`)), `${kind} ${id}: heading font ${tokens.headingFont}`);
  assert.ok(style.includes(esc(`'${tokens.fontFamily}'`)), `${kind} ${id}: body font ${tokens.fontFamily}`);
  for (const m of html.matchAll(/data-dv-supplement="[^"]+"[^>]*style="([^"]+)"/g)) {
    assert.ok(m[1].includes(`--dv-primary:${tokens.primaryColor}`) && m[1].includes(esc(`'${tokens.headingFont}'`)), `${kind} ${id}: generated section must carry the design tokens`);
  }

  // Safety.
  assert.ok(!/javascript:/i.test(html), `${kind} ${id}: javascript: URL rendered`);
  assert.ok(!html.includes('<b>ZQ-HTML</b>') && html.includes(esc('<b>ZQ-HTML</b>')), `${kind} ${id}: markup in text must be escaped`);
  assert.ok(!html.includes(PRIVATE) && !/privzq/i.test(html), `${kind} ${id}: private field rendered`);
  assert.ok(!html.includes('Sample content'), `${kind} ${id}: a real project must not show the sample badge`);
}

const FORBIDDEN_SAMPLE = /Beacon|Riverlight|Harbourlight|Kestrel|Nora|Northfield|Lumen|Harrowgate|Clearstream|Sampleton|Exampleland|lorem ipsum/i;

for (const id of pick(eventIds.ALL_EVENT_TEMPLATE_IDS)) {
  test(`event ${id}: every field of a full dataset reaches the page, natively or generated in the design's style`, async () => {
    const C = await loadDesign('event', id);
    const def = eventReg.getEventTemplateById(id);
    assert.ok(def, `registry entry for ${id}`);
    const fx = eventFixture(def.category);
    const html = render(C, fx);
    const v = eventData.normalizeEvent(fx);
    const expected = sentinels(fx.eventData, /zq/i).filter(([p]) => !EVENT_SKIP.test(p) && !/javascript/.test(p))
      .concat(sentinels(fx.website.featuredVideos, /zq/i).filter(([p]) => !/provider|videoId/.test(p)))
      .concat(sentinels(fx.requirements.additionalImages, /zq/i))
      .concat([['dateRange', v.dateRange]]);
    const native = eventSections.EVENT_SECTIONS[id].map(([g]: [string]) => g);
    checkCoverage('event', id, html, expected, eventInt.eventBlocks(v), native, def.tokens);
  });

  test(`event ${id}: minimal data renders no generated sections, no empty sections and no sample content`, async () => {
    const C = await loadDesign('event', id);
    const def = eventReg.getEventTemplateById(id);
    const min = eventDemo.getMinimalEventData(def.category);
    const html = render(C, { eventData: min, requirements: { organizationName: min.profile.name } });
    assert.ok(html.includes('Minimal Gathering') && html.includes('minimal@gathering.example'), 'name and email shown');
    assert.equal(attr(html, 'data-dv-supplement').length, 0, 'no generated sections');
    assert.equal(attr(html, 'data-dv-section').length, 0, 'no empty native sections');
    assert.ok(!FORBIDDEN_SAMPLE.test(html.replace(/<[^>]+>/g, ' ')), `no sample content: ${(html.replace(/<[^>]+>/g, ' ').match(FORBIDDEN_SAMPLE) || [])[0]}`);
  });

  test(`event ${id}: its own demo renders with the sample badge`, async () => {
    const C = await loadDesign('event', id);
    const demo = eventReg.getEventTemplateById(id).getDemoData();
    const html = render(C, { ...demo, isDemo: true });
    assert.ok(html.includes('Sample content'), 'sample badge');
    assert.ok(attr(html, 'data-dv-section').length >= 2, 'the demo fills the design’s own sections');
  });
}

for (const id of pick(ngoIds.ALL_NGO_TEMPLATE_IDS)) {
  test(`ngo ${id}: every field of a full dataset reaches the page, natively or generated in the design's style`, async () => {
    const C = await loadDesign('ngo', id);
    const def = ngoReg.getNgoTemplateById(id);
    assert.ok(def, `registry entry for ${id}`);
    const fx = ngoFixture(def.archetype);
    const html = render(C, fx);
    const v = ngoData.normalizeNgo(fx);
    const expected = sentinels(fx.ngoData, /zq/i).filter(([p, val]) => !NGO_SKIP.test(p) && !val.includes(PRIVATE) && !/privzq/i.test(val) && !/donationModel|donationEnquiries|volunteerSubmissions/.test(p))
      .concat(sentinels(fx.website.featuredVideos, /zq/i).filter(([p]) => !/provider|videoId/.test(p)))
      .concat(sentinels(fx.requirements.additionalImages, /zq/i));
    const native = ngoSections.NGO_SECTIONS[id].map(([g]: [string]) => g);
    checkCoverage('ngo', id, html, expected, ngoInt.ngoBlocks(v), native, def.tokens);
    assert.ok(!/upi|ifsc|account number|80G/i.test(html.replace(/<[^>]+>/g, ' ')), 'no payment details');
  });

  test(`ngo ${id}: minimal data renders no generated sections, no empty sections and no sample content`, async () => {
    const C = await loadDesign('ngo', id);
    const def = ngoReg.getNgoTemplateById(id);
    const min = ngoDemo.getMinimalNgoData(def.archetype);
    const html = render(C, { ngoData: min, requirements: { organizationName: min.profile.name } });
    assert.ok(html.includes(esc(min.profile.name)), 'name shown');
    assert.equal(attr(html, 'data-dv-supplement').length, 0, 'no generated sections');
    assert.equal(attr(html, 'data-dv-section').length, 0, 'no empty native sections');
    assert.ok(!FORBIDDEN_SAMPLE.test(html.replace(/<[^>]+>/g, ' ')), `no sample content: ${(html.replace(/<[^>]+>/g, ' ').match(FORBIDDEN_SAMPLE) || [])[0]}`);
  });

  test(`ngo ${id}: its own demo renders with the sample badge`, async () => {
    const C = await loadDesign('ngo', id);
    const demo = ngoReg.getNgoTemplateById(id).getDemoData();
    const html = render(C, { ...demo, isDemo: true });
    assert.ok(html.includes('Sample content'), 'sample badge');
    assert.ok(attr(html, 'data-dv-section').length >= 2, 'the demo fills the design’s own sections');
  });
}
