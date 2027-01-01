// Connects the form on the home page to label.js. Everything stays in this browser.
import {ALLERGENS, FITS, NUTRIENTS, SAMPLE, SIDES, allergenSheetHtml, asksHtml, cellsHtml, esc, labelHtml, open as unsettled, problems, rowHtml, stepOf} from './label.js';

const $ = id => document.getElementById(id);
const KEY = 'howloop-label-v1', SAVED = 'howloop-label-saved-v1', LICENCE = 'howloop-label-key-v1';
const TEXT = ['product', 'finalWeight', 'unit', 'density', 'pack', 'serve', 'side', 'business', 'address', 'dateType', 'date', 'lot', 'storage', 'origin', 'extra', 'width'];
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const empty = () => ({product: '', panel: true, finalWeight: '', unit: 'g', density: '', pack: '', serve: '', side: '', width: 80, ingredients: [blank()], business: '', address: '', dateType: 'best', date: '', lot: '', storage: '', origin: '', extra: ''});
const blank = () => ({name: '', grams: '', per: ['', '', '', '', '', '', ''], allergens: [], no: [], none: false, single: false, listed: false, from: '', kept: false, text: '', pack: '', percent: false});

const {foods} = await (await fetch('/assets/ingredients.json')).json();
// On our list and not a mixed food, so its allergens are known. Everything else has to be answered for.
const onList = name => foods.some(x => x.name === name && !x.pack);
// The food on our list whose numbers this ingredient carries, if any. Worked out from the numbers, so older saved labels are covered too.
const source = i => { const same = foods.filter(x => x.per.every((v, k) => String(v) === String(i.per[k]))); return (same.find(x => x.name === i.name.trim()) || same[0])?.name || ''; };

// Saved data and backup files are treated as untrusted: only known fields come back, as text, numbers or known ids.
function clean(p) {
  const out = empty(), s = v => String(v ?? '').slice(0, 2000);
  if (!p || typeof p !== 'object') return out;
  for (const k of TEXT) if (k in p) out[k] = s(p[k]).slice(0, 200);
  out.panel = p.panel !== false;
  if (out.unit !== 'mL') out.unit = 'g';
  if (!SIDES.some(x => String(x[0]) === out.side)) out.side = '';
  const ids = new Set(ALLERGENS.map(a => a.id));
  if (Array.isArray(p.ingredients)) out.ingredients = p.ingredients.slice(0, 80).map(i => ({
    name: s(i?.name).slice(0, 120), grams: s(i?.grams).slice(0, 12), per: NUTRIENTS.map((_, k) => s(i?.per?.[k]).slice(0, 12)),
    allergens: (Array.isArray(i?.allergens) ? i.allergens : []).filter(a => ids.has(a)), text: s(i?.text), pack: ['y', '5'].includes(i?.pack) ? i.pack : '', percent: i?.percent === true,
    no: (Array.isArray(i?.no) ? i.no : []).filter(a => ids.has(a)), none: i?.none === true, single: i?.single === true, listed: onList(s(i?.name).slice(0, 120)),
  })).map((i, k) => { const from = source(i); return {...i, from, kept: p.ingredients[k]?.kept === true || SAMPLE(foods).ingredients.some(x => x.kept && x.name === i.name && x.from === from)}; });
  if (!out.ingredients.length) out.ingredients = [blank()];
  if (p.checked === true) out.checked = true; // saved after the allergen check was ticked
  return out;
}

let p = clean(read(KEY, null) || SAMPLE(foods));
let isSample = !read(KEY, null);
// The pack is on the page only when it can be bought. Free labels carry the small line only then.
const pack = $('pack-tools');
const credit = () => Boolean(pack) && !read(LICENCE, null)?.ok;
const label = () => labelHtml(p, {credit: credit()});

function drawRows() { $('rows').innerHTML = p.ingredients.map((i, k) => rowHtml(i, k, p)).join(''); }
function fill() {
  for (const k of TEXT) $(k).value = p[k];
  $('panel').checked = p.panel;
  drawRows(); draw();
}
// ---------- steps ----------
const steps = [...document.querySelectorAll('.steps button')];
function go(n, focus = true) {
  steps.forEach((b, k) => k + 1 === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
  for (let k = 1; k <= 4; k++) $(`step-${k}`).hidden = k !== n;
  if (!focus) return;
  const top = $('form').getBoundingClientRect().top;
  if (top < 84) window.scrollTo({top: window.scrollY + top - 84, behavior: 'instant'}); // clears the sticky header
  $(`step-${n}-name`).focus({preventScroll: true});
}
$('form').addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) go(Number(b.dataset.step)); });

// The one test for every print button.
const canPrint = () => !isSample && $('checked').checked && !problems(p).stop.length;
// Redraws the questions without touching the fields, so typing is never interrupted.
function drawAsks() {
  for (const row of $('rows').children) {
    if (!p.ingredients[row.dataset.k]) continue; // rows from the built page, before the first fill
    const typing = document.activeElement?.dataset?.f === 'name' && row.contains(document.activeElement);
    const i = p.ingredients[row.dataset.k], filling = typing && foods.some(x => x.name === i.name.trim()); // filled as soon as they leave the box
    const html = filling ? '' : asksHtml(i, p, typing), box = row.querySelector('.asks');
    if (box.dataset.html !== html) { box.innerHTML = html; box.dataset.html = html; }
  }
}
function draw() {
  $('label').firstElementChild.innerHTML = labelHtml(p, {credit: credit(), ghost: true});
  const {stop, check} = problems(p);
  const list = (t, xs) => xs.length ? `<p class="callout-title">${t}</p><ul>${xs.map(x => `<li><button type="button" data-step="${stepOf(x)}">${esc(x)}</button></li>`).join('')}</ul>` : '';
  $('left').innerHTML = list('Still needed', stop) + list('Check these', check);
  $('left').className = stop.length || check.length ? 'callout callout-safety' : '';
  drawAsks();
  const mL = p.unit === 'mL';
  $('density').closest('label').hidden = !mL || !p.panel;
  $('pack').previousElementSibling.textContent = mL ? 'Net volume of one pack (mL)' : 'Net weight of one pack (g)';
  $('serve').previousElementSibling.textContent = mL ? 'One serving (mL)' : 'One serving (g)';
  const ready = canPrint();
  $('print').disabled = !ready;
  if ($('print-sheet')) $('print-sheet').disabled = !ready;
  document.querySelectorAll('.sample-note').forEach(n => { n.hidden = !isSample; });
  steps.forEach((b, k) => b.classList.toggle('done', !isSample && (k < 3 ? !stop.some(m => stepOf(m) === k + 1) : ready)));
}
function changed() {
  isSample = false;
  $('checked').checked = false;
  document.body.classList.remove('printing');
  write(KEY, p); draw();
}

// ---------- phone: see the label from anywhere in the form ----------
const peek = document.querySelector('.peek'), seen = {label: true, form: false};
if ('IntersectionObserver' in window) {
  const watch = new IntersectionObserver(es => {
    for (const e of es) seen[e.target.id === 'label' ? 'label' : 'form'] = e.isIntersecting;
    peek.classList.toggle('on', seen.form && !seen.label);
  });
  watch.observe($('label')); watch.observe($('form'));
}
$('peek').addEventListener('click', () => { $('big-label').innerHTML = $('label').firstElementChild.innerHTML; $('big').showModal(); });
$('big').addEventListener('click', e => { if (e.target === $('big')) $('big').close(); });

// Fills a row from our list when its name is on it. Changes the fields in place, so focus and clicks are kept.
function put(row, i) {
  row.querySelectorAll('[data-p]').forEach(x => { x.value = i.per[x.dataset.p]; });
  row.querySelectorAll('[data-a]').forEach(x => { x.checked = i.allergens.includes(x.dataset.a); });
  row.querySelector('[data-f="text"]').value = i.text;
  row.querySelector('summary b').textContent = ALLERGENS.filter(a => i.allergens.includes(a.id)).map(a => a.list).join(', ');
}
function take(row) {
  const i = p.ingredients[row.dataset.k], food = foods.find(x => x.name === i.name.trim());
  const changed = i.fresh; i.fresh = false;
  if (!changed || !food || i.from === food.name) return false;
  Object.assign(i, {per: food.per.map(String), allergens: [...food.allergens], text: food.text, pack: food.pack, no: [], none: false, single: false, listed: !food.pack, from: food.name, kept: false});
  put(row, i);
  return true;
}

$('form').addEventListener('submit', e => e.preventDefault());
$('form').addEventListener('input', e => {
  const t = e.target, row = t.closest('.row');
  if (row) {
    const i = p.ingredients[row.dataset.k];
    if (t.dataset.a) {
      i.allergens = ALLERGENS.map(a => a.id).filter(a => a === t.dataset.a ? t.checked : i.allergens.includes(a));
      row.querySelector('summary b').textContent = ALLERGENS.filter(a => i.allergens.includes(a.id)).map(a => a.list).join(', ');
    }
    else if (t.dataset.p) { i.per[t.dataset.p] = t.value; i.from = source(i); }
    else if (t.dataset.f === 'percent') i.percent = t.checked;
    else if (t.dataset.f) {
      i[t.dataset.f] = t.value;
      // An answer was about the old wording, so new wording is asked about again.
      if (t.dataset.f === 'name' || t.dataset.f === 'text') Object.assign(i, {no: [], none: false}, t.dataset.f === 'name' ? {single: false, kept: false, fresh: true, listed: onList(t.value.trim())} : {});
    }
    // Picked from the list: fill the row now. Typed letter by letter: wait until they leave the box, because "milk" may become "milk loaf".
    if (t.dataset.f === 'name' && !/^(insert(Text|Composition|FromComposition)|delete)/.test(e.inputType || '') && take(row)) row.querySelector('[data-f="grams"]').focus();
    return changed();
  }
  if (t.id === 'panel') p.panel = t.checked; else if (TEXT.includes(t.id)) p[t.id] = t.value; else return;
  // 240 g is not 240 mL, so these two are asked for again.
  if (t.id === 'unit') { p.pack = p.serve = ''; $('pack').value = $('serve').value = ''; }
  changed();
});
$('form').addEventListener('focusout', e => {
  if (e.target.dataset.f !== 'name') return;
  const row = e.target.closest('.row');
  if (p.ingredients[row.dataset.k] && take(row)) changed();
  setTimeout(drawAsks);
});
$('form').addEventListener('click', e => {
  const b = e.target.closest('.ask button');
  if (!b) return;
  const row = b.closest('.row'), k = row.dataset.k, i = p.ingredients[k], {yes, no, do: what} = b.dataset;
  if (what === 'tick' || what === 'copy') {
    row.querySelector('details').open = true;
    return row.querySelector(what === 'tick' ? '[data-a]' : '[data-f="text"]').focus();
  }
  if (what === 'wipe') Object.assign(i, {per: NUTRIENTS.map(() => ''), allergens: [], text: '', pack: '', from: ''});
  if (yes) i.allergens = ALLERGENS.map(a => a.id).filter(a => a === yes || i.allergens.includes(a));
  if (no) i.no = [...i.no, no];
  if (what && what !== 'wipe') i[what] = true;
  i.open = row.querySelector('details').open;
  row.outerHTML = rowHtml(i, k, p); changed();
  const next = document.querySelector(`.row[data-k="${k}"]`);
  (next.querySelector('.ask button') || next.querySelector('[data-f="grams"]')).focus();
});
$('form').addEventListener('click', e => {
  const b = e.target.closest('[data-do="remove"]');
  if (!b) return;
  p.ingredients.splice(b.closest('.row').dataset.k, 1);
  if (!p.ingredients.length) p.ingredients.push(blank());
  drawRows(); changed();
});
$('add').addEventListener('click', () => {
  p.ingredients.push(blank()); drawRows(); changed();
  $('rows').lastElementChild.querySelector('[data-f="name"]').focus();
});
let undo = null;
$('clear').addEventListener('click', () => {
  const keep = isSample ? {} : {business: p.business, address: p.address};
  undo = {p, isSample};
  p = {...empty(), ...keep}; fill(); changed(); go(1, false);
  $('cleared').firstElementChild.textContent = keep.business || keep.address ? 'Cleared. Your business name and address are still there.' : 'Cleared.';
  $('cleared').hidden = false;
  $('product').focus();
});
$('undo').addEventListener('click', () => { p = undo.p; fill(); changed(); isSample = undo.isSample; draw(); if (isSample) localStorage.removeItem(KEY); $('cleared').hidden = true; $('clear').focus(); });
$('width').addEventListener('change', e => { p.width = e.target.value; if (!isSample) write(KEY, p); draw(); });
$('checked').addEventListener('change', draw);

// The sheet stays on the page until the next change, because some phones build the print view after print() returns.
const sheet = document.body.appendChild(Object.assign(document.createElement('div'), {id: 'sheet'}));
const pageRule = document.head.appendChild(document.createElement('style'));
function print(html, page = '') {
  sheet.innerHTML = html;
  pageRule.textContent = page;
  document.body.classList.add('printing');
  window.print();
}
const printOne = () => canPrint() ? print(label()) : go(4);
$('print').addEventListener('click', printOne);
// The button under the label prints when the label is ready, and otherwise shows what is left.
$('to-print').addEventListener('click', printOne);

// ---------- label pack: only on the page once the checkout is live ----------
if (pack) {
  const say = t => { $('pack-say').textContent = $('tools-say').textContent = t; };
  const open = () => {
    pack.hidden = false; list(); draw();
    document.querySelectorAll('.pack-line').forEach(n => { n.hidden = true; });
  };
  const list = () => { $('saved').innerHTML = '<option value="">Choose a product</option>' + read(SAVED, []).map((x, k) => `<option value="${k}">${esc(x.product)}</option>`).join(''); };
  if (read(LICENCE, null)?.ok) open();
  $('pack-use').addEventListener('click', async () => {
    const key = $('pack-key').value.trim(), org = $('label-pack').dataset.org;
    if (!key || !org) return say('Enter the key from your receipt.');
    say('Checking the key.');
    try {
      const r = await fetch('https://api.polar.sh/v1/customer-portal/license-keys/validate', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({key, organization_id: org})});
      if (r.ok && (await r.json()).status === 'granted') { write(LICENCE, {ok: true}); open(); say('The label pack is on in this browser. The tools are in step 4, Before you print.'); }
      else if (r.status === 404 || r.ok) say('That key didn’t work. Check it against your receipt.');
      else say('We couldn’t check the key just now. Try again in a few minutes.');
    } catch { say('We couldn’t reach the key checker. Check your connection and try again.'); }
  });
  // Tries the biggest type first and measures one label on the page, out of sight.
  $('print-sheet').addEventListener('click', () => {
    if (!canPrint()) return go(4);
    const n = Number($('per-sheet').value), html = labelHtml(p);
    const box = document.body.appendChild(Object.assign(document.createElement('div'), {className: 'measure'}));
    const fit = FITS.find(f => { box.innerHTML = cellsHtml(n, html, f); const c = box.querySelector('.cell'); return c.scrollHeight <= c.clientHeight && c.scrollWidth <= c.clientWidth; });
    box.remove();
    if (!fit) return say(n === 4 ? 'This label is too long for the sheet. Shorten the text.' : 'This label is too long for that size. Choose fewer labels to a sheet.');
    say(''); print(cellsHtml(n, html, fit), '@page { size: A4; margin: 0; }');
  });
  $('print-allergens').addEventListener('click', () => {
    const all = read(SAVED, []).map(clean);
    if (!all.length) return say('Save your products first.');
    const open = all.filter(x => !x.checked || unsettled(x).length || !x.ingredients.some(i => i.name.trim()));
    if (open.length) return say(`Open ${open.map(x => x.product).join(', ')}, tick the allergen check and save again. Then the sheet can print.`);
    const d = new Date(); say('');
    print(allergenSheetHtml(all, `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`), '@page { size: A4; margin: 12mm; }');
  });
  $('save').addEventListener('click', () => {
    if (!p.product.trim()) return say('Name the food first.');
    const all = read(SAVED, []).filter(x => x.product !== p.product); all.push({...clean(p), checked: $('checked').checked && !unsettled(p).length}); all.sort((a, b) => a.product.localeCompare(b.product));
    write(SAVED, all); list(); say(`Saved ${p.product}.`);
  });
  $('saved').addEventListener('change', e => { const x = read(SAVED, [])[e.target.value]; if (!x) return; p = clean(x); fill(); changed(); $('saved').value = e.target.value; });
  $('delete').addEventListener('click', () => { const k = $('saved').value; if (k === '') return say('Choose a product to delete.'); const all = read(SAVED, []); const [gone] = all.splice(Number(k), 1); write(SAVED, all); list(); say(`Deleted ${gone.product}.`); });
  $('backup').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({howloop: 1, products: read(SAVED, [])})], {type: 'application/json'}));
    a.download = 'label-maker-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('restore').addEventListener('change', async e => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      if (d.howloop !== 1 || !Array.isArray(d.products)) throw 0;
      const add = d.products.slice(0, 500).map(clean).filter(x => x.product); const names = new Set(add.map(x => x.product));
      write(SAVED, [...read(SAVED, []).filter(x => !names.has(x.product)), ...add]); list(); say(`Restored ${add.length} products.`);
    } catch { say('That file isn’t a backup from this label maker.'); }
    e.target.value = '';
  });
}
fill();
