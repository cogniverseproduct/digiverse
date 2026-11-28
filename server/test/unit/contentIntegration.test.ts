/**
 * Universal dynamic content rendering for the hand-built engines (Sports, Cultural and Portfolio),
 * verified by rendering every design to static markup.
 *
 * For every design:
 *  - a "sentinel" dataset in which every client-facing field carries a unique ZQ token, the SAME dataset for every design of the
 *    engine (spec test 5): every token must reach the page, natively or in a generated section (spec tests 1-3);
 *  - the design's native declaration (`<engine>/sections.ts`) must equal what the design really renders, re-measured here with
 *    generated sections switched off, so a declaration can never claim content the design does not show;
 *  - every populated group is rendered exactly once as a generated section unless it is native, and items past a native list's
 *    length appear in a "More ..." section;
 *  - a minimal dataset produces no generated sections and no sentinel text (no empty sections, nothing invented);
 *  - hiding a group removes it everywhere while the data stays in the props; generated sections follow the Admin's order;
 *  - a custom section is rendered escaped and an unsafe link is dropped; generated sections carry the design's own fonts.
 *
 * DV_DESIGNS=<id,id> limits the run while a batch is being built.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sportsSentinel } from './fixtures/sportsSentinel.ts';
import { culturalSentinel, CULTURAL_PRIVATE } from './fixtures/culturalSentinel.ts';
import { portfolioSentinel } from './fixtures/portfolioSentinel.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '../../../client');
const req = createRequire(path.join(CLIENT, 'package.json'));
const React = req('react') as typeof import('react');
const { renderToStaticMarkup } = req('react-dom/server') as typeof import('react-dom/server');
const T = path.join(CLIENT, 'src/templates');
const imp = (p: string) => import(pathToFileURL(path.join(T, p)).href);

const native = await imp('shared/integration/native.ts');
const completeness = await imp('shared/integration/completeness.ts');

/** A DOM-like root over static markup, enough for the Content Manager's render check (markers, text, markup). */
function staticRoot(html: string) {
  const marks = [...attr(html, 'data-dv-section').map((k) => ['data-dv-section', k]), ...attr(html, 'data-dv-supplement').map((k) => ['data-dv-supplement', k])];
  const textContent = html.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');
  return { querySelectorAll: () => marks.map(([a, k]) => ({ getAttribute: (n: string) => (n === a ? k : null) })), textContent, innerHTML: html };
}
const pascal = (id: string) => id.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const only = (process.env.DV_DESIGNS || '').split(',').map((s) => s.trim()).filter(Boolean);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const TOK = /ZQ-[A-Za-z0-9]+(?:-\d+)?|https:\/\/zq\.example\/[\w.-]+|zqvid\d+|PLzq\w+|player\.vimeo\.com\/video\/\d+/g;
const toks = (o: unknown) => [...new Set(JSON.stringify(o).match(TOK) || [])];
const LIST = new Set(['cards', 'people', 'timeline', 'gallery', 'videos', 'faq', 'chips', 'stats', 'tiers']);
const attr = (html: string, name: string) => [...html.matchAll(new RegExp(`${name}="([^"]+)"`, 'g'))].map((m) => m[1]);
const render = (C: React.ComponentType<any>, props: unknown) => renderToStaticMarkup(React.createElement(C, props as any));

/** What a design renders itself (generated sections off): `true` for a complete group, N for the first N items of a list. */
function measure(html: string, blocks: Array<{ key: string; kind: string; items?: unknown[] }>): Record<string, true | number> {
  const has = (t: string) => html.includes(t);
  const spec: Record<string, true | number> = {};
  for (const b of blocks) {
    if (LIST.has(b.kind)) {
      const items = b.items as unknown[];
      let k = 0;
      while (k < items.length && toks(items[k]).length > 0 && toks(items[k]).every(has)) k++;
      if (k === items.length) spec[b.key] = true;
      else if (k > 0) spec[b.key] = k;
    } else if (toks(b).length && toks(b).every(has)) spec[b.key] = true;
  }
  return spec;
}

/** Every sentinel string leaf, with its path. */
function leaves(o: unknown, at = '', out: Array<[string, string]> = []): Array<[string, string]> {
  if (typeof o === 'string') { if (/ZQ|zq\.example/.test(o)) out.push([at, o]); }
  else if (Array.isArray(o)) o.forEach((x, i) => leaves(x, `${at}[${i}]`, out));
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => leaves(v, at ? `${at}.${k}` : k, out));
  return out;
}

interface EngineSpec {
  name: string;
  ids: string[];
  file: (id: string) => string;
  /** The sentinel props a design is rendered with (one dataset per archetype, identical for every design of that archetype). */
  fixture: (id: string) => Record<string, any>;
  groups: readonly string[];
  /** Text that must never be rendered (private contact details). */
  privateMark?: string;
  /** Props outside `<engine>Data` and `requirements` whose values must also reach the page (synced gallery photos). */
  alsoExpect?: (fx: Record<string, any>) => Array<[string, string]>;
  /** The design's exported component name, when it is not the PascalCase id. */
  component?: (id: string) => string;
  minimal: () => Record<string, any>;
  /** Sentinel paths that are not expected verbatim on the page (transformed on purpose or represented differently). */
  skip: RegExp;
  blocks: (props: unknown) => Array<{ key: string; kind: string; label: string; items?: unknown[] }>;
  nativeOf: (id: string) => Record<string, true | number>;
  more: Record<string, string>;
  /** A value the design's own heading font stack contains, read from the design file. */
  head: (id: string, src: string) => string | undefined;
  /** Puts a layout / custom sections into the props. */
  withContent: (props: Record<string, any>, extra: { contentLayout?: unknown; customSections?: unknown }) => Record<string, any>;
  hideProbe: { group: string; tokens: string[] };
  /** A group no design of the engine renders natively, used to check the Admin's ordering of generated sections. */
  orderProbe: string;
}

// ------------------------------------------------------------------ Sports
const sportsIds = await imp('sports/ids.ts');
const sportsSections = await imp('sports/sections.ts');
const sportsData = await imp('sports/kit/data.ts');
const sportsInt = await imp('sports/kit/integration.ts');
const SPORTS_FOLDER: Record<string, string> = { sports_club: 'club', sports_tournament: 'tournament', sports_academy: 'academy' };

const SPORTS: EngineSpec = {
  name: 'sports',
  ids: sportsIds.ALL_SPORTS_IDS as string[],
  file: (id) => `sports/designs/${SPORTS_FOLDER[sportsIds.categoryOfSportsTemplate(id)]}/${pascal(id)}.tsx`,
  fixture: () => sportsSentinel(),
  groups: sportsInt.SPORTS_GROUPS,
  minimal: () => ({ requirements: { organizationName: 'Minimal FC', contactEmail: 'hello@minimal.example' }, sportsData: { schemaVersion: '1.0', club: { organizationName: 'Minimal FC', sportTypes: ['football'] } }, website: {} }),
  // The stage name stands in for its matches' round name; the stored logo and cover are design artwork inputs (checked by the
  // Sports library tests); YouTube links are rendered as embeds (checked separately below); a gallery photo's category is the
  // filter tag designs group photos by, not text shown with the photo.
  skip: /roundName|club\.logoUrl|club\.coverImageUrl|youtubeUrls|youtubePlaylistUrls|gallery\[\d+\]\.category/,
  blocks: (props) => sportsInt.sportsBlocks(sportsData.normalizeSports(props, { ignoreLayout: true })),
  nativeOf: (id) => sportsSections.SPORTS_NATIVE[id] || {},
  more: sportsInt.SPORTS_MORE,
  head: (_id, src) => {
    const m = src.match(/head: ([A-Z]+),/);
    const c = m && src.match(new RegExp(`const ${m[1]} = '([^']+)'`));
    return c ? c[1] : undefined;
  },
  withContent: (props, extra) => ({ ...props, website: { ...props.website, ...extra } }),
  hideProbe: { group: 'gallery', tokens: ['https://zq.example/zq-photo1.jpg', 'ZQ-Caption3'] },
  orderProbe: 'videos',
};

// ------------------------------------------------------------------ Cultural
const culturalIds = await imp('cultural/ids.ts');
const culturalSections = await imp('cultural/sections.ts');
const culturalData = await imp('cultural/kit/data.ts');
const culturalInt = await imp('cultural/kit/integration.ts');
const isSociety = (id: string) => (culturalIds.CULTURAL_IDS_BY_CATEGORY.cultural_society as string[]).includes(id);

const CULTURAL: EngineSpec = {
  name: 'cultural',
  ids: culturalIds.ALL_CULTURAL_IDS as string[],
  file: (id) => `cultural/designs/${isSociety(id) ? 'association' : 'puja'}/${pascal(id)}.tsx`,
  fixture: (id) => culturalSentinel(isSociety(id) ? 'cultural_society' : 'puja_committee'),
  groups: culturalInt.CULTURAL_GROUPS,
  privateMark: CULTURAL_PRIVATE,
  minimal: () => ({
    requirements: { organizationName: 'Minimal Samiti', contactEmail: 'hello@minimal.example' },
    culturalData: {
      schemaVersion: '1.0', websiteType: 'cultural_society',
      organization: { name: 'Minimal Samiti', type: 'cultural_society', description: '', headquarters: '', city: '', state: '', country: '', contactPerson: '', contactEmail: 'hello@minimal.example', contactPhone: '' },
      branding: { primaryColor: '', accentColor: '', typographyStyle: 'modern' }, leadership: [], activities: [], events: [], gallery: [], sponsors: [], news: [], dataAvailability: {},
    },
    website: {},
  }),
  // The stored logo and cover are design artwork inputs; YouTube links are rendered as embeds (checked separately below); a photo's
  // category is the filter tag designs group photos by; committee members' personal contact details are private (checked below).
  skip: /primaryLogoUrl|coverImageUrl|youtubeUrls|youtubePlaylistUrls|gallery\[\d+\]\.category|leadership\[\d+\]\.(email|phone)/,
  blocks: (props) => culturalInt.culturalBlocks(culturalData.normalizeCultural(props, { ignoreLayout: true })),
  nativeOf: (id) => culturalSections.CULTURAL_NATIVE[id] || {},
  more: culturalInt.CULTURAL_MORE,
  head: SPORTS.head,
  withContent: (props, extra) => ({ ...props, website: { ...props.website, ...extra } }),
  hideProbe: { group: 'gallery', tokens: ['https://zq.example/zq-photo1.jpg', 'ZQ-Caption3'] },
  orderProbe: 'nativeNames',
};

// ------------------------------------------------------------------ Portfolio
const portfolioRegistry = await imp('portfolio/registry.ts');
const portfolioSections = await imp('portfolio/sections.ts');
const portfolioData = await imp('portfolio/kit/data.ts');
const portfolioInt = await imp('portfolio/kit/integration.ts');
const PF_COMPONENT: Record<string, string> = { 'data-ai-lab': 'DataAILab', 'editorial-ux': 'EditorialUX' };

const PORTFOLIO: EngineSpec = {
  name: 'portfolio',
  ids: portfolioRegistry.PORTFOLIO_TEMPLATE_IDS as string[],
  component: (id) => PF_COMPONENT[id] || pascal(id),
  file: (id) => `portfolio/designs/${PF_COMPONENT[id] || pascal(id)}.tsx`,
  fixture: () => portfolioSentinel(),
  groups: portfolioInt.PORTFOLIO_GROUPS,
  alsoExpect: (fx) => leaves(fx.website.galleryPhotos, 'website.galleryPhotos'),
  minimal: () => ({
    requirements: { organizationName: 'Minimal Person', contactEmail: 'hello@minimal.example' },
    portfolioData: { schemaVersion: '1.0', archetype: 'developer', identity: { fullName: 'Minimal Person' }, skills: [], projects: [], experience: [] },
    website: {}, activePage: 'home', onNavigate: () => {},
  }),
  // The portrait and cover are design artwork inputs; YouTube, Drive and Vimeo links are rendered as embeds (checked separately
  // below); a photo's category is the filter tag designs group photos by.
  skip: /profilePhotoUrl|heroCoverUrl|youtubeUrls|youtubePlaylistUrls|googleDriveVideoUrls\[[01]\]|galleryPhotos\[\d+\]\.category/,
  blocks: (props) => portfolioInt.portfolioBlocks(portfolioData.normalizePortfolio(props, { ignoreLayout: true })),
  nativeOf: (id) => portfolioSections.PORTFOLIO_NATIVE[id] || {},
  more: portfolioInt.PORTFOLIO_MORE,
  head: SPORTS.head,
  withContent: (props, extra) => ({ ...props, website: { ...props.website, ...extra } }),
  hideProbe: { group: 'gallery', tokens: ['https://zq.example/zq-photo1.jpg', 'ZQ-Caption3'] },
  orderProbe: 'profile',
};

const ENGINES = [SPORTS, CULTURAL, PORTFOLIO];

const plan = (E: EngineSpec, id: string) => {
  const fx = E.fixture(id);
  const blocks = E.blocks(fx);
  const expected = [...leaves(fx[`${E.name}Data`] ?? {}, `${E.name}Data`), ...leaves(fx.requirements, 'requirements'), ...(E.alsoExpect?.(fx) ?? [])]
    .filter(([p]) => !E.skip.test(p))
    .flatMap(([p, v]) => v.split(/\n{2,}/).map((x) => [p, x.trim()] as [string, string]));
  return { fx, blocks, expected };
};

for (const E of ENGINES) {
  const ids = only.length ? E.ids.filter((id) => only.includes(id)) : E.ids;

  test(`${E.name}: the sentinel datasets fill every content group`, () => {
    const keys = new Set(E.ids.flatMap((id) => plan(E, id).blocks.map((b) => b.key)));
    const missing = E.groups.filter((g) => !keys.has(g));
    assert.deepEqual(missing, [], 'every group is exercised');
  });

  test(`${E.name}: a 500-photo gallery renders one page of 24 and "Show more" (generated gallery)`, async () => {
    // A design whose gallery is generated (gallery not native, or the remainder past its own gallery).
    const id = E.ids.find((x) => E.nativeOf(x).gallery !== true) ?? E.ids[0];
    const big = E.withContent(E.fixture(id), {});
    const photos = Array.from({ length: 500 }, (_, i) => ({ id: `big${i}`, url: `https://zq.example/zq-big${i + 1}.jpg`, title: `ZQ-Big${i + 1}`, caption: `ZQ-Big${i + 1}`, imageUrl: `https://zq.example/zq-big${i + 1}.jpg`, category: 'Gallery' }));
    if (E.name === 'portfolio') big.website = { ...big.website, galleryPhotos: photos };
    else big[`${E.name}Data`] = { ...big[`${E.name}Data`], gallery: photos };
    if (big.website?.[`${E.name}Data`]) big.website = { ...big.website, [`${E.name}Data`]: big[`${E.name}Data`] };
    const html = render((await imp(E.file(id)))[E.component?.(id) ?? pascal(id)], big);
    const shown = new Set(html.match(/https:\/\/zq\.example\/zq-big\d+\.jpg/g) || []);
    const cap = E.nativeOf(id).gallery;
    const expectedShown = (typeof cap === 'number' ? cap : 0) + 24;
    assert.ok(shown.size >= 24 && shown.size <= expectedShown, `${id}: ${shown.size} photos in the first render (expected at most ${expectedShown})`);
    assert.ok(!html.includes('zq-big500.jpg'), `${id}: the last photo waits behind "Show more"`);
    assert.ok(/data-dv-more=""[^>]*>\s*Show more \(\d+\)/.test(html) || /Show more \(<!-- -->\d+<!-- -->\)|Show more \(\d+\)/.test(html), `${id}: "Show more" button`);
  });

  for (const id of ids) {
    const { fx, blocks, expected } = plan(E, id);
    test(`${E.name} / ${id}: every client value reaches the page; native declaration verified; each group exactly once`, async () => {
      const mod = await imp(E.file(id));
      const name = E.component?.(id) ?? pascal(id);
      const C = mod[name];
      assert.equal(typeof C, 'function', `${E.file(id)} exports ${name}`);

      // 1. Native declaration = what the design really renders (generated sections off).
      native.supplementSwitch.enabled = false;
      let nativeHtml: string;
      try { nativeHtml = render(C, fx); } finally { native.supplementSwitch.enabled = true; }
      assert.deepEqual(measure(nativeHtml, blocks), { ...E.nativeOf(id) }, `${id}: sections.ts must match what the design renders`);

      // 2. Full render: every value present.
      const html = render(C, fx);
      const missing = expected.filter(([, v]) => !html.includes(esc(v)));
      assert.deepEqual(missing, [], `${id}: client data missing from the page`);
      for (const v of ['zqvid000001', 'PLzqplaylist1', 'zqvid000002', ...(E.name === 'portfolio' ? ['zqvid00000000000000000003', 'player.vimeo.com/video/123456789'] : [])]) assert.ok(html.includes(v), `${id}: video ${v} embedded`);
      assert.ok(html.includes('videoseries?list=PLzqplaylist1'), `${id}: playlist embedded as a playlist`);
      if (E.privateMark) assert.ok(!html.includes(E.privateMark), `${id}: private contact details must not be rendered`);

      // 3. Each non-native group (and each remainder) is generated exactly once; native groups are not generated.
      const spec = E.nativeOf(id);
      const { blocks: planned, native: nativeKeys } = native.applyNative(blocks, spec, E.more);
      const sup = attr(html, 'data-dv-supplement');
      for (const b of planned) {
        const n = sup.filter((k) => k === b.key).length;
        assert.equal(n, nativeKeys.includes(b.key) ? 0 : 1, `${id}: group "${b.key}" generated ${n} times`);
      }
      assert.equal(new Set(sup).size, sup.length, `${id}: no duplicate generated sections`);

      // 4. Generated sections carry the design's own heading font.
      const head = E.head(id, (await import('node:fs')).readFileSync(path.join(T, E.file(id)), 'utf8'));
      assert.ok(head, `${id}: heading font found in the design`);
      if (sup.length) assert.ok(html.includes(`--dv-head:${esc(head!)}`), `${id}: generated sections use the design's heading font ${head}`);

      // 5. The Content Manager's render check finds every planned group on this page (native sections by their own content,
      //    generated ones by their marker): no false "rendering failure" for a hand-built design.
      const checked = completeness.checkRendered(completeness.renderPlan(planned, nativeKeys, { hidden: [], order: [] }), staticRoot(html), planned);
      assert.deepEqual(checked.groups.filter((g: { state: string }) => g.state === 'failed').map((g: { key: string }) => g.key), [], `${id}: render check`);
    });

    test(`${E.name} / ${id}: minimal data, hidden groups, order and custom sections`, async () => {
      const C = (await imp(E.file(id)))[E.component?.(id) ?? pascal(id)];

      // Minimal data: nothing generated, nothing invented.
      const min = render(C, E.minimal());
      assert.deepEqual(attr(min, 'data-dv-supplement'), [], `${id}: minimal data generates no sections`);
      assert.ok(!/ZQ-/.test(min), `${id}: no sentinel text`);

      // Hiding a group removes it everywhere; the data stays in the props.
      const props = E.withContent(fx, { contentLayout: { hidden: [E.hideProbe.group], order: [] } });
      const hidden = render(C, props);
      for (const t of E.hideProbe.tokens) assert.ok(!hidden.includes(t), `${id}: hidden ${E.hideProbe.group} still shows ${t}`);
      assert.ok(JSON.stringify(props).includes(E.hideProbe.tokens[0]), `${id}: hiding never deletes data`);

      // Generated sections follow the Admin's order; custom sections are escaped and unsafe links dropped.
      const ordered = render(C, E.withContent(fx, {
        contentLayout: { hidden: [], order: ['custom-zq-extra', E.orderProbe] },
        customSections: [{ id: 'zq-extra', title: 'ZQ-CustomTitle', body: 'ZQ-CustomBody <script>alert(1)</script>', links: [{ label: 'Bad', url: 'javascript:alert(1)' }, { label: 'ZQ-Good', url: 'https://zq.example/zq-good' }] }],
      }));
      const order = attr(ordered, 'data-dv-supplement');
      assert.deepEqual(order.slice(0, 2), ['custom-zq-extra', E.orderProbe], `${id}: generated order follows the layout`);
      assert.ok(ordered.includes('ZQ-CustomBody &lt;script&gt;'), `${id}: custom text escaped`);
      assert.ok(!ordered.includes('javascript:alert'), `${id}: unsafe link dropped`);
      assert.ok(ordered.includes('https://zq.example/zq-good'), `${id}: safe link kept`);
    });
  }
}
