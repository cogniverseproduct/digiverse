import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { normalizeEvent } from '../../../client/src/templates/event/kit/data.ts';
import { getEventDemoData, getMinimalEventData } from '../../../client/src/templates/event/demos/demoData.ts';
import { normalizeNgo } from '../../../client/src/templates/ngo/kit/data.ts';
import { getNgoDemoData } from '../../../client/src/templates/ngo/demos/demoData.ts';

/**
 * View-model helpers of the Event and Social & NGO normalisers (moved here from the retired HTML-bundle mapping-engine test; the
 * normalisers outlived that engine and every React design renders from them).
 */

describe('event view: venue and people helpers', () => {
  const view = normalizeEvent({ eventData: getEventDemoData('festival_concert'), requirements: {}, isDemo: true } as never, 'http://localhost');

  test('venueFull joins every venue part the organiser gave', () => {
    assert.equal(view.venueFull, 'The Meadow, 1 Mill Lane, Sampleton, Exampleland');
  });

  test('venueFull is empty when no venue part was given', () => {
    const v = normalizeEvent({ eventData: getMinimalEventData('festival_concert'), requirements: {}, isDemo: false } as never, 'http://localhost');
    assert.equal(v.venueFull, '');
  });

  test('a person name is split into first word and rest, and a one-word name has no rest', () => {
    const marlow = view.speakers.find((s) => s.name === 'Marlow Fox')!;
    assert.equal(marlow.first, 'Marlow');
    assert.equal(marlow.rest, 'Fox');
    const lanterns = view.speakers.find((s) => s.name === 'Lanterns')!;
    assert.equal(lanterns.first, 'Lanterns');
    assert.equal(lanterns.rest, '');
  });

  test('a person with a three-part name keeps the rest in one string', () => {
    const d = getEventDemoData('festival_concert');
    d.speakers[0].name = 'Mary Ann Smith';
    const v = normalizeEvent({ eventData: d, requirements: {}, isDemo: true } as never, 'http://localhost');
    assert.equal(v.speakers[0].first, 'Mary');
    assert.equal(v.speakers[0].rest, 'Ann Smith');
  });
});

describe('ngo view: people name split', () => {
  test('leadership names are split into first word and rest', () => {
    const v = normalizeNgo({ ngoData: getNgoDemoData('grassroots_ngo'), requirements: {}, isDemo: true }, 'http://localhost');
    assert.ok(v.people.length > 0);
    for (const p of v.people) {
      assert.equal(`${p.first}${p.rest ? ' ' + p.rest : ''}`, p.name.replace(/\s+/g, ' ').trim());
    }
  });
});

describe('ngo view: tel link', () => {
  const viewWithPhone = (phone: string) => {
    const d: any = getNgoDemoData('grassroots_ngo');
    d.profile = { ...d.profile, contactPhone: phone };
    return normalizeNgo({ ngoData: d, requirements: {}, isDemo: true }, 'http://localhost');
  };
  test('a phone number with spaces and brackets becomes a clean tel: link', () => {
    assert.equal(viewWithPhone('+44 (0)20 7946 0000').tel, 'tel:+4402079460000');
  });
  test('text that is not a phone number gives no tel link', () => {
    assert.equal(viewWithPhone('call us').tel, '');
    assert.equal(viewWithPhone('').tel, '');
  });
});
