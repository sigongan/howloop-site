// Page for restaurant and café owners: a free break-even calculator.
import {calc, levers, money} from '../site/static/assets/break-even.js';

export const SAMPLE = {spend: 75, food: 30, vari: 4, wage: 12000, rent: 3000, oth: 2000, days: 5, exp: 90};

export const CALC_PATH = '/owners/break-even/';


const field = (id, label, value, extra = '') => `<label for="${id}">${label}<input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${value}"${extra}></label>`;
const leverRows = i => levers(i).map(l => `<tr><td>${l.label}</td><td>${l.gain >= 0 ? '+' : ''}${money(l.gain)}</td><td>${money(l.profit)}</td></tr>`).join('');
const crumbs = name => `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span>${name}</span></nav>`;

export function calculatorPage() {
  const s = SAMPLE;
  const r = calc(s);
  const body = `<div class="wrap owners">
${crumbs('Break-even calculator')}
<header class="page-header">
  <h1>Restaurant break-even calculator</h1>
  <p class="lede">For cafés and restaurants in Australia. Put in your own numbers to see how many guests you need, and the most rent the place can carry.</p>
</header>
<div class="calc">
  <section class="calc-in" aria-labelledby="your-numbers">
    <div class="calc-head"><h2 id="your-numbers">Your numbers</h2><button id="reset" type="button">Reset</button></div>
    <div class="fields">
      ${field('exp', 'Guests you expect a day', s.exp)}
      ${field('days', 'Days open a week', s.days, ' max="7"')}
      ${field('spend', 'Average spend per guest, inc GST ($)', s.spend)}
      ${field('food', 'Food and drink cost (% of sales ex GST)', s.food)}
      ${field('vari', 'Card fees, packaging (% of sales ex GST)', s.vari)}
      ${field('wage', 'Wages a week, inc super ($)', s.wage)}
      ${field('rent', 'Rent a week, ex GST ($)', s.rent)}
      ${field('oth', 'Other fixed costs a week, ex GST ($)', s.oth)}
    </div>
    <p class="small">The page opens with sample numbers, not a real venue. What you type stays in your browser.</p>
  </section>
  <section class="calc-out" aria-label="Result">
    <p id="say" class="say" role="status">${r.day} guests a day to break even</p>
    <p id="sub">You expect ${s.exp}. Guests can fall ${Math.floor(r.room * 100)}% before the week loses money.</p>
    <div id="results">
      <dl class="figs">
        <div><dt id="profit-label">Profit a week</dt><dd id="profit">${money(r.profit)}</dd></div>
        <div><dt>Most rent it can carry a week</dt><dd id="max-rent">${money(r.maxRent)}</dd></div>
        <div><dt>Sales to break even a week, ex GST</dt><dd id="sales">${money(r.sales)}</dd></div>
      </dl>
      <div class="table-wrap"><table><thead><tr><th>If you change one thing</th><th>Difference a week</th><th>Profit a week</th></tr></thead><tbody id="levers">${leverRows(s)}</tbody></table></div>
    </div>
  </section>
</div>
<div class="prose">
  <h2>How the number is worked out</h2>
  <p>Using the sample numbers: a guest spends $${s.spend}. One eleventh of that is GST, so you keep ${'$' + r.ex.toFixed(2)}. Food, drink, card fees and packaging take ${s.food + s.vari}% of it, which leaves <strong>$${r.per.toFixed(2)} from each guest</strong> to pay for everything that doesn’t change with the number of guests.</p>
  <p>Wages, rent and other fixed costs come to ${money(r.fix)} a week. Divide that by $${r.per.toFixed(2)} and you need ${r.week} guests a week, or ${r.day} a day over ${s.days} days.</p>
  <h2>The most rent it can carry</h2>
  <p>This turns the sum around. It takes the guests you expect, pays the wages and other costs first, and shows what is left for rent when the week lands exactly on zero. It is a ceiling, not a target. At that rent there is nothing left for loan repayments, tax or your own pay, unless you put your pay under wages.</p>
  <h2>Three inputs people often get wrong</h2>
  <ul>
    <li><strong>Spend per guest.</strong> Use the average over a normal week, with the coffee-only customers counted, not the average of a good dinner.</li>
    <li><strong>Wages.</strong> Add super, weekend and public holiday rates, and the hours you work yourself. If you leave your own hours out, a break-even week means you worked for nothing.</li>
    <li><strong>Rent.</strong> Add outgoings, such as rates, water and centre charges, if the lease passes them on to you.</li>
  </ul>
  <h2>What it can’t tell you</h2>
  <p>It tells you how many guests you need, not how many will come. It assumes wages stay the same as guests go up or down, and that nobody stays away when prices rise. Treat it as an estimate, not financial, tax or legal advice.</p>
</div>
</div>
<script type="module" src="/assets/break-even-page.js"></script>`;
  return {
    title: 'Restaurant break-even calculator for Australia',
    description: 'Free break-even calculator for Australian cafés and restaurants. See how many guests a day you need after GST, and the most rent the place can carry.',
    pagePath: CALC_PATH, body,
  };
}

export const ownersStrip = `<aside class="offer-strip" aria-labelledby="owners-strip">
  <div><h2 id="owners-strip">Opening or buying a café or restaurant?</h2><p>See how many guests you need to break even and the most rent the place can carry, before you sign anything.</p></div>
  <p class="strip-links"><a class="button" href="${CALC_PATH}">Free calculator</a></p>
</aside>`;
