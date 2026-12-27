import test from 'node:test';
import assert from 'node:assert/strict';
import {calc, levers, money} from '../site/static/assets/break-even.js';
import {SAMPLE, calculatorPage} from '../scripts/owners.mjs';

const TIGHT = {spend: 32, food: 31, vari: 4, wage: 7800, rent: 2400, oth: 1450, days: 6, exp: 100};
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`);

test('sample numbers: GST comes off first and guest counts round up', () => {
  const r = calc(SAMPLE);
  near(r.per, 45);
  assert.equal(r.week, 378);
  assert.equal(r.day, 76);
  near(r.profit, 3250);
  near(r.maxRent, 6250);
});

test('paying exactly the maximum rent lands the week on zero', () => {
  for (const v of [SAMPLE, TIGHT]) near(calc({...v, rent: calc(v).maxRent}).profit, 0);
});

test('a price rise keeps the food on the plate the same', () => {
  const price = levers(SAMPLE).find(l => l.id === 'price');
  const sales = SAMPLE.exp * SAMPLE.days * SAMPLE.spend / 1.1;
  near(price.gain, sales * 0.05 * (1 - SAMPLE.vari / 100));
});

test('levers are sorted by what they add', () => {
  const gains = levers(TIGHT).map(l => l.gain);
  assert.deepEqual(gains, [...gains].sort((a, b) => b - a));
});

test('no break-even when costs eat the whole spend, or with no opening days', () => {
  assert.equal(calc({...SAMPLE, food: 96}).ok, false);
  assert.equal(calc({...SAMPLE, days: 0}).ok, false);
});

test('calculator page is prefilled with the same result the script draws', () => {
  assert.ok(calculatorPage().body.includes('76 guests a day to break even'));
});
