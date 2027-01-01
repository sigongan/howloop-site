// Label maths and wording for Australian food labels. Pure functions, used by the page and by the tests.
// Rules followed: Food Standards Code 1.2.3 and Schedule 9 (allergens), 1.2.4 (ingredients), 1.2.8 and Schedule 12 (nutrition panel).
// National Trade Measurement Regulations 2009, 4.10 to 4.14 and Schedule 5 (net weight or volume).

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

// Words on a pack that usually mean an allergen is there. They make the page ask; the person decides.
// The list can never be complete, so an ingredient that isn't on our own list also has to be answered for (see settle).
// Fruit that is often sold with sulphites added. Real packs of dried apple, apricot, pineapple and papaya, glacé cherries, mixed peel
// and desiccated coconut list 220 or 223. Dates, raisins and prunes usually don't, so they only get the general question.
const FRUIT = '(?:apples?|apricots?|bananas?|figs?|fruits?|ginger|lemons?|mango(?:es)?|nectarines?|oranges?|papayas?|paw ?paws?|peach(?:es)?|pears?|peel|pineapples?|cherr(?:y|ies)|citrus|limes?)';
const HINTS = {
  wheat: 'wheat|flours?|semolina|sooji|suji|spelt|durum|farro|emmer|einkorn|freekeh|bulgh?ur|burghul|seitan|couscous|breadcrumbs?|panko|kamut|triticale|atta|maida|gluten|pasta|spaghetti|noodles?|breads?|biscuits?|cookies?|crackers?|cakes?|wafers?|pastry|filo|phyllo|soy sauce|shoyu|weizen|bl[ée]|farina|trigo|밀|밀가루|小麦|面粉',
  rye: 'rye|roggen|seigle', barley: 'barley|malt(?:ed)?|vegemite|marmite|beer|ale|stout|보리|大麦', oats: 'oats?|oatmeal|muesli|granola|귀리|燕麦',
  milk: 'milks?|milkfat|butters?|buttermilk|buttercream|butterfat|creams?|cr[eè]me|cheeses?|cheddar|parmesan|mozzarella|ricotta|mascarpone|feta|fetta|brie|haloumi|halloumi|paneer|curds?|quark|kefir|labneh|whey|casein|caseinates?|yogh?urts?|ghee|lactose|dairy|custard|ganache|fudge|dulce de leche|gelato|nutella|milch|lait|latte|leche|우유|버터|牛奶|黄油',
  egg: 'eggs?|albumen|albumin|mayo|mayonnaise|aioli|meringues?|custard|lysozyme|hollandaise|eier?|oeufs?|œufs?|uov[ao]|huevos?|계란|달걀|鸡蛋',
  soy: 'soy|soya|soybeans?|soja|edamame|tofu|tempeh|tamari|shoyu|miso|natto|teriyaki|hoisin|lecithin|322|콩|두부|대두|大豆|豆腐',
  peanut: 'peanuts?|ground ?nuts?|arachis|satay|erdnuss|erdnüsse|cacahu[eè]tes?|cacahuates?|arachidi|땅콩|花生', sesame: 'sesame|tahini|tahina|halva|halwa|hummus|houmous|hommus|dukkah|za.?atar|gomasio|sesam|참깨|芝麻',
  almond: 'almonds?|marzipan|frangipane|amaretti|amaretto|orgeat|badam|macarons?|nougat|praline|mandeln?|mandorl[ae]|amandes?|almendras?|아몬드|杏仁', brazil: 'brazil ?nuts?|brazils',
  cashew: 'cashews?|cashewnuts?|kaju|pesto|cajou|anacardi|캐슈넛|腰果', hazelnut: 'hazelnuts?|filberts?|cobnuts?|praline|gianduj?i?a|nutella|noisettes?|nocciol[ae]|haselnuss|avellanas?|헤이즐넛|榛子', macadamia: 'macadamias?|마카다미아',
  pecan: 'pecans?|피칸', pinenut: 'pine ?nuts?|pine ?kernels?|pignoli|pinoli|pesto|잣|松子', pistachio: 'pistachios?|pistaches?|pistacchio?i?|피스타치오|开心果', walnut: 'walnuts?|noix|walnuss|nueces|호두|核桃',
  fish: 'fish|seafood|anchov(?:y|ies)|tuna|salmon|sardines?|mackerel|barramundi|cod|snapper|trout|herring|bonito|dashi|surimi|worcestershire|roe|caviar|isinglass|생선|멸치|鱼',
  crustacean: 'prawns?|shrimps?|crabs?|lobsters?|crayfish|scampi|krill|yabb(?:y|ies)|crustaceans?|shellfish|seafood|belacan|새우|게|虾|蟹',
  mollusc: 'oysters?|mussels?|squid|calamari|octopus|cuttlefish|scallops?|clams?|abalone|snails?|escargots?|mollus[ck]s?|shellfish|seafood|굴|오징어|조개|蚝',
  lupin: 'lupins?|lupines?|lupini?',
  sulphites: 'sul(?:ph|f)ites?|bisul(?:ph|f)ites?|metabisul(?:ph|f)ites?|sul(?:ph|f)ur dioxide|e?22[0-8]|wine|cordials?|sausages?|sausage ?meat|maraschino|golden (?:sultanas?|raisins?)|mixed (?:peel|fruits?)|(?:candied|crystalli[sz]ed|glac[eé]|dried|dehydrated) (?:\\p{L}+ )?' + FRUIT + '|' + FRUIT + ',? \\x28?(?:candied|crystalli[sz]ed|glac[eé]|dried|dehydrated)|(?:desiccated|dessicated|shredded|flaked|dried) coconut|coconut,? \\x28?(?:desiccated|dessicated|shredded|flaked|flakes|chips)',
};
const NOT_HINT = {
  wheat: /glutenfree (?:(?:plain|self raising|all purpose|bread) )?(?!wheat)\p{L}+|(?:rice|corn|maize|almond|hazelnut|coconut|buckwheat|chickpea|besan|tapioca|potato|soy|lupin|oat|rye|barley|quinoa|millet|sorghum|teff|cassava|banana|arrowroot) (?:flours?|noodles?|crackers?)|cornflour/giu,
  milk: /cocoa butter|(?:peanut|almond|nut|cashew|hazelnut|shea|apple) butter|(?:coconut|almond|soya?|oat|rice|cashew|macadamia) (?:milk|cream|yogh?urt|butter)(?! chocolate)|coconut (?:milk|cream|butter)(?! chocolate)|cream of tartar/gi,
  soy: /sunflower lecithin|lecithin \(?sunflower\)?/gi,
  fish: /fish free/gi,
};
const NUTS = ['almond', 'brazil', 'cashew', 'hazelnut', 'macadamia', 'pecan', 'pinenut', 'pistachio', 'walnut'];
const edge = w => new RegExp(`(?<![\\p{L}\\p{N}])(?:${w})(?![\\p{L}\\p{N}])`, 'iu');
// Korean, Chinese and Japanese words run together, so those are found anywhere in the text.
const hintRe = Object.fromEntries(Object.entries(HINTS).map(([id, words]) => {
  const all = words.split('|'), cjk = all.filter(w => /[぀-ヿ一-鿿가-힯]/.test(w) && w.length > 1), latin = [];
  let depth = 0, part = '';
  for (const c of words + '|') { if (c === '(') depth++; if (c === ')') depth--; if (c === '|' && !depth) { latin.push(part); part = ''; } else part += c; }
  return [id, new RegExp(`${edge(latin.join('|')).source}${cjk.length ? `|${cjk.join('|')}` : ''}`, 'iu')];
}));
// "Egg free" is about what isn't there, so the word in front of "free" doesn't count.
const plain = t => String(t || '').normalize('NFC').replace(/gluten[ -]free(?![\p{L}])/giu, 'glutenfree').replace(/[\p{L}]+[ -]free(?![\p{L}])/giu, ' ').replace(/[-_/]+/g, ' ').replace(/\s+/g, ' ');
const hinted = text => {
  const t = plain(text);
  return ALLERGENS.filter(a => hintRe[a.id].test(NOT_HINT[a.id] ? t.replace(NOT_HINT[a.id], ' ') : t)).map(a => a.id);
};
export function suspects(ing) {
  const text = `${ing.name || ''} ; ${ing.text || ''}`, have = new Set([...(ing.allergens || []), ...(ing.no || [])]);
  return hinted(text).filter(id => !have.has(id));
}
// What still has to be answered about one ingredient: named allergens, which nuts, or simply "is there anything in it?"
export function settle(ing) {
  if (!(ing.name || '').trim()) return {swap: false, ask: [], nuts: false, any: false};
  // The name was changed, but the numbers and ticks are still those of the food it was picked as.
  const swap = Boolean(ing.from && !ing.kept && ing.from !== ing.name.trim());
  const ask = suspects(ing), has = ing.allergens || [];
  const nuts = !ing.none && !has.some(id => NUTS.includes(id)) && !ask.some(id => NUTS.includes(id)) && edge('nuts?|tree ?nuts?|nutmeal|nut ?meal|trail mix').test(plain(`${ing.name} ; ${ing.text || ''}`).replace(/(?:brazil|pine|tiger) ?nuts?/gi, ' '));
  return {swap, ask, nuts, any: !swap && !ask.length && !nuts && !has.length && !ing.listed && !ing.none};
}
// Its own ingredients belong on the label when a mixed ingredient is 5% or more of the finished food.
const base = p => Math.min(total(p.ingredients || []), num(p.finalWeight) || Infinity);
export const needsCopy = (i, p) => Boolean(i.pack && !(i.text || '').trim() && !i.single && grams(i) && grams(i) / base(p) >= 0.05);
export const open = p => (p.ingredients || []).filter(i => { const o = settle(i); return o.swap || o.ask.length || o.nuts || o.any; });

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

// Liquids are sold by volume, and their panel is per 100 mL (1.2.8—4 and 1.2.8—6). Everything else goes by weight.
export const isLiquid = p => p.unit === 'mL';
// The panel's figures per 100 g, or per 100 mL for a liquid: 100 mL of it weighs `density` grams.
export const perUnit = p => per100(ordered(p.ingredients || []), p.finalWeight).map(v => isLiquid(p) ? v * num(p.density) / 100 : v);
// 1250 g reads 1.25 kg and 1500 mL reads 1.5 L.
export const netText = p => { const n = num(p.pack); return !n ? '' : n < 1000 ? `${n} ${isLiquid(p) ? 'mL' : 'g'}` : `${Number((n / 1000).toFixed(6))} ${isLiquid(p) ? 'L' : 'kg'}`; };
const threeFigures = n => Number(n.toPrecision(3)) === n;
// Smallest type for the net weight, by the longest side of the pack in millimetres (4.12). The rule counts every letter,
// so the size is set by the height of a small letter: 0.519 of the type size in Arial, and 1 pt is 0.3528 mm.
export const SIDES = [[120, 2, 'Up to 12 cm'], [230, 2.5, '12 to 23 cm'], [360, 3.3, '23 to 36 cm'], [999, 4.8, 'Over 36 cm']];
export const netPt = side => { const s = SIDES.find(x => String(x[0]) === String(side)) || SIDES[0]; return Math.ceil(s[1] / 0.519 / 0.35278 * 10) / 10; };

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
    if (needsCopy(i, p)) stop.push(`${n}: copy the ingredients from its pack, including any additives.`);
    else if (i.pack === 'y' && !(i.text || '').trim() && !i.single) check.push(`${n}: copy the ingredients from its pack, including any additives.`);
    const o = settle(i);
    if (o.swap) stop.push(`${n}: its numbers and allergens are still those of ${i.from}. Keep them or clear them.`);
    if (o.ask.length) stop.push(`${n}: this may contain ${o.ask.map(id => byId.get(id).list).join(', ')}. Check the pack, then answer yes or no.`);
    else if (o.nuts) stop.push(`${n}: tick each nut that is in it.`);
    else if (o.any) stop.push(`${n}: check the pack for allergens. Tick them, or choose “None of these”.`);
  }
  const ticked = new Set(ings.flatMap(i => i.allergens || [])), named = hinted(p.product).filter(id => id !== 'wheat' && !ticked.has(id));
  if (named.length) check.push(`The name of the food points to ${named.map(id => byId.get(id).list).join(', ')}, but no ingredient has it ticked.`);
  const fw = num(p.finalWeight);
  if (p.panel !== false) {
    if (!fw) stop.push('Weigh the finished batch and add the weight.');
    else if (t && fw > t * 1.02) check.push('The finished batch weighs more than what went in. That is right only if it soaked up water you didn’t list.');
    else if (t && fw < t * 0.4) check.push('The finished batch lost more than 60% of its weight. Check both weights.');
    if (isLiquid(p) && !num(p.density)) stop.push('Weigh 100 mL of the finished food and add the weight.');
    else if (isLiquid(p) && (num(p.density) < 80 || num(p.density) > 150)) check.push('100 mL of most liquids weighs between 90 g and 145 g. Weigh it again, without the jug.');
    if (!num(p.serve)) stop.push('Add the size of one serving.');
  }
  const net = isLiquid(p) ? 'net volume' : 'net weight';
  if (!num(p.pack)) stop.push(`Add the ${net} of the pack.`);
  else if (!threeFigures(num(p.pack))) stop.push(`Use at most three figures for the ${net}, like 255 or 1250. Round down.`);
  if (!SIDES.some(x => String(x[0]) === String(p.side))) stop.push(`Choose the longest side of the pack. It sets how big the ${net} is printed.`);
  const food = p.product || '';
  if (/\b(ice ?creams?|gelato|gelati|sorbets?|icy ?poles?|ice blocks?|popsicles?)\b/i.test(food)) check.push('Ice cream and other ices are sold by volume, even though they are frozen. This tool can’t make that net volume label yet.');
  else if (isLiquid(p) && /\b(honey|golden syrup|treacle|malt extract|yogh?urts?|sour cream|clotted cream)\b/i.test(food)) check.push('Honey, golden syrup, treacle, malt extract, yoghurt and sour cream have a net weight, not a net volume.');
  else if (!isLiquid(p) && !/golden syrup|(sour|clotted|cultured) cream/i.test(food) && /\b(sauces?|ketchup|juices?|drinks?|cordials?|lemonade|kombucha|smoothies?|cold brew|oils?|vinegars?|dressings?|vinaigrettes?|syrups?|soups?|broths?|stocks?|gravy|marinades?|milks?|creams?)$/i.test(food.trim())) check.push('Is it a liquid? If it pours, choose “By volume” in step 2.');
  if (num(p.pack) && num(p.serve) > num(p.pack) && p.panel !== false) check.push('One serving is bigger than the pack.');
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
// ghost: the preview on the page names the parts that are still empty. They never print, because the same parts stop the print.
export function labelHtml(p, {credit = false, ghost = false} = {}) {
  const hint = (missing, text, cls = '') => ghost && missing ? `<p class="lab-ghost${cls}">${text}</p>` : '';
  const ings = ordered(p.ingredients || []);
  const row = (a, b) => b ? `<p><span>${a}</span> ${b}</p>` : '';
  let panel = '';
  const blankNumbers = p.panel === false ? [] : ings.filter(i => NUTRIENTS.some((_, k) => Number.isNaN(num(i.per?.[k])))).map(i => (i.name || '').trim() || 'one ingredient');
  if (blankNumbers.length) panel = `<p class="lab-open">Nutrition panel not ready. Still to fill in: ${esc(blankNumbers.join(', '))}.</p>`;
  else if (p.panel !== false && num(p.serve) && ings.length && (!isLiquid(p) || num(p.density))) {
    const v = perUnit(p), u100 = isLiquid(p) ? 'mL' : 'g';
    panel = `<table><caption>Nutrition information</caption><tbody>
<tr><td colspan="3">Servings per package: ${esc(servings(p.pack, p.serve))}<br>Serving size: ${esc(num(p.serve))} ${u100}</td></tr>
<tr class="h"><th scope="col">Average quantity</th><th scope="col">per serving</th><th scope="col">per 100 ${u100}</th></tr>
${NUTRIENTS.map(([n, u], k) => `<tr><th scope="row"${n[0] === '-' ? ' class="in"' : ''}>${n}</th><td>${show(v[k] * num(p.serve) / 100, u)}</td><td>${show(v[k], u)}</td></tr>`).join('\n')}
</tbody></table>`;
  }
  const al = contains(ings), left = open(p);
  return `<div class="lab" style="--w:${[62, 80, 100].includes(Number(p.width)) ? Number(p.width) : 80}mm;--net:${netPt(p.side)}pt">
${hint(!(p.product || '').trim(), 'Name of the food', ' lab-name') || `<p class="lab-name">${esc(p.product)}</p>`}
${hint(!num(p.pack), isLiquid(p) ? 'Net volume' : 'Net weight') || `<p class="lab-net">${num(p.pack) ? `${esc(netText(p))} net` : ''}</p>`}
<div class="lab-ing">${ings.length ? `<p>Ingredients: ${ings.map(i => ingredientHtml(i, ings)).join(', ')}.</p>` : hint(true, 'Ingredients, heaviest first')}
${left.length ? `<p class="lab-open">Allergen line not ready. Still to answer: ${esc(left.map(i => i.name.trim()).join(', '))}.</p>` : al.length ? `<p class="lab-has"><b>Contains ${esc(al.join(', '))}.</b></p>` : hint(!ings.length, 'Contains, then each allergen')}</div>
${panel || hint(p.panel !== false, 'Nutrition panel, once steps 1 and 2 are filled in', ' lab-ghost-panel')}
${hint(!p.date, 'Date')}${row(p.dateType === 'use' ? 'Use by' : 'Best before', esc(dateText(p.date)))}${row('Batch', esc(p.lot))}${row('', esc(p.storage))}${row('', esc(p.origin))}${row('', esc(p.extra))}
${hint(!(p.business || '').trim() && !(p.address || '').trim(), 'Business name and street address') || `<p>${esc(p.business)}${p.business && p.address ? ', ' : ''}${esc(p.address)}</p>`}${credit ? '\n<p class="lab-made">Made with thenerdbites.com</p>' : ''}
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
export const stepOf = m => /finished batch|one serving|size of one|net weight|net volume|100 mL|By volume/i.test(m) ? 2 : /business name|street address|date mark|where the food was made|are claims/i.test(m) ? 3 : 1;

// The questions under an ingredient. Nothing prints until each one has an answer.
export function asksHtml(i, p, typing = false) {
  const {swap, ask, nuts, any} = settle(i), n = esc((i.name || '').trim()), out = [];
  if (swap && !typing) out.push(`<p>Its numbers and allergens are still those of <b>${esc(i.from)}</b>.</p><button type="button" data-do="kept">Keep them</button><button type="button" data-do="wipe">Clear them</button>`);
  for (const id of ask) out.push(`<p>${id === 'sulphites' ? 'Does its pack list <b>sulphites</b>, or a number from 220 to 228?' : `Is there <b>${byId.get(id).list}</b> in it?`}</p><button type="button" data-yes="${id}">Yes</button><button type="button" data-no="${id}">No</button>`);
  if (nuts) out.push(`<p>Which nuts are in it?</p><button type="button" data-do="tick">Tick them</button><button type="button" data-do="none">None of these</button>`);
  if (any && !typing) out.push(`<p>Check its pack. Does it contain any of the 23 allergens on our list?</p><button type="button" data-do="tick">Tick them</button><button type="button" data-do="none">None of these</button>`);
  if (p && needsCopy(i, p)) out.push(`<p>Copy the ingredients from its pack.</p><button type="button" data-do="copy">Type them in</button><button type="button" data-do="single">It has only one</button>`);
  return out.map(x => `<div class="ask" role="group" aria-label="${n}">${x}</div>`).join('');
}
// One ingredient row of the form. Used by the build for the sample and by the page.
export function rowHtml(i, k, p) {
  const names = (i.allergens || []).map(id => byId.get(id)?.list).filter(Boolean);
  return `<div class="row" data-k="${k}">
  <div class="row-main">
    <label><span class="cap">Ingredient</span><input list="foods" data-f="name" maxlength="120" value="${esc(i.name)}"></label>
    <label><span class="cap">Grams</span><input data-f="grams" type="number" min="0" step="any" inputmode="decimal" value="${esc(i.grams)}"></label>
    <button type="button" data-do="remove" aria-label="Remove ${esc(i.name || 'this ingredient')}">Remove</button>
  </div>
  <div class="asks">${asksHtml(i, p)}</div>
  <details${i.open ? ' open' : ''}><summary><b>${names.join(', ')}</b> Allergens, pack text and numbers per 100 g</summary>
    <fieldset class="ticks"><legend>Allergens in it</legend>${ALLERGENS.map(a => `<label class="tick"><input type="checkbox" data-a="${a.id}"${(i.allergens || []).includes(a.id) ? ' checked' : ''}> ${a.list}</label>`).join('')}</fieldset>
    <label>Ingredients on its pack, if it has any<input data-f="text" maxlength="2000" value="${esc(i.text)}"></label>
    <label class="tick"><input type="checkbox" data-f="percent"${i.percent ? ' checked' : ''}> Show its percentage. Needed when it is in the name or a picture on the pack.</label>
    <div class="per">${NUTRIENTS.map(([n, u], j) => `<label>${n.replace('- ', '')} (${u})<input data-p="${j}" type="number" min="0" step="any" inputmode="decimal" value="${esc(i.per[j])}"></label>`).join('')}</div>
  </details></div>`;
}

export const SAMPLE = foods => {
  const pick = (name, g, more = {}) => { const f = foods.find(x => x.name === name); if (!f) throw new Error(`No starter food ${name}`); return {name: f.name, grams: g, per: [...f.per], allergens: [...f.allergens], text: f.text, pack: f.pack, percent: false, listed: !f.pack, from: f.name, kept: Boolean(more.name), ...more}; };
  return {
    product: 'Dark chocolate chip cookies', panel: true, finalWeight: 1000, unit: 'g', density: '', serve: 30, pack: 240, side: '120', width: 80,
    ingredients: [
      pick('plain wheat flour', 300, {name: 'wheat flour'}), pick('dark chocolate', 250, {percent: true, text: 'sugar, cocoa mass, cocoa butter, emulsifier (soy lecithin)'}),
      pick('salted butter', 200, {name: 'butter'}), pick('brown sugar', 150), pick('sugar', 100), pick('whole egg', 100), pick('raising agent (500)', 5),
    ],
    business: 'Sample Bakery', address: '1 Example Street, Sampleville QLD 4000', dateType: 'best', date: '2027-02-28', lot: 'A1', storage: 'Store in a cool, dry place.', origin: 'Made in Australia from local and imported ingredients.', extra: '',
  };
};
