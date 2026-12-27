// Label maths and wording for Australian food labels. Pure functions, used by the page and by the tests.
// Rules followed: Food Standards Code 1.2.3 and Schedule 9 (allergens), 1.2.4 (ingredients), 1.2.8 and Schedule 12 (nutrition panel).

export const ALLERGENS = [
  // id, name in the ingredient list, name after "Contains"
  {id: 'wheat', list: 'wheat', sum: ['wheat', 'gluten']},
  {id: 'rye', list: 'rye', sum: ['gluten']},
  {id: 'barley', list: 'barley', sum: ['gluten']},
  {id: 'oats', list: 'oats', sum: ['gluten']},
  {id: 'milk', list: 'milk', sum: ['milk']},
  {id: 'egg', list: 'egg', sum: ['egg']},
  {id: 'soy', list: 'soy', also: ['soya', 'soybean'], sum: ['soy']},
  {id: 'peanut', list: 'peanut', sum: ['peanut']},
  {id: 'sesame', list: 'sesame', sum: ['sesame']},
  {id: 'almond', list: 'almond', sum: ['almond']},
  {id: 'brazil', list: 'Brazil nut', sum: ['Brazil nut']},
  {id: 'cashew', list: 'cashew', sum: ['cashew']},
  {id: 'hazelnut', list: 'hazelnut', sum: ['hazelnut']},
  {id: 'macadamia', list: 'macadamia', sum: ['macadamia']},
  {id: 'pecan', list: 'pecan', sum: ['pecan']},
  {id: 'pinenut', list: 'pine nut', sum: ['pine nut']},
  {id: 'pistachio', list: 'pistachio', sum: ['pistachio']},
  {id: 'walnut', list: 'walnut', sum: ['walnut']},
  {id: 'fish', list: 'fish', sum: ['fish']},
  {id: 'crustacean', list: 'crustacean', sum: ['crustacean']},
  {id: 'mollusc', list: 'mollusc', sum: ['mollusc']},
  {id: 'lupin', list: 'lupin', sum: ['lupin']},
  {id: 'sulphites', list: 'sulphites', sum: ['sulphites']},
];
export const NUTRIENTS = [
  ['Energy', 'kJ'], ['Protein', 'g'], ['Fat, total', 'g'], ['- saturated', 'g'], ['Carbohydrate', 'g'], ['- sugars', 'g'], ['Sodium', 'mg'],
];

const byId = new Map(ALLERGENS.map(a => [a.id, a]));
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const num = v => { const n = typeof v === 'number' ? v : parseFloat(v); return Number.isFinite(n) && n >= 0 ? n : NaN; };
const grams = i => num(i.grams) || 0;
const word = w => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'iu');

// Words on a pack that usually mean an allergen is there. A prompt for the person, never a decision.
const HINTS = {
  wheat: 'wheat|flour|semolina|spelt|durum|couscous|breadcrumbs?|kamut|triticale', rye: 'rye', barley: 'barley|malt', oats: 'oats?',
  milk: 'milk|butter|buttermilk|cream|cheese|whey|casein|caseinate|yoghurt|yogurt|ghee|lactose|custard',
  egg: 'eggs?|albumen|mayonnaise|meringue', soy: 'soy|soya|soybeans?|tofu|tamari|miso', peanut: 'peanuts?', sesame: 'sesame|tahini',
  almond: 'almonds?|marzipan|frangipane', brazil: 'brazil nuts?', cashew: 'cashews?', hazelnut: 'hazelnuts?|praline|gianduja', macadamia: 'macadamias?',
  pecan: 'pecans?', pinenut: 'pine nuts?', pistachio: 'pistachios?', walnut: 'walnuts?', fish: 'fish|anchov(?:y|ies)|tuna|salmon',
  crustacean: 'prawns?|shrimps?|crabs?|lobsters?|crustaceans?', mollusc: 'oysters?|mussels?|squid|scallops?|clams?|molluscs?', lupin: 'lupins?',
  sulphites: 'sulph?fites?|sul(?:ph|f)ites?|sulph?ur dioxide|metabisulph?ite|22[0-5]|228',
};
const NOT_HINT = {
  wheat: /gluten free flour|rice flour|cornflour|maize|almond flour|coconut flour|buckwheat flour|chickpea flour/i,
  milk: /cocoa butter|peanut butter|almond butter|nut butter|coconut (milk|cream|butter)|almond milk|soy milk|oat milk|cream of tartar|shea butter/i,
};
export function suspects(ing) {
  const text = `${ing.name || ''} ${ing.text || ''}`;
  const have = new Set(ing.allergens || []);
  return ALLERGENS.filter(a => {
    if (have.has(a.id)) return false;
    let t = text;
    if (NOT_HINT[a.id]) t = t.replace(new RegExp(NOT_HINT[a.id].source, 'gi'), ' ');
    return new RegExp(`(?<![\\p{L}\\p{N}])(?:${HINTS[a.id]})(?![\\p{L}\\p{N}])`, 'iu').test(t);
  }).map(a => a.id);
}

export const total = ings => ings.reduce((s, i) => s + grams(i), 0);

// Average quantities per 100 g of the finished food.
export function per100(ings, finalWeight) {
  const w = num(finalWeight) || total(ings);
  const sum = NUTRIENTS.map((_, k) => ings.reduce((s, i) => s + grams(i) * (num(i.per?.[k]) || 0) / 100, 0));
  return sum.map(v => v / w * 100);
}

// At most three significant figures (1.2.8), and no false precision: whole kJ and mg, one decimal for grams.
// Rounds once, from the unrounded value. The tiny nudge stops 1.45 stored as 1.4499999 from going down.
export function show(v, unit) {
  const round = step => Math.round(v / step + 1e-9) * step;
  if (unit === 'g') {
    if (v > 0 && round(0.1) === 0) return 'less than 0.1 g';
    return v < 99.95 ? `${round(0.1).toFixed(1)} g` : `${round(1)} g`;
  }
  if (v > 0 && round(1) === 0) return `less than 1 ${unit}`;
  let step = 1;
  while (v / step >= 999.5) step *= 10;
  return `${round(step)} ${unit}`;
}

export function servings(pack, serve) {
  const n = num(pack) / num(serve);
  if (!Number.isFinite(n) || n <= 0) return '';
  const near = Math.round(n);
  return near >= 1 && Math.abs(n - near) < 0.05 ? String(near) : String(Math.round(n * 10) / 10);
}

export const share = (ing, ings) => grams(ing) / total(ings) * 100;

// One ingredient with its allergens in bold, each as a separate word.
export function ingredientHtml(ing, ings) {
  const name = (ing.name || '').trim();
  const text = (ing.text || '').trim().replace(/^ingredients?:\s*/i, '').replace(/\.$/, '');
  const pct = ing.percent ? ` (${Math.round(share(ing, ings))}%)` : '';
  let html = esc(name) + pct + (text ? ` (${esc(text)})` : '');
  const missing = [];
  for (const id of ing.allergens || []) {
    const a = byId.get(id);
    if (!a) continue;
    const found = [a.list, ...(a.also || [])].find(w => word(w).test(html));
    if (found) html = html.replace(new RegExp(word(found).source, 'giu'), m => `<b>${m}</b>`);
    else missing.push(`<b>${esc(a.list)}</b>`);
  }
  return html + (missing.length ? ` (${missing.join(', ')})` : '');
}
export const ordered = ings => ings.filter(i => grams(i) > 0 && (i.name || '').trim()).sort((a, b) => grams(b) - grams(a));

export function contains(ings) {
  const ids = new Set(ings.filter(i => grams(i) > 0).flatMap(i => i.allergens || []));
  const words = ALLERGENS.filter(a => ids.has(a.id)).flatMap(a => a.sum);
  const unique = [...new Set(words)];
  // "gluten" once, straight after wheat when wheat is there, otherwise first.
  const rest = unique.filter(w => w !== 'gluten');
  if (unique.includes('gluten')) rest.splice(rest[0] === 'wheat' ? 1 : 0, 0, 'gluten');
  return rest;
}

export function problems(p) {
  const stop = [], check = [];
  const ings = (p.ingredients || []).filter(i => (i.name || '').trim() || grams(i));
  const t = total(ings);
  if (!(p.product || '').trim()) stop.push('Name the food.');
  if (!ings.length) stop.push('Add at least one ingredient.');
  for (const i of ings) {
    const n = (i.name || '').trim() || 'An ingredient';
    if (!(i.name || '').trim()) stop.push('One ingredient has no name.');
    if (!grams(i)) stop.push(`${n}: add the weight in grams.`);
    if (p.panel !== false && NUTRIENTS.some((_, k) => Number.isNaN(num(i.per?.[k])))) stop.push(`${n}: fill in the nutrition numbers per 100 g from its pack.`);
    else if (p.panel !== false) {
      if (num(i.per[3]) > num(i.per[2])) stop.push(`${n}: saturated fat can’t be more than total fat.`);
      if (num(i.per[5]) > num(i.per[4])) stop.push(`${n}: sugars can’t be more than carbohydrate.`);
      if (num(i.per[1]) + num(i.per[2]) + num(i.per[4]) > 103) stop.push(`${n}: protein, fat and carbohydrate add up to more than 100 g.`);
    }
    if (!(i.text || '').trim() && (i.pack === 'y' || (i.pack === '5' && t && grams(i) / t >= 0.05))) check.push(`${n}: copy the ingredients from its pack, including any additives.`);
    const s = suspects(i);
    if (s.length) check.push(`${n}: this may contain ${s.map(id => byId.get(id).list).join(', ')}. Check the pack and tick it if so.`);
  }
  const fw = num(p.finalWeight);
  if (p.panel !== false) {
    if (!fw) stop.push('Weigh the finished batch and add the weight.');
    else if (t && fw > t * 1.02) check.push('The finished batch weighs more than what went in. That is right only if it soaked up water you didn’t list.');
    else if (t && fw < t * 0.4) check.push('The finished batch lost more than 60% of its weight. Check both weights.');
    if (!num(p.serve)) stop.push('Add the size of one serving.');
  }
  if (!num(p.pack)) stop.push('Add the net weight of the pack.');
  else if (num(p.serve) > num(p.pack) && p.panel !== false) check.push('One serving is bigger than the pack.');
  if (!(p.business || '').trim()) stop.push('Add the business name.');
  if (!(p.address || '').trim()) stop.push('Add a street address in Australia.');
  else if (/\bp\.?\s*o\.?\s*box\b|\blocked bag\b/i.test(p.address)) stop.push('Use a street address. A PO box isn’t enough.');
  if (!p.date) stop.push('Add the date mark.');
  if (!(p.origin || '').trim()) check.push('Add where the food was made. Most foods other than biscuits, snacks and confectionery also need the official kangaroo label.');
  if (/\bfree\b|\blow\b|\breduced\b|\bhigh in\b|\bsource of\b|\blite?\b|\bhealthy\b/i.test(`${p.product} ${p.extra || ''}`)) check.push('Words like “free”, “low” or “high in” are claims with their own rules. Check them with your council first.');
  return {stop: [...new Set(stop)], check: [...new Set(check)]};
}

export function dateText(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${Number(m[3])} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m[2]) - 1] || ''} ${m[1]}` : '';
}

// credit: the small line on labels made without the label pack. It is only used once the pack can be bought.
export function labelHtml(p, {credit = false} = {}) {
  const ings = ordered(p.ingredients || []);
  const row = (a, b) => b ? `<p><span>${a}</span> ${b}</p>` : '';
  let panel = '';
  if (p.panel !== false && num(p.serve) && ings.length) {
    const v = per100(ings, p.finalWeight);
    panel = `<table><caption>Nutrition information</caption><tbody>
<tr><td colspan="3">Servings per package: ${esc(servings(p.pack, p.serve))}<br>Serving size: ${esc(num(p.serve))} g</td></tr>
<tr class="h"><th scope="col">Average quantity</th><th scope="col">per serving</th><th scope="col">per 100 g</th></tr>
${NUTRIENTS.map(([n, u], k) => `<tr><th scope="row"${n[0] === '-' ? ' class="in"' : ''}>${n}</th><td>${show(v[k] * num(p.serve) / 100, u)}</td><td>${show(v[k], u)}</td></tr>`).join('\n')}
</tbody></table>`;
  }
  const al = contains(ings);
  return `<div class="lab" style="--w:${[62, 80, 100].includes(Number(p.width)) ? Number(p.width) : 80}mm">
<p class="lab-name">${esc(p.product)}</p>
<p class="lab-net">${num(p.pack) ? `${esc(num(p.pack))} g net` : ''}</p>
<div class="lab-ing"><p>Ingredients: ${ings.map(i => ingredientHtml(i, ings)).join(', ')}.</p>
${al.length ? `<p class="lab-has"><b>Contains ${esc(al.join(', '))}.</b></p>` : ''}</div>
${panel}
${row(p.dateType === 'use' ? 'Use by' : 'Best before', esc(dateText(p.date)))}${row('Batch', esc(p.lot))}${row('', esc(p.storage))}${row('', esc(p.origin))}${row('', esc(p.extra))}
<p>${esc(p.business)}${p.business && p.address ? ', ' : ''}${esc(p.address)}</p>${credit ? '\n<p class="lab-made">Made with howloop.how</p>' : ''}
</div>`;
}

// ---------- label pack ----------
// A4 label paper sold in Australia with 8, 6 or 4 labels, all 99.1 mm wide in two columns. Sizes in millimetres.
export const SHEETS = {8: {rows: 4, h: 67.7}, 6: {rows: 3, h: 93.1}, 4: {rows: 2, h: 139}};
const CELL = {w: 99.1, left: 4.65, across: 101.6};
export function cellsHtml(n, inner, {pt = 8, cols = false} = {}) {
  const {rows, h} = SHEETS[n], top = (297 - rows * h) / 2;
  const at = v => String(Math.round(v * 100) / 100);
  return `<div class="a4">${Array.from({length: n}, (_, k) => `<div class="cell${cols ? ' cols' : ''}" style="left:${at(CELL.left + (k % 2) * CELL.across)}mm;top:${at(top + Math.floor(k / 2) * h)}mm;width:${CELL.w}mm;height:${h}mm;font-size:${pt}pt">${inner}</div>`).join('')}</div>`;
}
// Layouts to try, biggest type first. 6.5 pt is the smallest we print.
export const FITS = [8, 7.5, 7, 6.5].flatMap(pt => [{pt, cols: false}, {pt, cols: true}]);

// One page for the stall: every saved product with its allergens and its ingredient list.
export function allergenSheetHtml(products, today = '') {
  const rows = [...products].sort((a, b) => a.product.localeCompare(b.product)).map(p => {
    const ings = ordered(p.ingredients || []), al = contains(ings);
    return `<tr><th scope="row">${esc(p.product)}</th><td>${al.length ? `<b>${esc(al.join(', '))}</b>` : 'None that must be declared'}</td><td>${ings.map(i => ingredientHtml(i, ings)).join(', ')}.</td></tr>`;
  });
  const names = [...new Set(products.map(p => (p.business || '').trim()).filter(Boolean))];
  return `<div class="all-sheet"><h1>Allergens</h1><p>${[names.length === 1 ? esc(names[0]) : '', esc(dateText(today))].filter(Boolean).join(', ')}</p>
<table><thead><tr><th scope="col">Food</th><th scope="col">Contains</th><th scope="col">Ingredients</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

// Which step of the form a message belongs to.
export const stepOf = m => /finished batch|one serving|size of one|net weight/i.test(m) ? 2 : /business name|street address|date mark|where the food was made|are claims/i.test(m) ? 3 : 1;

// One ingredient row of the form. Used by the build for the sample and by the page.
export function rowHtml(i, k) {
  const names = (i.allergens || []).map(id => byId.get(id)?.list).filter(Boolean);
  return `<div class="row" data-k="${k}">
  <div class="row-main">
    <label><span class="cap">Ingredient</span><input list="foods" data-f="name" maxlength="120" value="${esc(i.name)}"></label>
    <label><span class="cap">Grams</span><input data-f="grams" type="number" min="0" step="any" inputmode="decimal" value="${esc(i.grams)}"></label>
    <button type="button" data-do="remove" aria-label="Remove ${esc(i.name || 'this ingredient')}">Remove</button>
  </div>
  <details${i.open ? ' open' : ''}><summary><b>${names.join(', ')}</b> Allergens, pack text and numbers per 100 g</summary>
    <fieldset class="ticks"><legend>Allergens in it</legend>${ALLERGENS.map(a => `<label class="tick"><input type="checkbox" data-a="${a.id}"${(i.allergens || []).includes(a.id) ? ' checked' : ''}> ${a.list}</label>`).join('')}</fieldset>
    <label>Ingredients on its pack, if it has any<input data-f="text" maxlength="2000" value="${esc(i.text)}"></label>
    <label class="tick"><input type="checkbox" data-f="percent"${i.percent ? ' checked' : ''}> Show its percentage. Needed when it is in the name or a picture on the pack.</label>
    <div class="per">${NUTRIENTS.map(([n, u], j) => `<label>${n.replace('- ', '')} (${u})<input data-p="${j}" type="number" min="0" step="any" inputmode="decimal" value="${esc(i.per[j])}"></label>`).join('')}</div>
  </details></div>`;
}

export const SAMPLE = foods => {
  const pick = (name, g, more = {}) => { const f = foods.find(x => x.name === name); if (!f) throw new Error(`No starter food ${name}`); return {name: f.name, grams: g, per: [...f.per], allergens: [...f.allergens], text: f.text, pack: f.pack, percent: false, ...more}; };
  return {
    product: 'Dark chocolate chip cookies', panel: true, finalWeight: 1000, serve: 30, pack: 240, width: 80,
    ingredients: [
      pick('plain wheat flour', 300, {name: 'wheat flour'}), pick('dark chocolate', 250, {percent: true, text: 'sugar, cocoa mass, cocoa butter, emulsifier (soy lecithin)'}),
      pick('salted butter', 200, {name: 'butter'}), pick('brown sugar', 150), pick('sugar', 100), pick('whole egg', 100), pick('raising agent (500)', 5),
    ],
    business: 'Sample Bakery', address: '1 Example Street, Sampleville QLD 4000', dateType: 'best', date: '2027-02-28', lot: 'A1', storage: 'Store in a cool, dry place.', origin: 'Made in Australia from local and imported ingredients.', extra: '',
  };
};
