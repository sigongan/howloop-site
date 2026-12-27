import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ALLERGENS, SAMPLE, contains, ingredientHtml, labelHtml, per100, problems, servings, show, suspects} from '../site/static/assets/label.js';
import {need} from '../site/static/assets/need.js';

const {foods} = JSON.parse(await readFile(new URL('../site/static/assets/ingredients.json', import.meta.url)));
const text = html => html.replace(/<[^>]+>/g, '');
const ing = (name, grams, allergens = [], more = {}) => ({name, grams, per: [100, 1, 1, 0, 1, 0, 1], allergens, text: '', ...more});

test('nutrition per 100 g matches a sum done by hand', () => {
  const a = {name: 'a', grams: 300, per: [1479, 10, 1.3, 0.2, 73.2, 1.9, 3]}, b = {name: 'b', grams: 200, per: [3069, 1.1, 82.2, 56.9, 0.6, 0.6, 776]};
  const v = per100([a, b], 450);
  assert.ok(Math.abs(v[0] - (1479 * 3 + 3069 * 2) / 4.5) < 1e-9);
  assert.ok(Math.abs(v[1] - (30 + 2.2) / 4.5) < 1e-9);
  assert.ok(Math.abs(v[6] - (9 + 1552) / 4.5) < 1e-9);
});

test('the FSANZ worked example for weight change comes out the same', () => {
  // Calculations in the NPC, step 2: 233.93 per 100 g with 8% weight loss is 254.27.
  assert.equal(per100([{grams: 100, per: [233.93]}], 92)[0].toFixed(2), '254.27');
});

test('numbers show at most three significant figures', () => {
  assert.equal(show(2057.4, 'kJ'), '2060 kJ');
  assert.equal(show(12.345, 'g'), '12.3 g');
  assert.equal(show(0, 'g'), '0.0 g');
  assert.equal(show(0.04, 'g'), 'less than 0.1 g');
  assert.equal(show(0.4, 'mg'), 'less than 1 mg');
  assert.equal(show(99.96, 'g'), '100 g');
  assert.equal(show(1234, 'mg'), '1230 mg');
});

test('servings', () => { assert.equal(servings(240, 30), '8'); assert.equal(servings(250, 30), '8.3'); assert.equal(servings('', 30), ''); });

test('every allergen reaches the ingredient list in bold and the Contains line', () => {
  for (const a of ALLERGENS) {
    const i = ing('thing', 10, [a.id]);
    assert.ok(ingredientHtml(i, [i]).includes(`<b>${a.list}</b>`), a.id);
    assert.deepEqual(contains([i]), a.id === 'wheat' ? ['wheat', 'gluten'] : a.sum, a.id);
  }
});

test('an allergen must stand as its own word', () => {
  const show = (n, al, t = '') => { const i = ing(n, 10, al, {text: t}); return ingredientHtml(i, [i]); };
  assert.equal(show('milk powder', ['milk']), '<b>milk</b> powder');
  assert.equal(show('buttermilk', ['milk']), 'buttermilk (<b>milk</b>)');
  assert.equal(show('chocolate', ['milk', 'soy'], 'sugar, milk solids, emulsifier (soya lecithin)'), 'chocolate (sugar, <b>milk</b> solids, emulsifier (<b>soya</b> lecithin))');
  assert.equal(show('eggs', ['egg']), 'eggs (<b>egg</b>)');
});

test('gluten is said once, and oats, rye and barley become gluten', () => {
  assert.deepEqual(contains([ing('a', 1, ['oats']), ing('b', 1, ['barley', 'milk'])]), ['gluten', 'milk']);
  assert.deepEqual(contains([ing('a', 1, ['oats']), ing('b', 1, ['wheat'])]), ['wheat', 'gluten']);
  assert.deepEqual(contains([ing('zero', 0, ['egg'])]), []);
});

test('likely allergens are pointed out, and look-alikes are not', () => {
  assert.deepEqual(suspects({name: 'choc', text: 'sugar, whey powder, emulsifier (soy lecithin)'}), ['milk', 'soy']);
  assert.deepEqual(suspects({name: 'cocoa butter'}), []);
  assert.deepEqual(suspects({name: 'coconut milk'}), []);
  assert.deepEqual(suspects({name: 'rice flour'}), []);
  assert.deepEqual(suspects({name: 'dried apricots', text: 'apricots, preservative (220)'}), ['sulphites']);
  assert.deepEqual(suspects({name: 'peanut butter', allergens: ['peanut']}), []);
});

test('starter foods have the allergens their names point to, and sane numbers', () => {
  assert.ok(foods.length > 50);
  for (const f of foods) {
    assert.deepEqual(suspects(f), [], f.name);
    assert.match(f.key, /^F\d{6}$/);
    assert.ok(f.per.length === 7 && f.per.every(n => Number.isFinite(n) && n >= 0), f.name);
    assert.ok(f.per[3] <= f.per[2] && f.per[5] <= f.per[4] && f.per[1] + f.per[2] + f.per[4] <= 103, f.name);
  }
});

test('the sample label is complete, ordered and escaped', () => {
  const s = SAMPLE(foods);
  assert.deepEqual(problems(s), {stop: [], check: []});
  const t = text(labelHtml(s));
  assert.match(t, /Ingredients: wheat flour, dark chocolate \(23%\)/);
  assert.match(t, /Contains wheat, gluten, milk, egg, soy\./);
  assert.match(t, /Servings per package: 8/);
  assert.ok(!labelHtml({...s, product: '<img src=x onerror=alert(1)>', ingredients: [ing('<b>x', 1)]}).includes('<img'));
});

test('missing or wrong input stops the print', () => {
  const s = SAMPLE(foods), stop = more => problems({...s, ...more}).stop.join(' ');
  assert.match(stop({address: 'PO Box 12, Cairns'}), /street address/);
  assert.match(stop({finalWeight: ''}), /finished batch/);
  assert.match(stop({ingredients: [ing('x', 5, [], {per: [1, '', 1, 0, 1, 0, 1]})]}), /nutrition numbers/);
  assert.equal(stop({panel: false, finalWeight: '', serve: ''}), '');
  assert.match(problems({...s, ingredients: [ing('milk chocolate', 5, [], {pack: 'y'})]}).check.join(' '), /copy the ingredients.*may contain milk/);
});

test('the label question gives the right answer', () => {
  assert.equal(need({sell: 'away', small: 'no'}), null);
  assert.match(need({sell: 'away', small: 'no', claim: 'no'}).title, /^Yes/);
  assert.match(need({sell: 'away', small: 'yes', claim: 'no'}).lines.join(' '), /No nutrition panel/);
  assert.match(need({sell: 'away', small: 'yes', claim: 'yes'}).lines.join(' '), /A nutrition panel, because/);
  for (const sell of ['same', 'front', 'fund']) assert.match(need({sell, small: 'no', claim: 'no'}).title + need({sell, small: 'no', claim: 'no'}).lines[0], /^No.*allergens/);
});
