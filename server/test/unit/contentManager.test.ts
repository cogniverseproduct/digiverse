/**
 * Content Manager and intake support for universal content:
 *  - every intake turns "Anything else to show?" entries into validated custom sections (plain text, http(s) only);
 *  - the Content Manager's engine adapter reports the same native/generated split the designs render, offers the right item
 *    shapes without inventing values, and sends only changed groups.
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { sportsSentinel } from './fixtures/sportsSentinel.ts';
import { portfolioSentinel } from './fixtures/portfolioSentinel.ts';

import * as cultural from '../../../client/src/components/admin/cultural-intake/model.ts';
import * as sports from '../../../client/src/components/admin/sports-intake/model.ts';
import * as event from '../../../client/src/components/admin/event-intake/model.ts';
import * as ngo from '../../../client/src/components/admin/ngo-intake/model.ts';
import * as portfolio from '../../../client/src/components/admin/portfolio-intake/model.ts';
import { entriesToCustomSections } from '../../../client/src/components/admin/wizard/customSectionsIntake.ts';
import {
  coverageFor, engineShape, blankOf, pruneEmpty, changedGroups, contentEngineOf, storedEngineData, PAYMENT_KEY,
} from '../../../client/src/components/admin/content/engineContent.ts';
import { SPORTS_NATIVE } from '../../../client/src/templates/sports/sections.ts';
import { PORTFOLIO_NATIVE } from '../../../client/src/templates/portfolio/sections.ts';
import { SPORTS_TEMPLATES } from '../../../client/src/templates/sports/registry.ts';
import { CULTURAL_TEMPLATES } from '../../../client/src/templates/cultural/registry.ts';
import { EVENT_TEMPLATES } from '../../../client/src/templates/event/registry.ts';
import { NGO_TEMPLATES } from '../../../client/src/templates/ngo/registry.ts';
import { PORTFOLIO_TEMPLATES } from '../../../client/src/templates/portfolio/registry.ts';

const meta = (t: { id: string; name: string; version?: string }) => ({ templateId: t.id, templateVersion: t.version || '1.0.0', templateName: t.name, selectedAt: '2026-11-27T00:00:00.000Z', designTokens: {} }) as never;
const first = <T,>(x: Record<string, T> | T[]): T => (Array.isArray(x) ? x[0] : Object.values(x)[0]);

const ENTRY = { id: 'custom_1', title: 'Scholarships', body: 'Two awards a year.\n\nApply by March.', images: 'https://img.example/s.jpg\njavascript:alert(1)', links: 'Rules | https://club.example/rules\nBad | javascript:alert(1)' };
const EXPECT = [{ id: 'scholarships', title: 'Scholarships', body: 'Two awards a year.\n\nApply by March.', images: ['https://img.example/s.jpg'], links: [{ label: 'Rules', url: 'https://club.example/rules' }] }];

describe('intakes: "Anything else to show?" becomes custom sections', () => {
  test('the shared converter keeps text and safe links only', () => {
    assert.deepEqual(entriesToCustomSections([ENTRY]), EXPECT);
    assert.deepEqual(entriesToCustomSections([{ id: 'x', title: '', body: '', images: '', links: '' }]), [], 'an empty entry is dropped');
  });

  const cases: Array<[string, () => { lists?: Record<string, unknown[]>; customSections?: unknown }, (f: any) => any]> = [
    ['cultural', () => cultural.emptyForm(meta(first(CULTURAL_TEMPLATES as never))), (f) => cultural.buildRequirements(f, 'cultural_society')],
    ['sports', () => sports.emptyForm(meta(first(SPORTS_TEMPLATES as never))), (f) => sports.buildRequirements(f, 'sports_club')],
    ['event', () => event.emptyForm('conference_seminar' as never, meta(EVENT_TEMPLATES[0])), (f) => event.buildRequirements(f)],
    ['ngo', () => ngo.emptyForm(meta(NGO_TEMPLATES[0])), (f) => ngo.buildRequirements(f, NGO_TEMPLATES[0].archetype)],
  ];
  for (const [name, empty, build] of cases) {
    test(`${name}: custom entries reach the requirements; none means no key`, () => {
      const f = empty() as { lists: Record<string, unknown[]> };
      assert.ok(Array.isArray(f.lists.custom), `${name}: the form has a custom list`);
      assert.equal('customSections' in build(f), false);
      f.lists.custom = [ENTRY];
      assert.deepEqual(build(f).customSections, EXPECT);
    });
  }
  test('portfolio: custom sections from the review step', () => {
    const f = portfolio.emptyForm(meta(first(PORTFOLIO_TEMPLATES as never)));
    f.fullName = 'Asha'; f.email = 'asha@site.example';
    assert.equal('customSections' in portfolio.buildRequirements(f, 'developer'), false);
    f.customSections = [{ id: 'section-1', title: 'Talks', body: 'Spoke at two meetups.', links: [{ label: 'Slides', url: 'https://slides.example/a' }, { label: 'x', url: 'javascript:1' }] }];
    assert.deepEqual(portfolio.buildRequirements(f, 'developer').customSections, [{ id: 'section-1', title: 'Talks', body: 'Spoke at two meetups.', links: [{ label: 'Slides', url: 'https://slides.example/a' }] }]);
  });
});

describe('Content Manager engine adapter', () => {
  test('coverage matches the design declaration (Sports, Portfolio) and lists every group with data', () => {
    for (const id of Object.keys(SPORTS_NATIVE).slice(0, 4)) {
      const fx = sportsSentinel() as any;
      const c = coverageFor('sports', fx.requirements, { ...fx.website, selectedTemplate: { templateId: id } });
      assert.ok(c, `${id}: coverage`);
      assert.equal(c!.templateId, id);
      assert.deepEqual(c!.native, Object.keys(SPORTS_NATIVE[id as keyof typeof SPORTS_NATIVE]));
      assert.ok(c!.available.length >= 15, `${id}: groups with data`);
    }
    const pf = portfolioSentinel() as any;
    for (const id of Object.keys(PORTFOLIO_NATIVE)) {
      const c = coverageFor('portfolio', { ...pf.requirements, selectedTemplate: { templateId: id } }, { ...pf.website, selectedTemplate: { templateId: id } });
      assert.ok(c, `${id}: coverage`);
      assert.deepEqual(c!.native, Object.keys(PORTFOLIO_NATIVE[id as keyof typeof PORTFOLIO_NATIVE]), id);
      assert.ok(c!.available.some((b) => b.key === 'publications'), `${id}: publications listed`);
    }
  });

  test('hidden groups stay listed (so they can be shown again)', () => {
    const fx = sportsSentinel() as any;
    const site = { ...fx.website, selectedTemplate: { templateId: Object.keys(SPORTS_NATIVE)[0] }, contentLayout: { hidden: ['gallery', 'sponsors'], order: [] } };
    const keys = coverageFor('sports', fx.requirements, site)!.available.map((b) => b.key);
    assert.ok(keys.includes('gallery') && keys.includes('sponsors'));
  });

  test('item shapes come from the library structure; new items start blank (nothing invented)', () => {
    for (const engine of ['sports', 'cultural', 'portfolio', 'event', 'ngo'] as const) {
      const shape = engineShape(engine);
      assert.ok(Object.keys(shape).length > 5, `${engine}: shape has groups`);
      const strings: string[] = [];
      const walk = (v: unknown, k = ''): void => {
        if (typeof v === 'string') { if (k !== 'id' && v) strings.push(`${k}=${v}`); }
        else if (Array.isArray(v)) v.forEach((x) => walk(x, k));
        else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, x]) => walk(x, kk));
      };
      walk(blankOf(shape));
      assert.deepEqual(strings, [], `${engine}: a blank item has no sample text`);
    }
    const ev = engineShape('event') as Record<string, unknown>;
    assert.ok(Array.isArray(ev.speakers) && typeof (ev.speakers as unknown[])[0] === 'object', 'event speakers item shape');
  });

  test('only changed groups are sent; payment keys are recognised for library NGO / Event sites', () => {
    const before = { programs: [{ id: 'a', title: 'A' }], faqs: [] as unknown[], profile: { name: 'X' } };
    const after = pruneEmpty({ ...before, programs: [{ id: 'a', title: 'A2' }], profile: { name: 'X', tagline: undefined } }) as Record<string, unknown>;
    assert.deepEqual(changedGroups(before, after), ['programs']);
    for (const k of ['bankName', 'upiId', 'ifscCode', 'panNumber', 'accountNumber', 'directTransferDetails', 'donationTiers', 'outboundDonationUrl', 'donationModel']) assert.ok(PAYMENT_KEY.test(k), k);
    for (const k of ['causes', 'supportInfo', 'headline', 'programs']) assert.ok(!PAYMENT_KEY.test(k), k);
  });

  test('engine detection and stored data source', () => {
    const fx = sportsSentinel() as any;
    const project = { id: 'p', requirements: { ...fx.requirements, category: 'sports' }, generatedWebsite: fx.website } as never;
    assert.equal(contentEngineOf(project), 'sports');
    assert.ok(Object.keys(storedEngineData(project, 'sports')).length > 3);
  });
});
