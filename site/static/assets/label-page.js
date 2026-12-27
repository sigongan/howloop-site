// Connects the form on the home page to label.js. Everything stays in this browser.
import {ALLERGENS, NUTRIENTS, SAMPLE, esc, labelHtml, problems} from './label.js';

const $ = id => document.getElementById(id);
const KEY = 'howloop-label-v1', SAVED = 'howloop-label-saved-v1', LICENCE = 'howloop-label-key-v1';
const TEXT = ['product', 'finalWeight', 'pack', 'serve', 'business', 'address', 'dateType', 'date', 'lot', 'storage', 'origin', 'extra', 'width'];
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const empty = () => ({product: '', panel: true, finalWeight: '', pack: '', serve: '', width: 80, ingredients: [blank()], business: '', address: '', dateType: 'best', date: '', lot: '', storage: '', origin: '', extra: ''});
const blank = () => ({name: '', grams: '', per: ['', '', '', '', '', '', ''], allergens: [], text: '', pack: '', percent: false});

// Saved data and backup files are treated as untrusted: only known fields come back, as text, numbers or known ids.
function clean(p) {
  const out = empty(), s = v => String(v ?? '').slice(0, 2000);
  if (!p || typeof p !== 'object') return out;
  for (const k of TEXT) if (k in p) out[k] = s(p[k]).slice(0, 200);
  out.panel = p.panel !== false;
  const ids = new Set(ALLERGENS.map(a => a.id));
  if (Array.isArray(p.ingredients)) out.ingredients = p.ingredients.slice(0, 80).map(i => ({
    name: s(i?.name).slice(0, 120), grams: s(i?.grams).slice(0, 12), per: NUTRIENTS.map((_, k) => s(i?.per?.[k]).slice(0, 12)),
    allergens: (Array.isArray(i?.allergens) ? i.allergens : []).filter(a => ids.has(a)), text: s(i?.text), pack: ['y', '5'].includes(i?.pack) ? i.pack : '', percent: i?.percent === true,
  }));
  if (!out.ingredients.length) out.ingredients = [blank()];
  return out;
}

const {foods} = await (await fetch('/assets/ingredients.json')).json();
let p = clean(read(KEY, null) || SAMPLE(foods));
let isSample = !read(KEY, null);

function rowHtml(i, k) {
  return `<div class="row" data-k="${k}">
  <div class="row-main">
    <label>Ingredient<input list="foods" data-f="name" maxlength="120" value="${esc(i.name)}"></label>
    <label>Grams<input data-f="grams" type="number" min="0" step="any" inputmode="decimal" value="${esc(i.grams)}"></label>
    <button type="button" data-do="remove" aria-label="Remove ${esc(i.name || 'this ingredient')}">Remove</button>
  </div>
  <details${i.open ? ' open' : ''}><summary>Allergens, pack text and numbers per 100 g</summary>
    <fieldset class="ticks"><legend>Allergens in it</legend>${ALLERGENS.map(a => `<label class="tick"><input type="checkbox" data-a="${a.id}"${i.allergens.includes(a.id) ? ' checked' : ''}> ${a.list}</label>`).join('')}</fieldset>
    <label>Ingredients on its pack, if it has any<input data-f="text" maxlength="2000" value="${esc(i.text)}"></label>
    <label class="tick"><input type="checkbox" data-f="percent"${i.percent ? ' checked' : ''}> Show its percentage. Needed when it is in the name or a picture on the pack.</label>
    <div class="per">${NUTRIENTS.map(([n, u], j) => `<label>${n.replace('- ', '')} (${u})<input data-p="${j}" type="number" min="0" step="any" inputmode="decimal" value="${esc(i.per[j])}"></label>`).join('')}</div>
  </details></div>`;
}
function drawRows() { $('rows').innerHTML = p.ingredients.map(rowHtml).join(''); }
function fill() {
  for (const k of TEXT) $(k).value = p[k];
  $('panel').checked = p.panel;
  drawRows(); draw();
}
function draw() {
  $('label').innerHTML = labelHtml(p);
  const {stop, check} = problems(p);
  const list = (t, xs) => xs.length ? `<p class="callout-title">${t}</p><ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  $('left').innerHTML = list('Still needed', stop) + list('Check these', check);
  $('left').className = stop.length || check.length ? 'callout callout-safety' : '';
  const ready = !stop.length && $('checked').checked && !isSample;
  $('print').disabled = !ready;
  if ($('print-sheet')) $('print-sheet').disabled = !ready;
  $('sample-note').hidden = !isSample;
}
function changed() {
  isSample = false;
  $('checked').checked = false;
  write(KEY, p); draw();
}

$('form').addEventListener('submit', e => e.preventDefault());
$('form').addEventListener('input', e => {
  const t = e.target, row = t.closest('.row');
  if (row) {
    const i = p.ingredients[row.dataset.k];
    if (t.dataset.a) i.allergens = ALLERGENS.map(a => a.id).filter(a => a === t.dataset.a ? t.checked : i.allergens.includes(a));
    else if (t.dataset.p) i.per[t.dataset.p] = t.value;
    else if (t.dataset.f === 'percent') i.percent = t.checked;
    else if (t.dataset.f) i[t.dataset.f] = t.value;
    const food = t.dataset.f === 'name' && foods.find(x => x.name === t.value);
    if (food) {
      Object.assign(i, {per: food.per.map(String), allergens: [...food.allergens], text: food.text, pack: food.pack, open: row.querySelector('details').open});
      row.outerHTML = rowHtml(i, row.dataset.k);
      document.querySelector(`.row[data-k="${row.dataset.k}"] [data-f="grams"]`).focus();
    }
    return changed();
  }
  if (t.id === 'panel') p.panel = t.checked; else if (TEXT.includes(t.id)) p[t.id] = t.value;
  changed();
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
$('clear').addEventListener('click', () => { const keep = isSample ? {} : {business: p.business, address: p.address}; p = {...empty(), ...keep}; fill(); changed(); $('product').focus(); });
$('width').addEventListener('change', e => { p.width = e.target.value; if (!isSample) write(KEY, p); draw(); });
$('checked').addEventListener('change', draw);

function printLabels(n) {
  const sheet = document.createElement('div');
  sheet.id = 'sheet';
  sheet.innerHTML = labelHtml(p).repeat(n);
  document.body.append(sheet);
  document.body.classList.add('printing');
  const done = () => { sheet.remove(); document.body.classList.remove('printing'); };
  window.addEventListener('afterprint', done, {once: true});
  window.print();
}
$('print').addEventListener('click', () => printLabels(1));

// ---------- label pack: only on the page once the checkout is live ----------
const pack = $('pack-tools');
if (pack) {
  const say = t => { $('pack-say').textContent = t; };
  const open = () => { pack.hidden = false; list(); };
  const list = () => { $('saved').innerHTML = '<option value="">Choose a product</option>' + read(SAVED, []).map((x, k) => `<option value="${k}">${esc(x.product)}</option>`).join(''); };
  if (read(LICENCE, null)?.ok) open();
  $('pack-use').addEventListener('click', async () => {
    const key = $('pack-key').value.trim(), org = $('label-pack').dataset.org;
    if (!key || !org) return say('Enter the key from your receipt.');
    say('Checking the key.');
    try {
      const r = await fetch('https://api.polar.sh/v1/customer-portal/license-keys/validate', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({key, organization_id: org})});
      if (r.ok && (await r.json()).status === 'granted') { write(LICENCE, {ok: true}); open(); say('The label pack is on in this browser. The tools are under your label.'); }
      else if (r.status === 404 || r.ok) say('That key didn’t work. Check it against your receipt.');
      else say('We couldn’t check the key just now. Try again in a few minutes.');
    } catch { say('We couldn’t reach the key checker. Check your connection and try again.'); }
  });
  $('print-sheet').addEventListener('click', () => printLabels(Math.min(60, Math.max(1, Math.round(Number($('copies').value)) || 1))));
  $('save').addEventListener('click', () => {
    if (!p.product.trim()) return say('Name the food first.');
    const all = read(SAVED, []).filter(x => x.product !== p.product); all.push(clean(p)); all.sort((a, b) => a.product.localeCompare(b.product));
    write(SAVED, all); list(); say(`Saved ${p.product}.`);
  });
  $('saved').addEventListener('change', e => { const x = read(SAVED, [])[e.target.value]; if (!x) return; p = clean(x); fill(); changed(); $('saved').value = e.target.value; });
  $('delete').addEventListener('click', () => { const k = $('saved').value; if (k === '') return say('Choose a product to delete.'); const all = read(SAVED, []); const [gone] = all.splice(Number(k), 1); write(SAVED, all); list(); say(`Deleted ${gone.product}.`); });
  $('backup').addEventListener('click', () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({howloop: 1, products: read(SAVED, [])})], {type: 'application/json'}));
    a.download = 'howloop-labels-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('restore').addEventListener('change', async e => {
    try {
      const d = JSON.parse(await e.target.files[0].text());
      if (d.howloop !== 1 || !Array.isArray(d.products)) throw 0;
      const add = d.products.slice(0, 500).map(clean).filter(x => x.product); const names = new Set(add.map(x => x.product));
      write(SAVED, [...read(SAVED, []).filter(x => !names.has(x.product)), ...add]); list(); say(`Restored ${add.length} products.`);
    } catch { say('That file isn’t a Howloop backup.'); }
    e.target.value = '';
  });
}
fill();
