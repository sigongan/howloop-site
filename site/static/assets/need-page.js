import {need} from './need.js';
const form = document.getElementById('need'), out = document.getElementById('answer');
form.addEventListener('change', () => {
  const v = n => form.querySelector(`input[name="${n}"]:checked`)?.value;
  const r = need({sell: v('sell'), small: v('small'), claim: v('claim')});
  if (!r) return;
  out.replaceChildren();
  const h = document.createElement('p'); h.className = 'callout-title'; h.textContent = r.title;
  const ul = document.createElement('ul');
  for (const l of r.lines) { const li = document.createElement('li'); li.textContent = l; ul.append(li); }
  out.append(h, ul);
});
form.addEventListener('submit', e => e.preventDefault());
