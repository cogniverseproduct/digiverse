import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { NGO_TEMPLATES, getNgoTemplateById, getNgoTemplatesByArchetype } from '../../../client/src/templates/ngo/registry.ts';
import {
  ALL_NGO_TEMPLATE_IDS, NGO_ARCHETYPE_IDS, NGO_TEMPLATE_IDS_BY_ARCHETYPE, LEGACY_NGO_LIBRARY_IDS, DEFAULT_NGO_TEMPLATE_ID,
  isNgoTemplateIdLite, archetypeOfNgoTemplate, resolveNgoTemplateId
} from '../../../client/src/templates/ngo/ids.ts';
import { NGO_SECTIONS } from '../../../client/src/templates/ngo/sections.ts';
import { NGO_GROUPS } from '../../../client/src/templates/ngo/kit/integration.ts';
import { normalizeNgo } from '../../../client/src/templates/ngo/kit/data.ts';
import { getNgoDemoData, getMinimalNgoData } from '../../../client/src/templates/ngo/demos/demoData.ts';
import { STEPS, emptyForm, buildRequirements, validateStep, validateAll, pruneBlank, mergeDraft } from '../../../client/src/components/admin/ngo-intake/model.ts';
import {
  NGO_TEMPLATE_IDS_BY_ARCHETYPE as SERVER_IDS, ALL_NGO_TEMPLATE_IDS as SERVER_ALL, RETIRED_NGO_LIBRARY_IDS as SERVER_RETIRED, validateNgoFields, ngoArchetypeForTemplate,
  isNgoLibraryTemplate, isNgoReqs, isLegacyNgoTemplate, resolveNgoTemplateId as serverResolve, usesNgoLibraryTemplate
} from '../../src/services/ngoCatalog.js';
import { sanitizeWebsiteForPublic } from '../../src/services/publicSiteSanitizer.js';
import { normalizeNGODataStrict } from '../../src/services/aiGenerator.js';
import {
  FORBIDDEN_NAME, HEX, assertDesignMatchesTokens, assertDistinct, assertFictionalDemo, assertPreviewImage, clientRoot, pascal, readDesign
} from '../helpers/designLibrary.ts';

const PAYMENT = /\b(pan\s*number|ifsc|upi|account\s*number|80g|razorpay|stripe|paypal|checkout)\b/i;
const FOLDER = { grassroots_ngo: 'grassroots', institutional_foundation: 'institutional', cause_charity: 'cause' } as const;
/** Content each archetype's designs must render with their own components (everything else may be generated in their style). */
const SIGNATURE: Record<(typeof NGO_ARCHETYPE_IDS)[number], string[][]> = {
  grassroots_ngo: [['programs'], ['volunteer', 'stories', 'stats', 'updates']],
  institutional_foundation: [['programs', 'updates'], ['reports', 'legal']],
  cause_charity: [['programs', 'causes', 'centres'], ['stats', 'updates', 'stories']]
};
const metaFor = (id: string) => {
  const t = getNgoTemplateById(id)!;
  return { templateId: t.id, templateVersion: t.version, templateName: t.name, websiteCategory: t.archetype, selectedAt: new Date().toISOString(), designTokens: {} } as never;
};

describe('NGO template library: registry and catalog', () => {
  test('the three archetypes each have eight designs, and registry, ids and server catalog agree exactly', () => {
    assert.deepEqual([...NGO_ARCHETYPE_IDS], ['grassroots_ngo', 'institutional_foundation', 'cause_charity']);
    assert.equal(ALL_NGO_TEMPLATE_IDS.length, 24);
    assert.deepEqual([...NGO_TEMPLATES.map((t) => t.id)].sort(), [...ALL_NGO_TEMPLATE_IDS].sort());
    assert.deepEqual([...SERVER_ALL].sort(), [...ALL_NGO_TEMPLATE_IDS].sort());
    for (const a of NGO_ARCHETYPE_IDS) {
      assert.equal(NGO_TEMPLATE_IDS_BY_ARCHETYPE[a].length, 8, `${a} has eight designs`);
      assert.deepEqual([...SERVER_IDS[a]], [...NGO_TEMPLATE_IDS_BY_ARCHETYPE[a]], `server ids for ${a}`);
      assert.deepEqual(getNgoTemplatesByArchetype(a).map((t) => t.id).sort(), [...NGO_TEMPLATE_IDS_BY_ARCHETYPE[a]].sort(), `registry for ${a}`);
      assert.equal(DEFAULT_NGO_TEMPLATE_ID[a], NGO_TEMPLATE_IDS_BY_ARCHETYPE[a][0]);
    }
  });

  test('ids are unique kebab-case and disjoint from the other engines', async () => {
    assert.equal(new Set(ALL_NGO_TEMPLATE_IDS).size, ALL_NGO_TEMPLATE_IDS.length);
    const { ALL_EVENT_TEMPLATE_IDS } = await import('../../../client/src/templates/event/ids.ts') as { ALL_EVENT_TEMPLATE_IDS: string[] };
    const { ALL_CULTURAL_IDS } = await import('../../../client/src/templates/cultural/ids.ts') as { ALL_CULTURAL_IDS: string[] };
    const { ALL_SPORTS_IDS } = await import('../../../client/src/templates/sports/ids.ts').catch(() => ({ ALL_SPORTS_IDS: [] as string[] })) as { ALL_SPORTS_IDS?: string[] };
    const others = new Set([...ALL_EVENT_TEMPLATE_IDS, ...ALL_CULTURAL_IDS, ...(ALL_SPORTS_IDS || [])]);
    for (const id of [...ALL_NGO_TEMPLATE_IDS, ...Object.keys(LEGACY_NGO_LIBRARY_IDS)]) {
      assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(!others.has(id), `${id} collides with another engine`);
      assert.ok(isNgoTemplateIdLite(id));
      assert.equal(archetypeOfNgoTemplate(id), ngoArchetypeForTemplate(id));
      assert.ok(isNgoLibraryTemplate(id));
    }
  });

  test('retired first-library ids map to a real design of the same archetype, identically on client and server; ngo_* cards are untouched', () => {
    assert.deepEqual({ ...SERVER_RETIRED }, { ...LEGACY_NGO_LIBRARY_IDS });
    const formerArchetype: Record<string, string> = { 'grassroots-folder-tabs': 'grassroots_ngo', 'grassroots-kilnfield': 'grassroots_ngo', 'cause-open-rivers': 'cause_charity' };
    assert.deepEqual(Object.keys(LEGACY_NGO_LIBRARY_IDS).sort(), Object.keys(formerArchetype).sort());
    for (const [old, now] of Object.entries(LEGACY_NGO_LIBRARY_IDS)) {
      assert.ok((ALL_NGO_TEMPLATE_IDS as readonly string[]).includes(now), `${old} maps to a current design`);
      assert.equal(resolveNgoTemplateId(old), now);
      assert.equal(serverResolve(old), now);
      assert.equal(archetypeOfNgoTemplate(old), formerArchetype[old], `${old} stays in its archetype`);
      assert.equal(getNgoTemplateById(old)?.id, now, 'the registry resolves a stored retired id');
      assert.ok(usesNgoLibraryTemplate({ selectedTemplate: { templateId: old } } as never), `${old} keeps the strict library path (and payment stripping)`);
      assert.equal(validateNgoFields({ ngoArchetype: formerArchetype[old], selectedTemplate: { templateId: old } } as never, 'ngo_social'), null);
    }
    for (const legacy of ['ngo_impact', 'ngo_grassroots', 'ngo_charity']) {
      assert.ok(isLegacyNgoTemplate(legacy));
      assert.equal(resolveNgoTemplateId(legacy), undefined, `${legacy} keeps the earlier inline renderer`);
      assert.equal(isNgoLibraryTemplate(legacy), false);
      assert.equal(validateNgoFields({ selectedTemplate: { templateId: legacy } } as never, 'ngo_social'), null);
    }
    for (const bad of ['nope', '', 'summit-keynote', 'Village-Voices']) {
      assert.equal(resolveNgoTemplateId(bad), undefined, bad);
      assert.equal(serverResolve(bad), undefined, bad);
    }
  });

  test('every template has complete metadata, a real screenshot and an original-source record', () => {
    for (const t of NGO_TEMPLATES) {
      assert.ok(t.name.length > 3 && !FORBIDDEN_NAME.test(t.name), `${t.id}: descriptive name`);
      assert.ok(t.description.length > 80 && t.tagline && t.designStyle.length > 10 && t.designDirection && t.badge, `${t.id}: copy`);
      assert.ok(!/lorem|untitled|placeholder/i.test(`${t.name} ${t.tagline} ${t.description}`), `${t.id} copy`);
      assert.ok(t.highlights.length >= 4, `${t.id}: highlights`);
      for (const k of ['primaryColor', 'accentColor', 'background', 'textColor', 'secondaryColor'] as const) assert.match(t.tokens[k], HEX, `${t.id}: ${k}`);
      assert.match(t.version, /^\d+\.\d+\.\d+$/);
      assert.equal(t.animation.reducedMotion, 'static', `${t.id}: reduced motion handled`);
      assert.equal(t.source.kind, 'original', `${t.id}: original implementation (no third-party code)`);
      assert.ok(t.source.inspiration.length > 0, `${t.id}: inspiration recorded`);
      assert.match(t.source.note, /SIL Open Font License/, `${t.id}: fonts are recorded as OFL`);
      assertPreviewImage(t.id, t.previewImage, 'ngo-templates');
    }
  });

  test('declared sections are the design’s own sections, and each archetype’s signature content is native', () => {
    for (const t of NGO_TEMPLATES) {
      assert.deepEqual(t.sections.map((s) => s.id), NGO_SECTIONS[t.id].map(([g]) => g), `${t.id}: registry sections come from sections.ts`);
      assert.equal(new Set(t.sections.map((s) => s.id)).size, t.sections.length, `${t.id}: no duplicate sections`);
      for (const anyOf of SIGNATURE[t.archetype]) {
        assert.ok(anyOf.some((g) => t.sections.some((s) => s.id === g)), `${t.id}: renders one of ${anyOf.join('/')} natively`);
      }
    }
  });

  test('each template has its own design identity: no two share a font pairing, a palette, a name or a direction', () => {
    assertDistinct(NGO_TEMPLATES);
  });

  test('Event and NGO designs never share a font pairing or a palette either', async () => {
    const { EVENT_TEMPLATES } = await import('../../../client/src/templates/event/registry.ts');
    assertDistinct([...EVENT_TEMPLATES, ...NGO_TEMPLATES]);
  });

  test('every design file exists in its archetype folder, is wired by the dispatcher and loads exactly the fonts and colours its tokens declare', () => {
    const dispatcher = fs.readFileSync(path.join(clientRoot, 'src/templates/ngo/NgoTemplateDispatcher.tsx'), 'utf8');
    for (const [a, folder] of Object.entries(FOLDER)) assert.ok(dispatcher.includes(`${a}: '${folder}'`), `dispatcher maps ${a} to ${folder}`);
    for (const t of NGO_TEMPLATES) {
      const d = readDesign('ngo', FOLDER[t.archetype], t.id);
      assertDesignMatchesTokens(t.id, d, t.tokens, pascal(t.id), /useNgoView\(props\)/);
      assert.ok(d.src.includes(`const id = '${t.id}'`) || d.src.includes(`id="${t.id}"`), `${t.id}: section ids are prefixed with its own id`);
      assert.match(d.src, /<NgoDesign\b/, `${t.id}: renders through the shared page (nav, supplements, contact, footer)`);
      // Information only: no donate buttons, payment wording or bank details in a design.
      assert.ok(!/\b(donate|donation|upi|ifsc|80g|bank|account number)\b/i.test(d.src), `${t.id}: no donation or payment wording`);
    }
    const files = fs.readdirSync(path.join(clientRoot, 'src/templates/ngo/designs'), { recursive: true }).filter((f) => String(f).endsWith('.tsx'));
    assert.equal(files.length, 24, 'one file per design, nothing left over');
  });

  test('the retired HTML-bundle engine and its files are gone; the shared code no longer references them', () => {
    for (const old of Object.keys(LEGACY_NGO_LIBRARY_IDS)) assert.ok(!fs.existsSync(path.join(clientRoot, 'public/images/ngo-templates', `${old}.jpg`)), `${old}.jpg was removed`);
    assert.ok(!fs.existsSync(path.join(clientRoot, 'public/ngo-templates')) && !fs.existsSync(path.join(clientRoot, 'src/templates/ngo/engine')));
    const live = ['src/templates/ngo/NgoLiveFrame.tsx', 'src/templates/ngo/PreviewPage.tsx', 'src/templates/ngo/NgoTemplateDispatcher.tsx', 'src/components/admin/TenantWebsiteRenderer.tsx']
      .map((f) => fs.readFileSync(path.join(clientRoot, f), 'utf8')).join('\n');
    assert.ok(!/BundleFrame|bindTemplate|ngo-templates\/|mapping\.json/.test(live), 'nothing renders through the retired engine');
  });

  test('demo content is fictional and selects its own template', () => {
    for (const t of NGO_TEMPLATES) {
      const demo = t.getDemoData();
      assertFictionalDemo(t.id, demo.ngoData);
      assert.equal(demo.requirements.selectedTemplate?.templateId, t.id, `${t.id}: demo selects itself`);
    }
  });

  test('server validator accepts exact ids and rejects unknown or cross-archetype ones', () => {
    for (const a of NGO_ARCHETYPE_IDS) for (const id of NGO_TEMPLATE_IDS_BY_ARCHETYPE[a]) {
      assert.equal(validateNgoFields({ ngoArchetype: a, selectedTemplate: { templateId: id } } as never, 'ngo_social'), null, id);
    }
    const first = NGO_TEMPLATES[0];
    const other = NGO_ARCHETYPE_IDS.find((a) => a !== first.archetype)!;
    assert.ok(validateNgoFields({ ngoArchetype: first.archetype, selectedTemplate: { templateId: 'no-such-template' } } as never, 'ngo_social'));
    assert.ok(validateNgoFields({ ngoArchetype: other, selectedTemplate: { templateId: first.id } } as never, 'ngo_social'), 'wrong archetype');
    assert.ok(validateNgoFields({ selectedTemplate: { templateId: first.id } } as never, 'ngo', other), 'wrong stored archetype');
    assert.ok(validateNgoFields({ ngoArchetype: 'space_agency' } as never, 'ngo_social'), 'unknown archetype');
    assert.equal(validateNgoFields({ selectedTemplate: { templateId: 'some-sports-template' } } as never, 'sports_club'), null, 'other engines are not judged here');
    assert.equal(isNgoReqs({ category: 'ngo_social' }), true);
    assert.equal(isNgoReqs({ organizationType: 'ngo' }), true);
    assert.equal(isNgoReqs({ category: 'event' }), false);
  });
});

describe('NGO engine: source rules and safety', () => {
  const read = (p: string) => fs.readFileSync(path.join(clientRoot, p), 'utf8');
  const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

  test('unsafe URLs typed by a client never reach the view the designs render from', () => {
    for (const a of NGO_ARCHETYPE_IDS) {
      const data: any = getNgoDemoData(a);
      data.profile = { ...data.profile, socialLinks: { instagram: 'javascript:alert(3)', facebook: 'data:text/html,<b>x</b>' }, websiteUrl: 'javascript:alert(1)' };
      (data.programs || []).forEach((p: any) => { p.imageUrl = 'javascript:alert(2)'; });
      const view = JSON.stringify(normalizeNgo({ ngoData: data, requirements: {}, isDemo: true }));
      assert.ok(!/javascript:|data:text/i.test(view), `${a}: unsafe URL survived normalisation`);
    }
  });

  test('bank, UPI and tax details never reach the view, even when stored on the project', () => {
    const data: any = getNgoDemoData('cause_charity');
    data.donationInfo = { bankName: 'Sample Bank', accountNumber: '000111222333', ifscCode: 'SMPL0000001', upiId: 'give@sample', panNumber: 'ABCDE1234F', taxExemptionInfo: '80G-SAMPLE' };
    const view = JSON.stringify(normalizeNgo({ ngoData: data, requirements: {} }));
    assert.ok(!/000111222333|SMPL0000001|give@sample|ABCDE1234F|80G-SAMPLE|Sample Bank/.test(view), 'payment details leaked into the view');
  });

  test('a minimal organisation keeps every group empty: nothing is invented to fill a design', () => {
    for (const a of NGO_ARCHETYPE_IDS) {
      const v = normalizeNgo({ ngoData: getMinimalNgoData(a), requirements: {} });
      const on = NGO_GROUPS.filter((g) => (v.has as Record<string, boolean>)[g]);
      assert.deepEqual(on, [], `${a}: groups switched on with no data: ${on.join(', ')}`);
    }
  });

  test('catalog, kit and intake files carry no payment machinery', () => {
    for (const f of ['src/templates/ngo/registry.ts', 'src/templates/ngo/kit/data.ts', 'src/templates/ngo/kit/design.tsx', 'src/templates/ngo/kit/integration.ts', 'src/components/admin/ngo-intake/model.ts']) {
      assert.ok(!/razorpay|paypal|@stripe|stripe\.com|Stripe\(|\bcheckout\b|panNumber/i.test(stripComments(read(f))), `${f} mentions payment machinery`);
    }
  });
});

describe('NGO intake model', () => {
  const template = (a = 'grassroots_ngo' as const) => metaFor(NGO_TEMPLATES.find((t) => t.archetype === a)!.id);

  test('has the ten required steps in the specified order', () => {
    assert.deepEqual(STEPS.map((s) => s.id).length, 10);
    assert.deepEqual(STEPS.map((s) => s.title), [
      'Organisation profile', 'Mission and story', 'Branding and template', 'Programmes and impact', 'Leadership and team',
      'Gallery and media', 'Volunteers and support', 'News, stories and questions', 'Contact and social', 'Review and create'
    ]);
  });

  test('starts completely empty: nothing invented, no payment field anywhere', () => {
    const f = emptyForm(template());
    assert.deepEqual(f.v, {});
    for (const k of Object.keys(f.lists)) assert.equal((f.lists as Record<string, unknown[]>)[k].length, 0, k);
    const specText = JSON.stringify(STEPS);
    assert.ok(!PAYMENT.test(specText), 'intake mentions payment/tax/bank fields');
    assert.ok(!/"key":"(panNumber|bank|upi|ifsc|taxId|donation)/i.test(specText));
  });

  test('requires name, mission and contact email, and validates formats', () => {
    const f = emptyForm(template());
    const all = validateAll(f);
    assert.ok(all.length > 0, 'an empty form is not valid');
    const bad = emptyForm(template()); bad.v = { name: 'A', mission: 'm', email: 'not-an-email', phone: '12', website: 'nope' };
    const errs = validateStep(9, bad); assert.ok(errs.email, 'email format');
    const good = emptyForm(template());
    good.v = { name: 'Harbourlight Trust', tagline: 'Neighbours', mission: 'We run a weekly larder.', description: 'About the organisation.', email: 'hello@harbourlight.example', phone: '+00 111 222 3333', city: 'Harbourlight' };
    assert.deepEqual(validateAll(good), [], JSON.stringify(validateAll(good)));
  });

  test('buildRequirements keeps only what was typed, preserves the exact template, and creates no donation data', () => {
    const f = emptyForm(template());
    f.v = { name: 'Harbourlight Trust', mission: 'We run a weekly larder.', email: 'HELLO@Harbourlight.example', phone: '+00 111 222 3333', description: 'About.' };
    f.lists.programs = [{ id: 'p1', title: 'Community larder', summary: 'A weekly larder.' } as never];
    const r = buildRequirements(f, 'grassroots_ngo') as never as { category: string; ngoArchetype: string; selectedTemplate: { templateId: string }; contactEmail: string; ngoData: Record<string, any> };
    assert.equal(r.category, 'ngo_social');
    assert.equal(r.ngoArchetype, 'grassroots_ngo');
    assert.equal(r.selectedTemplate.templateId, NGO_TEMPLATES[0].id);
    assert.equal(r.contactEmail, 'hello@harbourlight.example');
    assert.equal(r.ngoData.programs.length, 1);
    assert.deepEqual(r.ngoData.leadership, []); assert.deepEqual(r.ngoData.impactStats, []); assert.deepEqual(r.ngoData.stories, []);
    assert.deepEqual(r.ngoData.donationModel.donationTiers, []); assert.equal(r.ngoData.donationModel.enquiryOnly, true);
    assert.ok(!r.ngoData.profile.registrationNumber, 'no invented registration number');
    assert.ok(!PAYMENT.test(JSON.stringify(r.ngoData)), 'no payment data');
  });

  test('blank list entries are pruned and a saved draft merges without losing the chosen template', () => {
    const f = emptyForm(template()); f.lists.faqs = [{ id: 'a', question: '', answer: '' } as never, { id: 'b', question: 'Q?', answer: 'A.' } as never];
    assert.equal(pruneBlank(f).lists.faqs.length, 1);
    const merged = mergeDraft(emptyForm(template()), { ...f, v: { name: 'X' } });
    assert.equal(merged.v.name, 'X'); assert.equal(merged.template.templateId, template().templateId);
  });
});

describe('NGO data on the server', () => {
  test('strict normaliser fabricates nothing and keeps stored submissions', () => {
    const empty = normalizeNGODataStrict({ organizationName: 'Tiny Trust', category: 'ngo_social' } as never, 'grassroots_ngo');
    const s = JSON.stringify(empty);
    assert.ok(!PAYMENT.test(s), 'payment fields invented');
    assert.ok(!/gram chetna|fcra|goonj|ramesh/i.test(s), 'invented organisation');
    assert.deepEqual(empty.programs, []); assert.deepEqual(empty.leadership, []);
  });

  test('public sanitiser removes submissions, tax ids, bank/UPI details and Drive file ids from NGO sites', () => {
    const website = {
      ngoData: {
        profile: { name: 'X', panNumber: 'ABCDE1234F', registrationNumber: 'REG-1' },
        donationModel: { directTransferDetails: { accountNumber: '123', ifscCode: 'X', upiId: 'a@b' }, eightyGRegNumber: '80G-1', outboundDonationUrl: 'https://pay.example', donationTiers: [] },
        volunteerSubmissions: [{ name: 'Private', email: 'p@x.org' }], donationEnquiries: [{ donorName: 'Private', panNumber: 'ABCDE1234F' }],
        gallery: [{ id: '1', url: 'https://drive.google.com/uc?id=abc', driveFileId: 'abc' }]
      },
      requirements: { selectedTemplate: { templateId: NGO_TEMPLATES[0].id } }
    } as never;
    const clean = JSON.stringify(sanitizeWebsiteForPublic(website));
    assert.ok(!/ABCDE1234F|Private|p@x\.org|"driveFileId"/.test(clean), clean.slice(0, 300));
    assert.ok(!/accountNumber|upiId|ifscCode|80G-1|pay\.example/.test(clean), 'bank/UPI/80G/donation link survived on a library site');
    assert.ok(!/"requirements"/.test(clean), 'requirements must never be public');
  });

  test('the organisation\'s own appeal and causes reach the public site; payment machinery never does (owner decision: show donation info)', () => {
    const ngoData = normalizeNGODataStrict({
      profile: { name: 'Appeal Trust' },
      supportInfo: { headline: 'Support our flood relief', text: 'Donations fund dry rations and clean water. Write to us to help.' },
      causes: [{ id: 'c1', title: 'Clean water', description: 'Wells and filters for flood-hit villages.' }],
      donationModel: { headline: 'Give', donationTiers: [{ id: 't', amount: 500, label: 'Kit' }], directTransferDetails: { accountNumber: '9988', upiId: 'trust@upi' }, outboundDonationUrl: 'https://pay.example' },
      donationInfo: { bankName: 'Sample Bank', panNumber: 'ABCDE1234F' },
    } as never, { organizationName: 'Appeal Trust' } as never, 'grassroots_ngo');
    const website = { ngoData, requirements: { selectedTemplate: { templateId: NGO_TEMPLATES[0].id } } } as never;
    const clean = JSON.stringify(sanitizeWebsiteForPublic(website));
    assert.ok(clean.includes('Support our flood relief') && clean.includes('Donations fund dry rations'), 'appeal text kept');
    assert.ok(clean.includes('Wells and filters for flood-hit villages'), 'causes kept');
    assert.ok(!/9988|trust@upi|pay\.example|ABCDE1234F|Sample Bank|"amount":500/.test(clean), 'no bank, UPI, PAN, payment link or tier');
    const view = normalizeNgo({ ngoData: (JSON.parse(clean) as { ngoData: unknown }).ngoData, requirements: {}, website: {} } as never);
    assert.equal(view.support.headline, 'Support our flood relief');
  });

  test('older (non-library) NGO sites keep their own published transfer details, as before', () => {
    const legacy = { ngoData: { profile: { name: 'Old' }, donationModel: { directTransferDetails: { accountName: 'Old Trust' }, donationTiers: [] } }, requirements: { selectedTemplate: { templateId: 'ngo_impact' } } } as never;
    assert.match(JSON.stringify(sanitizeWebsiteForPublic(legacy)), /Old Trust/);
  });
});
