import type { NgoArchetypeId, NgoTemplateId } from './ids';
import { ALL_NGO_TEMPLATE_IDS, NGO_ARCHETYPE_IDS, NGO_ARCHETYPE_LABELS, NGO_TEMPLATE_IDS_BY_ARCHETYPE, resolveNgoTemplateId } from './ids';
import type { NgoTemplateDefinition, NgoTemplateTokens } from './types';
import { NGO_SECTIONS } from './sections';
import { buildNgoDemo, type NgoDemoOverride } from './demos/demoData';

/**
 * The Social & NGO template library: 3 archetypes x 8 original DigiVerse React designs (./designs/<archetype>/<PascalId>.tsx).
 * See LICENSES.md and NGO_TEMPLATE_SOURCES.md for sources and font licences. `tokens` are the exact fonts and colours each
 * design uses; generated sections inherit them (unit tested). No design shows payment details (policy).
 */

interface Def {
  id: NgoTemplateId; name: string; badge: string; designStyle: string; styleGroup: NgoTemplateDefinition['styleGroup'];
  tagline: string; description: string; designDirection: string; highlights: string[]; tokens: NgoTemplateTokens;
  animation: string[]; inspiration: string; demo?: NgoDemoOverride;
}

const tok = (primaryColor: string, accentColor: string, background: string, textColor: string, secondaryColor: string, headingFont: string, fontFamily: string, layoutPreset: string): NgoTemplateTokens =>
  ({ primaryColor, accentColor, background, textColor, secondaryColor, headingFont, fontFamily, layoutPreset });

const ARCHETYPE_OF = new Map<string, NgoArchetypeId>(NGO_ARCHETYPE_IDS.flatMap((a) => NGO_TEMPLATE_IDS_BY_ARCHETYPE[a].map((id) => [id, a] as [string, NgoArchetypeId])));

const make = (d: Def): NgoTemplateDefinition => {
  const archetype = ARCHETYPE_OF.get(d.id) as NgoArchetypeId;
  const sections = NGO_SECTIONS[d.id].map(([id, label]) => ({ id, label }));
  return {
    id: d.id, version: '1.0.0', archetype, categoryLabel: NGO_ARCHETYPE_LABELS[archetype], name: d.name, tagline: d.tagline, description: d.description,
    author: 'DigiVerse Design', badge: d.badge, designStyle: d.designStyle, styleGroup: d.styleGroup, designDirection: d.designDirection, highlights: d.highlights,
    tokens: d.tokens, sections, pages: ['Home', ...sections.map((s) => s.label), 'Contact'],
    animation: { style: d.animation[0], reducedMotion: 'static', features: d.animation.slice(1) },
    previewImage: `/images/ngo-templates/${d.id}.jpg`,
    source: { kind: 'original', inspiration: [d.inspiration], note: `Original layout and code written for DigiVerse. ${d.tokens.headingFont} and ${d.tokens.fontFamily} (SIL Open Font License).` },
    getDemoData: () => buildNgoDemo(d.id, d.name, archetype, d.demo),
  };
};

const DEFS: Def[] = [
  /* ================================ GRASSROOTS ================================ */
  { id: 'village-voices', name: 'Village Voices', badge: 'Community', designStyle: 'Cream · Terracotta · Turmeric', styleGroup: 'warm',
    tagline: 'A warm, handwritten community site that puts people’s voices first.',
    description: 'A grassroots website with a handwritten headline over a warm hero, who we are, our work as hand-drawn cards, voices from the community as quotes, the team, pictures and a call to join.',
    designDirection: 'Warm and human: cream paper, terracotta and turmeric, handwritten headings with a clear reading face.',
    highlights: ['Handwritten hero', 'Programme cards', 'Community voices', 'Team', 'Join-us band'],
    tokens: tok('#B5542C', '#E3A72F', '#FBF6EC', '#2E2418', '#F1E4CC', 'Kalam', 'Mukta', 'Handwritten warmth'),
    animation: ['Soft fades', 'Reveal on scroll'], inspiration: 'Village community groups and self-help collectives' },
  { id: 'field-notebook', name: 'Field Notebook', badge: 'Notebook', designStyle: 'Ruled paper · Ink blue · Red pen', styleGroup: 'playful',
    tagline: 'A field-notebook site with ruled paper, margin notes and dated field notes.',
    description: 'A notebook-style website: a ruled-paper hero, projects as notebook pages, dated field notes, stories, ways to help and questions in the margin.',
    designDirection: 'Field diary: ruled paper, ink blue and red pen, handwritten headings with a book serif.',
    highlights: ['Ruled-paper hero', 'Projects as pages', 'Dated field notes', 'Stories', 'Margin FAQ'],
    tokens: tok('#2B5C8A', '#D1495B', '#F7F4E9', '#22313F', '#ECE6D2', 'Patrick Hand', 'Source Serif 4', 'Notebook pages'),
    animation: ['Gentle fades', 'Reveal on scroll'], inspiration: 'Field researchers’ notebooks', demo: { name: 'Riverbend Field Collective' } },
  { id: 'community-kitchen', name: 'Community Kitchen', badge: 'Food', designStyle: 'Warm white · Paprika · Basil', styleGroup: 'warm',
    tagline: 'A hearty community-kitchen site with drop-off points and volunteer shifts.',
    description: 'A website for food banks and community kitchens: a menu-board hero, what we cook up, drop-off points with opening times, volunteer shifts, news and how to help.',
    designDirection: 'Kitchen warmth: warm white, paprika and basil, slab-serif headings.',
    highlights: ['Menu-board hero', 'Programmes as menu', 'Drop-off points', 'Volunteer shifts', 'News'],
    tokens: tok('#D1461C', '#3B7D4F', '#FFF9F0', '#2A2420', '#FCE8D5', 'Bitter', 'Work Sans', 'Menu board'),
    animation: ['Friendly reveals', 'Reveal on scroll'], inspiration: 'Food banks and community kitchens', demo: { name: 'Harbour Row Kitchen', tagline: 'Hot meals and good company, every day' } },
  { id: 'hands-together', name: 'Hands Together', badge: 'Friendly', designStyle: 'Sky · Cornflower · Sunflower', styleGroup: 'playful',
    tagline: 'A friendly, rounded site for volunteer-led groups.',
    description: 'A cheerful volunteer-group website: a rounded hero, about and mission, programmes as bubbly cards, the team in circles, volunteer roles and a gallery.',
    designDirection: 'Cheerful and inclusive: sky white, cornflower blue and sunflower yellow, rounded type and shapes.',
    highlights: ['Rounded hero', 'Mission', 'Bubbly programme cards', 'Team in circles', 'Volunteer roles'],
    tokens: tok('#3A7BD5', '#FFB830', '#F8FBFF', '#1D2B3A', '#E6F0FB', 'Fredoka', 'Nunito', 'Rounded'),
    animation: ['Bouncy reveals', 'Reveal on scroll'], inspiration: 'Volunteer-led neighbourhood groups', demo: { name: 'Hands Together Sampleton' } },
  { id: 'river-commons', name: 'River Commons', badge: 'Environment', designStyle: 'Mist · River teal · Marigold', styleGroup: 'warm',
    tagline: 'A calm environmental site with impact numbers and where we work.',
    description: 'A website for environmental and commons groups: a contour-line hero, about, impact numbers, projects, stories, where we work and updates.',
    designDirection: 'River calm: mist, river teal and marigold, slab-serif headings.',
    highlights: ['Contour hero', 'Impact numbers', 'Projects', 'Stories', 'Where we work'],
    tokens: tok('#1F6F78', '#F2A541', '#F1F7F6', '#18332F', '#DCEDEA', 'Zilla Slab', 'Lato', 'Contours'),
    animation: ['Flowing fades', 'Reveal on scroll'], inspiration: 'River and wetland conservation groups', demo: { name: 'River Commons Trust', tagline: 'Looking after the river, together', about: 'River Commons Trust cares for twelve miles of river with local volunteers, schools and anglers.', mission: 'To bring the river back to life with the people who live beside it.' } },
  { id: 'youth-collective', name: 'Youth Collective', badge: 'Youth', designStyle: 'Black · Acid lime · Hot pink', styleGroup: 'bold',
    tagline: 'A loud, poster-style site for youth groups and collectives.',
    description: 'A youth-led website: a poster hero, about, programmes, the crew, news, ways to get involved, a gallery and videos.',
    designDirection: 'Street-poster energy: black, acid lime and hot pink, tall condensed type.',
    highlights: ['Poster hero', 'Programmes', 'Crew', 'News', 'Videos'],
    tokens: tok('#C6FF00', '#FF3CAC', '#111111', '#F7F7F7', '#1E1E1E', 'Bebas Neue', 'Inter', 'Poster'),
    animation: ['Snappy reveals', 'Reveal on scroll'], inspiration: 'Youth collectives and zines', demo: { name: 'Northside Youth Collective', tagline: 'Made by young people, for young people' } },
  { id: 'womens-circle', name: 'Women’s Circle', badge: 'Women-led', designStyle: 'Blush · Plum · Saffron', styleGroup: 'editorial',
    tagline: 'A warm, editorial site for women-led collectives.',
    description: 'A women-led organisation website: a soft editorial hero, mission, programmes, her stories, the circle, joining and questions.',
    designDirection: 'Warm editorial: blush, plum and saffron, soft display serif.',
    highlights: ['Editorial hero', 'Mission', 'Her stories', 'The circle', 'Join'],
    tokens: tok('#9C2C5E', '#E9A23B', '#FBF3F0', '#3B1F2B', '#F5E1DA', 'Fraunces', 'Commissioner', 'Editorial'),
    animation: ['Soft fades', 'Reveal on scroll'], inspiration: 'Women’s self-help groups and collectives', demo: { name: 'Saheli Women’s Circle', tagline: 'Stronger together', about: 'Saheli Women’s Circle runs savings groups, skills classes and a helpline for women across the district.', mission: 'To help every woman in our district earn, learn and speak up.' } },
  { id: 'green-roots', name: 'Green Roots', badge: 'Green', designStyle: 'Leaf white · Fern · Ochre', styleGroup: 'warm',
    tagline: 'A leafy site for farming, gardening and green-skills groups.',
    description: 'A website for green and agricultural community groups: a leaf hero, about, impact, programmes, the team, updates and a gallery.',
    designDirection: 'Leafy and grounded: leaf white, fern green and ochre, classic serif headings.',
    highlights: ['Leaf hero', 'Impact', 'Programmes', 'Team', 'Gallery'],
    tokens: tok('#4A7C2C', '#C88A2B', '#F3F7EE', '#1E2D1A', '#E2ECD5', 'Gelasio', 'Mulish', 'Leaf'),
    animation: ['Growing reveals', 'Reveal on scroll'], inspiration: 'Farmer groups and community gardens', demo: { name: 'Green Roots Growers', tagline: 'Growing food, skills and friendships', about: 'Green Roots Growers runs community gardens and seed swaps and teaches growing skills.', mission: 'To help every household grow some of its own food.' } },

  /* ============================== INSTITUTIONAL ============================== */
  { id: 'annual-report', name: 'Annual Report', badge: 'Report', designStyle: 'White · Ink navy · Gold', styleGroup: 'institutional',
    tagline: 'A foundation site laid out like a well-designed annual report.',
    description: 'A foundation website set like an annual report: a cover hero, the year in numbers, about, programmes, leadership, reports and documents, partners and organisation details.',
    designDirection: 'Annual-report polish: white, ink navy and gold, Didone headlines and tabular figures.',
    highlights: ['Cover hero', 'Year in numbers', 'Programmes', 'Reports', 'Organisation details'],
    tokens: tok('#0B3B60', '#E3B04B', '#FFFFFF', '#111827', '#F3F4F6', 'Libre Bodoni', 'Public Sans', 'Report'),
    animation: ['Measured fades', 'Reveal on scroll'], inspiration: 'Annual reports of large foundations' },
  { id: 'endowment-classic', name: 'Endowment Classic', badge: 'Heritage', designStyle: 'Vellum · Aubergine · Antique gold', styleGroup: 'editorial',
    tagline: 'A classic endowment site with a mission, grants and trustees.',
    description: 'A classical foundation website: an engraved-style hero, mission and vision, our history, grant programmes, trustees, reports and contact.',
    designDirection: 'Old-world endowment: vellum, aubergine and antique gold, old-style serif.',
    highlights: ['Engraved hero', 'Mission and vision', 'Grant programmes', 'Trustees', 'Reports'],
    tokens: tok('#3D2B56', '#A67C2E', '#F9F6EF', '#22201C', '#EEE7D7', 'Sorts Mill Goudy', 'Lora', 'Classic'),
    animation: ['Slow fades', 'Reveal on scroll'], inspiration: 'Long-established charitable endowments', demo: { name: 'The Ashbury Endowment' } },
  { id: 'research-institute', name: 'Research Institute', badge: 'Research', designStyle: 'Paper · Prussian blue · Coral', styleGroup: 'institutional',
    tagline: 'A research-institute site with programmes, publications and people.',
    description: 'A research and evidence organisation website: about, research programmes, findings in numbers, people, publications, partners and updates.',
    designDirection: 'Academic clarity: paper, prussian blue and coral, a scholarly serif with a technical sans.',
    highlights: ['Research programmes', 'Findings', 'People', 'Publications', 'Updates'],
    tokens: tok('#26547C', '#EF476F', '#FCFCFD', '#1C2430', '#EEF2F7', 'Spectral', 'IBM Plex Sans', 'Research'),
    animation: ['Precise fades', 'Reveal on scroll'], inspiration: 'Independent research institutes', demo: { name: 'Meridian Institute for Social Research', about: 'The Meridian Institute studies housing, work and health, and publishes everything it finds.', mission: 'Independent evidence for fairer public policy.' } },
  { id: 'policy-centre', name: 'Policy Centre', badge: 'Policy', designStyle: 'White · Crimson · Slate blue', styleGroup: 'editorial',
    tagline: 'A newspaper-like policy site with briefs, updates and experts.',
    description: 'A policy and advocacy website with a front-page hero, our mission, areas of work, latest briefs and updates, experts, reports and partners.',
    designDirection: 'Front-page authority: white, crimson and slate blue, newspaper serif.',
    highlights: ['Front-page hero', 'Areas of work', 'Briefs and updates', 'Experts', 'Reports'],
    tokens: tok('#9B1D20', '#3D5A80', '#FFFFFF', '#1A1A1A', '#F4F1EC', 'Literata', 'Source Sans 3', 'Front page'),
    animation: ['Quick fades', 'Reveal on scroll'], inspiration: 'Policy think tanks', demo: { name: 'Centre for Public Futures', about: 'The Centre for Public Futures is an independent think tank working on cities, climate and public services.', mission: 'Practical ideas for better public services.' } },
  { id: 'global-trust', name: 'Global Trust', badge: 'Global', designStyle: 'Cloud · Deep navy · Teal', styleGroup: 'institutional',
    tagline: 'A modern international trust site with regions, impact and partners.',
    description: 'A modern international foundation website: a world-line hero, about, impact, programmes, where we work, leadership, partners and reports.',
    designDirection: 'Modern international: cloud white, deep navy and teal, geometric sans.',
    highlights: ['World-line hero', 'Impact', 'Programmes', 'Regions', 'Partners'],
    tokens: tok('#0A2540', '#00B3A4', '#F6F8FB', '#0A2540', '#E7EEF6', 'Epilogue', 'Inter', 'Modern'),
    animation: ['Smooth reveals', 'Reveal on scroll'], inspiration: 'International development foundations', demo: { name: 'Tidewater Global Trust' } },
  { id: 'philanthropy-ledger', name: 'Philanthropy Ledger', badge: 'Ledger', designStyle: 'Ledger cream · Bottle green · Copper', styleGroup: 'editorial',
    tagline: 'A ledger-style philanthropy site with grants and accountability.',
    description: 'A philanthropy website set like a ledger: about, our grant-making in numbers, grant programmes, stories of change, the board, reports and organisation details.',
    designDirection: 'Ledger and ink: cream, bottle green and copper, old-style serif with ruled tables.',
    highlights: ['Ledger hero', 'Numbers', 'Grant programmes', 'Board', 'Organisation details'],
    tokens: tok('#1E3D33', '#B5651D', '#FFFDF7', '#1F1F1F', '#F2ECDD', 'Old Standard TT', 'Karla', 'Ledger'),
    animation: ['Ink fades', 'Reveal on scroll'], inspiration: 'Family foundations and grant-makers', demo: { name: 'Holloway Family Foundation' } },
  { id: 'heritage-foundation', name: 'Heritage Foundation', badge: 'Heritage', designStyle: 'Stone · Umber · Verdigris', styleGroup: 'editorial',
    tagline: 'A heritage and arts foundation site with collections and history.',
    description: 'A heritage, arts and culture foundation website: about our history, mission, programmes, a gallery, stories, people and partners.',
    designDirection: 'Museum calm: stone, umber and verdigris, humanist book serif.',
    highlights: ['Museum hero', 'History', 'Programmes', 'Gallery', 'People'],
    tokens: tok('#6E3B1F', '#2F6F5E', '#F5F0E6', '#2D241B', '#E8DDC8', 'Vollkorn', 'Lato', 'Museum'),
    animation: ['Gentle fades', 'Reveal on scroll'], inspiration: 'Heritage and arts trusts', demo: { name: 'Old Town Heritage Foundation', about: 'The Old Town Heritage Foundation restores historic buildings and keeps local crafts alive.', mission: 'To keep the old town’s buildings and stories in use for the next century.' } },
  { id: 'impact-fund', name: 'Impact Fund', badge: 'Data', designStyle: 'White · Emerald · Sky', styleGroup: 'minimal',
    tagline: 'A data-led impact fund site with numbers, portfolio and reports.',
    description: 'A data-led impact organisation website: a numbers hero, impact, the portfolio of programmes, the team, partners, reports and updates.',
    designDirection: 'Data clarity: white, emerald and sky blue, modern grotesque.',
    highlights: ['Numbers hero', 'Impact', 'Portfolio', 'Team', 'Reports'],
    tokens: tok('#16A34A', '#0EA5E9', '#FFFFFF', '#0F172A', '#F1F5F9', 'Familjen Grotesk', 'Figtree', 'Data'),
    animation: ['Count-up feel', 'Reveal on scroll'], inspiration: 'Impact investment and venture philanthropy', demo: { name: 'Northgate Impact Fund', about: 'Northgate Impact Fund backs early-stage social enterprises with patient grants and mentoring.', mission: 'To fund enterprises that measure success in lives improved.' } },

  /* ================================== CAUSE ================================== */
  { id: 'urgent-appeal', name: 'Urgent Appeal', badge: 'Appeal', designStyle: 'White · Signal red · Orange', styleGroup: 'bold',
    tagline: 'A bold appeal site that leads with the need and how to help.',
    description: 'An urgent-appeal website: a stark headline hero, the causes, the situation in numbers, updates from the ground, how to help, partners and questions. No payment details are shown; visitors are pointed to the organisation’s own channels.',
    designDirection: 'Urgent and clear: white, signal red and orange, condensed headline type.',
    highlights: ['Stark headline hero', 'Causes', 'Situation in numbers', 'Updates', 'How to help'],
    tokens: tok('#D62828', '#F77F00', '#FFFFFF', '#111111', '#FFF1E6', 'Barlow Condensed', 'Barlow', 'Appeal'),
    animation: ['Direct reveals', 'Reveal on scroll'], inspiration: 'Emergency appeal pages' },
  { id: 'ocean-rescue', name: 'Ocean Rescue', badge: 'Ocean', designStyle: 'Sea foam · Deep teal · Coral', styleGroup: 'warm',
    tagline: 'A wave-filled site for ocean and wildlife causes.',
    description: 'An ocean and marine-conservation website: a wave hero, about, our causes, impact, programmes, stories, a gallery and volunteering.',
    designDirection: 'Coastal: sea foam, deep teal and coral, airy geometric type.',
    highlights: ['Wave hero', 'Causes', 'Impact', 'Stories', 'Volunteering'],
    tokens: tok('#006D77', '#FF8C61', '#F1F8FB', '#0B2A3C', '#D8ECF2', 'Josefin Sans', 'Karla', 'Waves'),
    animation: ['Wave drift', 'Reveal on scroll'], inspiration: 'Marine conservation charities', demo: { name: 'Blue Tide Rescue', tagline: 'Clean seas and safe coasts', about: 'Blue Tide Rescue cleans beaches, rescues stranded marine animals and restores sea-grass meadows.', mission: 'Clean, living seas for coastal communities.' } },
  { id: 'animal-shelter', name: 'Animal Shelter', badge: 'Animals', designStyle: 'Cream · Terracotta · Sage', styleGroup: 'playful',
    tagline: 'A friendly shelter site with stories, volunteering and questions.',
    description: 'An animal-shelter and welfare website: a playful hero, about, what we do, happy-ending stories, volunteering, a gallery and FAQs.',
    designDirection: 'Friendly and soft: cream, terracotta and sage, rounded playful type.',
    highlights: ['Playful hero', 'What we do', 'Happy endings', 'Volunteering', 'FAQ'],
    tokens: tok('#E07A5F', '#81B29A', '#FFF8F0', '#3D2C1E', '#F4E3D3', 'Sniglet', 'Nunito Sans', 'Rounded'),
    animation: ['Bouncy reveals', 'Reveal on scroll'], inspiration: 'Animal rescue shelters', demo: { name: 'Paws & Whiskers Shelter', tagline: 'Every animal deserves a home', about: 'Paws & Whiskers Shelter rescues, treats and rehomes cats and dogs, and runs low-cost neutering clinics.', mission: 'A loving home for every animal in our care.' } },
  { id: 'medical-relief', name: 'Medical Relief', badge: 'Health', designStyle: 'White · Relief red · Teal', styleGroup: 'institutional',
    tagline: 'A clear medical-relief site with programmes, impact and updates.',
    description: 'A health and medical-relief website: about, programmes, impact numbers, stories from clinics, updates, partners and reports.',
    designDirection: 'Clinical trust: white, relief red and teal, clear grotesque with a serif reading face.',
    highlights: ['Clear hero', 'Programmes', 'Impact', 'Clinic stories', 'Reports'],
    tokens: tok('#C81D25', '#087E8B', '#FFFFFF', '#102A43', '#F0F4F8', 'Public Sans', 'Source Serif 4', 'Clinical'),
    animation: ['Measured fades', 'Reveal on scroll'], inspiration: 'Medical humanitarian organisations', demo: { name: 'Fieldcare Medical Relief', about: 'Fieldcare Medical Relief runs mobile clinics and trains community health workers where care is hard to reach.', mission: 'Basic healthcare within an hour of every home.' } },
  { id: 'education-for-all', name: 'Education For All', badge: 'Education', designStyle: 'Cream · Violet · Amber', styleGroup: 'playful',
    tagline: 'A bright education-cause site with programmes and stories.',
    description: 'An education cause website: a bright hero, about, causes, programmes, student stories, volunteering, a gallery and FAQs.',
    designDirection: 'Bright and hopeful: cream, violet and amber, rounded geometric type.',
    highlights: ['Bright hero', 'Programmes', 'Student stories', 'Volunteering', 'Gallery'],
    tokens: tok('#7C3AED', '#F59E0B', '#FFFBEB', '#1F2937', '#FEF3C7', 'Comfortaa', 'Mulish', 'Bright'),
    animation: ['Playful reveals', 'Reveal on scroll'], inspiration: 'Education and literacy charities', demo: { name: 'Open Books Foundation', tagline: 'Every child reading by ten', about: 'Open Books Foundation runs reading clubs, libraries and teacher training in under-served schools.', mission: 'Every child reading confidently by the age of ten.' } },
  { id: 'disaster-response', name: 'Disaster Response', badge: 'Response', designStyle: 'Concrete · Safety orange · Navy', styleGroup: 'bold',
    tagline: 'A field-ready response site with updates, centres and roles.',
    description: 'A disaster-response website: a status hero, live updates, causes, collection centres with timings, volunteer roles, impact and partners.',
    designDirection: 'Field-ready: concrete, safety orange and navy, condensed utility type.',
    highlights: ['Status hero', 'Live updates', 'Collection centres', 'Volunteer roles', 'Impact'],
    tokens: tok('#E85D04', '#1D3557', '#F5F5F5', '#141414', '#E9ECEF', 'Saira Condensed', 'Saira', 'Field'),
    animation: ['Direct reveals', 'Reveal on scroll'], inspiration: 'Disaster relief and civil-defence volunteers', demo: { name: 'Rapid Relief Network' } },
  { id: 'clean-water', name: 'Clean Water', badge: 'Water', designStyle: 'Ice blue · Deep water · Sun yellow', styleGroup: 'minimal',
    tagline: 'A clean, airy water-cause site with impact and projects.',
    description: 'A water and sanitation cause website: a ripple hero, about, impact, projects, regions, stories and partners.',
    designDirection: 'Clear water: ice blue, deep-water navy and sun yellow, classical humanist type.',
    highlights: ['Ripple hero', 'Impact', 'Projects', 'Regions', 'Partners'],
    tokens: tok('#087CA7', '#FFC857', '#F3FAFF', '#0B3954', '#DDEFFB', 'Quattrocento', 'Quattrocento Sans', 'Ripple'),
    animation: ['Ripple fades', 'Reveal on scroll'], inspiration: 'Water and sanitation charities' },
  { id: 'hunger-free', name: 'Hunger Free', badge: 'Food', designStyle: 'Rice · Saffron orange · Deep teal', styleGroup: 'warm',
    tagline: 'A warm food-security site with programmes, centres and impact.',
    description: 'A hunger and food-security website: a warm hero, about, impact, programmes, collection centres, volunteering and stories.',
    designDirection: 'Nourishing warmth: rice white, saffron orange and deep teal, sturdy grotesque type.',
    highlights: ['Warm hero', 'Impact', 'Programmes', 'Collection centres', 'Stories'],
    tokens: tok('#E36414', '#0F4C5C', '#FFFAF2', '#2B1D0E', '#FBE6CF', 'Kanit', 'Sarabun', 'Warm'),
    animation: ['Warm reveals', 'Reveal on scroll'], inspiration: 'Food-security charities', demo: { name: 'Full Plate Alliance', tagline: 'No one goes to bed hungry', about: 'Full Plate Alliance links surplus food from shops and farms with community kitchens and food points.', mission: 'No one in our region goes to bed hungry.' } },
];

export const NGO_TEMPLATES: NgoTemplateDefinition[] = DEFS.map(make);
const BY_ID = new Map<string, NgoTemplateDefinition>(NGO_TEMPLATES.map((t) => [t.id, t]));

export const getNgoTemplateList = (): NgoTemplateDefinition[] => NGO_TEMPLATES;
export const getNgoTemplateById = (id: string | undefined | null): NgoTemplateDefinition | undefined => {
  const r = resolveNgoTemplateId(id);
  return r ? BY_ID.get(r) : undefined;
};
export const getNgoTemplatesByArchetype = (a: NgoArchetypeId): NgoTemplateDefinition[] => NGO_TEMPLATES.filter((t) => t.archetype === a);

if (import.meta?.env?.DEV) {
  const reg = NGO_TEMPLATES.map((t) => t.id).sort().join(',');
  const ids = [...ALL_NGO_TEMPLATE_IDS].sort().join(',');
  if (reg !== ids) console.error('[ngo] registry and ids.ts disagree', { reg, ids });
}
