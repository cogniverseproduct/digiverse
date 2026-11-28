import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getPostgresConnectionSettings, getProductionConfigProblems } from '../../src/config.js';

const PEM = '-----BEGIN CERTIFICATE-----\nMIIDxTCCAq2gAwIBAgIUTEST\n-----END CERTIFICATE-----';
const URL_BASE = 'postgresql://postgres.ref:pa%40ss@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres';
const saved = { ca: process.env.DATABASE_SSL_CA, url: process.env.DATABASE_URL, vercel: process.env.VERCEL };

afterEach(() => {
  for (const [name, value] of [['DATABASE_SSL_CA', saved.ca], ['DATABASE_URL', saved.url], ['VERCEL', saved.vercel]] as const) {
    if (value === undefined) delete process.env[name]; else process.env[name] = value;
  }
});

describe('Postgres TLS settings (DATABASE_SSL_CA)', () => {
  test('without a CA the URL is used exactly as given', () => {
    delete process.env.DATABASE_SSL_CA;
    assert.deepEqual(getPostgresConnectionSettings(`${URL_BASE}?sslmode=no-verify`), { connectionString: `${URL_BASE}?sslmode=no-verify` });
  });

  test('with a CA: verified TLS, and URL TLS parameters removed so they cannot override it', () => {
    process.env.DATABASE_SSL_CA = PEM;
    const s = getPostgresConnectionSettings(`${URL_BASE}?sslmode=no-verify&application_name=dv`);
    assert.deepEqual(s.ssl, { ca: PEM, rejectUnauthorized: true });
    assert.ok(!/sslmode/.test(s.connectionString));
    assert.match(s.connectionString, /application_name=dv/, 'other parameters kept');
    assert.match(s.connectionString, /:pa%40ss@/, 'encoded password kept');
  });

  test('a one-line value with literal \\n is accepted', () => {
    process.env.DATABASE_SSL_CA = PEM.replace(/\n/g, '\\n');
    assert.equal(getPostgresConnectionSettings(URL_BASE).ssl?.ca, PEM);
  });

  test('a value that is not a certificate is an error, never a silent unverified connection', () => {
    process.env.DATABASE_SSL_CA = 'prod-ca-2021.crt';
    assert.throws(() => getPostgresConnectionSettings(URL_BASE), /not a PEM certificate/);
  });

  test('on Vercel an unencrypted or unverified DATABASE_URL is reported at boot', () => {
    process.env.VERCEL = '1';
    delete process.env.DATABASE_SSL_CA;
    process.env.DATABASE_URL = URL_BASE;
    assert.ok(getProductionConfigProblems().some((p) => /without encryption/.test(p)));
    process.env.DATABASE_URL = `${URL_BASE}?sslmode=no-verify`;
    assert.ok(getProductionConfigProblems().some((p) => /not verified/.test(p)));
    process.env.DATABASE_SSL_CA = PEM;
    assert.ok(!getProductionConfigProblems().some((p) => /DATABASE_URL/.test(p)));
  });
});
