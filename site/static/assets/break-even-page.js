import {calc, levers, money} from './break-even.js';

const $ = id => document.getElementById(id);
const fields = ['spend', 'food', 'vari', 'wage', 'rent', 'oth', 'days', 'exp'];
const key = 'howloop-break-even-v1';
const start = Object.fromEntries(fields.map(f => [f, $(f).value]));
const plain = n => n.toLocaleString('en-AU', {maximumFractionDigits: 1});

function read() {
  return Object.fromEntries(fields.map(f => [f, Math.max(0, parseFloat($(f).value) || 0)]));
}

function draw() {
  const i = read();
  const r = calc(i);
  $('results').hidden = !r.ok;
  if (!r.ok) {
    const missing = !i.spend ? 'Enter the average spend per guest.' : !(i.days > 0) ? 'Enter how many days a week you open.' : '';
    $('say').textContent = missing ? 'One number is missing' : 'No number of guests breaks even';
    $('sub').textContent = missing || 'Each guest costs as much as they pay, or more. Raise the spend per guest or cut the food and card costs first.';
    return;
  }
  $('say').textContent = `${plain(r.day)} guests a day to break even`;
  const gap = Math.max(1, Math.ceil(r.day - i.exp));
  $('sub').textContent = !r.guests
    ? 'Enter the guests you expect to see your profit and the most rent you can carry.'
    : r.profit >= 0
      ? `You expect ${plain(i.exp)}. Guests can fall ${Math.floor(r.room * 100 + 1e-9)}% before the week loses money.`
      : `You expect ${plain(i.exp)}. That is about ${plain(gap)} a day short.`;
  $('profit-label').textContent = r.profit < 0 ? 'Loss a week' : 'Profit a week';
  $('profit').textContent = money(Math.abs(r.profit));
  $('max-rent').textContent = r.maxRent > 0 ? money(r.maxRent) : 'None';
  $('sales').textContent = money(r.sales);
  $('levers').replaceChildren(...levers(i).map(l => {
    const row = document.createElement('tr');
    for (const text of [l.label, (l.gain >= 0 ? '+' : '') + money(l.gain), money(l.profit)]) {
      const cell = document.createElement('td');
      cell.textContent = text;
      row.append(cell);
    }
    return row;
  }));
}

function save() {
  try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(fields.map(f => [f, $(f).value])))); } catch { /* private mode */ }
}

try {
  const saved = JSON.parse(localStorage.getItem(key) || '{}');
  for (const f of fields) if (typeof saved[f] === 'string') $(f).value = saved[f];
} catch { /* start from the sample numbers */ }

for (const f of fields) $(f).addEventListener('input', () => { draw(); save(); });
$('reset').addEventListener('click', () => { for (const f of fields) $(f).value = start[f]; draw(); save(); });
draw();
