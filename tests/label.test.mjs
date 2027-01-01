import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ALLERGENS, SAMPLE, SHEETS, allergenSheetHtml, asksHtml, cellsHtml, contains, ingredientHtml, labelHtml, needsCopy, netPt, netText, open, per100, perUnit, problems, servings, settle, show, stepOf, suspects} from '../site/static/assets/label.js';
import {examplePage, methodPage} from '../scripts/labels.mjs';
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

test('numbers are rounded once, from the unrounded value', () => {
  assert.equal(show(1.647, 'g'), '1.6 g');   // 1.65 on the way would give 1.7
  assert.equal(show(1.6455, 'g'), '1.6 g');
  assert.equal(show(2.349, 'g'), '2.3 g');
  assert.equal(show(9.949, 'g'), '9.9 g');
  assert.equal(show(99.949, 'g'), '99.9 g');
  assert.equal(show(0.0499, 'g'), 'less than 0.1 g');
  assert.equal(show(1.45, 'g'), '1.5 g');
  assert.equal(show(4.35 * 3, 'g'), '13.1 g');
  assert.equal(show(99.46, 'mg'), '99 mg');  // 99.5 on the way would give 100
  assert.equal(show(9.496, 'mg'), '9 mg');
  assert.equal(show(999.4, 'kJ'), '999 kJ');
  assert.equal(show(999.6, 'kJ'), '1000 kJ');
  assert.equal(show(2064.9, 'kJ'), '2060 kJ');
  assert.equal(show(2065, 'kJ'), '2070 kJ');
});

test('rounding matches exact integer arithmetic across the range', () => {
  for (let n = 1; n < 1200000; n += 37) { // v = n / 1000
    const step = n < 99950 ? 100 : 1000, want = Math.floor((n + step / 2) / step) * step;
    const got = show(n / 1000, 'g');
    if (n >= 999500) break;
    assert.equal(got, want === 0 ? 'less than 0.1 g' : step === 100 ? `${(want / 1000).toFixed(1)} g` : `${want / 1000} g`, String(n));
    let s = 1000; while (n >= 999.5 * s) s *= 10;
    const w = Math.floor((n + s / 2) / s) * s;
    assert.equal(show(n / 1000, 'mg'), w === 0 ? 'less than 1 mg' : `${w / 1000} mg`, String(n));
  }
});

test('every figure on the sample label, and the method page, agree with the sums', () => {
  const s = SAMPLE(foods), t = text(labelHtml(s));
  // Batch totals by hand in thousandths, then per 100 g (finished weight 1000 g) and per 30 g serving.
  const want = [['Energy', 'kJ', 0], ['Protein', 'g', 1], ['Fat, total', 'g', 2], ['- saturated', 'g', 3], ['Carbohydrate', 'g', 4], ['- sugars', 'g', 5], ['Sodium', 'mg', 6]];
  for (const [name, unit, k] of want) {
    const batch = s.ingredients.reduce((x, i) => x + Math.round(i.grams * i.per[k] * 100), 0) / 1e4;
    const fig = v => unit === 'g' ? (Math.round(v * 10) / 10).toFixed(1) : String(v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v));
    assert.ok(t.includes(`${name}${fig(batch * 0.03)} ${unit}${fig(batch * 0.1)} ${unit}`), `${name} ${fig(batch * 0.03)} ${fig(batch * 0.1)}\n${t}`);
  }
  const method = text(methodPage().body);
  assert.match(method, /bring 54\.85 g\./);
  assert.match(method, /is 5\.485 g per 100 g/);
  assert.match(method, /which is 1\.6455 g/);
  assert.match(method, /shows 5\.5 g per 100 g and 1\.6 g per serving/);
  assert.match(t, /Protein1\.6 g5\.5 g/);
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
    assert.deepEqual(suspects(f), f.name === 'desiccated coconut' ? ['sulphites'] : [], f.name); // some coconut has 220 or 223 added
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
  assert.match(stop({ingredients: [ing('milk chocolate', 5, [], {pack: 'y'})]}), /copy the ingredients.*may contain milk/);
});

const ready = {...SAMPLE(foods), panel: false};
test('a label with an unanswered allergen never prints and never shows a finished Contains line', () => {
  // The case found on 28 December 2026: almond typed by hand beside milk chocolate from the list.
  const choc = {...ing('milk chocolate', 200, ['milk', 'soy'], {pack: 'y', text: 'sugar, milk solids, cocoa butter, cocoa mass, emulsifier (soy lecithin)'})};
  const p = {...ready, product: 'Almond shortbread', ingredients: [ing('almond', 100), choc]};
  assert.deepEqual(problems(p).stop, ['almond: this may contain almond. Check the pack, then answer yes or no.']);
  assert.doesNotMatch(text(labelHtml(p)), /Contains milk/);
  assert.match(text(labelHtml(p)), /Allergen line not ready\. Still to answer: almond\./);
  const yes = {...p, ingredients: [ing('almond', 100, ['almond']), choc]};
  assert.deepEqual(problems(yes).stop, []);
  assert.match(text(labelHtml(yes)), /Contains milk, soy, almond\./);
  const no = {...p, ingredients: [ing('almond', 100, [], {no: ['almond']}), choc]};
  assert.match(problems(no).stop.join(), /None of these/); // still has to say what it is, because nothing is ticked
  assert.deepEqual(problems({...p, ingredients: [ing('almond', 100, [], {no: ['almond'], none: true}), choc]}).stop, []);
});

test('plurals, spellings, other languages and pack text all ask', () => {
  const cases = {
    'Almonds': 'almond', 'ALMOND-MEAL': 'almond', 'marzipan': 'almond', 'badam': 'almond', '아몬드 가루': 'almond', '杏仁粉': 'almond', 'cashewnuts': 'cashew', 'kaju': 'cashew', 'filberts': 'hazelnut', 'Nutella': 'hazelnut',
    'walnuts': 'walnut', 'pinenuts': 'pinenut', 'pine kernels': 'pinenut', 'macadamias': 'macadamia', 'pistache': 'pistachio', 'pecans': 'pecan', 'brazils': 'brazil', 'groundnuts': 'peanut', 'satay sauce': 'peanut', '땅콩버터': 'peanut',
    'tahina': 'sesame', 'hummus': 'sesame', 'free range eggs': 'egg', 'aioli': 'egg', 'yoghurt': 'milk', 'yogurt': 'milk', 'crème fraîche': 'milk', 'parmesan': 'milk', '버터': 'milk', 'dairy blend': 'milk',
    'panko': 'wheat', 'soy sauce': 'wheat', 'atta': 'wheat', 'malt extract': 'barley', 'oatmeal': 'oats', 'rye bread': 'rye', 'edamame': 'soy', 'E322': 'soy', 'dashi': 'fish', 'Worcestershire sauce': 'fish', 'shrimp paste': 'crustacean', 'calamari': 'mollusc', 'lupini': 'lupin',
    'preservative (220)': 'sulphites', 'E223': 'sulphites', 'sodium metabisulfite': 'sulphites', 'dried apricots': 'sulphites', 'egg free mayonnaise with milk': 'milk',
  };
  for (const [n, id] of Object.entries(cases)) {
    if (n !== 'E322') assert.ok(suspects({name: n}).includes(id), `${n} should ask about ${id}: ${suspects({name: n})}`);
    assert.ok(suspects({name: 'thing', text: `sugar, ${n.replace('E322', '322')}, salt`}).includes(id), `pack text ${n}`);
  }
  // An allergen that is ticked doesn't hide another one that isn't.
  assert.deepEqual(suspects({name: 'coconut milk chocolate', allergens: ['soy']}), ['milk']);
  for (const n of ['rice flour', 'coconut milk', 'cocoa butter', 'cream of tartar', 'nutmeg', 'doughnut icing', 'gluten free plain flour', 'sunflower lecithin']) assert.deepEqual(suspects({name: n}), [], n);
});

test('a food we have no word for still has to be answered for, unless it is on our list', () => {
  for (const n of ['almnd', 'Mandelmehl', 'caramel sauce', 'secret mix']) assert.equal(open({ingredients: [ing(n, 10)]}).length, 1, n);
  assert.deepEqual(open({ingredients: [ing('secret mix', 10, [], {none: true})]}), []);
  assert.deepEqual(open({ingredients: [ing('sugar', 10, [], {listed: true})]}), []);
  assert.equal(settle(ing('mixed nuts', 10, ['milk'])).nuts, true);
  assert.equal(settle(ing('mixed nuts', 10, ['cashew'])).nuts, false);
  // Saying "none of these" doesn't cancel a named allergen.
  assert.equal(open({ingredients: [ing('almonds', 10, [], {none: true})]}).length, 1);
});

test('a mixed ingredient needs its own ingredients when it is 5% or more', () => {
  const mix = more => ({...ing('milk chocolate', 200, ['milk', 'soy']), pack: 'y', ...more}), p = i => ({...ready, ingredients: [i, ing('sugar', 100, [], {listed: true})]});
  assert.match(problems(p(mix())).stop.join(), /copy the ingredients/);
  assert.equal(needsCopy(mix({single: true}), p(mix())), false);
  assert.deepEqual(problems(p(mix({text: 'sugar, milk solids, soy lecithin'}))).stop, []);
  // 4.8% of what went in, 5.6% of what came out of the oven.
  const small = mix({grams: 5}); assert.equal(needsCopy(small, {ingredients: [small, ing('sugar', 100)], finalWeight: 90}), true);
});

test('an empty label shows no half sentences, and the name is compared with the ticks', () => {
  assert.doesNotMatch(text(labelHtml({ingredients: []})), /Ingredients/);
  assert.match(problems({...ready, product: 'Walnut cookies'}).check.join(), /points to walnut/);
  assert.doesNotMatch(problems({...ready, product: 'Nut free cookies'}).check.join(), /points to/);
});

test('the grey hints for empty parts show in the preview only', () => {
  const none = {ingredients: [], panel: true};
  assert.equal((labelHtml(none, {ghost: true}).match(/class="lab-ghost/g) || []).length, 7);
  assert.doesNotMatch(labelHtml(none), /lab-ghost/);
  assert.equal(labelHtml(SAMPLE(foods), {ghost: true}), labelHtml(SAMPLE(foods)));
  // Every hinted part also stops the print.
  assert.equal(problems(none).stop.length, 9);
});

test('the label question gives the right answer', () => {
  assert.equal(need({sell: 'away', small: 'no'}), null);
  assert.match(need({sell: 'away', small: 'no', claim: 'no'}).title, /^Yes/);
  assert.match(need({sell: 'away', small: 'yes', claim: 'no'}).lines.join(' '), /No nutrition panel/);
  assert.match(need({sell: 'away', small: 'yes', claim: 'yes'}).lines.join(' '), /A nutrition panel, because/);
  for (const sell of ['same', 'front', 'fund']) assert.match(need({sell, small: 'no', claim: 'no'}).title + need({sell, small: 'no', claim: 'no'}).lines[0], /^No.*allergens/);
});

test('the label example has one number for each part in its list', () => {
  const {body} = examplePage();
  const marks = [...body.matchAll(/class="mark" aria-hidden="true">(\d+)</g)].map(m => Number(m[1]));
  assert.deepEqual(marks, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(body.split('<li><p><strong>').length - 1, 12);
});

test('A4 sheets hold 8, 6 or 4 labels inside the page and never overlap', () => {
  for (const n of [8, 6, 4]) {
    const cells = [...cellsHtml(n, 'x').matchAll(/left:([\d.]+)mm;top:([\d.]+)mm;width:([\d.]+)mm;height:([\d.]+)mm/g)].map(m => m.slice(1).map(Number));
    assert.equal(cells.length, n);
    for (const [l, t, w, h] of cells) assert.ok(l >= 0 && t >= 0 && l + w <= 210 && t + h <= 297);
    cells.forEach((a, i) => cells.slice(i + 1).forEach(b => assert.ok(a[0] + a[2] <= b[0] + 0.02 || b[0] + b[2] <= a[0] + 0.02 || a[1] + a[3] <= b[1] + 0.02 || b[1] + b[3] <= a[1] + 0.02)));
    assert.ok(SHEETS[n].rows * 2 === n);
  }
});

test('the allergen sheet lists every product with its own allergens', () => {
  const s = SAMPLE(foods), jam = {...s, product: 'Jam <b>', ingredients: [ing('strawberries', 500), ing('sugar', 400)]};
  const html = allergenSheetHtml([s, jam], '2026-12-28');
  assert.match(html, /Dark chocolate chip cookies<\/th><td><b>wheat, gluten, milk, egg, soy<\/b>/);
  assert.match(html, /Jam &lt;b&gt;<\/th><td>None that must be declared/);
  assert.match(html, /Sample Bakery, 28 Dec 2026/);
});

test('the small line is on a label only when asked for', () => {
  const s = SAMPLE(foods);
  assert.ok(!labelHtml(s).includes('thenerdbites'));
  assert.ok(labelHtml(s, {credit: true}).includes('Made with thenerdbites.com'));
});

test('nothing about the label pack is on the site while it can’t be bought', async () => {
  const {labelPage, packLive} = await import('../scripts/labels.mjs');
  if (!packLive) assert.doesNotMatch(labelPage().body, /label pack|pack-tools|Made with thenerdbites/i);
});

test('a renamed ingredient cannot keep the old numbers unnoticed', () => {
  const flour = {name: 'granola', grams: 100, per: [1, 1, 1, 1, 1, 1, 1], allergens: ['wheat'], from: 'plain wheat flour'};
  assert.equal(settle(flour).swap, true);
  assert.equal(settle({...flour, kept: true}).swap, false);
  assert.equal(settle({...flour, name: 'plain wheat flour'}).swap, false);
  assert.ok(problems({product: 'x', ingredients: [flour]}).stop.some(m => m.includes('still those of plain wheat flour')));
  assert.match(asksHtml(flour), /Clear them/);
});

test('no nutrition panel is drawn while an ingredient has no numbers', () => {
  const p = {product: 'x', serve: 30, pack: 90, ingredients: [{name: 'sugar', grams: 100, per: [1700, 0, 0, 0, 100, 100, 0], listed: true}, {name: 'granola', grams: 100, per: ['', '', '', '', '', '', ''], none: true}]};
  assert.match(labelHtml(p), /Nutrition panel not ready\. Still to fill in: granola\./);
  assert.doesNotMatch(labelHtml(p), /<table>/);
  assert.doesNotMatch(labelHtml({...p, panel: false}), /Nutrition panel not ready/);
});

// Net volume for liquids, and the size of the net weight (National Trade Measurement Regulations 4.10 to 4.14, Code 1.2.8).
const liquid = (more = {}) => ({...SAMPLE(foods), product: 'Tomato relish', unit: 'mL', density: 110, pack: 250, serve: 20, side: '230', ...more});

test('a liquid gets a net volume and a panel per 100 mL', () => {
  // 1000 g finished batch with 200 g of a food at 50 g of sugars per 100 g: 10 g per 100 g. 100 mL weighs 110 g, so 11 g per 100 mL and 2.2 g per 20 mL.
  const p = liquid({finalWeight: 1000, ingredients: [ing('sugar mix', 200, [], {per: [1000, 0, 0, 0, 50, 50, 0], none: true})]});
  assert.ok(Math.abs(perUnit(p)[5] - 11) < 1e-9);
  assert.ok(Math.abs(perUnit({...p, unit: 'g'})[5] - 10) < 1e-9);
  const html = labelHtml(p);
  assert.match(html, /250 mL net/); assert.match(html, /Serving size: 20 mL/); assert.match(html, /per 100 mL/);
  assert.match(html, /<td>2\.2 g<\/td><td>11(\.0)? g<\/td>/);
  assert.match(html, /Servings per package: (about )?12/i);
  assert.doesNotMatch(html, /per 100 g|250 g/);
});

test('a liquid needs the weight of 100 mL before its panel is drawn', () => {
  const p = liquid({density: ''});
  assert.match(problems(p).stop.join(), /Weigh 100 mL/);
  assert.doesNotMatch(labelHtml(p), /per 100 mL/);
  assert.doesNotMatch(problems({...p, panel: false}).stop.join(), /Weigh 100 mL/);
  assert.match(problems(liquid({density: 350})).check.join(), /without the jug/);
});

test('large packs read in kilograms and litres, with three figures at most', () => {
  assert.equal(netText({pack: 999, unit: 'g'}), '999 g'); assert.equal(netText({pack: 1000, unit: 'g'}), '1 kg');
  assert.equal(netText({pack: 1250, unit: 'g'}), '1.25 kg'); assert.equal(netText({pack: 1500, unit: 'mL'}), '1.5 L');
  assert.match(problems({...SAMPLE(foods), pack: 1255}).stop.join(), /three figures/);
  assert.deepEqual(problems({...SAMPLE(foods), pack: 1250}).stop, []);
});

test('the net weight is never printed smaller than the rule for the pack', () => {
  // Height of a small letter in Arial is 0.519 of the type size.
  for (const [side, mm] of [['120', 2], ['230', 2.5], ['360', 3.3], ['999', 4.8]]) assert.ok(netPt(side) * 0.35278 * 0.519 >= mm, side);
  assert.match(problems({...SAMPLE(foods), side: ''}).stop.join(), /longest side/);
});

test('the wrong kind of measure is pointed out, and each message leads to step 2', () => {
  const check = (product, unit) => problems({...liquid({product}), unit}).check.join(' ');
  assert.match(check('Chilli sauce', 'g'), /By volume/); assert.match(check('Raw honey', 'mL'), /net weight/); assert.match(check('Mango sorbet', 'g'), /ices/);
  for (const fine of ['Dark chocolate chip cookies', 'Golden syrup', 'Raw honey', 'Olive oil crackers', 'Sour cream']) assert.equal(check(fine, 'g'), '', fine);
  for (const m of [...problems(liquid({density: '', pack: '', serve: '', side: ''})).stop]) assert.equal(stepOf(m), 2, m);
});

test('fruit and other foods that often have added sulphites get a question that names them', () => {
  const asks = ['dried apricots', 'Dried apple', 'dried apple rings', 'dried diced apricots', 'dried pineapple', 'dried figs', 'dried pawpaw', 'dried papaya', 'mixed dried fruit', 'apricots, dried', 'apple (dried)', 'glacé cherries', 'glace cherry', 'Glacé red cherries', 'cherries, glacé', 'GLACÉ GINGER', 'glace\u0301 fruit', 'mixed peel', 'candied peel', 'candied orange peel', 'crystallised ginger', 'crystallized ginger', 'maraschino cherries', 'golden sultanas', 'desiccated coconut', 'shredded coconut', 'coconut flakes', 'red wine', 'raspberry cordial', 'pork sausages', 'preservative (227)'];
  for (const n of asks) {
    assert.deepEqual(suspects({name: n}).filter(id => id === 'sulphites'), ['sulphites'], n);
    assert.match(asksHtml(ing(n, 100), null), /Does its pack list <b>sulphites<\/b>, or a number from 220 to 228\?/, n);
    assert.equal(problems({...ready, ingredients: [ing(n, 100)]}).stop.length > 0, true, n);
  }
  for (const n of ['fresh figs', 'apple', 'apple juice', 'cherries', 'ground ginger', 'orange zest', 'pineapple', 'glacé icing', 'candied pecans', 'coconut milk', 'coconut oil', 'coconut sugar', 'dried yeast', 'dried basil', 'sultanas', 'raisins', 'dried dates', 'prunes', 'mixed berries', 'dried oregano and apple']) assert.ok(!suspects({name: n}).includes('sulphites'), n);
  // Yes puts it in both places on the label.
  const p = {...ready, product: 'Fruit cake', ingredients: [ing('glacé cherries', 100, ['sulphites'])]};
  assert.deepEqual(problems(p).stop, []);
  assert.match(labelHtml(p), /<b>Contains sulphites\.<\/b>/); assert.match(text(labelHtml(p)), /glacé cherries \(sulphites\)/);
});
