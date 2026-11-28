/**
 * Portfolio "sentinel" dataset: every client-facing field carries a unique ZQ token and every group is filled, so the same
 * dataset can be rendered through all 10 Portfolio designs (spec test 5) and every token must appear on the page. Lists are
 * longer than any design's native length, so items past it must still reach the page.
 */
const u = (p: string) => `https://zq.example/${p}`;
const n = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

export function portfolioSentinel() {
  const portfolioData = {
    schemaVersion: '1.0',
    archetype: 'developer',
    identity: {
      fullName: 'ZQ-Full Name', professionalTitle: 'ZQ-ProTitle', headline: 'ZQ-Headline',
      profilePhotoUrl: u('zq-avatar.jpg'), heroCoverUrl: u('zq-cover.jpg'), location: 'ZQ-Location', email: 'zq-person@zq.example', phone: 'ZQ-Phone 222',
      currentCompany: 'ZQ-Company', currentRole: 'ZQ-CurrentRole', availableForHire: true, yearsOfExperience: 9,
      socialLinks: { github: u('zq-gh'), linkedin: u('zq-li') },
    },
    about: { bio: 'ZQ-Bio-1 first paragraph.\n\nZQ-Bio-2 second <b>ZQ-HTML</b> paragraph.', story: 'ZQ-Story', interests: ['ZQ-Interest1', 'ZQ-Interest2'], brandStatement: 'ZQ-Statement' },
    skills: n(14).map((i) => ({ id: `s${i}`, name: `ZQ-Skill${i}`, category: `ZQ-SkillCat${i % 3}`, level: `ZQ-Level${i}`, yearsUsing: i, featured: i < 4 })),
    projects: n(12).map((i) => ({
      id: `p${i}`, title: `ZQ-Project${i}`, subtitle: `ZQ-ProjSub${i}`, summary: `ZQ-ProjSummary${i}`, category: `ZQ-ProjCat${i % 3}`,
      detailedDescription: `ZQ-ProjDetail${i}`, featuredImageUrl: u(`zq-project${i}.jpg`), galleryImages: [u(`zq-projgal${i}.jpg`)],
      liveUrl: u(`zq-live${i}`), sourceUrl: u(`zq-src${i}`), caseStudyUrl: u(`zq-case${i}`), tags: [`ZQ-Tag${i}`], technologies: [`ZQ-Tech${i}`], tools: [`ZQ-Tool${i}`],
      role: `ZQ-ProjRole${i}`, year: `ZQ-Year${i}`, metrics: [{ label: `ZQ-MetricL${i}`, value: `ZQ-MetricV${i}` }], featured: i < 3, order: i,
    })),
    experience: n(6).map((i) => ({
      id: `x${i}`, title: `ZQ-ExpRole${i}`, company: `ZQ-ExpCompany${i}`, organizationUrl: u(`zq-org${i}`), location: `ZQ-ExpLoc${i}`, period: `ZQ-Period${i}`,
      description: `ZQ-ExpDesc${i}`, highlights: [`ZQ-Highlight${i}`], technologies: [`ZQ-ExpTech${i}`],
    })),
    education: n(3).map((i) => ({ id: `e${i}`, degree: `ZQ-Degree${i}`, institution: `ZQ-Institution${i}`, location: `ZQ-EduLoc${i}`, year: `ZQ-EduYear${i}`, honors: `ZQ-Honors${i}` })),
    publications: n(5).map((i) => ({ id: `pub${i}`, title: `ZQ-Pub${i}`, publisher: `ZQ-Venue${i}`, year: `ZQ-PubYear${i}`, url: u(`zq-pub${i}`), authors: [`ZQ-Author${i}`], abstract: `ZQ-Abstract${i}`, type: `ZQ-PubType${i}`, doi: `ZQ-Doi${i}` })),
    services: n(5).map((i) => ({ id: `sv${i}`, title: `ZQ-Service${i}`, description: `ZQ-ServiceDesc${i}`, deliverables: [`ZQ-Deliverable${i}`], price: `ZQ-Price${i}`, timeline: `ZQ-Timeline${i}`, featured: i === 1 })),
    testimonials: n(5).map((i) => ({ id: `t${i}`, quote: `ZQ-Quote${i}`, authorName: `ZQ-QuoteAuthor${i}`, authorTitle: `ZQ-QuoteRole${i}`, clientCompany: `ZQ-QuoteCo${i}`, avatarUrl: u(`zq-quote${i}.jpg`), rating: 5 })),
    achievements: n(3).map((i) => ({ id: `a${i}`, title: `ZQ-Award${i}`, issuer: `ZQ-AwardIssuer${i}`, year: `ZQ-AwardYear${i}`, description: `ZQ-AwardDesc${i}`, url: u(`zq-award${i}`) })),
    certifications: n(3).map((i) => ({ id: `c${i}`, name: `ZQ-Cert${i}`, issuer: `ZQ-CertIssuer${i}`, year: `ZQ-CertYear${i}`, credentialUrl: u(`zq-cert${i}`) })),
    resumeUrl: u('zq-cv.pdf'),
    socialLinks: { dribbble: u('zq-dr') },
    media: {
      youtubeUrls: ['https://www.youtube.com/watch?v=zqvid000001'], youtubePlaylistUrls: ['https://www.youtube.com/playlist?list=PLzqplaylist1'],
      // A Drive file, a Vimeo video and a link to another host (kept and shown as a link).
      googleDriveVideoUrls: ['https://drive.google.com/file/d/zqvid00000000000000000003/view', 'https://vimeo.com/123456789', 'https://zq.example/zq-videolink'],
      additionalBrandingImages: [],
    },
  };
  const requirements = { organizationName: 'ZQ-Full Name', category: 'portfolio', contactEmail: 'zq-person@zq.example', contactPhone: 'ZQ-Phone 222' };
  const website = {
    portfolioData,
    // Eight synced photos: with the twelve projects' images the photo pool stays within one gallery page (24), so every photo is in
    // the first render; paging itself is tested with a 500-photo gallery.
    galleryPhotos: n(8).map((i) => ({ id: `g${i}`, url: u(`zq-photo${i}.jpg`), title: `ZQ-Caption${i}`, category: 'ZQ-PhotoCat' })),
    featuredVideos: [
      { id: 'fv1', provider: 'youtube', embedUrl: 'https://www.youtube.com/embed/zqvid000002', videoId: 'zqvid000002', title: 'ZQ-VideoTitle', originalUrl: 'https://www.youtube.com/watch?v=zqvid000002' },
    ],
  };
  return { requirements, portfolioData, website, activePage: 'home', onNavigate: () => {} };
}
