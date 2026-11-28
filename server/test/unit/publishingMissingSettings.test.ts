import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missingPublishingSettings } from '../../src/services/publishing/deploymentService.js';
import type { PublishingConfig } from '../../src/config.js';

const base: PublishingConfig = { enabled: false, mockMode: false, mockStepMs: 0, mockOutcome: 'ready', mode: 'not_configured' };

test('names every missing publishing setting (both accepted names)', () => {
  assert.deepEqual(missingPublishingSettings(base), ['VERCEL_ENABLED=true (or DIGIVERSE_VERCEL_ENABLED)', 'VERCEL_TOKEN (or DIGIVERSE_VERCEL_TOKEN)', 'VERCEL_TEAM_ID (or DIGIVERSE_VERCEL_TEAM_ID)']);
  assert.deepEqual(missingPublishingSettings({ ...base, enabled: true, teamId: 'team_x' }), ['VERCEL_TOKEN (or DIGIVERSE_VERCEL_TOKEN)'], 'enabled without a token');
});

test('nothing is reported once publishing is live or simulated', () => {
  assert.deepEqual(missingPublishingSettings({ ...base, enabled: true, token: 't', teamId: 'team_x', mode: 'live' }), []);
  assert.deepEqual(missingPublishingSettings({ ...base, mockMode: true, mode: 'mock' }), []);
});
