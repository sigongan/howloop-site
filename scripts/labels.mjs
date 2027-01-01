// The food label maker and its supporting pages.
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {ALLERGENS, SAMPLE, SIDES, esc, labelHtml, per100, rowHtml, show, total} from '../site/static/assets/label.js';
import {icon} from './icons.mjs';
import {site} from '../site/site.config.mjs';

const data = JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../site/static/assets/ingredients.json'), 'utf8'));
export const sample = SAMPLE(data.foods);
export const LABEL_PATH = '/label-maker/';
export const packLive = Boolean(site.pack.checkoutUrl && site.pack.organizationId);
const packShown = packLive || process.env.PREVIEW_PACK === '1';
const crumbs = name => `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span>${name}</span></nav>`;
const src = (url, name) => `<li><a href="${url}">${name}</a></li>`;

const SOURCES = {
  nsw: src('https://www.foodauthority.nsw.gov.au/node/5126', 'NSW Food Authority: general labelling requirements and exemptions'),
  qldBuster: src('https://www.health.qld.gov.au/__data/assets/pdf_file/0016/441610/label-buster-guide-bus.pdf', 'Queensland Health: Label Buster, a guide for food businesses (PDF)'),
  qldAllergen: src('https://www.health.qld.gov.au/__data/assets/pdf_file/0030/1126947/allergen-labelling.pdf', 'Queensland Health: allergen labelling (PDF)'),
  geelong: src('https://www.geelongcity.vic.gov.au/sites/default/files/2026-08/food_labelling_for_food_businesses.pdf', 'City of Greater Geelong: food labelling for food businesses, August 2026 (PDF)'),
  fund: src('https://www.foodstandards.gov.au/business/charities/labelling', 'Food Standards Australia New Zealand: labelling for charities and fundraising'),
  nmi: src('https://industry.gov.au/publications/guide-sale-pre-packaged-goods', 'National Measurement Institute: guide to the sale of pre-packaged goods'),
  tradeRegs: src('https://www.legislation.gov.au/F2009L03479/2024-03-20/2024-03-20/text/original/pdf', 'National Trade Measurement Regulations 2009, 4.10 to 4.14 and Schedule 5 (PDF)'),
  nip: src('https://www.foodstandards.gov.au/sites/default/files/2026-07/How%20to%20create%20a%20NIP.pdf', 'FSANZ: how to create a nutrition information panel (PDF)'),
  std128: src('https://www.legislation.gov.au/F2015L00395/2026-04-30/2026-04-30/text/original/epub/OEBPS/document_1/document_1.html', 'Food Standards Code, Standard 1.2.8: nutrition information requirements'),
  origin: src('https://www.accc.gov.au/business/advertising-and-promotions/country-of-origin-food-labelling', 'ACCC: country of origin food labelling'),
  nswMarkets: src('https://foodauthority.nsw.gov.au/retail/markets-and-temporary-events', 'NSW Food Authority: markets and temporary events'),
  qldHome: src('https://www.qld.gov.au/health/staying-healthy/food-pantry/starting-a-food-business/specific-requirements/home-based-food-business', 'Queensland Government: home-based food business'),
  vicStalls: src('https://health.vic.gov.au/food-safety/food-trucks-vans-and-market-stalls', 'Victorian Department of Health: food trucks, vans and market stalls'),
  npcCalc: src('https://www.foodstandards.gov.au/sites/default/files/2026-07/Calculations%20in%20the%20NPC.pdf', 'FSANZ: calculations in the Nutrition Panel Calculator (PDF)'),
  npc: src('https://www.foodstandards.gov.au/business/labelling/nutrition-panel-calculator', 'FSANZ: Nutrition Panel Calculator, the free official calculator'),
  afcd: src('https://www.foodstandards.gov.au/science-data/food-nutrient-databases/afcd', 'FSANZ: Australian Food Composition Database'),
};
const sources = (...ids) => `<section class="sources" aria-labelledby="sources"><h2 id="sources">Sources</h2><ul>${ids.map(i => SOURCES[i]).join('')}</ul><p class="small">Checked 28 December 2026. Rules change, and your council has the final say on your label.</p></section>`;

const packSection = () => packShown ? `<section class="pack" id="label-pack" aria-labelledby="pack-title" data-org="${site.pack.organizationId}">
  <div>
    <h2 id="pack-title">Label pack: A$${site.pack.price} once</h2>
    <p>For people who sell food in Australia and print labels more than once.</p>
    <ul>
      <li>Labels without the “Made with thenerdbites.com” line.</li>
      <li>Print full A4 sheets that line up with common label paper: 8, 6 or 4 labels to a sheet.</li>
      <li>Save every product and open it again next time.</li>
      <li>Print one allergen sheet that covers all your products, ready for your stall.</li>
      <li>Download a backup and move it to another computer.</li>
    </ul>
    <p>One payment, no subscription. Your products are saved in your own browser, not on our server. The pack doesn’t approve your label or replace advice from your council.</p>
    <p class="small">Your key appears as soon as you pay. Open the label maker, paste it under “Already have a key?” and the tools switch on in that browser.</p>
    <p class="small">If the pack doesn’t do what this page says, email <a href="mailto:${site.email}">${site.email}</a> within 30 days and we’ll refund you in full. This is on top of your rights under Australian Consumer Law.</p>
  </div>
  <div class="pack-buy">
    <a class="button" id="pack-link" href="${site.pack.checkoutUrl || '#label-pack'}">Buy the label pack</a>
    <label for="pack-key">Already have a key?<input id="pack-key" autocomplete="off" spellcheck="false"></label>
    <button type="button" id="pack-use">Use this key</button>
    <p id="pack-say" role="status" class="small"></p>
  </div>
</section>` : '';

const packTools = () => packShown ? `<div id="pack-tools" hidden>
      <label for="per-sheet">Labels on an A4 sheet<select id="per-sheet"><option value="8">8, each 99.1 × 67.7 mm</option><option value="6">6, each 99.1 × 93.1 mm</option><option value="4">4, each 99.1 × 139 mm</option></select></label>
      <button type="button" id="print-sheet">Print the sheet</button>
      <p class="small">Buy label paper with the same size on the packet. In the print window, choose A4 and 100%.</p>
      <label for="saved">Saved products<select id="saved"></select></label>
      <button type="button" id="save">Save this product</button>
      <button type="button" id="delete">Delete it</button>
      <button type="button" id="print-allergens">Print the allergen sheet</button>
      <button type="button" id="backup">Download backup</button>
      <label for="restore">Restore a backup<input id="restore" type="file" accept="application/json,.json"></label>
      <p id="tools-say" role="status" class="small"></p>
    </div>` : '';

// Shown to people without the pack, only while the pack can be bought.
const packLine = () => packShown ? `<p class="small pack-line">Free labels carry a small “Made with thenerdbites.com” line. The A$${site.pack.price} <a href="#label-pack">label pack</a> takes it off.</p>` : '';
const credit = packShown;

const f = (id, label, extra = '', hint = '') => `<label for="${id}">${label}<input id="${id}" name="${id}" value="${esc(sample[id])}" ${extra}>${hint ? `<span class="hint">${hint}</span>` : ''}</label>`;

const NEEDS = [
  ['tag', 'The name of the food, or a description that says what it is.'],
  ['list-details', 'Ingredients, heaviest first, with allergens in bold.'],
  ['alert-triangle', 'A separate line that starts with “Contains” and lists the allergens.'],
  ['table', 'A nutrition information panel, unless the food or the pack size is exempt.'],
  ['calendar', 'A best before or use by date, and any storage directions that keep the food safe.'],
  ['barcode', 'A batch number. The date can do this job.'],
  ['building-store', 'The business name and a street address in Australia.'],
  ['scale', 'The net weight, or the volume of a liquid, and where the food was made.'],
];
const GUIDES = [
  ['tag', '/food-label-example/', 'Food label example', 'A complete Australian food label for a pack of cookies, explained line by line: ingredients, allergens, nutrition panel, dates and address.'],
  ['building-store', '/market-stall-food-labels/', 'Food labels for market stalls', 'Whether your market food needs a label, what goes on it, and who to tell before your first stall in Queensland, NSW and Victoria.'],
  ['help-circle', '/do-i-need-a-label/', 'Do I need a label?', 'It depends on where the food is packed and where it is sold. Three questions give you the answer.'],
  ['letter-case', '/allergen-names/', 'Allergen names you must use', 'The exact word for each allergen in the ingredient list and after “Contains”.'],
  ['calculator', '/nutrition-panel-method/', 'How the nutrition panel is worked out', 'The sums, a worked example and where the ingredient numbers come from.'],
];

// Every line here is something the site does and the tests check.
const PROOF = [
  ['book-2', 'Built from the official rules', 'Every label guide links the government pages behind it.'],
  ['database', 'Government food data', `${data.foods.length} basics with numbers from the <a href="/nutrition-panel-method/">Australian Food Composition Database</a>.`],
  ['shield-check', 'Stops on allergens', 'It won’t print while an allergen question is open. <a href="/how-we-check/">How we check it</a>.'],
  ['lock', 'Your recipe stays with you', 'It is saved in your browser and never sent to us.'],
];
// The picture beside the headline is the tool's own output, with notes on what each part does.
function heroLabel() {
  const notes = [['<p>Ingredients: ', 'Heaviest first, with allergens in bold'], ['<p class="lab-has">', 'The official allergen words'], ['<caption>', 'Seven rows, worked out from your recipe', ' low'], ['<p>Sample Bakery, ', 'A street address, not a PO box']];
  return notes.reduce((html, [at, note, low = '']) => {
    if (html.split(at).length !== 2) throw new Error(`Home label: "${at}" is not on the sample label exactly once.`);
    return html.replace(at, at.replace('>', ` style="position:relative"><span class="note${low}">${note}</span>`));
  }, labelHtml(sample));
}

export function labelPage() {
  const number = 'type="number" min="0" step="any" inputmode="decimal"';
  const STEPS = ['Your recipe', 'Finished food', 'Rest of the label', 'Before you print'];
  const step = (n, inner) => `<section class="step" id="step-${n}" aria-labelledby="step-${n}-name"${n > 1 ? ' hidden' : ''}>
      ${inner}
      ${n < 4 ? `<p class="step-next"><button type="button" class="button" data-step="${n + 1}">${STEPS[n]} <span aria-hidden="true">&nbsp;→</span></button></p>` : ''}
    </section>`;
  const name = n => `<h2 id="step-${n}-name" tabindex="-1">${STEPS[n - 1]}</h2>`;
  const body = `<section class="relative overflow-hidden bg-linear-to-b from-tint to-white">
  <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:flex lg:items-center lg:gap-12">
    <div class="basis-7/12 py-10 text-center md:py-14 lg:py-16 lg:text-left">
      <h1 class="mb-4 text-4xl font-bold leading-tighter tracking-tighter sm:text-5xl lg:text-6xl">Make a food label <span class="block">for Australia</span></h1>
      <p class="mx-auto mb-7 max-w-2xl text-lg text-muted text-pretty md:text-xl lg:mx-0">For home bakers, market stalls and small food makers. Type in your recipe and get the ingredient list, the allergen line and the nutrition panel, laid out and ready to print. Free, with no sign-up.</p>
      <div class="m-auto flex max-w-xs flex-col gap-3 sm:max-w-md sm:flex-row sm:justify-center sm:gap-4 lg:m-0 lg:max-w-none lg:justify-start">
        <a class="btn-primary" href="#form">Start a label</a><a class="btn" href="/do-i-need-a-label/">Do I need a label?</a>
      </div>
    </div>
    <div class="hero-label basis-5/12 py-12 max-lg:hidden" aria-hidden="true">${heroLabel()}</div>
  </div>
  <ul class="proof mx-auto max-w-7xl px-4 sm:px-6">${PROOF.map(([i, name, text]) => `<li><span>${icon(i, 'size-6')}</span><div><p>${name}</p><p>${text}</p></div></li>`).join('')}</ul>
</section>
<div class="mx-auto max-w-7xl sm:px-6 lg:relative" id="maker">
<div class="maker">
  <form id="form" class="maker-in" autocomplete="off">
    <ol class="steps">${STEPS.map((t, k) => `<li><button type="button" data-step="${k + 1}"${k ? '' : ' aria-current="step"'}><i>${k + 1}</i>${t}</button></li>`).join('')}</ol>
    <noscript><style>.step[hidden] { display: block !important; }</style><p class="callout callout-safety">The label maker needs JavaScript. The guides below work without it.</p></noscript>
    ${step(1, `<div class="calc-head">${name(1)}<button type="button" id="clear">Start empty</button></div>
      <p class="small sample-note">This opens with a sample, not a real product. Change anything, or start empty.</p>
      <div class="cleared" id="cleared" role="status" hidden><p></p><button type="button" id="undo">Undo</button></div>
      <div class="step-one fields">${f('product', 'What is the food?', 'maxlength="80"').replace('<label ', '<label style="grid-column:1/-1" ')}</div>
      <h3 id="ing-name">Ingredients in the batch</h3>
      <p class="small" style="margin:0">Weigh everything in grams. Pick a common ingredient from the list, or type your own and copy the numbers from its pack.</p>
      <div id="rows" role="group" aria-labelledby="ing-name">${sample.ingredients.map((i, k) => rowHtml(i, k, sample)).join('')}</div>
      <button type="button" id="add">Add an ingredient</button>
      <datalist id="foods">${data.foods.map(x => `<option value="${x.name}"></option>`).join('')}</datalist>`)}
    ${step(2, `${name(2)}
      <label class="tick" for="panel"><input type="checkbox" id="panel" checked> Show the nutrition panel</label>
      <div class="fields">
        ${f('finalWeight', 'Finished batch weight (g)', number, 'After baking or cooking.')}
        <label for="unit">How is it sold?<select id="unit"><option value="g" selected>By weight (g, kg)</option><option value="mL">By volume (mL, L)</option></select><span class="hint">Volume is for anything that pours, such as drinks, sauces, oil and cream. Honey and yoghurt go by weight.</span></label>
        <label for="density" hidden>Weight of 100 mL (g)<input id="density" ${number}><span class="hint">Measure out 100 mL and weigh it, without the jug.</span></label>
        <label for="pack"><span>Net weight of one pack (g)</span><input id="pack" value="${esc(sample.pack)}" ${number}><span class="hint">What is inside, without the packaging. It must also be on the front of the pack.</span></label>
        <label for="serve"><span>One serving (g)</span><input id="serve" value="${esc(sample.serve)}" ${number}></label>
        <label for="side">Longest side of the pack<select id="side"><option value="">Choose</option>${SIDES.map(([v, , t]) => `<option value="${v}"${String(v) === sample.side ? ' selected' : ''}>${t}</option>`).join('')}</select><span class="hint">This sets how big the net weight or volume is printed.</span></label>
      </div>`)}
    ${step(3, `${name(3)}
      <div class="fields">
        ${f('business', 'Business name', 'maxlength="80"')}
        ${f('address', 'Street address in Australia', 'maxlength="120"', 'A PO box isn’t enough.')}
        <label for="dateType">Date mark<select id="dateType"><option value="best">Best before</option><option value="use">Use by</option></select><span class="hint">Use by is for food that becomes unsafe.</span></label>
        ${f('date', 'Date', 'type="date"')}
        ${f('lot', 'Batch', 'maxlength="30"')}
        ${f('storage', 'Storage', 'maxlength="120"')}
        ${f('origin', 'Where it was made', 'maxlength="140"')}
        ${f('extra', 'Anything else', 'maxlength="160"')}
      </div>`)}
    ${step(4, `${name(4)}
      <p class="small sample-note">This opens with a sample, not a real product. Change anything, or start empty.</p>
      <div id="left" role="status"></div>
      <label class="tick" for="checked"><input type="checkbox" id="checked"> I have checked every pack for allergens and compared this label with my recipe.</label>
      <button type="button" class="button" id="print" disabled>Print or save as PDF</button>
      ${packLine()}
      ${packTools()}`)}
  </form>
  <section class="maker-out" aria-label="Your label"><div class="maker-stick">
    <div class="out-head"><h2>Your label</h2><label for="width">Width<select id="width"><option value="62">62 mm</option><option value="80" selected>80 mm</option><option value="100">100 mm</option></select></label></div>
    <div id="label" tabindex="0" role="group" aria-label="Your label"><div class="roll">${labelHtml(sample, {credit})}</div></div>
    <button type="button" class="button" id="to-print">Print or save as PDF</button>
    ${packLine()}
    <p class="small">What you type stays in this browser. You are responsible for the label on your food. Ask your council’s food safety team to look at it before you sell.</p>
  </div></section>
</div>
<div class="peek"><button type="button" class="button" id="peek">Your label</button></div>
<dialog class="big" id="big" aria-label="Your label"><form method="dialog"><span>Your label</span><button aria-label="Close">×</button></form><div class="scroll"><div class="roll" id="big-label"></div></div></dialog>
</div>
${packShown ? `<div class="wrap">${packSection()}</div>` : ''}
<section class="wrap py-14 md:py-20" aria-labelledby="has">
  <div class="headline"><h2 class="text-3xl font-bold leading-tighter tracking-tighter md:text-4xl" id="has">What goes on the label</h2>
  <p class="mt-4 text-xl text-muted text-pretty">Packaged food sold in a shop, at a market or online in Australia generally needs all of these:</p></div>
  <ul class="mx-auto grid max-w-5xl gap-x-12 gap-y-7 sm:grid-cols-2">
    ${NEEDS.map(([i, t]) => `<li class="flex items-start gap-4"><span class="grid size-11 flex-none place-items-center rounded-full bg-tint text-primary ring-1 ring-line">${icon(i, 'size-5')}</span><span class="pt-2 text-lg leading-snug">${t}</span></li>`).join('\n    ')}
  </ul>
</section>
<section class="border-y border-line bg-tint"><div class="wrap py-14 md:py-20">
  <div class="grid gap-4 md:grid-cols-6 md:gap-6">
    ${GUIDES.map(([i, href, name, text], k) => `<div class="box ${k < 2 ? 'md:col-span-3' : 'md:col-span-2'}"><span class="mb-5 text-primary">${icon(i, 'size-10')}</span><h3><a href="${href}">${name}</a></h3><p>${text}</p><span class="mt-auto pt-4 text-primary">${icon('arrow-right', 'size-5')}</span></div>`).join('\n    ')}
  </div>
  <div class="mt-12 grid gap-4 md:grid-cols-2 md:gap-6">
    <div class="rounded-lg border border-line bg-white p-6 md:p-8"><h2 class="text-xl font-bold">Who makes this</h2>
    <p class="mt-2 text-muted">NerdBites is an independent website run from Queensland. It isn’t a government service. AI tools do much of the building and checking, and no food scientist has signed it off. So every rule shows its official source, and you can read <a class="font-medium text-primary underline" href="/how-we-check/">what we test and what we have had to fix</a>.</p></div>
    <div class="rounded-lg border border-line bg-white p-6 md:p-8"><h2 class="text-xl font-bold">What this tool does not do</h2>
    <p class="mt-2 text-muted">It doesn’t draw the kangaroo country of origin label, which most foods other than biscuits, snacks and confectionery need. The government has a <a class="font-medium text-primary underline" href="https://business.gov.au/foodlabels">free tool for that</a>. It can’t make ice cream labels, because ices are sold by volume but aren’t liquid. It doesn’t work out shelf life, check health claims or replace a lab test. It covers Australia only.</p></div>
  </div>
</div></section>
<section class="wrap pt-14 md:pt-20"><div class="rounded-2xl bg-heading px-6 py-12 text-center md:py-16">
  <p class="mb-6 text-3xl font-bold leading-tighter tracking-tighter text-white text-balance md:text-4xl">Make a food label for Australia</p>
  <a class="btn border-white text-primary" href="#form">Start a label</a>
</div></section>
<div class="wrap"><div class="mx-auto max-w-5xl">${sources('qldBuster', 'nsw', 'geelong', 'origin')}</div></div>
<script type="module" src="/assets/label-page.js"></script>`;
  return {
    title: 'Free food label maker for Australia', description: 'Free food label maker for home bakers, market stalls and small food makers in Australia. Turns a recipe into an ingredient list, allergen line and nutrition panel.', pagePath: LABEL_PATH, body,
    jsonLd: [{
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'NerdBites food label maker', url: `${site.url}${LABEL_PATH}`, description: 'Turns a recipe into an Australian food label.',
      applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: {'@type': 'Offer', price: '0', priceCurrency: 'AUD'},
      publisher: {'@type': 'Organization', name: site.name, url: site.url},
    }],
  };
}

// What is tested, what isn't, and what went wrong. Keep the list true: each line has a test behind it.
export function checkPage() {
  const body = `<div class="wrap article-wrap">
${crumbs('How we check the label maker')}
<article class="article"><header class="article-header"><h1>How we check the label maker</h1><p class="dek">What we test, what nobody has checked, and what we have had to fix.</p></header>
<div class="prose">
<h2>What we test every time the site changes</h2>
<ul>
  <li><strong>The sums:</strong> every figure on the sample label is worked out a second way and compared.</li>
  <li><strong>Weight lost in the oven:</strong> this step gives the same answer as the worked example that Food Standards Australia New Zealand publishes for its own calculator.</li>
  <li><strong>Rounding:</strong> about 27,000 values are checked against exact arithmetic.</li>
  <li><strong>Allergens:</strong> each of the ${ALLERGENS.length} names is checked in the ingredient list and after “Contains”.</li>
  <li><strong>Open allergen questions:</strong> a label can’t print while one is left. We test plurals, other spellings, pack text and common names in other languages.</li>
</ul>
<h2>What nobody has checked</h2>
<ul>
  <li>No food scientist, lawyer or government body has approved NerdBites.</li>
  <li>We haven’t compared whole recipes with the government’s own calculator or with a lab test.</li>
  <li>The tool can’t see your packs. If you leave out an ingredient, it can’t know.</li>
</ul>
<p>Ask your council’s food safety team to look at your label before you sell.</p>
<h2>Check a label by hand</h2>
<p>The <a href="/nutrition-panel-method/">nutrition panel page</a> shows each step with real numbers, so you can repeat it on paper.</p>
<h2>Corrections</h2>
</div>
<div class="table-wrap"><table><thead><tr><th>Date</th><th>What was wrong</th><th>What to do</th></tr></thead><tbody>
<tr><td>28 December 2026</td><td>When someone typed an ingredient instead of picking it from the list, the tool warned about a possible allergen but still let them print. Now it won’t print until each question has an answer.</td><td>If you printed a label before 9:30 am on 28 December 2026, Brisbane time, check its “Contains” line against your recipe.</td></tr>
<tr><td>28 December 2026</td><td>When someone picked an ingredient from the list and then typed a different name over it, the numbers and allergens of the first one stayed, with no warning. Now the tool asks whether to keep or clear them.</td><td>If you renamed an ingredient before 10 am on 28 December 2026, Brisbane time, check its numbers and allergens.</td></tr>
<tr><td>29 December 2026</td><td>The tool could only make labels in grams, with a panel per 100 g. A liquid needs its volume and a panel per 100 mL. The net weight was also printed slightly too small. Now you can choose volume, and the size follows the size of your pack.</td><td>If you have labels for a drink, a sauce that pours, or an oil, make them again and choose “By volume”. For other foods, print new labels when you can.</td></tr>
</tbody></table></div>
<div class="prose"><h2>Found a mistake?</h2>
<p>Email <a href="mailto:${site.email}">${site.email}</a>. Tell us what you typed and what you saw.</p></div>
${sources('npcCalc', 'std128', 'nmi', 'tradeRegs', 'qldAllergen', 'afcd')}
<p class="mt-8"><a class="button" href="${LABEL_PATH}">Make a label</a></p>
</article></div>`;
  return {title: 'How we check the label maker', description: 'What NerdBites tests in its Australian food label maker, what nobody has checked, and every correction we have made.', pagePath: '/how-we-check/', body};
}

export function needPage() {
  const opt = (name, value, text) => `<label class="tick"><input type="radio" name="${name}" value="${value}"> ${text}</label>`;
  const body = `<div class="wrap article-wrap">
${crumbs('Do I need a label?')}
<article class="article"><header class="article-header"><h1>Do I need a food label?</h1><p class="dek">For small food sellers in Australia. The answer turns on where you pack the food, not on how small you are.</p></header>
<form id="need" class="need">
  <fieldset><legend>1. How do you sell it?</legend>
    ${opt('sell', 'away', 'I pack it at home or in a kitchen, then sell it somewhere else: a market, a shop, a café or online')}
    ${opt('sell', 'same', 'I make it, pack it and sell it at the same address')}
    ${opt('sell', 'front', 'It isn’t packed, or I pack it in front of the customer')}
    ${opt('sell', 'fund', 'It is only for a fundraising event for a charity or community cause')}
  </fieldset>
  <fieldset><legend>2. Is the whole outside of the pack smaller than 100 cm²?</legend>
    <p class="small">Add up every side. A box 4 × 4 × 4 cm comes to 96 cm².</p>
    ${opt('small', 'no', 'No')}${opt('small', 'yes', 'Yes')}
  </fieldset>
  <fieldset><legend>3. Do you say anything like “gluten free”, “low sugar” or “high protein”?</legend>
    ${opt('claim', 'no', 'No')}${opt('claim', 'yes', 'Yes')}
  </fieldset>
  <div id="answer" class="callout callout-tip" role="status"><p>Answer the three questions to see what you need.</p></div>
</form>
<div class="prose">
<h2>The rule that catches people out</h2>
<p>Food that is made and packed at the place where it is sold doesn’t need a full label. It is easy to read that as covering every home baker. It covers a sale at your own address. It doesn’t cover a stall across town, because the biscuits were packed at home and sold somewhere else.</p>
<h2>No label still means allergen information</h2>
<p>When food is exempt from a label, the customer must still be able to get the allergens. You can put a sign next to the food or tell people when they ask. Keep a written ingredient list with you, so the answer is the same every time.</p>
<h2>When you can leave out the nutrition panel</h2>
<p>These don’t need a panel, as long as you make no nutrition or health claim:</p>
<ul>
  <li>Packs with a total surface under 100 cm².</li>
  <li>Herbs, spices, tea, coffee, salt and vinegar.</li>
  <li>Fruit, vegetables, meat, poultry or fish with nothing added.</li>
  <li>Filled rolls, sandwiches and bagels.</li>
</ul>
<p>Jam, biscuits, cakes, sauces, chocolate and granola are not on that list.</p>
<h2>Other things to sort out first</h2>
<p>A label is one part of selling food. Most sellers also need to tell the council or get a licence before the first sale, and the rules differ between states. Ask your council which one applies to you.</p>
</div>
${sources('nsw', 'qldBuster', 'geelong', 'fund')}
<p class="mt-8"><a class="button" href="${LABEL_PATH}">Make a label</a></p>
</article></div>
<script type="module" src="/assets/need-page.js"></script>`;
  return {title: 'Do I need a food label? Australian rules for small sellers', description: 'Three questions that tell home bakers, market stalls and small food makers in Australia whether they need a food label and a nutrition panel.', pagePath: '/do-i-need-a-label/', body};
}

const EXAMPLES = {
  wheat: 'Flour, semolina, spelt, couscous', rye: 'Rye flour, rye bread', barley: 'Malt extract, pearl barley', oats: 'Rolled oats, muesli',
  milk: 'Butter, cream, whey, cheese', egg: 'Egg white, mayonnaise, meringue', soy: 'Soy sauce, lecithin in chocolate', peanut: 'Peanut butter, satay',
  sesame: 'Tahini, dukkah', almond: 'Almond meal, marzipan', brazil: 'Nut mixes', cashew: 'Vegan cream and cheese', hazelnut: 'Chocolate spread, praline',
  macadamia: 'Biscuits, brittle', pecan: 'Pies, brittle', pinenut: 'Pesto', pistachio: 'Baklava, nougat', walnut: 'Brownies, carrot cake',
  fish: 'Fish sauce, Worcestershire sauce', crustacean: 'Prawns, shrimp paste', mollusc: 'Oyster sauce, squid', lupin: 'Lupin flour',
  sulphites: 'Dried apricots, glacé cherries, wine, some coconut',
};
export function allergenPage() {
  const body = `<div class="wrap article-wrap">
${crumbs('Allergen names')}
<article class="article"><header class="article-header"><h1>Allergen names for Australian food labels</h1><p class="dek">Australia sets the exact word for each allergen. “Dairy”, “tree nuts” and “seafood” don’t meet the rule.</p></header>
<div class="prose">
<p>Each allergen goes on the label twice. It is in bold in the ingredient list, next to the ingredient it comes from. It is there again in a separate bold line that starts with “Contains”.</p>
</div>
<div class="table-wrap"><table><thead><tr><th>In the ingredient list</th><th>After “Contains”</th><th>Where it hides</th></tr></thead><tbody>
${ALLERGENS.map(a => `<tr><td><strong>${[a.list, ...(a.also || [])].join(' or ')}</strong></td><td>${a.id === 'wheat' ? 'wheat, and gluten if gluten is present' : a.sum.join(', ')}</td><td>${EXAMPLES[a.id]}</td></tr>`).join('\n')}
</tbody></table></div>
<div class="prose">
<p>Oats, rye and barley are named in the ingredient list. After “Contains”, they become the word “gluten”. Sulphites count when 10 mg/kg or more has been added.</p>
<h2>How it looks</h2>
<div class="callout"><p>Ingredients: <strong>wheat</strong> flour, butter (cream (<strong>milk</strong>), salt), sugar, <strong>almond</strong> meal, whole <strong>egg</strong>.</p><p><strong>Contains wheat, gluten, milk, egg, almond.</strong></p></div>
<h2>Small rules that matter</h2>
<ul>
  <li><strong>Separate word:</strong> the allergen has to stand as its own word. “Milk powder” works. “Buttermilk” needs “(milk)” after it.</li>
  <li><strong>Each nut by name:</strong> write “almond, cashew”, not “nuts”.</li>
  <li><strong>Every time:</strong> if two ingredients contain milk, both show it.</li>
  <li><strong>Type:</strong> the allergen words can’t be smaller than the rest of the ingredient list, and they have to stand out clearly.</li>
  <li><strong>Small packs:</strong> a pack that is allowed to skip the ingredient list still needs the “Contains” line.</li>
</ul>
<h2>What about “may contain”?</h2>
<p>“May contain” is a voluntary warning about traces from shared equipment. It never replaces the “Contains” line for something that is in the recipe. The label maker leaves it out unless you type it yourself.</p>
</div>
${sources('qldAllergen', 'qldBuster', 'geelong')}
<p class="mt-8"><a class="button" href="${LABEL_PATH}">Make a label</a></p>
</article></div>`;
  return {title: 'Allergen names for Australian food labels', description: 'The exact allergen words Australian food labels must use, in the ingredient list and after “Contains”, with common ingredients that hide them.', pagePath: '/allergen-names/', body};
}

export function methodPage() {
  const t = total(sample.ingredients), v = per100(sample.ingredients, sample.finalWeight);
  const flour = sample.ingredients[0];
  const exact = x => String(Number(x.toFixed(4)));
  const protein = sample.ingredients.reduce((s, i) => s + i.grams * i.per[1] / 100, 0);
  const body = `<div class="wrap article-wrap">
${crumbs('How the nutrition panel is worked out')}
<article class="article"><header class="article-header"><h1>How the nutrition panel is worked out</h1><p class="dek">The same steps you could do on paper, with the sample cookies as the example.</p></header>
<div class="prose">
<h2>The four steps</h2>
<ol>
  <li><strong>Add up the batch.</strong> For each ingredient, multiply its weight by its number per 100 g. ${flour.grams} g of flour with ${flour.per[1]} g of protein per 100 g brings ${(flour.grams * flour.per[1] / 100).toFixed(0)} g of protein. All the ingredients together bring ${exact(protein)} g.</li>
  <li><strong>Divide by the finished weight.</strong> The sample goes in at ${t} g and comes out of the oven at ${sample.finalWeight} g, because water leaves. ${exact(protein)} g in ${sample.finalWeight} g is ${exact(v[1])} g per 100 g.</li>
  <li><strong>Work out one serving.</strong> A ${sample.serve} g serving has ${sample.serve}% of that number, which is ${exact(v[1] * sample.serve / 100)} g.</li>
  <li><strong>Round once, at the end.</strong> The label shows ${show(v[1], 'g')} per 100 g and ${show(v[1] * sample.serve / 100, 'g')} per serving. The Food Standards Code allows no more than three significant figures.</li>
</ol>
<p>Weigh the finished batch. If you use the weight that went in, every number per 100 g comes out too low.</p>
<h2>Drinks, sauces and other liquids</h2>
<p>A liquid’s panel is per 100 mL, and its serving is in millilitres. So there is one more step: measure out 100 mL of the finished food and weigh it. If 100 mL weighs 113 g and there are 20 g of sugars in 100 g, then 100 mL has 20 × 113 ÷ 100 = 22.6 g.</p>
<h2>Pack numbers beat average numbers</h2>
<p>If an ingredient came in a packet, use the numbers on that packet. They are for the brand you used. The starter list is for basics such as flour, sugar and eggs, or for when the packet is gone.</p>
<h2>Where the starter numbers come from</h2>
<p>The ${data.foods.length} ingredients in the list come from the ${data.source}, published by Food Standards Australia New Zealand. ${data.attribution} We read most of the values from a public copy of the database and checked samples against the official site. You can <a href="/assets/ingredients.json">download our list</a> and reuse it under the <a href="${data.licence}">Creative Commons Attribution licence</a>.</p>
<p>${data.limitation}</p>
<h2>When you need more than this</h2>
<p>The government’s free <a href="https://www.foodstandards.gov.au/business/labelling/nutrition-panel-calculator">Nutrition Panel Calculator</a> has many more ingredients, and you can type its results in here. Deep-fried, fermented, brined and strained foods are hard to work out from a recipe, because fat, salt or sugar moves in or out. A lab test is safer for those.</p>
</div>
${sources('std128', 'npcCalc', 'nip', 'npc', 'afcd')}
<p class="mt-8"><a class="button" href="${LABEL_PATH}">Make a label</a></p>
</article></div>`;
  return {title: 'How the nutrition panel is worked out', description: 'How to turn a recipe into an Australian nutrition information panel: the four steps, a worked example and where the ingredient numbers come from.', pagePath: '/nutrition-panel-method/', body};
}

// Page: a finished label with a number on every part. The numbers match the list beside it.
const PARTS = [
  ['Name', 'it has to say what the food is. A brand name on its own doesn’t.'],
  ['Net weight', 'in grams or kilograms, without the packaging. Liquids use millilitres or litres. It also has to be on the front of the pack.'],
  ['Ingredients', 'heaviest first, by the weight that went into the bowl.'],
  ['The 23%', 'chocolate is in the name of the food, so the label says how much of it there is.'],
  ['Brackets', 'chocolate and butter are made of other ingredients. When a mixed ingredient is 5% or more of the food, its own ingredients are listed too.'],
  ['Allergens', 'in bold in the ingredient list, then again in a separate line that starts with “Contains”.'],
  ['Nutrition panel', 'seven rows, per serving and per 100 g. Most packaged food needs it.'],
  ['Date', '“best before” is about quality. “Use by” is for food that becomes unsafe, and it can’t be sold after that date.'],
  ['Batch', 'lets you find the right packs if something goes wrong.'],
  ['Storage', 'what the customer must do for the food to last until its date.'],
  ['Where it was made', 'biscuits can use a plain sentence. Bread, sauces and honey need the official mark with the bar chart as well.'],
  ['Name and address', 'a street address in Australia. A PO box, email or Facebook page isn’t enough.'],
];
function numberedLabel() {
  // Each mark goes in front of the text it explains. The build stops if the sample label changes and a mark has no place.
  const at = ['Dark chocolate chip cookies<', '240 g net<', 'Ingredients: ', '(23%)', '(sugar, cocoa mass', '<b>Contains ', 'Nutrition information<', '<span>Best before', '<span>Batch', 'Store in a cool', 'Made in Australia from', 'Sample Bakery, '];
  return at.reduce((html, text, k) => {
    if (html.split(text).length !== 2) throw new Error(`Label example: "${text}" is not on the sample label exactly once.`);
    return html.replace(text, `<i class="mark" aria-hidden="true">${k + 1}</i>${text}`);
  }, labelHtml({...sample, width: 100}));
}

export function examplePage() {
  const body = `<div class="wrap article-wrap example">
${crumbs('Food label example')}
<article class="article"><header class="article-header"><h1>Food label example for Australia</h1><p class="dek">This is a full label for a pack of cookies baked at home and sold at a market. The bakery and the address are made up. The numbers come from our label maker.</p></header>
<div class="example-grid">
  <div class="example-label"><div class="roll">${numberedLabel()}</div></div>
  <section aria-labelledby="parts"><h2 id="parts">What each part does</h2>
  <ol class="parts">${PARTS.map(([name, text]) => `<li><p><strong>${name}:</strong> ${text}</p></li>`).join('')}</ol></section>
</div>
<div class="prose">
<h2>Four mistakes to check for</h2>
<ul>
  <li>Writing “nuts” or “dairy”. Each nut goes by its own name, and dairy is “milk”.</li>
  <li>Leaving out what is inside the chocolate, the sauce or the spread.</li>
  <li>Dividing the nutrition numbers by the raw weight. Use the weight after baking.</li>
  <li>Copying a best before date from a similar product in a shop. Yours depends on your recipe and your packaging.</li>
</ul>
<h2>When you don’t need all of this</h2>
<p>Food packed in front of the customer doesn’t need a full label, and neither does food made, packed and sold at the same address. You still have to be able to tell people the allergens. A pack with a total surface under 100 cm² can leave out the nutrition panel, unless you make a claim such as “low fat”.</p>
</div>
<p class="mt-8"><a class="button" href="${LABEL_PATH}#form">Make your own label</a></p>
${sources('qldBuster', 'nsw', 'geelong', 'origin')}
</article></div>`;
  return {title: 'Food label example for Australia, with every part explained', description: 'A complete Australian food label for a pack of cookies, explained line by line: ingredients, allergens, nutrition panel, dates and address.', pagePath: '/food-label-example/', body};
}

export function marketPage() {
  const body = `<div class="wrap article-wrap">
${crumbs('Food labels for market stalls')}
<article class="article"><header class="article-header"><h1>Food labels for market stalls in Australia</h1><p class="dek">If you pack the food before the market and customers pick it up themselves, it needs a full label. Being small or baking at home doesn’t change that.</p></header>
<div class="table-wrap"><table><thead><tr><th>How you sell it</th><th>What it needs</th></tr></thead><tbody>
<tr><td>Loose, or packed in front of the customer</td><td>No label. Customers must be able to get the allergens, on a sign or by asking.</td></tr>
<tr><td>Packed before the market, and customers pick it up</td><td>A full label.</td></tr>
<tr><td>Packed before the market, in a cabinet only you can reach</td><td>Less than a full label. The City of Greater Geelong asks for the food’s name, allergens, storage directions, and your business name and address, with the ingredients ready if someone asks. Check with your own council.</td></tr>
<tr><td>Sold only to raise money for a charity or community cause</td><td>Usually no full label. Keep a list of the ingredients and allergens.</td></tr>
</tbody></table></div>
<div class="prose">
<h2>Why home baking gets caught</h2>
<p>Food made and packed at the place where it is sold doesn’t need a full label. Biscuits baked at home and sold at a stall were packed somewhere else, so the exemption doesn’t cover them.</p>
<h2>What goes on a full label</h2>
<ul>
  <li>The name of the food and the net weight. Liquids use volume.</li>
  <li>Ingredients, heaviest first, with allergens in bold.</li>
  <li>A separate line that starts with “Contains”.</li>
  <li>A nutrition panel. Jam, honey, cakes, biscuits and sauces all need one.</li>
  <li>A best before or use by date, unless the food keeps for more than two years.</li>
  <li>A batch number and any storage directions.</li>
  <li>Your business name and a street address.</li>
  <li>Where the food was made. Most foods other than biscuits, snacks and confectionery also need the official origin mark.</li>
</ul>
<h2>Who to tell before your first market</h2>
<ul>
  <li><strong>Queensland:</strong> making food at home to sell at a market may need a licence. Ask your council before you start.</li>
  <li><strong>New South Wales:</strong> tell the local council about your stall. If your food is ready to eat and has to stay hot or cold, you may also need a food safety supervisor.</li>
  <li><strong>Victoria:</strong> stalls apply through the state’s online portal, FoodTrader.</li>
  <li><strong>Everywhere else:</strong> call the council’s environmental health team where the market is held.</li>
</ul>
<h2>Pack this for the day</h2>
<ul>
  <li>A written ingredient and allergen list for everything on the table, including the samples.</li>
  <li>Spare labels from the same batch.</li>
  <li>A note of which batch went to which market.</li>
  <li>Any registration or certificate your council gave you.</li>
</ul>
<h2>Selling online as well?</h2>
<p>The pack you send still needs its label. Put the ingredients and the “Contains” line on the product page too, so people see them before they order.</p>
</div>
<p class="mt-8"><a class="button" href="${LABEL_PATH}#form">Make a label</a></p>
${sources('geelong', 'nswMarkets', 'qldHome', 'vicStalls', 'origin')}
</article></div>`;
  return {title: 'Food labels for market stalls in Australia: what you need', description: 'Whether your market food needs a label, what goes on it, and who to tell before your first stall in Queensland, NSW and Victoria.', pagePath: '/market-stall-food-labels/', body};
}
