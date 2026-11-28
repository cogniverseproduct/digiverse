// Must stay the first import: prepares the isolated test environment (temporary database, no real server) before the app loads.
import { baseUrl, FIXTURE_ADMIN, FIXTURE_SUPER_ADMIN, getDatabase } from './helpers/testContext.js';
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { getNgoTemplateById } from '../../client/src/templates/ngo/registry.ts';
import { emptyForm as ngoEmptyForm, buildRequirements as ngoBuild } from '../../client/src/components/admin/ngo-intake/model.ts';
import { getSportsTemplateById } from '../../client/src/templates/sports/registry.ts';
import { emptyForm as sportsEmptyForm, buildRequirements as sportsBuild } from '../../client/src/components/admin/sports-intake/model.ts';

/**
 * Content Manager API (`PATCH /api/projects/:id/content`), end to end through the real HTTP API and database:
 * permissions (tenant Admin, other Admin, Super Admin, anonymous), merge without loss, regeneration with the same template,
 * revisions and coalescing, publish serving the edit, rollback restoring the content, unknown fields kept but not published,
 * media links registered once, input safety, and persistence across a database reconnect (server restart).
 */

async function call(method: string, route: string, body?: unknown, token?: string): Promise<{ status: number; data: any; text: string }> {
  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  let data: any = null;
  try { data = JSON.parse(text); } catch { data = null; }
  return { status: res.status, data, text };
}

async function login(identity: { email: string; password: string }): Promise<string> {
  const r = await call('POST', '/api/auth/login', { email: identity.email, password: identity.password });
  assert.equal(r.status, 200, `login failed for ${identity.email}: ${r.text}`);
  return r.data.token;
}

let adminToken = '';
let superToken = '';
let otherAdminToken = '';

before(async () => {
  adminToken = await login(FIXTURE_ADMIN);
  superToken = await login(FIXTURE_SUPER_ADMIN);
  const [{ repository }, bcrypt] = await Promise.all([import('../src/db/repository.js'), import('bcryptjs')]);
  const other = { email: 'content-second-admin@digiverse.internal', username: 'content-second-admin', password: 'SecondAdmin@2026!' };
  await repository.createUser({
    id: randomUUID(), email: other.email, username: other.username, passwordHash: await bcrypt.default.hash(other.password, 10),
    name: 'Second Admin', role: 'ADMIN', isActive: true
  });
  otherAdminToken = await login(other);
});

function ngoRequirements(name: string) {
  const t = getNgoTemplateById('village-voices')!;
  const f = ngoEmptyForm({ templateId: t.id, templateVersion: t.version, templateName: t.name, websiteCategory: t.archetype, selectedAt: new Date().toISOString() } as never);
  f.v.name = name;
  f.v.email = 'hello@content-e2e.example';
  f.v.tagline = 'A fictional organisation for content tests';
  f.v.city = 'Testville';
  f.lists.programs = [{ id: 'p1', title: 'Weekly larder', category: 'Food', summary: 'Food every Saturday.', description: '', beneficiary: '', locations: '', outcomes: '', image: '', status: 'active' }];
  f.lists.leadership = [{ id: 'l1', name: 'Asha Rao', role: 'Chairperson', tier: 'board', bio: '', photo: '', linkedin: '' }];
  return ngoBuild(f, 'grassroots_ngo');
}

async function createGenerated(requirements: unknown, token = adminToken): Promise<string> {
  const created = await call('POST', '/api/projects', { requirements }, token);
  assert.equal(created.status, 201, created.text);
  const id = created.data.project.id as string;
  const gen = await call('POST', `/api/projects/${id}/generate`, {}, token);
  assert.equal(gen.status, 200, gen.text);
  return id;
}

describe('Content Manager API', () => {
  let ngoId = '';
  let generateRevisionId = '';

  before(async () => {
    ngoId = await createGenerated(ngoRequirements(`Content E2E Trust ${Date.now()}`));
    generateRevisionId = (await call('GET', `/api/projects/${ngoId}`, undefined, adminToken)).data.project.activeRevisionId;
    assert.ok(generateRevisionId);
  });

  test('permissions: anonymous 401, another tenant’s Admin 404, owning Admin 200, Super Admin 200 without impersonation', async () => {
    const body = { customSections: [] };
    assert.equal((await call('PATCH', `/api/projects/${ngoId}/content`, body)).status, 401);
    assert.equal((await call('PATCH', `/api/projects/${ngoId}/content`, body, otherAdminToken)).status, 404, 'no access to other tenants (and no existence leak)');
    assert.equal((await call('PATCH', `/api/projects/${ngoId}/content`, body, adminToken)).status, 200);
    const sa = await call('PATCH', `/api/projects/${ngoId}/content`, { customSections: [{ title: 'Note from the platform', body: 'Reviewed.' }] }, superToken);
    assert.equal(sa.status, 200, sa.text);
    const row = getDatabase().prepare("SELECT user_role, user_email, details_json FROM audit_logs WHERE action = 'UPDATE_CONTENT' AND resource_id = ? ORDER BY created_at DESC LIMIT 1").get(ngoId) as { user_role: string; user_email: string; details_json: string };
    assert.equal(row.user_role, 'SUPER_ADMIN', 'the audit log records the acting user');
    assert.equal(row.user_email, FIXTURE_SUPER_ADMIN.email);
    assert.deepEqual(JSON.parse(row.details_json).changedGroups, ['customSections']);
  });

  test('a content edit merges without losing unrelated data, keeps the template, regenerates and becomes the active revision', async () => {
    const before = (await call('GET', `/api/projects/${ngoId}`, undefined, adminToken)).data.project;
    const r = await call('PATCH', `/api/projects/${ngoId}/content`, {
      engineData: { partners: [{ id: 'pa1', name: 'Riverside Library', tier: 'community', websiteUrl: 'https://library.example/' }] },
      contentLayout: { hidden: ['gallery'], order: ['custom-open-day'] },
      customSections: [{ id: 'open-day', title: 'Open day', body: 'Every first Sunday.', links: [{ label: 'Map', url: 'javascript:alert(1)' }, { label: 'Route', url: 'https://maps.example/route' }] }],
    }, adminToken);
    assert.equal(r.status, 200, r.text);
    const p = r.data.project;
    assert.deepEqual(r.data.changed.sort(), ['contentLayout', 'customSections', 'ngo.partners'].sort());
    // Unrelated content survives
    assert.equal(p.requirements.ngoData.programs[0].title, 'Weekly larder');
    assert.equal(p.requirements.ngoData.leadership[0].name, 'Asha Rao');
    assert.equal(p.requirements.ngoData.profile.city, 'Testville');
    // New content stored and generated with the same template
    assert.equal(p.requirements.ngoData.partners[0].name, 'Riverside Library');
    assert.equal(p.generatedWebsite.ngoData.partners[0].name, 'Riverside Library');
    assert.equal(p.generatedWebsite.selectedTemplate.templateId, before.generatedWebsite.selectedTemplate.templateId);
    assert.deepEqual(p.generatedWebsite.contentLayout, { hidden: ['gallery'], order: ['custom-open-day'] });
    assert.deepEqual(p.generatedWebsite.customSections[0].links, [{ label: 'Route', url: 'https://maps.example/route' }], 'unsafe link dropped');
    // A new active revision snapshots both website and requirements
    assert.notEqual(p.activeRevisionId, generateRevisionId);
    const rev = (await call('GET', `/api/projects/${ngoId}/revisions/${p.activeRevisionId}`, undefined, adminToken)).data.revision;
    assert.ok(rev, 'revision readable');
    const dbRow = getDatabase().prepare('SELECT requirements_json, revision_kind FROM project_revisions WHERE id = ?').get(p.activeRevisionId) as { requirements_json: string; revision_kind: string };
    assert.equal(dbRow.revision_kind, 'content_edit');
    assert.equal(JSON.parse(dbRow.requirements_json).ngoData.partners[0].name, 'Riverside Library');
  });

  test('a burst of edits by the same editor shares one revision; another editor starts a new one', async () => {
    const a = await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { tagline: 'First tagline' } }, adminToken);
    const b = await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { tagline: 'Second tagline' } }, adminToken);
    assert.equal(a.status, 200, a.text);
    assert.equal(a.data.revisionId, b.data.revisionId, 'coalesced');
    const c = await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { tagline: 'Third tagline' } }, superToken);
    assert.notEqual(c.data.revisionId, b.data.revisionId, 'a different editor gets their own revision');
  });

  test('publishing serves the edited content (edits after generation are no longer ignored)', async () => {
    const slug = `content-e2e-${Date.now()}`;
    const pub = await call('POST', `/api/projects/${ngoId}/publish`, { siteSlug: slug }, adminToken);
    assert.equal(pub.status, 200, pub.text);
    const live = await call('GET', `/api/live/${slug}`);
    assert.equal(live.status, 200, live.text);
    assert.equal(live.data.generatedWebsite.ngoData.partners[0].name, 'Riverside Library');
    assert.equal(live.data.generatedWebsite.customSections.find((c: { id: string }) => c.id === 'open-day').title, 'Open day');
    assert.deepEqual(live.data.generatedWebsite.contentLayout.hidden, ['gallery']);
    assert.equal(live.data.requirements, undefined, 'requirements are never public');

    // An edit after publishing starts a new revision; the published revision is never modified in place.
    const publishedRev = (await call('GET', `/api/projects/${ngoId}`, undefined, adminToken)).data.project.deploymentDetails?.publishedRevisionId;
    const after = await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { tagline: 'After publishing' } }, superToken);
    assert.equal(after.status, 200);
    if (publishedRev) assert.notEqual(after.data.revisionId, publishedRev);
  });

  test('unknown fields are kept in the requirements (reported as unsupported) but never generated or published; payment fields are refused', async () => {
    const r = await call('PATCH', `/api/projects/${ngoId}/content`, { engineData: { alumniNetwork: { size: 40, note: 'Former volunteers' }, bankAccountNumber: '000111222', upiId: 'x@upi' } }, adminToken);
    assert.equal(r.status, 200, r.text);
    assert.deepEqual(r.data.project.requirements.ngoData.alumniNetwork, { size: 40, note: 'Former volunteers' });
    assert.equal(r.data.project.requirements.ngoData.bankAccountNumber, undefined);
    assert.equal(r.data.project.requirements.ngoData.upiId, undefined);
    assert.equal(r.data.project.generatedWebsite.ngoData.alumniNetwork, undefined, 'not part of the generated site');
  });

  test('input safety: identity fields are not editable here, bad e-mail refused, unsafe URLs emptied', async () => {
    assert.equal((await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { organizationName: 'Renamed' } }, adminToken)).status, 400);
    assert.equal((await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { contactEmail: 'not-an-email' } }, adminToken)).status, 400);
    assert.equal((await call('PATCH', `/api/projects/${ngoId}/content`, { engineData: 'nope' }, adminToken)).status, 400);
    const r = await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { logoUrl: 'javascript:alert(1)', primaryColor: 'red; background:url(x)' } }, adminToken);
    assert.equal(r.status, 200, r.text);
    assert.equal(r.data.project.requirements.logoUrl, '');
    assert.equal(r.data.project.requirements.primaryColor, '');
  });

  test('media links: a YouTube playlist is registered once, as a playlist, with no stock thumbnail', async () => {
    const url = 'https://www.youtube.com/playlist?list=PLcontentE2E123';
    for (let i = 0; i < 2; i++) {
      const r = await call('PATCH', `/api/projects/${ngoId}/content`, { requirements: { youtubePlaylistUrls: [url] } }, adminToken);
      assert.equal(r.status, 200, r.text);
    }
    const rows = getDatabase().prepare("SELECT video_type, thumbnail_url FROM youtube_videos WHERE project_id = ? AND video_id = 'PLcontentE2E123'").all(ngoId) as Array<{ video_type: string; thumbnail_url: string | null }>;
    assert.equal(rows.length, 1, 'no duplicates');
    assert.equal(rows[0].video_type, 'playlist');
    assert.ok(!rows[0].thumbnail_url, 'no stock photograph stands in for the playlist');
    const p = (await call('GET', `/api/projects/${ngoId}`, undefined, adminToken)).data.project;
    const v = p.generatedWebsite.featuredVideos.find((x: { videoId: string }) => x.videoId === 'PLcontentE2E123');
    assert.equal(v.videoType, 'playlist');
    assert.match(v.embedUrl, /videoseries\?list=PLcontentE2E123/);
  });

  test('completeness report: unsupported fields and missing branding are warnings; a failed Drive sync makes it incomplete', async () => {
    assert.equal((await call('GET', `/api/projects/${ngoId}/completeness`, undefined, otherAdminToken)).status, 404);
    const r = await call('GET', `/api/projects/${ngoId}/completeness`, undefined, adminToken);
    assert.equal(r.status, 200, r.text);
    const rep = r.data.report;
    assert.equal(rep.engine, 'ngo');
    assert.equal(rep.status, 'warnings');
    assert.deepEqual(rep.unsupported, ['alumniNetwork'], 'kept-but-unsupported field reported, not silently discarded');
    assert.ok(rep.warnings.some((w: string) => /No logo/.test(w)));
    assert.deepEqual(rep.hiddenByConfig, ['gallery']);
    assert.equal(rep.media.youtubePlaylists, 1);
    const partners = rep.fields.find((f: { key: string }) => f.key === 'partners');
    assert.deepEqual([partners.state, partners.submitted, partners.persisted], ['persisted', 1, 1]);

    // Preflight carries the same status without blocking.
    const pre = await call('GET', `/api/projects/${ngoId}/publishing/preflight?siteSlug=content-e2e-pre`, undefined, adminToken);
    assert.equal(pre.status, 200, pre.text);
    assert.equal(pre.data.content.status, 'warnings');
    assert.equal(pre.data.isReadyToPublish, true, 'content warnings never block publishing');

    // A failed Drive folder sync is a problem.
    const { repository } = await import('../src/db/repository.js');
    await repository.saveMediaSource({
      id: `src_fail_${ngoId}`, projectId: ngoId, sourceType: 'google_drive', folderUrl: 'https://drive.google.com/drive/folders/failing',
      status: 'error', syncStatus: 'error', errorMessage: 'Folder is not shared publicly.', createdAt: new Date().toISOString(),
    });
    const bad = (await call('GET', `/api/projects/${ngoId}/completeness`, undefined, superToken)).data.report;
    assert.equal(bad.status, 'incomplete');
    assert.ok(bad.problems.some((p: string) => /not shared publicly/.test(p)));
    getDatabase().prepare('DELETE FROM media_sources WHERE id = ?').run(`src_fail_${ngoId}`);
  });

  test('completeness report: complete when everything submitted is on the site and branding is set', async () => {
    const id = await createGenerated(ngoRequirements(`Complete Trust ${Date.now()}`));
    const set = await call('PATCH', `/api/projects/${id}/content`, { requirements: { logoUrl: 'https://cdn.example/logo.png', primaryColor: '#225588' } }, adminToken);
    assert.equal(set.status, 200, set.text);
    const rep = (await call('GET', `/api/projects/${id}/completeness`, undefined, adminToken)).data.report;
    assert.equal(rep.status, 'complete', JSON.stringify({ w: rep.warnings, p: rep.problems }));
    assert.ok(rep.fields.every((f: { state: string }) => f.state === 'persisted'));
  });

  test('rollback restores the client content as well as the website', async () => {
    const r = await call('POST', `/api/projects/${ngoId}/revisions/${generateRevisionId}/rollback`, {}, adminToken);
    assert.equal(r.status, 200, r.text);
    assert.equal(r.data.requirementsRestored, true);
    const p = r.data.project;
    assert.equal(p.requirements.ngoData.partners.length, 0, 'partners added later are rolled back');
    assert.deepEqual(p.requirements.customSections ?? [], []);
    assert.equal(p.requirements.ngoData.programs[0].title, 'Weekly larder');
  });

  test('everything persists across a database reconnect (server restart)', async () => {
    const edited = await call('PATCH', `/api/projects/${ngoId}/content`, {
      contentLayout: { hidden: ['stories'], order: [] },
      customSections: [{ id: 'restart-check', title: 'Restart check', body: 'Still here.' }],
    }, adminToken);
    assert.equal(edited.status, 200, edited.text);
    const { closeDb } = await import('../src/db/database.js');
    await closeDb();
    const p = (await call('GET', `/api/projects/${ngoId}`, undefined, adminToken)).data.project;
    assert.deepEqual(p.requirements.contentLayout, { hidden: ['stories'], order: [] });
    assert.equal(p.generatedWebsite.customSections[0].id, 'restart-check');
    assert.equal(p.activeRevisionId, edited.data.revisionId);
    const row = getDatabase().prepare('SELECT website_data_json FROM project_revisions WHERE id = ?').get(edited.data.revisionId) as { website_data_json: string };
    assert.equal(JSON.parse(row.website_data_json).customSections[0].id, 'restart-check');
  });
});

describe('Content Manager API: Sports', () => {
  test('editing one Sports list keeps every other list and the template', async () => {
    const t = getSportsTemplateById('premier-elite-club')!;
    const f = sportsEmptyForm({ templateId: t.id, templateVersion: t.version, templateName: t.name, websiteCategory: t.archetype, selectedAt: new Date().toISOString() } as never);
    f.v.name = `Content E2E FC ${Date.now()}`;
    f.v.sport = 'football';
    f.v.email = 'club@content-e2e.example';
    const id = await createGenerated(sportsBuild(f, 'sports_club'));
    const before = (await call('GET', `/api/projects/${id}`, undefined, adminToken)).data.project;
    const keys = Object.keys(before.requirements.sportsData).sort();
    const r = await call('PATCH', `/api/projects/${id}/content`, { engineData: { sponsors: [{ id: 's1', name: 'Harbour Bakery', tier: 'partner' }] } }, adminToken);
    assert.equal(r.status, 200, r.text);
    assert.deepEqual(Object.keys(r.data.project.requirements.sportsData).sort(), keys, 'no key dropped');
    assert.equal(r.data.project.requirements.sportsData.club.organizationName, before.requirements.sportsData.club.organizationName);
    assert.equal(r.data.project.generatedWebsite.sportsData.sponsors[0].name, 'Harbour Bakery');
    assert.equal(r.data.project.generatedWebsite.selectedTemplate.templateId, 'premier-elite-club');
  });

  test('a generic (non-library) website has no engine data to edit', async () => {
    const created = await call('POST', '/api/projects', { organizationName: `Generic ${Date.now()}`, category: 'community' }, adminToken);
    const id = created.data.project.id;
    await call('POST', `/api/projects/${id}/generate`, {}, adminToken);
    assert.equal((await call('PATCH', `/api/projects/${id}/content`, { engineData: { a: 1 } }, adminToken)).status, 400);
    assert.equal((await call('PATCH', `/api/projects/${id}/content`, { customSections: [{ title: 'Hours', body: '9 to 5' }] }, adminToken)).status, 200);
  });
});
