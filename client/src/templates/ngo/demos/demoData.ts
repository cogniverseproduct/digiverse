import type { NGOWebsiteData } from '../../../types/ngo';
import type { NgoArchetypeId } from '../ids';
import type { ClientRequirements, GeneratedWebsite } from '../../../types/admin';

/**
 * Fictional sample organisations used only for library previews and tests, always behind a "Sample content" label.
 * Every name, place and address is invented and uses reserved `.example` domains. They are never merged into a real project.
 * Contains no donation, bank, UPI or payment details.
 */
const base = (archetype: NgoArchetypeId): NGOWebsiteData => ({
  schemaVersion: '1.0', archetype,
  profile: { name: '', tagline: '', missionStatement: '', visionStatement: '', coreValues: [], aboutDescription: '', operationalRegions: [], headquartersAddress: '', contactEmail: '', contactPhone: '' },
  branding: { primaryColor: '', accentColor: '', typographyStyle: 'humanist' },
  programs: [], impactStats: [], campaigns: [], causes: [], leadership: [],
  volunteering: { enabled: false, headline: '', description: '', opportunities: [] }, volunteerSubmissions: [], collectionCenters: [],
  donationModel: { headline: '', donationTiers: [], customAmountAllowed: false, taxDeductible: false, enquiryOnly: true }, donationEnquiries: [],
  stories: [], reports: [], partners: [], faqs: [], gallery: [],
  dataAvailability: { programs: false, impactStats: false, campaigns: false, causes: false, leadership: false, volunteering: false, collectionCenters: false, donationModel: false, stories: false, reports: false, partners: false, faqs: false, gallery: false },
});

export function getNgoDemoData(archetype: NgoArchetypeId): NGOWebsiteData {
  const d = base(archetype);
  d.profile = {
    name: 'Riverbend Community Trust', tagline: 'Neighbours helping neighbours, one street at a time',
    missionStatement: 'We bring volunteers, families and local groups together to make sure no household in our district goes without food, learning support or company.',
    visionStatement: 'A district where everyone has someone to turn to.', coreValues: ['Show up', 'Listen first', 'Share what we have', 'Keep it local'],
    aboutDescription: 'Riverbend Community Trust is a volunteer-led organisation working across six neighbourhoods. This is sample content for a fictional organisation.',
    foundedYear: '2014', operationalRegions: ['Riverbend', 'Oakfield', 'Mill Lane', 'Harbour Row'], headquartersAddress: '12 Sample Street, Riverbend', city: 'Riverbend', country: 'Exampleland',
    contactEmail: 'hello@riverbend-trust.example', contactPhone: '+00 000 000 0000', websiteUrl: 'https://riverbend-trust.example', contactPerson: 'The office team',
    socialLinks: { facebook: 'https://facebook.example/riverbend', instagram: 'https://instagram.example/riverbend' },
  };
  d.programs = [
    { id: 'p1', title: 'Community larder', category: 'Food', shortSummary: 'A weekly larder and shared lunch for local households.', fullDescription: 'A weekly larder and shared lunch for local households.', beneficiaryGroup: 'Local families', locations: ['Riverbend'], outcomes: ['Sample outcome'], status: 'active' },
    { id: 'p2', title: 'Homework club', category: 'Learning', shortSummary: 'After-school reading and homework help with volunteer mentors.', fullDescription: 'After-school reading and homework help with volunteer mentors.', beneficiaryGroup: 'Children', locations: ['Oakfield'], outcomes: [], status: 'active' },
    { id: 'p3', title: 'Tea and company', category: 'Wellbeing', shortSummary: 'Weekly visits and tea tables for older neighbours.', fullDescription: 'Weekly visits and tea tables for older neighbours.', beneficiaryGroup: 'Older neighbours', locations: ['Mill Lane'], outcomes: [], status: 'ongoing' },
    { id: 'p4', title: 'Repair night', category: 'Skills', shortSummary: 'Volunteers fix bikes, lamps and kettles for free.', fullDescription: 'Volunteers fix bikes, lamps and kettles for free.', beneficiaryGroup: 'Everyone', locations: ['Harbour Row'], outcomes: [], status: 'active' },
  ];
  d.impactStats = [
    { id: 's1', value: '1,200', label: 'Households supported', isVerified: false }, { id: 's2', value: '85', label: 'Active volunteers', isVerified: false },
    { id: 's3', value: '6', label: 'Neighbourhoods', isVerified: false },
  ];
  d.leadership = [
    { id: 'l1', name: 'Asha Verma', role: 'Chairperson', tier: 'board', bio: 'Sample biography.' }, { id: 'l2', name: 'Tomas Berg', role: 'Secretary', tier: 'board', bio: 'Sample biography.' },
    { id: 'l3', name: 'Mei Tan', role: 'Volunteer coordinator', tier: 'team', bio: 'Sample biography.' },
  ];
  d.volunteering = { enabled: true, headline: 'Give a few hours', description: 'Tell us when you are free and we will match you with a group near you.', opportunities: [
    { id: 'v1', roleName: 'Larder helper', department: 'Food', location: 'Riverbend', commitment: 'Saturdays, 2 hours', requirements: [] },
    { id: 'v2', roleName: 'Homework mentor', department: 'Learning', location: 'Oakfield', commitment: 'Weekday afternoons', requirements: [] },
  ] };
  d.stories = [
    { id: 'st1', title: 'A new start', beneficiaryName: 'Grace O.', location: 'Mill Lane', excerpt: 'I moved here knowing nobody. Now I know everyone on my street.', fullStory: 'Sample story.', quote: 'I moved here knowing nobody. Now I know everyone on my street.' },
    { id: 'st2', title: 'Reading together', beneficiaryName: 'Priya K.', location: 'Oakfield', excerpt: 'My reading buddy corrects how I pronounce the dinosaurs.', fullStory: 'Sample story.', quote: 'My reading buddy corrects how I pronounce the dinosaurs.' },
    { id: 'st3', title: 'Fixing things', beneficiaryName: 'Callum R.', location: 'Harbour Row', excerpt: 'Fixing a kettle takes twenty minutes; the conversation lasts all evening.', fullStory: 'Sample story.', quote: 'Fixing a kettle takes twenty minutes; the conversation lasts all evening.' },
  ];
  d.updates = [
    { id: 'u1', title: 'Larder opens a second day', kind: 'announcement', date: '2026-10-02', summary: 'Sample update.' }, { id: 'u2', title: 'Autumn repair night', kind: 'event', date: '2026-09-18', summary: 'Sample update.' },
    { id: 'u3', title: 'New homework club venue', kind: 'news', date: '2026-09-01', summary: 'Sample update.' }, { id: 'u4', title: 'Volunteer thank-you tea', kind: 'event', date: '2026-08-12', summary: 'Sample update.' },
  ];
  d.faqs = [
    { id: 'f1', category: 'Volunteering', question: 'Do I need experience?', answer: 'No. Every group explains the job at the start.' },
    { id: 'f2', category: 'Volunteering', question: 'Can I come just once?', answer: 'Yes. Many volunteers give an hour a month.' },
  ];
  d.supportInfo = { headline: 'Other ways to help', text: 'Tell your neighbours about us, donate spare kitchen items or lend a skill. Contact the office to find out what we need this month.' };
  d.dataAvailability = { ...d.dataAvailability, programs: true, impactStats: true, leadership: true, volunteering: true, stories: true, faqs: true };

  if (archetype === 'institutional_foundation') {
    d.profile = {
      ...d.profile, name: 'Harrowgate Foundation', tagline: 'Patient funding for lasting change', foundedYear: '1987', registrationNumber: 'SAMPLE-0000',
      legalRegisteredName: 'The Harrowgate Charitable Foundation (sample)', aboutDescription: 'The Harrowgate Foundation funds education, health and community programmes over the long term. This is sample content for a fictional organisation.',
      missionStatement: 'To fund ideas that outlast their first grant.', visionStatement: 'Communities that have what they need to thrive.',
      contactEmail: 'grants@harrowgate.example', websiteUrl: 'https://harrowgate.example',
    };
    d.reports = [
      { id: 'r1', title: 'Annual review 2026', financialYear: '2025–26', type: 'annual_report', fileUrl: 'https://harrowgate.example/annual-review-2026.pdf', publishDate: '2026-09-01' },
      { id: 'r2', title: 'Audited accounts 2026', financialYear: '2025–26', type: 'financial_statement', fileUrl: 'https://harrowgate.example/accounts-2026.pdf', publishDate: '2026-09-01' },
    ];
    d.partners = [
      { id: 'pa1', name: 'Northgate Trust', tier: 'foundation', contributionSummary: 'Co-funds the learning programme.' },
      { id: 'pa2', name: 'City Learning Network', tier: 'institutional' },
    ];
    d.dataAvailability = { ...d.dataAvailability, reports: true, partners: true };
  }
  if (archetype === 'cause_charity') {
    d.profile = {
      ...d.profile, name: 'Clearstream Relief', tagline: 'Safe water and emergency help, where it is needed most',
      aboutDescription: 'Clearstream Relief responds to floods and droughts with clean water, shelter kits and long-term repairs. This is sample content for a fictional organisation.',
      contactEmail: 'help@clearstream.example', websiteUrl: 'https://clearstream.example',
    };
    d.causes = [
      { id: 'c1', title: 'Safe water', description: 'Filters, wells and repairs for families without clean water.', icon: '', urgencyLevel: 'high' },
      { id: 'c2', title: 'Shelter', description: 'Emergency shelter kits after floods.', icon: '', urgencyLevel: 'ongoing' },
    ];
    d.collectionCenters = [
      { id: 'cc1', centerName: 'Harbour Row hall', city: 'Riverbend', address: '3 Harbour Row', contactPerson: 'Desk team', contactPhone: '+00 000 000 0000', timings: 'Mon–Sat, 10:00–17:00', acceptedItems: ['Blankets', 'Water containers'] },
    ];
    d.dataAvailability = { ...d.dataAvailability, causes: true, collectionCenters: true };
  }
  return d;
}

/** A project that supplied only the required fields: what a sparse client gets. */
export function getMinimalNgoData(archetype: NgoArchetypeId): NGOWebsiteData {
  const d = base(archetype);
  d.profile = { ...d.profile, name: 'Tiny Trust', contactEmail: 'office@tiny-trust.example' };
  return d;
}

/** Per-template sample name and line, so each design's preview reads like an organisation of its own kind. */
export interface NgoDemoOverride { name?: string; tagline?: string; about?: string; mission?: string }

/**
 * Demo payload for one template, shaped like a real generated project (requirements + website + ngoData). The preview route
 * always marks it as sample content.
 */
export function buildNgoDemo(templateId: string, templateName: string, archetype: NgoArchetypeId, over: NgoDemoOverride = {}): { requirements: ClientRequirements; ngoData: NGOWebsiteData; website: GeneratedWebsite } {
  let ngoData = getNgoDemoData(archetype);
  const baseName = ngoData.profile.name;
  if (over.name && baseName && over.name !== baseName) {
    // Carry the template's sample name through every sample field (about text, e-mail and web domains) so the preview reads
    // as one organisation.
    const slug = (x: string) => x.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const baseDomain = (ngoData.profile.contactEmail || '').split('@')[1] || '';
    let json = JSON.stringify(ngoData).split(baseName).join(over.name);
    if (baseDomain) json = json.split(baseDomain).join(`${slug(over.name)}.example`);
    ngoData = JSON.parse(json) as typeof ngoData;
    if (ngoData.profile.legalRegisteredName) ngoData.profile = { ...ngoData.profile, legalRegisteredName: `${over.name} (sample)` };
  }
  ngoData.profile = { ...ngoData.profile, ...(over.name ? { name: over.name } : {}), ...(over.tagline ? { tagline: over.tagline } : {}) };
  if (over.about) ngoData.profile = { ...ngoData.profile, aboutDescription: `${over.about} This is sample content for a fictional organisation.` };
  if (over.mission) ngoData.profile = { ...ngoData.profile, missionStatement: over.mission };
  const selectedTemplate = { templateId, templateVersion: '1.0.0', templateName, websiteCategory: archetype, selectedAt: '2027-01-01T00:00:00.000Z' };
  const requirements = {
    organizationName: ngoData.profile.name, category: 'ngo_social', ngoArchetype: archetype, contactEmail: ngoData.profile.contactEmail, selectedTemplate, ngoData,
  } as unknown as ClientRequirements;
  const website = { selectedTemplate, ngoData } as unknown as GeneratedWebsite;
  return { requirements, ngoData, website };
}
