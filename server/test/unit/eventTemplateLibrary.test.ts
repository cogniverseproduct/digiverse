import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { EVENT_TEMPLATES, getEventTemplateById, getEventTemplatesByCategory } from '../../../client/src/templates/event/registry.ts';
import {
  ALL_EVENT_TEMPLATE_IDS, EVENT_CATEGORY_IDS, EVENT_TEMPLATE_IDS_BY_CATEGORY, LEGACY_EVENT_TEMPLATE_IDS, DEFAULT_EVENT_TEMPLATE_ID,
  isEventTemplateIdLite, categoryOfEventTemplate, resolveEventTemplateId
} from '../../../client/src/templates/event/ids.ts';
import { EVENT_SECTIONS } from '../../../client/src/templates/event/sections.ts';
import { EVENT_GROUPS } from '../../../client/src/templates/event/kit/integration.ts';
import { normalizeEvent } from '../../../client/src/templates/event/kit/data.ts';
import { getEventDemoData, getMinimalEventData } from '../../../client/src/templates/event/demos/demoData.ts';
import { emptyForm, buildRequirements, stepsFor, validateStep, validateAll, pruneBlank, mergeDraft } from '../../../client/src/components/admin/event-intake/model.ts';
import {
  EVENT_TEMPLATE_IDS_BY_CATEGORY as SERVER_IDS, ALL_EVENT_TEMPLATE_IDS as SERVER_ALL, EVENT_CATEGORY_IDS as SERVER_CATEGORIES, RETIRED_EVENT_TEMPLATE_IDS as SERVER_RETIRED,
  validateEventFields, eventCategoryForTemplate, isEventLibraryTemplate, isEventReqs, resolveEventTemplateId as serverResolve, usesEventLibraryTemplate
} from '../../src/services/eventCatalog.js';
import { sanitizeWebsiteForPublic } from '../../src/services/publicSiteSanitizer.js';
import { normalizeEventDataStrict } from '../../src/services/aiGenerator.js';
import {
  FORBIDDEN_NAME, HEX, assertDesignMatchesTokens, assertDistinct, assertFictionalDemo, assertPreviewImage, clientRoot, pascal, readDesign
} from '../helpers/designLibrary.ts';

const PAYMENT = /\b(card\s*number|cvv|upi|razorpay|stripe|paypal|checkout|pay\s*now|add\s*to\s*cart|ifsc|account\s*number)\b/i;
const FOLDER = {
  conference_seminar: 'conference', festival_concert: 'festival', corporate_business: 'corporate', exhibition_trade: 'exhibition',
  wedding_private: 'wedding', award_ceremony: 'awards', launch_reveal: 'launch'
} as const;
/** The content groups each category's designs must render with their own components (everything else may be generated). */
const SIGNATURE: Record<(typeof EVENT_CATEGORY_IDS)[number], string[][]> = {
  conference_seminar: [['speakers'], ['schedule']],
  festival_concert: [['speakers', 'schedule']],
  corporate_business: [['schedule']],
  exhibition_trade: [['exhibitors'], ['floorPlan', 'venue']],
  wedding_private: [['story', 'about'], ['itinerary', 'schedule'], ['registry', 'hotels', 'venue']],
  award_ceremony: [['awards']],
  launch_reveal: [['product']]
};
const metaFor = (id: string) => {
  const t = getEventTemplateById(id)!;
  return { templateId: t.id, templateVersion: t.version, templateName: t.name, websiteCategory: t.category, selectedAt: new Date().toISOString(), designTokens: {} } as never;
};

describe('Event template library: registry and catalog', () => {
  test('the seven fixed categories each have eight designs, and registry, ids and server catalog agree exactly', () => {
    assert.deepEqual([...EVENT_CATEGORY_IDS], ['conference_seminar', 'festival_concert', 'corporate_business', 'exhibition_trade', 'wedding_private', 'award_ceremony', 'launch_reveal']);
    assert.deepEqual([...SERVER_CATEGORIES], [...EVENT_CATEGORY_IDS]);
    assert.equal(ALL_EVENT_TEMPLATE_IDS.length, 56);
    assert.deepEqual([...EVENT_TEMPLATES.map((t) => t.id)].sort(), [...ALL_EVENT_TEMPLATE_IDS].sort());
    assert.deepEqual([...SERVER_ALL].sort(), [...ALL_EVENT_TEMPLATE_IDS].sort());
    for (const c of EVENT_CATEGORY_IDS) {
      assert.equal(EVENT_TEMPLATE_IDS_BY_CATEGORY[c].length, 8, `${c} has eight designs`);
      assert.deepEqual([...SERVER_IDS[c]], [...EVENT_TEMPLATE_IDS_BY_CATEGORY[c]], `server ids for ${c}`);
      assert.deepEqual(getEventTemplatesByCategory(c).map((t) => t.id).sort(), [...EVENT_TEMPLATE_IDS_BY_CATEGORY[c]].sort(), `registry for ${c}`);
      assert.equal(DEFAULT_EVENT_TEMPLATE_ID[c], EVENT_TEMPLATE_IDS_BY_CATEGORY[c][0]);
    }
  });

  test('ids are unique kebab-case and disjoint from the other engines', async () => {
    assert.equal(new Set(ALL_EVENT_TEMPLATE_IDS).size, ALL_EVENT_TEMPLATE_IDS.length);
    const { ALL_NGO_TEMPLATE_IDS } = await import('../../../client/src/templates/ngo/ids.ts') as { ALL_NGO_TEMPLATE_IDS: string[] };
    const { ALL_CULTURAL_IDS } = await import('../../../client/src/templates/cultural/ids.ts') as { ALL_CULTURAL_IDS: string[] };
    const { ALL_SPORTS_IDS } = await import('../../../client/src/templates/sports/ids.ts').catch(() => ({ ALL_SPORTS_IDS: [] as string[] })) as { ALL_SPORTS_IDS?: string[] };
    const others = new Set([...ALL_NGO_TEMPLATE_IDS, ...ALL_CULTURAL_IDS, ...(ALL_SPORTS_IDS || [])]);
    for (const id of [...ALL_EVENT_TEMPLATE_IDS, ...Object.keys(LEGACY_EVENT_TEMPLATE_IDS)]) {
      assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.ok(!others.has(id), `${id} collides with another engine`);
      assert.ok(isEventTemplateIdLite(id));
      assert.equal(categoryOfEventTemplate(id), eventCategoryForTemplate(id));
      assert.ok(isEventLibraryTemplate(id));
    }
  });

  test('retired first-library ids map to a real design of the same category, identically on client and server', () => {
    assert.deepEqual({ ...SERVER_RETIRED }, { ...LEGACY_EVENT_TEMPLATE_IDS });
    const formerCategory: Record<string, string> = {
      'conference-shift26': 'conference_seminar', 'festival-ondo': 'festival_concert', 'festival-cutshort': 'festival_concert', 'exhibition-nocturna': 'exhibition_trade',
      'exhibition-wrenfield': 'exhibition_trade', 'wedding-evermore': 'wedding_private', 'launch-aube': 'launch_reveal'
    };
    assert.deepEqual(Object.keys(LEGACY_EVENT_TEMPLATE_IDS).sort(), Object.keys(formerCategory).sort());
    for (const [old, now] of Object.entries(LEGACY_EVENT_TEMPLATE_IDS)) {
      assert.ok((ALL_EVENT_TEMPLATE_IDS as readonly string[]).includes(now), `${old} maps to a current design`);
      assert.equal(resolveEventTemplateId(old), now);
      assert.equal(serverResolve(old), now);
      assert.equal(categoryOfEventTemplate(old), formerCategory[old], `${old} stays in its category`);
      assert.equal(getEventTemplateById(old)?.id, now, 'the registry resolves a stored retired id');
      assert.ok(usesEventLibraryTemplate({ selectedTemplate: { templateId: old } } as never), `${old} keeps the strict library path`);
      assert.equal(validateEventFields({ eventCategory: formerCategory[old], selectedTemplate: { templateId: old } } as never, 'event'), null, `${old} is accepted for a stored project`);
    }
    for (const bad of ['nope', '', 'ngo_impact', 'summit_keynote', 'Summit-Keynote']) {
      assert.equal(resolveEventTemplateId(bad), undefined, bad);
      assert.equal(serverResolve(bad), undefined, bad);
      assert.equal(getEventTemplateById(bad), undefined, bad);
    }
  });

  test('every template has complete metadata, a real screenshot and an original-source record', () => {
    for (const t of EVENT_TEMPLATES) {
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
      assert.equal(t.categoryLabel.length > 3, true);
      assertPreviewImage(t.id, t.previewImage, 'event-templates');
    }
  });

  test('declared sections are the design’s own sections, and each category’s signature content is native', () => {
    for (const t of EVENT_TEMPLATES) {
      assert.deepEqual(t.sections.map((s) => s.id), EVENT_SECTIONS[t.id].map(([g]) => g), `${t.id}: registry sections come from sections.ts`);
      assert.equal(new Set(t.sections.map((s) => s.id)).size, t.sections.length, `${t.id}: no duplicate sections`);
      assert.deepEqual(t.pages, ['Home', ...t.sections.map((s) => s.label), 'Contact']);
      for (const anyOf of SIGNATURE[t.category]) {
        assert.ok(anyOf.some((g) => t.sections.some((s) => s.id === g)), `${t.id}: renders one of ${anyOf.join('/')} natively`);
      }
    }
  });

  test('each template has its own design identity: no two share a font pairing, a palette, a name or a direction', () => {
    assertDistinct(EVENT_TEMPLATES);
    assert.ok(new Set(EVENT_TEMPLATES.map((t) => t.tokens.headingFont)).size >= 50, 'heading faces are varied');
  });

  test('every design file exists in its category folder, is wired by the dispatcher and loads exactly the fonts and colours its tokens declare', () => {
    const dispatcher = fs.readFileSync(path.join(clientRoot, 'src/templates/event/EventTemplateDispatcher.tsx'), 'utf8');
    for (const [c, folder] of Object.entries(FOLDER)) assert.ok(dispatcher.includes(`${c}: '${folder}'`), `dispatcher maps ${c} to ${folder}`);
    for (const t of EVENT_TEMPLATES) {
      const d = readDesign('event', FOLDER[t.category], t.id);
      assertDesignMatchesTokens(t.id, d, t.tokens, pascal(t.id), /useEventView\(props\)/);
      assert.ok(d.src.includes(`const id = '${t.id}'`) || d.src.includes(`id="${t.id}"`), `${t.id}: section ids are prefixed with its own id`);
      assert.match(d.src, /<EventDesign\b/, `${t.id}: renders through the shared page (nav, supplements, contact, footer)`);
    }
    const files = fs.readdirSync(path.join(clientRoot, 'src/templates/event/designs'), { recursive: true }).filter((f) => String(f).endsWith('.tsx'));
    assert.equal(files.length, 56, 'one file per design, nothing left over');
  });

  test('the retired HTML-bundle engine and its files are gone; the shared code no longer references them', () => {
    for (const rel of ['public/event-templates', 'public/ngo-templates', 'src/templates/event/engine', 'src/templates/ngo/engine', 'src/templates/event/EventBundleFrame.tsx', 'src/templates/ngo/NgoBundleFrame.tsx']) {
      assert.ok(!fs.existsSync(path.join(clientRoot, rel)), `${rel} was removed`);
    }
    for (const old of Object.keys(LEGACY_EVENT_TEMPLATE_IDS)) assert.ok(!fs.existsSync(path.join(clientRoot, 'public/images/event-templates', `${old}.jpg`)), `${old}.jpg was removed`);
    const live = ['src/templates/event/EventLiveFrame.tsx', 'src/templates/event/PreviewPage.tsx', 'src/templates/event/EventTemplateDispatcher.tsx', 'src/components/admin/TenantWebsiteRenderer.tsx']
      .map((f) => fs.readFileSync(path.join(clientRoot, f), 'utf8')).join('\n');
    assert.ok(!/BundleFrame|bindTemplate|event-templates\/|mapping\.json/.test(live), 'nothing renders through the retired engine');
  });

  test('demo content is fictional and carries the template’s own name', () => {
    for (const t of EVENT_TEMPLATES) {
      const demo = t.getDemoData();
      assertFictionalDemo(t.id, demo.eventData);
      assert.equal(demo.requirements.selectedTemplate?.templateId, t.id, `${t.id}: demo selects itself`);
    }
  });

  test('server validator accepts exact ids and rejects unknown or cross-category ones', () => {
    for (const c of EVENT_CATEGORY_IDS) for (const id of EVENT_TEMPLATE_IDS_BY_CATEGORY[c]) {
      assert.equal(validateEventFields({ eventCategory: c, selectedTemplate: { templateId: id } } as never, 'event'), null, id);
    }
    const first = EVENT_TEMPLATES[0];
    const other = EVENT_CATEGORY_IDS.find((c) => c !== first.category)!;
    assert.ok(validateEventFields({ eventCategory: first.category, selectedTemplate: { templateId: 'no-such-template' } } as never, 'event'));
    assert.ok(validateEventFields({ eventCategory: other, selectedTemplate: { templateId: first.id } } as never, 'event'), 'wrong category');
    assert.ok(validateEventFields({ selectedTemplate: { templateId: first.id } } as never, 'event', other), 'wrong stored category');
    assert.ok(validateEventFields({ eventCategory: 'garden_party' } as never, 'event'), 'unknown category');
    assert.ok(validateEventFields({ eventCategory: 'launch_reveal', selectedTemplate: { templateId: 'conference-shift26' } } as never, 'event'), 'a retired id keeps its category');
    assert.equal(validateEventFields({ selectedTemplate: { templateId: 'some-sports-template' } } as never, 'sports_club'), null, 'other engines are not judged here');
    assert.equal(isEventReqs({ category: 'event' }), true);
    assert.equal(isEventReqs({ category: 'sports_club' }), false);
  });
});

describe('Event engine: source rules and safety', () => {
  const read = (p: string) => fs.readFileSync(path.join(clientRoot, p), 'utf8');
  const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

  test('unsafe URLs typed by a client never reach the view the designs render from', () => {
    for (const c of EVENT_CATEGORY_IDS) {
      const data = getEventDemoData(c);
      data.profile.socialLinks = { instagram: 'javascript:alert(3)', facebook: 'data:text/html,<b>x</b>' } as never;
      data.tickets.forEach((k) => { k.registrationUrl = 'javascript:alert(1)'; });
      data.speakers.forEach((s) => { s.photoUrl = 'javascript:alert(4)'; });
      const view = JSON.stringify(normalizeEvent({ eventData: data, requirements: {}, isDemo: true }));
      assert.ok(!/javascript:|data:text/i.test(view), `${c}: unsafe URL survived normalisation`);
    }
  });

  test('a minimal event keeps every group empty: nothing is invented to fill a design', () => {
    for (const c of EVENT_CATEGORY_IDS) {
      const v = normalizeEvent({ eventData: getMinimalEventData(c), requirements: {} });
      const on = EVENT_GROUPS.filter((g) => (v.has as Record<string, boolean>)[g]);
      assert.deepEqual(on, [], `${c}: groups switched on with no data: ${on.join(', ')}`);
    }
  });

  test('catalog, kit, designs and intake carry no payment machinery', () => {
    const designs = fs.readdirSync(path.join(clientRoot, 'src/templates/event/designs'), { recursive: true }).filter((f) => String(f).endsWith('.tsx')).map((f) => `src/templates/event/designs/${String(f).replace(/\\/g, '/')}`);
    for (const f of ['src/templates/event/registry.ts', 'src/templates/event/kit/data.ts', 'src/templates/event/kit/design.tsx', 'src/templates/event/kit/integration.ts', 'src/components/admin/event-intake/model.ts', 'src/components/admin/event-intake/steps.tsx', ...designs]) {
      // Payment integrations, not words: "hazard-stripe" in a design description is fine, a Stripe SDK or a checkout flow is not.
      assert.ok(!/razorpay|paypal|@stripe|stripe\.com|Stripe\(|\bcheckout\b|\bupi\b|ifsc|cardNumber/i.test(stripComments(read(f))), `${f} mentions payment machinery`);
    }
  });
});

describe('Event intake model', () => {
  const meta = (c: (typeof EVENT_CATEGORY_IDS)[number]) => metaFor(EVENT_TEMPLATES.find((t) => t.category === c)?.id || EVENT_TEMPLATES[0].id);

  test('every category has its own steps: shared first steps, a category-specific middle, then media, contact and review', () => {
    const titles = EVENT_CATEGORY_IDS.map((c) => stepsFor(c).map((s) => s.id).join('>'));
    assert.equal(new Set(titles).size, EVENT_CATEGORY_IDS.length, 'each category has a different step sequence');
    for (const c of EVENT_CATEGORY_IDS) {
      const ids = stepsFor(c).map((s) => s.id);
      assert.deepEqual(ids.slice(0, 3), ['details', 'venue', 'branding'], c);
      assert.deepEqual(ids.slice(-3), ['media', 'contact', 'review'], c);
      assert.ok(ids.length >= 8, c);
    }
    const lists = (c: (typeof EVENT_CATEGORY_IDS)[number]) => stepsFor(c).flatMap((s) => s.sections).flatMap((sec) => (sec.kind === 'list' ? [sec.list] : []));
    assert.ok(lists('exhibition_trade').includes('exhibitors') && !lists('conference_seminar').includes('exhibitors'));
    assert.ok(lists('award_ceremony').includes('awards') && !lists('wedding_private').includes('awards'));
    assert.ok(lists('wedding_private').includes('hotels') && lists('wedding_private').includes('registry') && !lists('wedding_private').includes('sponsors'));
    assert.ok(lists('launch_reveal').includes('highlights') && lists('launch_reveal').includes('specs'));
  });

  test('starts completely empty: nothing invented, no payment field anywhere', () => {
    for (const c of EVENT_CATEGORY_IDS) {
      const f = emptyForm(c, meta(c));
      assert.deepEqual(f.v, {});
      for (const k of Object.keys(f.lists)) assert.equal((f.lists as Record<string, unknown[]>)[k].length, 0, k);
      const specText = JSON.stringify(stepsFor(c).map((s) => ({ ...s, sections: s.sections.map((x) => ({ ...x, itemLabel: undefined, blank: undefined })) })));
      assert.ok(!PAYMENT.test(specText), `${c} intake mentions payment fields`);
      assert.ok(!/"key":"(card|upi|bank|cvv|account)/i.test(specText));
    }
  });

  test('requires name, a start date and a contact email, and validates formats', () => {
    const c = 'conference_seminar' as const;
    assert.ok(validateAll(emptyForm(c, meta(c))).length > 0, 'an empty form is not valid');
    const bad = emptyForm(c, meta(c)); bad.v = { name: 'A', startDate: '2027-02-30', email: 'not-an-email', endDate: '2027-01-01', startTime: '25:99' };
    assert.ok(validateStep(2, bad).startDate || validateStep(2, bad).endDate || validateStep(2, bad).startTime, 'dates and times are checked');
    assert.ok(validateStep(stepsFor(c).length - 1, bad).email, 'email format');
    const good = emptyForm(c, meta(c));
    good.v = { name: 'Harbour Summit', startDate: '2027-03-18', email: 'hello@harbour.example' };
    assert.deepEqual(validateAll(good), [], JSON.stringify(validateAll(good)));
  });

  test('a session that ends before it starts, and a ticket link that is not http(s), are rejected', () => {
    const c = 'conference_seminar' as const;
    const f = emptyForm(c, meta(c));
    f.v = { name: 'X', startDate: '2027-03-18', email: 'a@b.example' };
    f.lists.sessions = [{ id: 's', title: 'Talk', date: '2027-03-18', startTime: '10:00', endTime: '09:00', description: '', day: '', track: '', stage: '', speakers: '', kind: 'session' }];
    f.lists.tickets = [{ id: 't', name: 'Pass', price: '10', currency: '', description: '', features: '', badge: '', url: 'javascript:alert(1)', available: '' }];
    const all = validateAll(f);
    assert.ok(JSON.stringify(all).includes('end time'), 'end before start');
    assert.ok(JSON.stringify(all).includes('https://'), 'ticket link must be a full link');
  });

  test('buildRequirements keeps only what was typed, preserves the exact template, and creates no venue, people, prices or payment data', () => {
    const c = 'conference_seminar' as const;
    const f = emptyForm(c, meta(c));
    f.v = { name: 'Harbour Summit', startDate: '2027-03-18', email: 'HELLO@Harbour.example', startTime: '09:30' };
    f.lists.speakers = [{ id: 'p1', name: 'Asha Rao', role: 'speaker', title: '', organization: '', topic: 'A talk', bio: '', photo: '', social: '', featured: '' }];
    f.lists.sessions = [
      { id: 's1', title: 'Opening', date: '2027-03-18', startTime: '09:30', endTime: '10:00', description: '', day: '', track: 'Main', stage: '', speakers: 'asha rao', kind: 'keynote' },
      { id: 's2', title: 'Lunch', date: '2027-03-18', startTime: '12:00', endTime: '13:00', description: '', day: '', track: 'Main', stage: '', speakers: '', kind: 'break' },
    ];
    const r = buildRequirements(f) as never as { category: string; eventCategory: string; selectedTemplate: { templateId: string }; contactEmail: string; eventData: Record<string, any> };
    assert.equal(r.category, 'event');
    assert.equal(r.eventCategory, c);
    assert.equal(r.selectedTemplate.templateId, EVENT_TEMPLATES[0].id);
    assert.equal(r.contactEmail, 'hello@harbour.example');
    assert.equal(r.eventData.speakers.length, 1);
    assert.deepEqual(r.eventData.sponsors, []); assert.deepEqual(r.eventData.tickets, []); assert.deepEqual(r.eventData.faqs, []); assert.deepEqual(r.eventData.gallery, []);
    assert.equal(r.eventData.profile.venueName, ''); assert.equal(r.eventData.profile.city, ''); assert.equal(r.eventData.profile.organizerPhone, undefined);
    assert.equal(r.eventData.sessions[0].speakerIds[0], 'p1', 'speaker names are linked to the people list, case-insensitively');
    assert.equal(r.eventData.tracks.length, 1, 'a track name used twice (and not on a break) is one track');
    assert.deepEqual(r.eventData.sessions[1].tags, ['break']);
    assert.equal(r.eventData.sessions[1].trackId, undefined, 'a break has no track');
    assert.ok(!PAYMENT.test(JSON.stringify(r.eventData)), 'no payment data');
  });

  test('weddings and launches build their own data shapes, and an empty one stays empty', () => {
    const w = emptyForm('wedding_private', meta('wedding_private'));
    w.v = { name: 'Our Day', partnerOne: 'Nora', partnerTwo: 'Theo', startDate: '2027-06-12', email: 'a@b.example' };
    w.lists.milestones = [{ id: 'm', title: 'Met', date: '2019', text: 'Bookshop', image: '' }];
    w.lists.hotels = [{ id: 'h', hotelName: 'The Inn', address: '', bookingCode: 'CODE', link: '', deadline: '', distance: '5 min' }];
    const rw = buildRequirements(w) as never as { eventData: any };
    assert.equal(rw.eventData.weddingStory.coupleNames, 'Nora & Theo');
    assert.equal(rw.eventData.weddingStory.hotelBlocks[0].bookingCode, 'CODE');
    assert.equal(rw.eventData.productLaunch, undefined);
    const empty = buildRequirements(emptyForm('launch_reveal', meta('launch_reveal'))) as never as { eventData: any };
    assert.equal(empty.eventData.productLaunch, undefined); assert.equal(empty.eventData.weddingStory, undefined);
  });

  test('blank list entries are pruned and a saved draft merges without losing the chosen template', () => {
    const c = 'conference_seminar' as const;
    const f = emptyForm(c, meta(c)); f.lists.faqs = [{ id: 'a', question: '', answer: '' } as never, { id: 'b', question: 'Q?', answer: 'A.' } as never];
    assert.equal(pruneBlank(f).lists.faqs.length, 1);
    const merged = mergeDraft(emptyForm(c, meta(c)), { ...f, v: { name: 'X' } });
    assert.equal(merged.v.name, 'X'); assert.equal(merged.template.templateId, meta(c).templateId);
  });
});

describe('Event data on the server', () => {
  const reqs = (over: Record<string, unknown> = {}) => ({ organizationName: 'Tiny Event', category: 'event', ...over }) as never;

  test('strict normaliser fabricates nothing', () => {
    const empty = normalizeEventDataStrict({}, reqs(), 'conference_seminar');
    const s = JSON.stringify(empty);
    assert.ok(!/bangalore|kolkata|india|rick astley|event\.internal|\+91|convention & exhibition|2026-11-20/i.test(s), 'placeholder data invented');
    assert.equal(empty.profile.name, 'Tiny Event');
    assert.equal(empty.profile.venueName, ''); assert.equal(empty.profile.startDate, '');
    assert.deepEqual(empty.speakers, []); assert.deepEqual(empty.tickets, []);
    assert.equal(empty.dataAvailability.venue, false);
  });

  test('strict normaliser keeps real data, drops unsafe links, bad colours, nameless items and any payment-like extras', () => {
    const d = normalizeEventDataStrict({
      profile: { name: 'Real Summit', startDate: '2027-03-18', socialLinks: { instagram: 'javascript:alert(1)', youtube: 'https://yt.example/c' } },
      branding: { primaryColor: 'red', accentColor: '#112233' },
      tickets: [{ name: 'Pass', price: 10, currency: 'gbp', registrationUrl: 'ftp://x', cardNumber: '4242', upiId: 'a@b' }, { name: '' }],
      speakers: [{ name: 'Asha' }, { role: 'speaker' }],
      rsvpSubmissions: [{ id: 'r1', guestName: 'G', guestEmail: 'g@x.org' }]
    }, reqs(), 'conference_seminar');
    assert.equal(d.profile.socialLinks?.instagram, undefined);
    assert.equal(d.profile.socialLinks?.youtube, 'https://yt.example/c');
    assert.equal(d.branding.primaryColor, ''); assert.equal(d.branding.accentColor, '#112233');
    assert.equal(d.tickets.length, 1); assert.equal(d.tickets[0].registrationUrl, undefined); assert.equal(d.speakers.length, 1);
    assert.ok(!/4242|cardNumber|upiId/.test(JSON.stringify(d)));
    assert.equal(d.rsvpSubmissions?.length, 1, 'stored replies are carried over');
  });

  test('public sanitiser removes guest replies and Drive file ids everywhere in an event site', () => {
    const website = {
      eventData: { profile: { name: 'X' }, rsvpSubmissions: [{ guestName: 'Private', guestEmail: 'p@x.org' }], gallery: [{ id: '1', url: 'https://drive.google.com/uc?id=abc', driveFileId: 'abc' }] },
      sections: [{ data: { rsvpSubmissions: [{ guestEmail: 'p@x.org' }], items: [{ photoUrl: 'https://x.example/a.jpg', driveFileId: 'abc' }] } }],
      requirements: { selectedTemplate: { templateId: EVENT_TEMPLATES[0].id } }
    } as never;
    const clean = JSON.stringify(sanitizeWebsiteForPublic(website));
    assert.ok(!/Private|p@x\.org|rsvpSubmissions|"driveFileId"/.test(clean), clean.slice(0, 300));
    assert.ok(!/"requirements"/.test(clean), 'requirements must never be public');
  });
});
