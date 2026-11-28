/**
 * Shared content-integration modules: section visibility/order (`layout.ts`), custom sections (`custom.ts`), the client-side
 * completeness plan (`completeness.ts`) and gallery paging, plus their effect on real Event and NGO designs.
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CLIENT = path.resolve(here, '../../../client');
const req = createRequire(path.join(CLIENT, 'package.json'));
const React = req('react') as typeof import('react');
const { renderToStaticMarkup } = req('react-dom/server') as typeof import('react-dom/server');
const T = path.join(CLIENT, 'src/templates');
const imp = (p: string) => import(pathToFileURL(path.join(T, p)).href);

const layout = await imp('shared/integration/layout.ts');
const custom = await imp('shared/integration/custom.ts');
const completeness = await imp('shared/integration/completeness.ts');
const coverage = await imp('shared/integration/coverage.ts');
const blocks = await imp('shared/integration/blocks.tsx');
const eventReg = await imp('event/registry.ts');
const ngoReg = await imp('ngo/registry.ts');
const eventData = await imp('event/kit/data.ts');
const eventInt = await imp('event/kit/integration.ts');
const eventSections = await imp('event/sections.ts');

const markers = (html: string, attr: 'data-dv-section' | 'data-dv-supplement') => [...html.matchAll(new RegExp(`${attr}="([^"]+)"`, 'g'))].map((m) => m[1]);
const all = (html: string) => [...markers(html, 'data-dv-section'), ...markers(html, 'data-dv-supplement')];

async function renderEvent(id: string, extra: Record<string, unknown> = {}) {
  const t = eventReg.getEventTemplateById(id);
  const demo = t.getDemoData();
  demo.eventData.speakers[0] = { ...demo.eventData.speakers[0], bio: 'ZQ speaker biography only the speakers group shows' };
  demo.website = { ...demo.website, eventData: demo.eventData };
  const mod = await import(pathToFileURL(path.join(T, 'event/designs', ({ conference_seminar: 'conference', launch_reveal: 'launch' } as Record<string, string>)[t.category], `${id.split('-').map((p: string) => p[0].toUpperCase() + p.slice(1)).join('')}.tsx`)).href);
  const C = Object.values(mod)[0] as React.ComponentType<Record<string, unknown>>;
  const props = { templateId: id, ...demo, website: { ...demo.website, ...extra }, activePage: '/', onNavigate: () => undefined };
  return { html: renderToStaticMarkup(React.createElement(C, props)), props };
}

describe('layout.ts', () => {
  test('normalizeLayout keeps only well-formed, unique keys', () => {
    assert.deepEqual(layout.normalizeLayout({ hidden: ['gallery', 'gallery', '<x>', 7, 'custom-faq-2'], order: ['sponsors', ''] }), { hidden: ['gallery', 'custom-faq-2'], order: ['sponsors'] });
    assert.deepEqual(layout.normalizeLayout(null), { hidden: [], order: [] });
    assert.deepEqual(layout.normalizeLayout('x'), { hidden: [], order: [] });
  });
  test('readLayout prefers the generated website over requirements', () => {
    assert.deepEqual(layout.readLayout({ website: { contentLayout: { hidden: ['a'] } }, requirements: { contentLayout: { hidden: ['b'] } } }).hidden, ['a']);
    assert.deepEqual(layout.readLayout({ requirements: { contentLayout: { hidden: ['b'] } } }).hidden, ['b']);
  });
  test('orderBlocks: listed keys first in order, the rest keep canonical order', () => {
    const bs = ['a', 'b', 'c', 'd'].map((key) => ({ key }));
    assert.deepEqual(layout.orderBlocks(bs, ['c', 'a']).map((b: { key: string }) => b.key), ['c', 'a', 'b', 'd']);
    assert.deepEqual(layout.orderBlocks(bs, []).map((b: { key: string }) => b.key), ['a', 'b', 'c', 'd']);
  });
  test('hideGroups clears view fields and flags without touching the original', () => {
    const v = { has: { gallery: true, venue: true }, gallery: [{ url: 'x' }], wedding: { hotels: [1], registry: [2] } };
    const h = layout.hideGroups(v, { hidden: ['gallery', 'hotels'], order: [] }, { gallery: { has: ['gallery'], clear: ['gallery'] }, hotels: { clear: ['wedding.hotels'] } });
    assert.equal(h.has.gallery, false);
    assert.deepEqual(h.gallery, []);
    assert.deepEqual(h.wedding, { hotels: [], registry: [2] });
    assert.equal(v.has.gallery, true, 'source view unchanged');
    assert.equal(v.gallery.length, 1);
  });
});

describe('custom.ts', () => {
  test('keeps titled sections, drops unsafe links and images, makes ids unique', () => {
    const out = custom.normalizeCustomSections([
      { title: 'Our Partners Day', body: 'One.\n\nTwo.', links: [{ label: 'Bad', url: 'javascript:alert(1)' }, { label: 'Site', url: 'https://ok.example/' }], images: ['data:image/png;base64,xx', 'https://img.example/a.jpg'] },
      { title: 'Our Partners Day', body: 'Again' },
      { title: '', body: '' },
      'nonsense',
    ]);
    assert.equal(out.length, 2);
    assert.equal(out[0].id, 'our-partners-day');
    assert.notEqual(out[1].id, out[0].id);
    assert.deepEqual(out[0].links, [{ label: 'Site', url: 'https://ok.example/' }]);
    assert.deepEqual(out[0].images, ['https://img.example/a.jpg']);
  });
  test('blocks: prose with paragraphs, photos and links; pictures-only becomes a gallery', () => {
    const [a, b] = custom.customBlocks([
      { id: 'a', title: 'A', body: 'P1\n\nP2', images: ['https://i.example/1.jpg'], links: [{ label: 'L', url: 'https://l.example/' }] },
      { id: 'b', title: 'B', body: '', images: ['https://i.example/2.jpg'] },
    ]);
    assert.equal(a.kind, 'prose');
    assert.equal(a.key, 'custom-a');
    assert.deepEqual(a.paragraphs, ['P1', 'P2']);
    assert.equal(a.photos.length, 1);
    assert.equal(b.kind, 'gallery');
  });
});

describe('coverage and completeness', () => {
  const bs = [{ key: 'about' }, { key: 'gallery' }, { key: 'sponsors' }, { key: 'custom-x' }] as Array<{ key: string; label?: string }>;
  test('coverageReport separates native, generated and hidden', () => {
    const r = coverage.coverageReport(bs, ['about', 'gallery', 'faqs'], { hidden: ['gallery', 'custom-x'], order: [] });
    assert.deepEqual(r, { native: ['about'], injected: ['sponsors'], empty: ['faqs'], hidden: ['gallery', 'custom-x'] });
  });
  test('renderPlan + checkRendered flag a group missing from the page as a rendering failure', () => {
    const plan = completeness.renderPlan(bs.map((b) => ({ ...b, label: b.key })), ['about', 'faqs'], { hidden: ['gallery'], order: [] });
    assert.deepEqual(plan.groups.map((g: { key: string; state: string }) => `${g.key}:${g.state}`), ['about:native', 'gallery:hidden', 'sponsors:generated', 'custom-x:generated']);
    assert.deepEqual(plan.emptyNative, ['faqs']);
    const fakeRoot = { querySelectorAll: () => [{ getAttribute: (a: string) => (a === 'data-dv-section' ? 'about' : null) }, { getAttribute: (a: string) => (a === 'data-dv-supplement' ? 'sponsors' : null) }] };
    const checked = completeness.checkRendered(plan, fakeRoot);
    assert.deepEqual(checked.groups.map((g: { key: string; state: string }) => `${g.key}:${g.state}`), ['about:native', 'gallery:hidden', 'sponsors:generated', 'custom-x:failed']);
  });
});

describe('render check without markers (hand-built designs)', () => {
  test('a native section is confirmed by its own content; missing content is a rendering failure', () => {
    const blocksIn = [
      { kind: 'cards', key: 'sponsors', label: 'Sponsors', items: [{ title: 'Alpha Mills' }] },
      { kind: 'gallery', key: 'gallery', label: 'Gallery', items: [{ url: 'https://img.example/a.jpg?w=1&h=2', caption: '' }] },
      { kind: 'prose', key: 'about', label: 'About', paragraphs: ['We   run a  weekly club.'] },
    ];
    const plan = completeness.renderPlan(blocksIn, ['sponsors', 'gallery', 'about'], { hidden: [], order: [] });
    const root = (text: string, html: string) => ({ querySelectorAll: () => [], textContent: text, innerHTML: html });
    const ok = completeness.checkRendered(plan, root('Our sponsors Alpha Mills. We run a weekly club.', '<img src="https://img.example/a.jpg?w=1&amp;h=2">'), blocksIn);
    assert.deepEqual(ok.groups.map((g: { state: string }) => g.state), ['native', 'native', 'native']);
    const bad = completeness.checkRendered(plan, root('We run a weekly club.', '<p></p>'), blocksIn);
    assert.deepEqual(bad.groups.map((g: { key: string; state: string }) => `${g.key}:${g.state}`), ['sponsors:failed', 'gallery:failed', 'about:native']);
  });
});

describe('gallery paging (large Drive folders)', () => {
  test(`renders ${'the first page'} and a Show more button; every picture stays reachable`, () => {
    const items = Array.from({ length: 500 }, (_, i) => ({ url: `https://img.example/${i}.jpg`, caption: `Photo ${i}` }));
    const theme = { head: 'A', body: 'B', bg: '#ffffff', fg: '#111111', primary: '#123456', accent: '#654321', surface: '#eeeeee' };
    const sup = blocks.buildSupplements([{ kind: 'gallery', key: 'gallery', label: 'Gallery', items }], [], theme, 'tt');
    const html = renderToStaticMarkup(React.createElement(React.Fragment, null, sup.node));
    assert.equal((html.match(/<img /g) || []).length, blocks.GALLERY_PAGE);
    assert.match(html, /data-dv-more=""[^>]*>Show more \(476\)/);
  });
});

describe('layout and custom sections on real designs', () => {
  test('Event: a hidden group disappears from sections, nav and hero; data stays in the props', async () => {
    const base = await renderEvent('summit-keynote');
    assert.ok(all(base.html).includes('speakers'), 'speakers shown by default');
    const hidden = await renderEvent('summit-keynote', { contentLayout: { hidden: ['speakers', 'sponsors'], order: [] } });
    assert.ok(!all(hidden.html).includes('speakers') && !all(hidden.html).includes('sponsors'));
    // The programme may still name who speaks; what only the speakers group carries (the bio) must be gone everywhere.
    const bio = (hidden.props.eventData as { speakers: Array<{ bio?: string }> }).speakers.find((sp) => sp.bio)?.bio || '';
    const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;');
    assert.ok(bio && base.html.includes(esc(bio)));
    assert.ok(!hidden.html.includes(esc(bio)), 'a hidden speaker bio appears nowhere on the page (hero included)');
    assert.ok((hidden.props.eventData as { speakers: unknown[] }).speakers.length > 0, 'stored data untouched');
  });

  test('Event: custom sections render as generated sections, ordered by the layout, escaped', async () => {
    const customSections = [
      { id: 'press', title: 'Press kit <b>', body: 'Logos and photos for media.' },
      { id: 'parking', title: 'Parking', body: 'Level 2 only.', links: [{ label: 'Map', url: 'javascript:alert(1)' }] },
    ];
    const { html } = await renderEvent('summit-keynote', { customSections, contentLayout: { hidden: [], order: ['custom-parking', 'custom-press'] } });
    const sup = markers(html, 'data-dv-supplement');
    assert.ok(sup.includes('custom-press') && sup.includes('custom-parking'));
    assert.ok(sup.indexOf('custom-parking') < sup.indexOf('custom-press'), 'generated sections follow the layout order');
    assert.ok(html.includes('Press kit &lt;b&gt;'));
    assert.ok(!/javascript:/i.test(html));
  });

  test('Event (block-driven designs): native sections can be reordered too', async () => {
    const native = eventSections.EVENT_SECTIONS['summit-keynote'].map(([g]: [string]) => g);
    const { html } = await renderEvent('summit-keynote', { contentLayout: { hidden: [], order: [native[2], native[0]] } });
    const order = markers(html, 'data-dv-section');
    assert.deepEqual(order.slice(0, 2), [native[2], native[0]]);
  });

  test('NGO demo renders with layout and custom section', async () => {
    const t = ngoReg.getNgoTemplateById('village-voices');
    const demo = t.getDemoData();
    const mod = await import(pathToFileURL(path.join(T, 'ngo/designs/grassroots/VillageVoices.tsx')).href);
    const html = renderToStaticMarkup(React.createElement(mod.VillageVoices, { templateId: t.id, ...demo, website: { ...demo.website, customSections: [{ id: 'x', title: 'Annual fair', body: 'Every March.' }], contentLayout: { hidden: ['gallery'], order: [] } } }));
    assert.ok(markers(html, 'data-dv-supplement').includes('custom-x'));
    assert.ok(!all(html).includes('gallery'));
  });

  test('normalizeEvent itself never applies the layout (the Content Manager needs every group with data)', () => {
    const t = eventReg.getEventTemplateById('summit-keynote');
    const demo = t.getDemoData();
    const v = eventData.normalizeEvent({ ...demo, website: { ...demo.website, contentLayout: { hidden: ['speakers'] } } });
    assert.ok(v.speakers.length > 0);
    assert.ok(eventInt.eventBlocks(v).some((b: { key: string }) => b.key === 'speakers'));
  });
});
