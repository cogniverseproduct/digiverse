// Must stay the first import: prepares the isolated test environment (temporary database, no real server) before the app loads.
import { baseUrl, FIXTURE_ADMIN, getDatabase } from './helpers/testContext.js';
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';

/**
 * Google Drive and YouTube media delivery through the real HTTP API, with the Google Drive API stubbed (no network):
 * the public proxy streams only approved items of real projects with server-side credentials that never reach the browser,
 * re-synchronising a folder never duplicates items and keeps approvals, a failed sync keeps the previous items, and YouTube
 * links are stored once with their type.
 */

const realFetch = globalThis.fetch;
const FAKE_KEY = 'AIzaFAKE-test-key-never-public-0123456789';
const FOLDER = '1AbCdEfGhIjKlMnOpQrStUv';
let folderFiles: Array<{ id: string; name: string; mimeType: string; size?: string }> = [];
let listStatus = 200;
const seen: string[] = [];
// Single-file metadata (files/<id>?fields=...) for the pasted-link endpoint; ids not listed are "not shared / not found".
const fileMeta: Record<string, { name: string; mimeType: string }> = {
  logoPng0000000001: { name: 'logo.png', mimeType: 'image/png' },
  swapped0000000001: { name: 'was-an-image.jpg', mimeType: 'image/jpeg' },
  brochurePdf000001: { name: 'brochure.pdf', mimeType: 'application/pdf' },
  vectorSvg00000001: { name: 'logo.svg', mimeType: 'image/svg+xml' }
};

function stubDrive(): void {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (url.hostname !== 'www.googleapis.com') return realFetch(input, init);
    seen.push(url.href);
    if (url.pathname === '/drive/v3/files') {
      if (listStatus !== 200) return new Response(JSON.stringify({ error: { message: 'File not found' } }), { status: listStatus });
      return new Response(JSON.stringify({ files: folderFiles }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    const id = decodeURIComponent(url.pathname.split('/').pop() || '');
    if (url.searchParams.get('alt') !== 'media') {
      const meta = fileMeta[id];
      return meta
        ? new Response(JSON.stringify({ id, ...meta }), { status: 200, headers: { 'Content-Type': 'application/json' } })
        : new Response(JSON.stringify({ error: { message: 'File not found' } }), { status: 404 });
    }
    if (id === 'gone000000000000') return new Response('nope', { status: 404 });
    if (id === 'swapped0000000001') return new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } });
    const range = new Headers(init?.headers).get('Range');
    const bytes = new TextEncoder().encode(`bytes-of-${id}`);
    if (range) return new Response(bytes.slice(0, 4), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Content-Range': `bytes 0-3/${bytes.length}` } });
    return new Response(bytes, { status: 200, headers: { 'Content-Type': 'image/jpeg', 'Content-Length': String(bytes.length) } });
  }) as typeof fetch;
}

async function call(method: string, route: string, body?: unknown, token?: string, headers: Record<string, string> = {}) {
  const res = await realFetch(`${baseUrl}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await res.text();
  let data: any = null;
  try { data = JSON.parse(text); } catch { data = null; }
  return { status: res.status, data, text, headers: res.headers };
}

let token = '';
let projectId = '';

before(async () => {
  const r = await call('POST', '/api/auth/login', { email: FIXTURE_ADMIN.email, password: FIXTURE_ADMIN.password });
  token = r.data.token;
  const created = await call('POST', '/api/projects', { organizationName: `Media Test ${Date.now()}`, category: 'community', contactEmail: 'media@test.example' }, token);
  assert.equal(created.status, 201, created.text);
  projectId = created.data.project.id;
  process.env.GOOGLE_DRIVE_API_KEY = FAKE_KEY;
  stubDrive();
});

after(() => {
  globalThis.fetch = realFetch;
  delete process.env.GOOGLE_DRIVE_API_KEY;
});

const itemRows = () => getDatabase().prepare('SELECT id, drive_file_id, is_approved FROM drive_media_items WHERE project_id = ? ORDER BY drive_file_id').all(projectId) as Array<{ id: string; drive_file_id: string; is_approved: number }>;

describe('Google Drive delivery and synchronisation', () => {
  test('re-synchronising a folder never duplicates items, keeps approvals, and drops files removed from the folder', async () => {
    folderFiles = [
      { id: 'photoA00000000001', name: 'a.jpg', mimeType: 'image/jpeg' },
      { id: 'photoB00000000002', name: 'b.jpg', mimeType: 'image/jpeg' },
      { id: 'notes00000000003', name: 'notes.txt', mimeType: 'text/plain' },
    ];
    const first = await call('POST', '/api/media/drive/connect', { projectId, folderUrl: `https://drive.google.com/drive/folders/${FOLDER}` }, token);
    assert.equal(first.status, 200, first.text);
    assert.equal(first.data.isMock, false);
    assert.deepEqual(itemRows().map((r) => r.drive_file_id), ['photoA00000000001', 'photoB00000000002'], 'unsupported files ignored');

    // Unapprove B, then sync again twice
    const b = itemRows().find((r) => r.drive_file_id === 'photoB00000000002')!;
    assert.equal((await call('PATCH', `/api/media/drive/items/${b.id}`, { isApproved: false, sectionAssignment: 'gallery' }, token)).status, 200);
    for (let i = 0; i < 2; i++) assert.equal((await call('POST', '/api/media/drive/sync', { projectId }, token)).status, 200);
    const rows = itemRows();
    assert.equal(rows.length, 2, 'no duplicates after re-sync');
    assert.equal(rows.find((r) => r.drive_file_id === 'photoB00000000002')!.is_approved, 0, 'approval decision kept');
    assert.equal(rows.find((r) => r.drive_file_id === 'photoB00000000002')!.id, b.id, 'same record kept');

    // A file removed from the folder disappears; a new one is added
    folderFiles = [{ id: 'photoA00000000001', name: 'a.jpg', mimeType: 'image/jpeg' }, { id: 'photoC00000000004', name: 'c.png', mimeType: 'image/png' }];
    await call('POST', '/api/media/drive/sync', { projectId }, token);
    assert.deepEqual(itemRows().map((r) => r.drive_file_id), ['photoA00000000001', 'photoC00000000004']);
  });

  test('a failed sync keeps the previous items and records the error', async () => {
    listStatus = 404;
    const r = await call('POST', '/api/media/drive/sync', { projectId }, token);
    listStatus = 200;
    assert.equal(r.data.success, false);
    assert.equal(itemRows().length, 2, 'previous items kept');
    const report = (await call('GET', `/api/projects/${projectId}/completeness`, undefined, token)).data.report;
    assert.ok(report.media.failed.length >= 1, 'failure visible in the completeness report');
    await call('POST', '/api/media/drive/sync', { projectId }, token);
  });

  test('the proxy streams an approved file with server-side credentials and never exposes them', async () => {
    seen.length = 0;
    const r = await realFetch(`${baseUrl}/api/media/drive/proxy/photoA00000000001`);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'image/jpeg');
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.match(r.headers.get('cache-control') || '', /max-age=\d+/);
    const body = await r.text();
    assert.equal(body, 'bytes-of-photoA00000000001');
    assert.ok(seen.some((u) => u.includes('photoA00000000001') && u.includes('alt=media')), 'fetched from Drive on the server');
    assert.ok(![...r.headers.values()].some((v) => v.includes(FAKE_KEY)) && !body.includes(FAKE_KEY), 'API key never reaches the browser');

    const ranged = await realFetch(`${baseUrl}/api/media/drive/proxy/photoA00000000001`, { headers: { Range: 'bytes=0-3' } });
    assert.equal(ranged.status, 206, 'video seeking: ranges are forwarded');
    assert.ok(ranged.headers.get('content-range'));
  });

  test('the proxy is not an open proxy: unknown, unapproved, malformed and inaccessible files are refused', async () => {
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/someoneElsesFile0001`)).status, 404, 'not a registered item');
    // C is approved by default; unapprove it
    const c = itemRows().find((r) => r.drive_file_id === 'photoC00000000004')!;
    await call('PATCH', `/api/media/drive/items/${c.id}`, { isApproved: false, sectionAssignment: 'gallery' }, token);
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/photoC00000000004`)).status, 404, 'unapproved items are not served');
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/bad..id`)).status, 404);

    getDatabase().prepare("INSERT INTO drive_media_items (id, project_id, source_id, drive_file_id, name, mime_type, media_type, is_approved, section_assignment, created_at) VALUES ('dmi_gone', ?, NULL, 'gone000000000000', 'gone.jpg', 'image/jpeg', 'image', 1, 'gallery', ?)").run(projectId, new Date().toISOString());
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/gone000000000000`)).status, 404, 'deleted on Drive');

    delete process.env.GOOGLE_DRIVE_API_KEY;
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/photoA00000000001`)).status, 503, 'not configured');
    process.env.GOOGLE_DRIVE_API_KEY = FAKE_KEY;
  });

  test('the published website carries proxy URLs, no Drive credentials, folder links or bare file ids', async () => {
    const gen = await call('POST', `/api/projects/${projectId}/generate`, {}, token);
    assert.equal(gen.status, 200, gen.text);
    const slug = `media-test-${Date.now()}`;
    assert.equal((await call('POST', `/api/projects/${projectId}/publish`, { siteSlug: slug }, token)).status, 200);
    const live = await call('GET', `/api/live/${slug}`);
    assert.equal(live.status, 200, live.text);
    assert.ok(!live.text.includes(FAKE_KEY), 'no API key');
    assert.ok(!live.text.includes(FOLDER), 'no Drive folder id');
    assert.ok(!live.text.includes('"driveFileId"'), 'no bare Drive file ids');
    assert.ok(live.text.includes('/api/media/drive/proxy/photoA00000000001'), 'approved photo delivered through the proxy');
    assert.ok(!live.text.includes('photoC00000000004'), 'unapproved photo not published');
  });
});

describe('Images pasted as Google Drive links (logo, hero, branding, gallery)', () => {
  const resolve = (url: string, auth = token) => call('POST', '/api/media/drive/image', { url }, auth || undefined);

  test('a shared Drive image link becomes a signed proxy URL that the public proxy serves', async () => {
    const r = await resolve('https://drive.google.com/file/d/logoPng0000000001/view?usp=sharing');
    assert.equal(r.status, 200, r.text);
    assert.match(r.data.url, /^\/api\/media\/drive\/proxy\/logoPng0000000001\?sig=[0-9a-f]{32}$/);
    assert.equal(r.data.mimeType, 'image/png');
    assert.ok(!r.text.includes(FAKE_KEY), 'no API key in the response');

    const served = await realFetch(`${baseUrl}${r.data.url}`);
    assert.equal(served.status, 200);
    assert.equal(served.headers.get('content-type'), 'image/jpeg');
    assert.equal(await served.text(), 'bytes-of-logoPng0000000001');

    // The same file without a signature, or with a forged/other file's signature, is not served (not an open proxy).
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/logoPng0000000001`)).status, 404);
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/logoPng0000000001?sig=${'0'.repeat(32)}`)).status, 404);
    const sig = new URL(r.data.url, baseUrl).searchParams.get('sig');
    assert.equal((await realFetch(`${baseUrl}/api/media/drive/proxy/someoneElsesFile0001?sig=${sig}`)).status, 404);
  });

  test('the open?id= link form is accepted too', async () => {
    const r = await resolve('https://drive.google.com/open?id=logoPng0000000001');
    assert.equal(r.status, 200, r.text);
    assert.match(r.data.url, /proxy\/logoPng0000000001\?sig=/);
  });

  test('folder links, non-Drive text, unshared files and non-image files are refused with a clear message', async () => {
    const folder = await resolve(`https://drive.google.com/drive/folders/${FOLDER}`);
    assert.equal(folder.status, 400);
    assert.match(folder.data.error, /folder link/i);

    assert.equal((await resolve('not a link')).status, 400);

    const unshared = await resolve('https://drive.google.com/file/d/privateFile000001/view');
    assert.equal(unshared.status, 400);
    assert.match(unshared.data.error, /Anyone with the link/);

    assert.equal((await resolve('https://drive.google.com/file/d/brochurePdf000001/view')).status, 400, 'PDF refused');
    assert.equal((await resolve('https://drive.google.com/file/d/vectorSvg00000001/view')).status, 400, 'SVG refused');
  });

  test('only signed-in Admins can create links, and only when Drive is configured', async () => {
    assert.equal((await call('POST', '/api/media/drive/image', { url: 'https://drive.google.com/file/d/logoPng0000000001/view' })).status, 401);
    delete process.env.GOOGLE_DRIVE_API_KEY;
    const r = await resolve('https://drive.google.com/file/d/logoPng0000000001/view');
    process.env.GOOGLE_DRIVE_API_KEY = FAKE_KEY;
    assert.equal(r.status, 503);
    assert.match(r.data.error, /GOOGLE_DRIVE_API_KEY/);
  });

  test('a signed link never delivers a file that is no longer an image', async () => {
    const r = await resolve('https://drive.google.com/file/d/swapped0000000001/view');
    assert.equal(r.status, 200, r.text);
    assert.equal((await realFetch(`${baseUrl}${r.data.url}`)).status, 415);
  });
});

describe('YouTube links', () => {
  test('adding the same video or playlist twice stores it once, with its type', async () => {
    for (let i = 0; i < 2; i++) {
      assert.ok([200, 201].includes((await call('POST', '/api/media/youtube', { projectId, url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' }, token)).status));
      assert.ok([200, 201].includes((await call('POST', '/api/media/youtube', { projectId, url: 'https://www.youtube.com/playlist?list=PLmediaTest0001' }, token)).status));
    }
    const rows = getDatabase().prepare('SELECT video_id, video_type FROM youtube_videos WHERE project_id = ? ORDER BY video_id').all(projectId) as Array<{ video_id: string; video_type: string }>;
    assert.deepEqual(rows.map((r) => [r.video_id, r.video_type]), [['PLmediaTest0001', 'playlist'], ['aqz-KE-bpKQ', 'video']]);
    const listed = await call('GET', `/api/media/youtube/${projectId}`, undefined, token);
    assert.equal(listed.data.videos.find((v: { videoId: string }) => v.videoId === 'PLmediaTest0001').videoType, 'playlist');
  });
});
