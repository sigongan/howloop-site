// Howloop's own diagrams, drawn in code so every number in a picture can be checked against the text.
// Each figure is an inline SVG, 420 units wide, so its type stays readable on a phone.
const INK = '#171412', SOFT = '#5f5850', GRID = '#e3dccf', RED = '#c8201b', BLUE = '#1f6fb5', FAT = '#f2dfb8', FAT_EDGE = '#d9bd84', MEAT = '#b5453c', MEAT_DARK = '#8f2f2b', BONE = '#f4f1ea';
const W = 420;
const t = (x, y, text, {a = 'start', s = 13, w = 400, c = INK, i = false} = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${s}" font-weight="${w}" fill="${c}"${i ? ' font-style="italic"' : ''}>${text}</text>`;
const line = (x1, y1, x2, y2, c = GRID, w = 1, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${r ? ` rx="${r}"` : ''}/>`;
const dot = (x, y, c = RED, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="2"/>`;
const mark = (x, y, n) => `<circle cx="${x}" cy="${y}" r="11" fill="${INK}" stroke="#fff" stroke-width="2"/>${t(x, y + 4.5, n, {a: 'middle', c: '#fff', w: 700})}`;
const svg = (h, title, desc, inner) => `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${title}. ${desc}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
// A small seeded generator, so the marbling is the same on every build.
const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// 1. The same word means a different temperature on a menu and in a laboratory.
function wordsLadder() {
  const x = f => 20 + (f - 118) * (W - 40) / (172 - 118);
  const menu = [['Rare', 120, 130], ['Med. rare', 130, 135], ['Medium', 135, 145], ['Med. well', 145, 155]];
  const lab = [['Very rare', 130], ['Rare', 140], ['Med. rare', 145], ['Medium', 160], ['Well', 170]];
  const tones = ['#8f211d', '#b4372f', '#cf7468', '#dfb3a7'];
  // The pale band marks 140°F through both rows.
  let s = rect(x(140) - 7, 28, 14, 176, '#f0e5cd', 3) + t(20, 18, 'On a steakhouse thermometer chart', {w: 600});
  menu.forEach(([n, a, b], k) => { s += rect(x(a) + 1, 34, x(b) - x(a) - 2, 22, tones[k], 3) + t((x(a) + x(b)) / 2, k === 1 ? 88 : 72, n, {a: 'middle', s: 12, c: SOFT}); });
  s += line(x(132.5), 58, x(132.5), 76, SOFT);
  s += t(20, 122, 'In the Kansas State steak study', {w: 600}) + line(x(118), 142, x(172), 142, GRID);
  lab.forEach(([n, f], k) => { s += dot(x(f), 142, RED, 6) + t(k === 4 ? x(f) + 10 : x(f) - (k === 0 ? 6 : 0), k === 2 ? 180 : 164, n, {a: k === 4 ? 'end' : 'middle', s: 12, c: SOFT}); });
  s += line(x(145), 149, x(145), 168, SOFT) + line(x(118), 200, x(172), 200, SOFT);
  for (let f = 120; f <= 170; f += 10) s += line(x(f), 200, x(f), 206, SOFT) + t(x(f), 221, `${f}°F`, {a: 'middle', s: 12, c: f === 140 ? INK : SOFT, w: f === 140 ? 700 : 400});
  return svg(228, 'One temperature, two names', 'A steakhouse chart calls 130 to 134 degrees Fahrenheit medium rare and 135 to 144 medium. The Kansas State study calls 140 rare, 145 medium rare and 160 medium.', s);
}

// 2. Cross-sections of a ribeye and a filet. Shapes are simplified from anatomy photographs.
function flecks(cx, cy, rx, ry, n, seed, len = 9) {
  const r = random(seed);
  let s = '';
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.86, px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d, b = r() * Math.PI, l = len * (0.5 + r());
    s += `<path d="M${px.toFixed(1)} ${py.toFixed(1)}q${(Math.cos(b) * l / 2 + 2).toFixed(1)} ${(Math.sin(b) * l / 2 - 2).toFixed(1)} ${(Math.cos(b) * l).toFixed(1)} ${(Math.sin(b) * l).toFixed(1)}" stroke="${FAT}" stroke-width="${(0.9 + r() * 1.3).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
function anatomy() {
  let s = t(140, 20, 'Ribeye', {a: 'middle', w: 600, s: 15}) + t(357, 20, 'Filet', {a: 'middle', w: 600, s: 15});
  // whole steak, in fat
  s += `<path d="M32 120C26 66 82 34 148 36C214 38 262 74 266 128C268 158 262 184 246 204C232 222 206 216 188 220C150 230 104 232 72 212C44 194 36 158 32 120Z" fill="${FAT}" stroke="${FAT_EDGE}" stroke-width="1.5"/>`;
  // eye
  s += `<path d="M42 138C40 104 74 88 112 90C152 92 180 112 182 148C184 184 150 212 112 212C72 212 44 180 42 138Z" fill="${MEAT}"/>` + flecks(112, 151, 66, 56, 46, 77);
  // cap
  s += `<path d="M44 108C50 70 94 44 148 46C204 48 250 78 256 126C258 146 254 160 246 168C238 166 232 152 224 136C208 106 172 82 124 80C88 79 62 92 44 108Z" fill="${MEAT_DARK}"/>` + flecks(150, 62, 74, 11, 26, 5, 8) + flecks(238, 126, 11, 24, 10, 9, 7);
  // small muscle at the tail
  s += `<path d="M204 178C216 166 238 172 242 186C242 200 224 208 210 204C198 200 196 188 204 178Z" fill="${MEAT}"/>` + flecks(220, 188, 16, 11, 7, 21, 6);
  // filet
  s += `<path d="M306 140C302 102 330 82 360 84C392 86 412 110 410 142C408 176 386 196 356 194C328 192 310 172 306 140Z" fill="${MEAT}"/>` + flecks(358, 139, 42, 44, 8, 33, 6);
  s += mark(96, 158, 1) + mark(150, 62, 2) + mark(200, 142, 3) + mark(36, 176, 4) + mark(358, 140, 5);
  return svg(238, 'Where the fat sits in a ribeye and a filet', 'A ribeye has a large central eye, a cap muscle curving over it, a thick wedge of kernel fat between them and a rim of outside fat. A filet is one lean muscle with almost no seam.', s);
}

// 3. Juiciness scores from the Kansas State study.
export const JUICY = [[130, 77.4], [140, 73.9], [145, 72.3], [160, 65.6], [170, 58.1], [180, 48.8]];
function juiciness() {
  const x = f => 46 + (f - 125) * (W - 66) / (185 - 125), y = v => 24 + (90 - v) * 190 / 50;
  let s = '';
  for (let v = 40; v <= 90; v += 10) s += line(46, y(v), W - 20, y(v)) + t(38, y(v) + 4, v, {a: 'end', s: 12, c: SOFT});
  for (const [f] of JUICY) s += t(x(f), 234, `${f}°`, {a: 'middle', s: 12, c: SOFT});
  s += `<polyline fill="none" stroke="${RED}" stroke-width="2.5" stroke-linejoin="round" points="${JUICY.map(([f, v]) => `${x(f).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>` + JUICY.map(([f, v]) => dot(x(f), y(v))).join('');
  s += t(x(130) + 2, y(77.4) - 12, '77.4', {w: 600, a: 'middle'}) + t(x(140) + 4, y(73.9) - 12, '73.9', {w: 600, a: 'middle'}) + t(x(160) + 6, y(65.6) - 12, '65.6', {w: 600, a: 'middle'}) + t(x(180), y(48.8) - 12, '48.8', {w: 600, a: 'middle'});
  s += t(46, 14, 'Juiciness score out of 100', {s: 12, c: SOFT}) + t(W - 20, 252, 'Temperature in the middle of the steak, °F', {a: 'end', s: 12, c: SOFT});
  return svg(260, 'Juiciness falls as the middle of the steak gets hotter', 'Scores were 77.4 at 130 degrees Fahrenheit, 73.9 at 140, 72.3 at 145, 65.6 at 160, 58.1 at 170 and 48.8 at 180.', s);
}

// 4. What happens to beef fat on the way up.
function fatScale() {
  const x = f => 26 + (f - 90) * (W - 52) / (200 - 90);
  const stops = Array.from({length: 11}, (_, k) => `<stop offset="${k * 10}%" stop-color="${['#fbf3df', '#f9ecd0', '#f7e5bf', '#f4dba6', '#f1cf8b', '#eec677', '#ecbf6b', '#eab962', '#e8b45a', '#e6ae52', '#e4a94b'][k]}"/>`).join('');
  let s = `<defs><linearGradient id="fatscale">${stops}</linearGradient></defs>` + `<rect x="${x(90)}" y="96" width="${x(200) - x(90)}" height="26" rx="3" fill="url(#fatscale)" stroke="${FAT_EDGE}"/>`;
  for (const f of [100, 120, 160, 180]) s += t(x(f), 140, `${f}°F`, {a: 'middle', s: 12, c: SOFT});
  const up = (f, lx, a, rows, top) => { s += line(x(f), top + rows.length * 16 - 6, x(f), 96, INK, 1.2); rows.forEach((r, k) => { s += t(lx, top + k * 16, r, {a, s: 13, w: k ? 400 : 600, c: k ? SOFT : INK}); }); };
  const down = (f, lx, a, rows) => { s += line(x(f), 122, x(f), 156, INK, 1.2); rows.forEach((r, k) => { s += t(lx, 172 + k * 16, r, {a, s: 13, w: k ? 400 : 600, c: k ? SOFT : INK}); }); };
  up(95, x(95) - 4, 'start', ['95°F', 'starts to', 'go soft'], 18);
  up(131, x(131) - 8, 'start', ['131°F', 'most of the fat is liquid,', 'still inside its cells'], 18);
  down(140, x(140), 'middle', ['140°F', 'a finished medium ribeye:', 'soft, warm, still there']);
  down(194, x(200), 'end', ['194°F, half an hour', 'still a solid piece,', 'see-through, leaking']);
  return svg(216, 'What beef fat does as it heats', 'Fat starts to soften at about 95 degrees Fahrenheit and has mostly melted inside its cells by about 131. A medium ribeye stops at 140, where the seam is soft. After half an hour at 194 a piece of fat was still solid.', s);
}

// 5. Howloop's own heat model: the same 1.5 inch steak, two ways. Centre temperature, minutes before and after it leaves the heat.
export const CURVES = {
  pan: [95.1, 99.9, 104.5, 109, 113.2, 117.3, 121.2, 124.8, 128.4, 131.8, 135, 138.1, 141.1, 143.8, 146, 147.8, 149.1, 149.9, 150.5, 150.7, 150.7, 150.6, 150.2, 149.8, 149.3],
  oven: [124.4, 125.1, 125.8, 126.5, 127.2, 127.9, 128.6, 129.3, 130, 130.7, 131.4, 132.3, 133.6, 135.1, 136.5, 137.7, 138.5, 139, 139.4, 139.4, 139.4, 139.1, 138.8, 138.4, 137.9],
};
function carryover() {
  const x = m => 46 + (m + 10) * (W - 66) / 24, y = f => 24 + (156 - f) * 200 / 66;
  let s = '';
  for (let f = 90; f <= 150; f += 10) s += line(46, y(f), W - 20, y(f)) + t(38, y(f) + 4, f, {a: 'end', s: 12, c: SOFT});
  for (const m of [-10, -5, 0, 5, 10]) s += t(x(m), 244, m === 0 ? 'off the heat' : `${m > 0 ? '+' : '−'}${Math.abs(m)} min`, {a: 'middle', s: 12, c: SOFT});
  s += line(x(0), 24, x(0), 228, SOFT, 1.5, '6 4');
  const path = (key, c) => `<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${CURVES[key].map((f, k) => `${x(k - 10).toFixed(1)},${y(f).toFixed(1)}`).join(' ')}"/>`;
  s += path('pan', RED) + path('oven', BLUE);
  s += dot(x(0), y(135)) + dot(x(0), y(131.4), BLUE) + dot(x(9), y(150.7)) + dot(x(9), y(139.4), BLUE);
  s += t(x(9), y(150.7) - 11, 'peaks at 151°F', {a: 'middle', w: 600}) + t(x(9), y(139.4) + 20, 'peaks at 139°F', {a: 'middle', w: 600});
  s += `<circle cx="222" cy="190" r="5" fill="${RED}"/>` + t(233, 194, 'Hot pan all the way, out at 135°F', {s: 12}) + `<circle cx="222" cy="210" r="5" fill="${BLUE}"/>` + t(233, 214, 'Low oven, then a short sear', {s: 12});
  s += t(46, 14, 'Middle of the steak, °F (our calculation)', {s: 12, c: SOFT});
  return svg(254, 'The same steak keeps cooking after it leaves the heat', 'In our calculation a steak cooked only in a hot pan and taken out at 135 degrees Fahrenheit climbs to 151. One cooked in a low oven, seared for two minutes and taken out at 131 climbs to 139.', s);
}

// 6. Kitchen tools: what each part of a chef's knife does.
function knife() {
  let s = `<path d="M18 96C90 66 190 58 276 58L276 118C276 124 272 128 266 128C170 132 80 124 18 96Z" fill="#dfe2e4" stroke="#9aa1a6" stroke-width="1.5"/>`;
  s += `<path d="M24 98C86 122 170 128 264 124" fill="none" stroke="#fff" stroke-width="5"/>`;
  s += `<path d="M276 58L290 60C318 64 352 62 388 66C404 68 408 84 400 94C392 102 372 98 352 97C326 96 306 94 290 92L276 92Z" fill="#2c2724"/>` + [306, 340, 374].map(cx => `<circle cx="${cx}" cy="80" r="3.5" fill="#b9b2a8"/>`).join('');
  s += mark(30, 74, 1) + mark(150, 142, 2) + mark(252, 146, 3) + mark(180, 50, 4) + mark(284, 110, 5);
  s += line(18, 176, 276, 176, SOFT) + line(18, 170, 18, 182, SOFT) + line(276, 170, 276, 182, SOFT) + t(147, 196, '8 inches (20 cm) of blade', {a: 'middle', s: 13, w: 600});
  return svg(206, 'The parts of a chef’s knife', 'Numbered: the tip, the curved cutting edge, the heel, the spine and the space under the handle for your knuckles.', s);
}

// 7. Our sum: heat a 12 inch pan gives up when it cools by 100°F, and how well it spreads heat sideways.
export const PANS = [['Cast iron', 8.1, 89, 42], ['Aluminum nonstick', 3, 65, 102], ['Carbon steel', 4.6, 54, 14], ['Clad stainless', 3.1, 50, 51]];
function pans() {
  const x0 = 130, bar = (v, max) => v / max * (W - x0 - 44);
  let s = '';
  const block = (top, title, col, max, c, unit) => {
    s += t(0, top, title, {w: 600});
    [...PANS].forEach(([name, , ...v], k) => {
      const y = top + 14 + k * 28, val = v[col];
      s += t(x0 - 8, y + 13, name, {a: 'end', s: 12, c: SOFT}) + `<path d="M${x0} ${y}h${(bar(val, max) - 4).toFixed(1)}a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-${(bar(val, max) - 4).toFixed(1)}z" fill="${c}"/>` + t(x0 + bar(val, max) + 7, y + 13, unit(val), {s: 12, w: 600});
    });
    s += line(x0, top + 8, x0, top + 14 + 4 * 28 - 6, SOFT);
  };
  block(14, 'Holds heat: BTU given up as the pan cools by 100°F', 0, 89, RED, v => v);
  block(164, 'Spreads heat: how easily heat moves sideways', 1, 102, BLUE, v => `${(v / 14).toFixed(0)}×`);
  return svg(290, 'Holding heat and spreading heat are different jobs', 'Cast iron gives up about 89 BTU, aluminum nonstick 65, carbon steel 54 and clad stainless 50. Aluminum spreads heat about seven times as easily as carbon steel, clad stainless four times and cast iron three times.', s);
}

// 8. Where the sensing part of a thermometer sits in a one-inch steak.
function probe() {
  const panel = (x, title, sub, sensor, c) => {
    let s = t(x + 95, 18, title, {a: 'middle', w: 600, s: 14}) + t(x + 95, 36, sub, {a: 'middle', s: 12, c: SOFT});
    s += `<rect x="${x + 6}" y="150" width="178" height="72" rx="12" fill="${MEAT}"/><rect x="${x + 6}" y="150" width="178" height="12" rx="6" fill="#5d2b20"/><rect x="${x + 6}" y="210" width="178" height="12" rx="6" fill="#5d2b20"/>` + `<ellipse cx="${x + 95}" cy="186" rx="66" ry="10" fill="#d98a80"/>`;
    s += `<line x1="${x + 95}" y1="62" x2="${x + 95}" y2="190" stroke="#a9b0b5" stroke-width="5" stroke-linecap="round"/><line x1="${x + 95}" y1="${190 - sensor}" x2="${x + 95}" y2="190" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
    return s;
  };
  let s = panel(0, 'Dial', 'reads over 2 to 2½ inches', 126, RED) + `<circle cx="95" cy="62" r="17" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M95 62l8 -8" stroke="${RED}" stroke-width="2.5"/>`;
  s += panel(230, 'Digital instant-read', 'reads at the tip, about ½ inch', 26, BLUE) + `<rect x="303" y="44" width="44" height="28" rx="5" fill="${INK}"/>` + t(325, 63, '130°', {a: 'middle', c: '#fff', w: 600, s: 14});
  s += t(210, 246, 'The colored length is the part that senses. The steak is 1 inch thick.', {a: 'middle', s: 12, c: SOFT});
  return svg(256, 'Why a dial thermometer misreads a steak', 'A dial thermometer averages the temperature along two inches or more of its stem, so in a one-inch steak most of it is in the air. A digital instant-read senses only at the tip.', s);
}

// 9. How far the middle climbed after the oven (ThermoWorks' tests, all taken out at 140°F).
export const RISE = [['Salmon', 7.3, 19], ['Pork loin, whole', 6.5, 15.5], ['Piece of beef', 8.4, 13.2], ['Pork chop', 4.9, 11.5], ['Piece of pork', 3.9, 11]];
function rise() {
  const x0 = 118, bar = v => v / 19 * (W - x0 - 52);
  let s = rect(x0, 4, 12, 12, BLUE, 2) + t(x0 + 18, 14, '300°F oven', {s: 12.5}) + rect(x0 + 112, 4, 12, 12, RED, 2) + t(x0 + 130, 14, '425°F oven', {s: 12.5});
  RISE.forEach(([name, low, high], k) => {
    const y = 32 + k * 46;
    s += t(x0 - 9, y + 21, name, {a: 'end', s: 12.5});
    [[low, BLUE, 0], [high, RED, 18]].forEach(([v, c, d]) => {
      const w = (bar(v) - 4).toFixed(1);
      s += `<path d="M${x0} ${y + d}h${w}a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-${w}z" fill="${c}"/>` + t(x0 + bar(v) + 7, y + d + 12.5, `+${v}°F`, {s: 12.5, w: 600});
    });
  });
  s += line(x0, 28, x0, 32 + 5 * 46 - 8, SOFT);
  return svg(258, 'Degrees the middle climbed after coming out at 140°F', RISE.map(([n, a, b]) => `${n}: ${a} degrees after a 300 degree oven, ${b} after a 425 degree oven`).join('. ') + '.', s);
}

// 10. One temperature, three kitchens. The pale bars mark 140°F, where French schools put "à point".
function parisLadder() {
  const x = f => 14 + (f - 108) * (W - 28) / (174 - 108), band = [x(138.6), x(141.4)];
  const row = (top, title, inner) => t(14, top, title, {w: 600, s: 13.5}) + inner;
  let s = [[26, 24], [101, 32], [198, 24], [240, 14]].map(([y, h]) => rect(band[0], y, band[1] - band[0], h, '#f0cf8a', 3)).join('');
  const points = (y, list) => line(x(108), y, x(174), y, GRID) + list.map(([n, f, dx = 0, a = 'middle']) => dot(x(f), y, RED, 6) + t(x(f) + dx, y + 22, n, {a, s: 12.5, c: SOFT})).join('');
  s += row(16, 'In a French kitchen', points(38, [['Bleu', 113], ['Saignant', 128.5], ['À point', 140], ['Bien cuit', 149, 12]]));
  const menu = [['Rare', 120, 130], ['Med. rare', 130, 135], ['Medium', 135, 145], ['Med. well', 145, 155], ['Well', 155, 165]], tones = ['#8f211d', '#b4372f', '#cf7468', '#dfb3a7', '#b9a193'];
  s += row(96, 'On a US steakhouse chart', menu.map(([n, a, b], k) => rect(x(a) + 1, 106, x(b) - x(a) - 2, 22, tones[k], 3) + t((x(a) + x(b)) / 2, k === 1 ? 162 : 145, n, {a: 'middle', s: 12.5, c: SOFT})).join('') + line(x(132.5), 131, x(132.5), 149, SOFT));
  s += row(190, 'On the US beef industry’s chart', points(210, [['Medium rare', 145, 12], ['Medium', 160], ['Well', 170]]));
  s += line(x(108), 254, x(174), 254, SOFT);
  for (let f = 110; f <= 170; f += 10) s += line(x(f), 254, x(f), 260, SOFT) + t(x(f), 275, `${f}°F`, {a: 'middle', s: 12.5, c: f === 140 ? INK : SOFT, w: f === 140 ? 700 : 400});
  return svg(282, 'The same temperature in three kitchens', 'French schools teach bleu at about 113 degrees Fahrenheit, saignant at 126 to 131, à point at 140 and bien cuit at 149. A US steakhouse chart calls 140 medium. The US beef industry starts medium rare at 145 and medium at 160.', s);
}

// Horizontal bar with a rounded end.
const hbar = (x, y, w, h, c) => `<path d="M${x} ${y}h${Math.max(w - 4, 1).toFixed(1)}a4 4 0 0 1 4 4v${h - 8}a4 4 0 0 1 -4 4h-${Math.max(w - 4, 1).toFixed(1)}z" fill="${c}"/>`;
// One row of a 100 percent bar. parts: [value, colour, label, label colour]
const stack = (x0, y, full, h, parts) => {
  let at = x0, s = '';
  for (const [v, c, label, ink = '#fff'] of parts) {
    const w = v / 100 * full;
    s += rect(at, y, w - 2, h, c, 2) + (label ? t(at + w / 2 - 1, y + h / 2 + 5, label, {a: 'middle', s: 13, w: 600, c: ink}) : '');
    at += w;
  }
  return s;
};

// 11. What is in a tablespoon of butter. Grams for 14 g at 81% fat, 16.5% water, 1.5% salt, 1% milk solids.
export const SPOON = [['Fat', 11.3], ['Water', 2.3], ['Salt', 0.2], ['Milk solids', 0.14]];
function butterSpoon() {
  const x0 = 92, full = W - x0 - 64;
  let s = t(x0, 16, 'Grams in one tablespoon of butter', {s: 12.5, c: SOFT});
  SPOON.forEach(([name, g], k) => {
    const y = 30 + k * 36, c = k === 3 ? RED : k === 0 ? FAT_EDGE : k === 1 ? BLUE : '#a9a196';
    s += t(x0 - 9, y + 16, name, {a: 'end', s: 13, w: k === 3 ? 700 : 400}) + hbar(x0, y, Math.max(g / 11.3 * full, 5), 22, c) + t(x0 + Math.max(g / 11.3 * full, 5) + 8, y + 16, k === 3 ? '0.14 g, the part that burns' : `${g} g`, {s: 13, w: 600});
  });
  s += line(x0, 26, x0, 30 + 4 * 36 - 8, SOFT);
  return svg(178, 'What is in a tablespoon of butter', 'About 11.3 grams of fat, 2.3 grams of water, 0.2 grams of salt and 0.14 grams of milk solids. The milk solids are the part that burns.', s);
}

// 12. Published temperatures for butter, next to the heat of a sear.
function butterBurn() {
  const x = f => 20 + (f - 225) * (W - 40) / (515 - 225);
  const row = (y, name, list, c) => t(20, y - 16, name, {w: 600}) + line(x(225), y, x(515), y, GRID) + list.map(f => dot(x(f), y, c, 6) + t(x(f), y + 22, `${f}°`, {a: 'middle', s: 12.5, c: SOFT})).join('');
  let s = rect(x(400), 26, x(500) - x(400), 232, '#f6d9d3', 3) + t(x(450), 17, 'pan for a hard sear', {a: 'middle', s: 12.5, w: 600, c: RED});
  s += row(64, 'Whole butter', [250, 350, 392], FAT_EDGE) + row(140, 'Clarified butter', [400], BLUE) + row(216, 'Ghee', [450, 482], BLUE);
  s += line(x(225), 258, x(515), 258, SOFT);
  for (let f = 250; f <= 500; f += 50) s += line(x(f), 258, x(f), 264, SOFT) + t(x(f), 280, `${f}°F`, {a: 'middle', s: 12.5, c: SOFT});
  return svg(288, 'Where butter burns and where a steak sears', 'Published burning points for whole butter are 250, 350 and 392 degrees Fahrenheit. Clarified butter is given as 400, ghee as 450 and 482. A hard sear needs a pan at 400 to 500.', s);
}

// 13. Bacteria on a steak and in a patty.
function steakPatty() {
  const r = random(41);
  let s = t(103, 18, 'Steak', {a: 'middle', w: 600, s: 15}) + t(317, 18, 'Burger', {a: 'middle', w: 600, s: 15});
  const germ = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#ffd23f" stroke="${INK}" stroke-width="1"/>`;
  s += `<rect x="12" y="44" width="182" height="74" rx="16" fill="${MEAT}"/>` + flecks(103, 81, 80, 28, 22, 12, 9);
  for (let k = 0; k < 13; k++) s += germ(24 + k * 13.2, 44 + (r() - 0.5) * 3) + germ(24 + k * 13.2, 118 + (r() - 0.5) * 3);
  s += `<rect x="226" y="44" width="182" height="74" rx="34" fill="#a8453b"/>` + Array.from({length: 90}, () => `<circle cx="${(244 + r() * 146).toFixed(1)}" cy="${(50 + r() * 62).toFixed(1)}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="${r() > 0.6 ? FAT : '#c4675c'}"/>`).join('');
  for (let k = 0; k < 26; k++) s += germ(246 + (k % 9) * 17.6 + (r() - 0.5) * 8, 56 + Math.floor(k / 9) * 25 + (r() - 0.5) * 10);
  s += rect(8, 128, 190, 7, '#3b3532', 2) + rect(222, 128, 190, 7, '#3b3532', 2);
  s += t(103, 158, 'The germs are outside,', {a: 'middle'}) + t(103, 175, 'where the heat hits first.', {a: 'middle'}) + t(317, 158, 'The germs are everywhere,', {a: 'middle'}) + t(317, 175, 'and the middle heats last.', {a: 'middle'});
  return svg(184, 'Where bacteria sit on a steak and in a burger', 'On a steak the bacteria sit on the top and bottom surfaces. In a burger they are spread all the way through, including the middle.', s);
}

// 14. Minutes of holding time for a 6.5 log cut in Salmonella (USDA Appendix A). Log scale.
export const HOLD = [[130, 112 * 60, '112 minutes'], [135, 36 * 60, '36 minutes'], [140, 12 * 60, '12 minutes'], [145, 4 * 60, '4 minutes'], [150, 67, '67 seconds'], [155, 22, '22 seconds'], [158, 1, 'at once']];
function killTime() {
  const x0 = 62, full = W - x0 - 96, w = sec => Math.max(Math.log10(sec / 5) / Math.log10(6720 / 5) * full, 5);
  let s = t(x0, 16, 'Time the middle has to stay at each temperature', {s: 12.5, c: SOFT});
  HOLD.forEach(([f, sec, label], k) => {
    const y = 28 + k * 30;
    s += t(x0 - 9, y + 15, `${f}°F`, {a: 'end', s: 13}) + hbar(x0, y, w(Math.max(sec, 5)), 20, k === 6 ? BLUE : RED) + t(x0 + w(Math.max(sec, 5)) + 8, y + 15, label, {s: 13, w: 600});
  });
  s += line(x0, 24, x0, 28 + 7 * 30 - 6, SOFT) + t(x0, 256, 'The bars use a log scale: each step is a jump, not a slope.', {s: 12.5, c: SOFT});
  return svg(264, 'How long ground beef has to stay hot', HOLD.map(([f, , l]) => `${f} degrees Fahrenheit: ${l}`).join('. ') + '.', s);
}

// 15. What is left of a bone-in rib after 35 days (Laster 2008, in Dashdorj 2016).
function dryYield() {
  const row = (y, name, parts) => t(0, y - 9, name, {w: 600}) + stack(0, y, W, 34, parts);
  let s = row(26, 'Aged dry, 35 days', [[63.5, MEAT, '63.5% sold'], [22.8, '#4a332c', '22.8%'], [11.7, BLUE, '11.7%'], [2, FAT_EDGE, '']]);
  s += row(98, 'Aged in a bag, 35 days', [[88.1, MEAT, '88.1% sold'], [2.5, '#4a332c', ''], [9.4, FAT_EDGE, '9.4%', INK]]);
  [[0, MEAT, 'Meat you can buy'], [150, '#4a332c', 'Cut away as waste'], [0, BLUE, 'Dried into the air', 1], [150, FAT_EDGE, 'Fat trim and other', 1]].forEach(([x, c, n, r = 0]) => { s += rect(x, 150 + r * 22, 12, 12, c, 2) + t(x + 18, 161 + r * 22, n, {s: 12.5}); });
  return svg(190, 'What is left after aging a rib of beef', 'Aged dry for 35 days, 63.5 percent could be sold, 22.8 percent was cut away as waste and 11.7 percent dried into the air. Aged in a bag, 88.1 percent could be sold and 2.5 percent was waste.', s);
}

// 16. Which steak tasters preferred (Sitz 2006).
function dryTaste() {
  const row = (y, name, a, b) => t(0, y - 9, name, {w: 600}) + stack(0, y, W, 34, [[a, BLUE, `${a}%`], [+(100 - a - b).toFixed(1), '#d8d1c5', `${(100 - a - b).toFixed(1)}%`, INK], [b, MEAT_DARK, `${b}%`]]);
  let s = row(26, 'Choice beef', 39.2, 29.3) + row(98, 'Prime beef', 45.8, 27.5);
  [[0, BLUE, 'Preferred wet-aged'], [150, '#d8d1c5', 'No preference'], [275, MEAT_DARK, 'Preferred dry-aged']].forEach(([x, c, n]) => { s += rect(x, 150, 12, 12, c, 2) + t(x + 17, 161, n, {s: 12.5}); });
  return svg(170, 'Which steak people preferred', 'With Choice beef 39.2 percent preferred wet-aged and 29.3 percent dry-aged. With Prime beef 45.8 percent preferred wet-aged and 27.5 percent dry-aged.', s);
}

// 17. The surface of a salted steak over time.
function saltWait() {
  const x0 = 10;
  const zones = [[0, 62, '0 to 3 min', 'dry', '#3f8f5b', 'cook now'], [62, 150, '4 to 40 min', 'wet', RED, 'don’t cook'], [212, 188, '40 min and longer', 'dry again', '#3f8f5b', 'cook from here on']];
  let s = '';
  for (const [x, w, time, , c, say] of zones) s += rect(x0 + x, 30, w - 3, 30, c, 3) + t(x0 + x + (w - 3) / 2, 20, time, {a: 'middle', s: 12.5, w: 600}) + (w > 70 ? t(x0 + x + (w - 3) / 2, 50, say, {a: 'middle', c: '#fff', w: 600}) : t(x0 + x + (w - 3) / 2, 50, 'cook', {a: 'middle', c: '#fff', w: 600}));
  // three small steaks seen from the side
  const steak = (cx, kind) => {
    let p = `<rect x="${cx - 52}" y="92" width="104" height="44" rx="10" fill="${MEAT}"/>`;
    const r = random(kind * 7 + 3);
    if (kind === 0) for (let k = 0; k < 15; k++) { const px = cx - 45 + k * 6.4, py = 86 + r() * 3; p += `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="4" height="4" fill="#fff" stroke="${SOFT}" stroke-width=".8"/>`; }
    if (kind === 1) for (let k = 0; k < 9; k++) { const px = cx - 44 + k * 11; p += `<path d="M${px - 5} 93a5 ${(5 + r() * 3).toFixed(1)} 0 0 1 10 0z" fill="#8cc3ea" stroke="${BLUE}" stroke-width="1"/>`; }
    if (kind === 2) p += `<rect x="${cx - 52}" y="92" width="104" height="13" rx="6" fill="${MEAT_DARK}"/>` + Array.from({length: 14}, (_, k) => `<circle cx="${(cx - 44 + k * 6.8).toFixed(1)}" cy="${(97 + r() * 8).toFixed(1)}" r="1.5" fill="#fff"/>`).join('');
    return p;
  };
  s += steak(66, 0) + steak(210, 1) + steak(354, 2);
  s += [[66, 'Dry crystals', 'on top'], [210, 'Salt has pulled', 'water out'], [354, 'Water and salt', 'have gone back in']].map(([x, a, b]) => t(x, 158, a, {a: 'middle'}) + t(x, 175, b, {a: 'middle'})).join('');
  return svg(184, 'What the surface does after you salt a steak', 'For the first three minutes the salt sits dry on top. From about 4 to 40 minutes the surface is wet. From about 40 minutes the water and salt have gone back in and the surface is dry again.', s);
}

// 18. Our sum: degrees a 12 inch pan gives up to boil away water. Grams × 2,654 J, over the stored heat in PANS (BTU per 100°F).
export const dropFor = (grams, btu) => grams * 2654 / (btu * 1055.06) * 100;
function panDrop() {
  const list = [['Cast iron', 89], ['Aluminum nonstick', 65], ['Carbon steel', 54], ['Clad stainless', 50]], x0 = 130, full = W - x0 - 58;
  let s = rect(x0, 2, 12, 12, '#8cc3ea', 2) + t(x0 + 18, 13, 'a teaspoon', {s: 12.5}) + rect(x0 + 104, 2, 12, 12, BLUE, 2) + t(x0 + 122, 13, 'a tablespoon', {s: 12.5});
  list.forEach(([name, btu], k) => {
    const y = 30 + k * 46;
    s += t(x0 - 9, y + 22, name, {a: 'end', s: 12.5});
    [[5, '#8cc3ea', 0], [15, BLUE, 18]].forEach(([g, c, d]) => { const v = dropFor(g, btu); s += hbar(x0, y + d, v / 76 * full, 16, c) + t(x0 + v / 76 * full + 7, y + d + 12.5, `−${Math.round(v)}°F`, {s: 12.5, w: 600}); });
  });
  s += line(x0, 26, x0, 30 + 4 * 46 - 8, SOFT);
  return svg(214, 'How far a hot pan cools to boil off water', list.map(([n, b]) => `${n}: ${Math.round(dropFor(5, b))} degrees Fahrenheit for a teaspoon, ${Math.round(dropFor(15, b))} for a tablespoon`).join('. ') + '.', s);
}

// 19. Depth where the salt is half as strong as at the surface: 0.954 × √(D·t), D = 4.22e-10 m²/s. Millimetres.
export const saltDepth = minutes => 0.9539 * Math.sqrt(4.22e-10 * minutes * 60) * 1000;
function saltDepthChart() {
  const times = [['10 min', 10], ['45 min', 45], ['4 hours', 240], ['24 hours', 1440]], top = 44, scale = 7.2, h = 19 * scale;
  let s = t(20, 16, 'Top half of a 1½ inch steak, drawn to scale', {s: 12.5, c: SOFT});
  times.forEach(([name, m], k) => {
    const x = 20 + k * 82, d = saltDepth(m);
    s += rect(x, top, 74, h, MEAT, 3) + rect(x, top, 74, d * scale, '#fff3d6', 2) + line(x, top + d * scale, x + 74, top + d * scale, INK, 1.5) + t(x + 37, top - 8, name, {a: 'middle', s: 13, w: 600}) + t(x + 37, top + Math.max(d * scale, 4) + 20, `${d.toFixed(1)} mm`, {a: 'middle', s: 13, w: 600, c: '#fff'});
  });
  s += line(356, top, 356, top + h, SOFT) + line(351, top, 361, top, SOFT) + line(351, top + h, 361, top + h, SOFT) + t(366, top + h / 2 - 2, '19 mm', {s: 12.5, w: 600}) + t(366, top + h / 2 + 14, 'to the', {s: 12.5}) + t(366, top + h / 2 + 30, 'middle', {s: 12.5});
  return svg(top + h + 8, 'How deep salt gets', times.map(([n, m]) => `After ${n}: ${saltDepth(m).toFixed(1)} millimeters`).join('. ') + '. The middle of the steak is 19 millimeters down.', s);
}

// 20. Meat and bone in two tomahawks, from the sellers' figures.
function tomahawkWeight() {
  const row = (y, name, parts) => t(0, y - 9, name, {w: 600}) + stack(0, y, W, 34, parts);
  let s = row(26, 'A 1.2 kg steak from a UK butcher', [[75, MEAT, '900 g to eat'], [25, BONE, '300 g', INK]]);
  s += row(98, 'A 40 oz steak from a US seller', [[72.5, MEAT, '29 oz to eat'], [27.5, BONE, '11 oz', INK]]);
  s += `<rect x="315.5" y="26.5" width="102" height="33" rx="2" fill="none" stroke="#b9ad97"/><rect x="305" y="98.5" width="112.5" height="33" rx="2" fill="none" stroke="#b9ad97"/>`;
  s += rect(0, 150, 12, 12, MEAT, 2) + t(18, 161, 'Meat and fat', {s: 12.5}) + `<rect x="125.5" y="150.5" width="11" height="11" rx="2" fill="${BONE}" stroke="#b9ad97"/>` + t(143, 161, 'Bone', {s: 12.5});
  return svg(170, 'How much of a tomahawk is bone', 'A 1.2 kilogram steak from a UK butcher has about 900 grams to eat and 300 grams of bone. A 40 ounce steak from a US seller has about 29 ounces to eat and 11 ounces of bone.', s);
}

// 21. Sodium in a 140 g serving of pasta. Measured: no salt, the standard pot (about 245 mg) and double that strength. The rest is a straight line.
export const SODIUM = [[0, 5, 1], [0.63, 245, 1], [1.27, 490, 1], [1, 387, 0], [3.5, 1353, 0]];
function pastaSalt() {
  const x = p => 54 + p / 3.8 * (W - 76), y = v => 196 - v / 1500 * 164;
  let s = t(54, 14, 'Sodium in one serving of cooked pasta, mg', {s: 12.5, c: SOFT});
  for (const v of [0, 500, 1000, 1500]) s += line(54, y(v), W - 14, y(v)) + t(46, y(v) + 4, v.toLocaleString('en-US'), {a: 'end', s: 12.5, c: SOFT});
  s += line(x(0), y(5), x(1.27), y(490), BLUE, 2.5) + line(x(1.27), y(490), x(3.5), y(1353), BLUE, 2, '5 5');
  for (const [p, v, real] of SODIUM) s += `<circle cx="${x(p).toFixed(1)}" cy="${y(v).toFixed(1)}" r="5.5" fill="${real ? BLUE : '#fff'}" stroke="${real ? '#fff' : BLUE}" stroke-width="2"/>`;
  s += t(x(0) + 12, y(5) + 3, 'no salt: under 5', {s: 12.5}) + t(x(0.63) - 4, y(245) - 12, '245', {a: 'end', s: 13, w: 600}) + t(x(1.27) - 6, y(490) - 12, '490', {a: 'end', s: 13, w: 600}) + t(x(1) + 9, y(387) + 17, 'our advice: about 390', {s: 13, w: 600}) + t(x(3.5) - 12, y(1353) + 4, 'like the sea: about 1,350', {a: 'end', s: 13, w: 600});
  for (const p of [0, 1, 2, 3]) s += t(x(p), 214, `${p}%`, {a: 'middle', s: 12.5, c: SOFT});
  return svg(236, 'How much sodium pasta takes from the water', 'A serving has under 5 milligrams with no salt, about 245 at 0.63 percent salt and about 490 at 1.27 percent. We estimate about 390 at 1 percent and about 1,350 at seawater strength.', s + t(W - 14, 232, 'Salt in the water', {a: 'end', s: 12.5, c: SOFT}));
}

// 22. Starch as a share of the cheese in cacio e pepe (Bartolucci 2025).
function starchWindow() {
  const x = p => 14 + p / 5 * (W - 28), zone = (a, b, c, l, k) => rect(x(a) + 1, 34, x(b) - x(a) - 2, 40, c, 3) + t((x(a) + x(b)) / 2, 59, l, {a: 'middle', w: 600, c: k});
  let s = t(14, 18, 'Starch, as a share of the weight of the cheese', {s: 12.5, c: SOFT});
  s += zone(0, 1, RED, 'clumps', '#fff') + zone(1, 2, '#e9c9a3', 'risky', INK) + zone(2, 3, '#2f7d4b', 'smooth', '#fff') + zone(3, 4, '#e9c9a3', 'thick', INK) + zone(4, 5, '#8a6a4b', 'sets stiff', '#fff');
  for (let p = 0; p <= 5; p++) s += line(x(p), 76, x(p), 82, SOFT) + t(x(p), 97, `${p}%`, {a: p === 0 ? 'start' : p === 5 ? 'end' : 'middle', s: 12.5, c: SOFT});
  return svg(104, 'How much starch keeps a cheese sauce smooth', 'Below 1 percent starch the cheese clumps. Between 2 and 3 percent the sauce is smooth. Above 4 percent it sets stiff as it cools.', s);
}

// 23. Oil as a share of the volume of a one-yolk mayonnaise: yolk 17 ml, lemon juice 15 ml, then one more tablespoon of water.
export const oilShare = (oil, water = 0) => oil / (oil + 17 + 15 + water) * 100;
function oilCrowd() {
  const x0 = 92, full = W - x0 - 50, list = [['½ cup of oil', 118], ['¾ cup of oil', 177], ['1 cup of oil', 237]], at = v => x0 + v / 100 * full;
  let s = rect(x0, 2, 12, 12, '#d9a63a', 2) + t(x0 + 18, 13, 'as it is', {s: 12.5}) + rect(x0 + 84, 2, 12, 12, BLUE, 2) + t(x0 + 102, 13, 'with 1 more spoon of water', {s: 12.5});
  list.forEach(([name, oil], k) => {
    const y = 48 + k * 48;
    s += t(x0 - 8, y + 22, name, {a: 'end', s: 12.5});
    [[oilShare(oil), '#d9a63a', 0], [oilShare(oil, 15), BLUE, 18]].forEach(([v, c, d]) => { s += hbar(x0, y + d, v / 100 * full, 16, c) + t(at(v > 70 && v < 75 ? 75 : v) + 7, y + d + 12.5, `${Math.round(v)}%`, {s: 12.5, w: 600}); });
  });
  s += line(x0, 44, x0, 48 + 3 * 48 - 10, SOFT) + line(at(74), 40, at(74), 48 + 3 * 48 - 8, INK, 1.5, '5 4') + t(at(74), 35, '74%: round drops are full', {a: 'middle', s: 12.5, w: 600});
  return svg(190, 'How much of a mayonnaise is oil', list.map(([n, o]) => `${n}: ${Math.round(oilShare(o))} percent oil, or ${Math.round(oilShare(o, 15))} percent with one more tablespoon of water`).join('. ') + '. Equal round drops can fill at most 74 percent.', s);
}

// 24. Hollandaise, by temperature.
function hollandHeat() {
  const x = f => 16 + (f - 75) * (W - 32) / (185 - 75);
  const zone = (a, b, c) => rect(x(a), 60, x(b) - x(a) - 2, 30, c, 3);
  let s = zone(75, 90, '#9db9d3') + zone(90, 149, '#f3e3b5') + zone(149, 154, '#2f7d4b') + zone(154, 160, '#f3c98b') + zone(160, 170, RED) + zone(170, 185, '#8f2f2b');
  s += t(x(75), 48, 'butter sets', {s: 13, w: 600}) + t(x(119), 80, 'warm and liquid', {a: 'middle', s: 13}) + line(x(151.5), 60, x(151.5), 40, INK, 1.2) + t(x(151.5) + 4, 18, 'best yolks', {a: 'end', s: 13, w: 600}) + t(x(151.5) + 4, 34, '151 to 153°F', {a: 'end', s: 13, c: SOFT});
  s += line(x(165), 60, x(165), 40, INK, 1.2) + t(x(160), 18, 'curdles', {s: 13, w: 600}) + t(x(160), 34, '160 to 170°F', {s: 13, c: SOFT});
  for (let f = 80; f <= 180; f += 20) s += line(x(f), 94, x(f), 100, SOFT) + t(x(f), 115, `${f}°F`, {a: 'middle', s: 12.5, c: SOFT});
  return svg(122, 'The temperatures of a hollandaise', 'Butter starts to set below about 90 degrees Fahrenheit. The best-rated sauce warmed the yolks to 151 to 153. Curdling happens between 160 and 170.', s);
}

// 25. A stirred custard, by temperature (Lowe).
function custardLine() {
  const x = f => 16 + (f - 168) * (W - 32) / (194 - 168);
  const zone = (a, b, c) => rect(x(a), 62, x(b) - x(a) - 2, 32, c, 3);
  let s = zone(168, 172, '#f7f1e2') + zone(172, 176, '#f3e3b5') + zone(176, 181.5, '#2f7d4b') + zone(181.5, 185, '#f0b878') + zone(185, 189, RED) + zone(189, 194, '#8f2f2b');
  s += t(x(168), 50, 'milk', {s: 13, c: SOFT}) + t(x(174), 50, 'thickens', {a: 'middle', s: 13, w: 600}) + line(x(180.5), 62, x(180.5), 36, INK, 1.2) + t(x(180.5), 30, '180.5°F: best', {a: 'middle', s: 13, w: 600});
  s += line(x(182.3), 94, x(182.3), 134, INK, 1.2) + t(x(182.3), 150, '182°F: curdled in a slow test', {a: 'middle', s: 13}) + t(x(187), 83, 'curdles', {a: 'middle', s: 13, w: 600, c: '#fff'}) + line(x(192.2), 62, x(192.2), 36, INK, 1.2) + t(x(194), 30, '192°F, heated fast', {a: 'end', s: 13});
  for (let f = 170; f <= 190; f += 5) s += line(x(f), 98, x(f), 104, SOFT) + t(x(f) - (f === 180 ? 6 : 0), 119, `${f}°`, {a: 'middle', s: 12.5, c: SOFT});
  return svg(158, 'How close good custard is to curdled custard', 'It thickens from about 172 to 176 degrees Fahrenheit, is best at 180.5, curdled at 182 in a slow test, usually curdles at 185 to 187 and at about 192 when heated fast.', s);
}

// 26 to 41. Small charts for the older guides.
// Bands along a temperature (or time) scale. rows: [name, [[from, to, colour, label, ink], ...]]
function bands({min, max, ticks, unit = '°F', rows, title, desc, left = 0, rowH = 62, foot = ''}) {
  const x = v => left + 6 + (v - min) / (max - min) * (W - left - 12);
  let s = '', y = 22;
  for (const [name, list] of rows) {
    s += t(6, y - 6, name, {w: 600});
    for (const [a, b, c, label = '', ink = '#fff'] of list) s += rect(x(a), y, x(b) - x(a) - 2, 28, c, 3) + (label ? t((x(a) + x(b)) / 2 - 1, y + 19, label, {a: 'middle', s: 12.5, w: 600, c: ink}) : '');
    y += rowH;
  }
  const base = y - rowH + 34;
  for (const v of ticks) s += line(x(v), base, x(v), base + 6, SOFT) + t(x(v), base + 20, `${v}${unit}`, {a: v === min ? 'start' : v === max ? 'end' : 'middle', s: 12.5, c: SOFT});
  if (foot) s += t(6, base + 42, foot, {s: 12.5, c: SOFT});
  return svg(base + (foot ? 50 : 28), title, desc, s);
}
// Plain horizontal bars. rows: [name, value, label, colour]
function bars({rows, max, x0, title, desc, head = ''}) {
  const full = W - x0 - 84, top = head ? 28 : 6;
  let s = head ? t(x0, 14, head, {s: 12.5, c: SOFT}) : '';
  rows.forEach(([name, v, label, c], k) => { const y = top + k * 34, w = Math.max(v / max * full, 4); s += t(x0 - 9, y + 16, name, {a: 'end', s: 13}) + hbar(x0, y, w, 22, c) + t(x0 + w + 8, y + 16, label, {s: 13, w: 600}); });
  s += line(x0, top - 4, x0, top + rows.length * 34 - 6, SOFT);
  return svg(top + rows.length * 34, title, desc, s);
}
const GREEN = '#2f7d4b', SAND = '#f0dfb6', AMBER = '#e0a458', DARK = '#8f2f2b';
const restLoss = () => bars({rows: [['Cut at once', 27, '27 g', RED], ['Rested first', 23, '23 g', BLUE]], max: 27, x0: 100, title: 'Juice lost with and without a rest', desc: 'A steak cut at once lost 27 grams in all. A rested one lost 23 grams.'});
const searHeat = () => bands({min: 100, max: 500, ticks: [100, 200, 300, 400, 500], rows: [['The middle: decides the juice', [[120, 145, GREEN], [145, 212, AMBER, 'drier']]], ['The surface: decides the flavor', [[100, 212, '#a9c7e0', 'wet: no browning', INK], [285, 400, '#8a4b25', 'browning']]], ['The pan', [[400, 500, RED, 'searing']]]], title: 'What happens where when you sear', desc: 'The middle of the steak stays juicy at 120 to 145 degrees Fahrenheit. A wet surface can’t pass 212. Browning is fast from about 285. A searing pan is at 400 to 500.'});
const brownLadder = () => bands({min: 200, max: 380, ticks: [200, 240, 280, 320, 360], rows: [['Maillard: sugar and protein', [[212, 285, '#e8cfa6', 'slow', INK], [285, 378, '#8a4b25', 'fast']]], ['Caramel from fruit sugar (fructose)', [[230, 378, AMBER, 'from about 230°F', INK]]], ['Caramel from glucose', [[302, 378, AMBER, '302°F', INK]]], ['Caramel from table sugar', [[338, 378, AMBER, '338°F', INK]]]], rowH: 58, foot: 'Water boils at 212°F. A wet surface stays at the left edge.', title: 'When browning starts', desc: 'The Maillard reaction is slow near 212 degrees Fahrenheit and fast above about 285. Fructose caramelizes from about 230, glucose from about 302 and table sugar from about 338.'});
export const BRINE = [['6% brine', 60 / 2060 * 100], ['5% brine', 50 / 2050 * 100], ['Equilibrium brine', 1.5], ['Dry brine', 1]];
const brineLimit = () => bars({rows: BRINE.map(([n, v], k) => [n, v, `${v.toFixed(1)}% salt`, k < 2 ? RED : GREEN]), max: 2.95, x0: 128, head: 'Saltiest the meat can end up', title: 'How salty meat can get in each brine', desc: BRINE.map(([n, v]) => `${n}: ${v.toFixed(1)} percent`).join('. ') + '.'});
const braiseLine = () => bands({min: 100, max: 210, ticks: [100, 130, 160, 190, 210], rows: [['Muscle fibers', [[104, 140, AMBER, 'tighten', INK], [140, 208, DARK, 'dry and firm']]], ['Collagen', [[131, 153, RED, 'shrinks'], [158, 208, GREEN, 'melts to gelatin, in hours']]], ['How you cook it', [[120, 145, '#a9c7e0', 'steak', INK], [185, 203, BLUE, 'braise']]]], title: 'Why tough meat gets worse before it gets better', desc: 'Muscle fibers tighten from about 104 to 140 degrees Fahrenheit. Collagen shrinks at about 131 to 153 and turns to gelatin above about 158, over hours. A braise sits at 185 to 203.'});
const eggLadder = () => bands({min: 135, max: 190, ticks: [140, 150, 160, 170, 180, 190], rows: [['White', [[142, 176, SAND, 'soft, then slowly firmer', INK], [176, 190, AMBER, 'firm', INK]]], ['Yolk', [[149, 158, '#f0b429', 'jammy', INK], [158, 190, '#c98a1b', 'set, then crumbly']]]], foot: 'The USDA safe temperature for egg dishes is 160°F.', title: 'The temperatures at which an egg sets', desc: 'The white starts to set at about 142 degrees Fahrenheit and is firm near 176. The yolk thickens from about 149 and is set at about 158.'});
const eggClock = () => bands({min: 5, max: 21, ticks: [6, 8, 10, 12, 14, 20], unit: ' min', rows: [['Minutes at a simmer', [[6, 8, '#f08c1b', 'runny'], [8, 10, '#f0b429', 'jammy', INK], [10, 12, '#f2cf4f', 'bright', INK], [12, 14, '#eadf9a', 'firm', INK], [14, 21, '#8a9a78', 'green ring more likely']]]], title: 'How long to boil an egg', desc: 'About 6 to 8 minutes gives a runny yolk, 8 to 10 jammy, 10 to 12 set and bright, 12 to 14 firm and pale. After that a green ring is more and more likely.'});
const phLine = () => bands({min: 7.4, max: 9.4, ticks: [7.4, 7.8, 8.2, 8.6, 9, 9.4], unit: '', rows: [['Egg white, from fresh to older', [[7.6, 7.9, RED, 'fresh'], [7.9, 8.6, AMBER, 'still sticks', INK], [8.6, 9.2, GREEN, 'begins to peel'], [9.2, 9.4, '#1f5c36']]]], title: 'Egg white becomes more alkaline with age', desc: 'A fresh egg white has a pH of about 7.6 to 7.9 and sticks. From about 8.6 eggs begin to peel better, and studies put clean peeling above about 9.2.'});
const saltDay = () => bars({rows: [['Sodium', 99, '99% of the limit', RED], ['Iron', 3, 'about 3%', BLUE], ['Magnesium', 3.5, 'about 3.5%', BLUE], ['Calcium', 1, 'about 1%', BLUE], ['Potassium', 0.3, 'under 1%', BLUE]], max: 135, x0: 90, title: 'What a teaspoon of pink salt gives you', desc: 'One 5 gram teaspoon has about 99 percent of the World Health Organization’s daily limit for sodium, about 3 percent of daily iron, 3.5 percent of magnesium, 1 percent of calcium and under 1 percent of potassium.'});
export const SOUP = [6 * 393, 4 * 393 + 120];
const msgSwap = () => bars({rows: [['Salt only', SOUP[0], `${SOUP[0].toLocaleString('en-US')} mg`, RED], ['Salt and MSG', SOUP[1], `${SOUP[1].toLocaleString('en-US')} mg`, GREEN]], max: SOUP[0], x0: 108, head: 'Sodium in the whole pot', title: 'Sodium with and without MSG', desc: `Six grams of salt hold ${SOUP[0]} milligrams of sodium. Four grams of salt with one gram of MSG hold ${SOUP[1]}, about 28 percent less.`});
const potatoTemps = () => bands({min: 30, max: 80, ticks: [30, 40, 50, 60, 70, 80], rows: [['What happens inside', [[32, 48, '#a9c7e0', 'starch turns to sugar', INK], [48, 60, GREEN, 'steady'], [60, 80, AMBER, 'sprouts sooner', INK]]], ['Where it is', [[35, 41, BLUE, 'fridge'], [45, 54, GREEN], [65, 78, '#b98a4a', 'warm pantry']]]], foot: 'The short green bar is the best place: a cool, dark cupboard at 45 to 54°F.', title: 'Storage temperatures for potatoes', desc: 'Below about 46 to 50 degrees Fahrenheit starch slowly turns to sugar. The best storage is 45 to 54. A fridge is at about 37 to 40.'});
function onionSteps() {
  const box = (x, y, w, a, b, c, ink = '#fff') => rect(x, y, w, 50, c, 6) + t(x + w / 2, y + 21, a, {a: 'middle', s: 13, w: 600, c: ink}) + t(x + w / 2, y + 38, b, {a: 'middle', s: 12.5, c: ink});
  const arrow = (x1, y1, x2, y2) => line(x1, y1, x2, y2, INK, 1.5) + `<circle cx="${x2}" cy="${y2}" r="3.5" fill="${INK}"/>`;
  let s = box(4, 6, 190, 'Sulfur compound', 'kept in one part of the cell', '#efe3cc', INK) + box(226, 6, 190, 'Enzyme 1: alliinase', 'kept in another part', '#d9c3e0', INK);
  s += arrow(99, 56, 190, 86) + arrow(321, 56, 230, 86) + t(210, 76, 'the knife', {a: 'middle', s: 13, w: 600, c: RED});
  s += box(110, 92, 200, 'Sulfenic acid', 'lasts for a moment', AMBER, INK) + arrow(210, 142, 210, 172) + t(222, 162, 'Enzyme 2, found in 2002', {s: 13, w: 600});
  s += box(110, 178, 200, 'The tear gas', 'rises to your eyes', RED);
  s += t(4, 226, 'Garlic has no', {s: 12.5, c: SOFT}) + t(4, 242, 'enzyme 2', {s: 12.5, c: SOFT});
  return svg(250, 'How an onion makes tear gas', 'A knife mixes a sulfur compound with the enzyme alliinase. That makes a sulfenic acid, and a second enzyme, found in 2002, turns it into the gas that reaches your eyes. Garlic has no second enzyme.', s);
}
const popShare = () => bars({rows: [['338°F (170°C)', 34, '34%', AMBER], ['356°F (180°C)', 96, '96%', RED]], max: 96, x0: 112, title: 'Kernels that popped', desc: 'At 338 degrees Fahrenheit about 34 percent of kernels popped. At 356 degrees 96 percent did.'});
const stalePlaces = () => bars({rows: [['Freezer', 4, 'almost stops', BLUE], ['Counter', 48, 'slow: 1 to 2 days', AMBER], ['Fridge', 100, 'fastest', RED]], max: 112, x0: 72, title: 'How fast bread goes stale in each place', desc: 'Staling almost stops in the freezer, is slow on the counter and is fastest in the fridge.'});
function appleStops() {
  const rows = [['Lemon juice', [1, 0, 1]], ['Vitamin C powder', [0, 0, 1]], ['The fridge', [1, 0, 0]], ['Film or water', [0, 1, 0]], ['Salt water', [1, 0, 0]], ['Cooking', [1, 0, 0]]], cols = [['slows the', 'enzyme'], ['keeps out', 'air'], ['undoes the', 'first step']];
  let s = cols.map(([a, b], k) => t(190 + k * 95, 14, a, {a: 'middle', s: 12.5, w: 600}) + t(190 + k * 95, 30, b, {a: 'middle', s: 12.5, w: 600})).join('');
  rows.forEach(([name, hit], r) => { const y = 56 + r * 28; s += line(4, y - 15, W - 4, y - 15, GRID) + t(4, y + 4, name, {s: 13}) + hit.map((h, k) => h ? `<circle cx="${190 + k * 95}" cy="${y}" r="7" fill="${GREEN}"/>` : `<circle cx="${190 + k * 95}" cy="${y}" r="3" fill="${GRID}"/>`).join(''); });
  return svg(56 + rows.length * 28 - 8, 'How each method stops browning', 'Lemon juice slows the enzyme and undoes the first step. Vitamin C undoes the first step. Cold, salt water and cooking slow or destroy the enzyme. Film or water keeps out air.', s);
}
const greenClock = () => bands({min: 0, max: 15, ticks: [0, 2, 4, 7, 10, 15], unit: ' min', rows: [['Minutes in boiling water', [[0, 2, '#9ab87a', 'raw', INK], [2, 4, '#2fa84a', 'best'], [4, 7, '#5f9a3c', 'still green'], [7, 15, '#85833f', 'fading to olive']]]], title: 'How green vegetables change with time', desc: 'They are brightest and just tender at about 2 to 4 minutes, hold good color to about 5 to 7, and then fade to olive.'});

export const figures = {'words-ladder': wordsLadder, anatomy, juiciness, 'fat-scale': fatScale, carryover, knife, pans, probe, rise, 'paris-ladder': parisLadder, 'butter-spoon': butterSpoon, 'butter-burn': butterBurn, 'steak-patty': steakPatty, 'kill-time': killTime, 'dry-yield': dryYield, 'dry-taste': dryTaste, 'salt-wait': saltWait, 'pan-drop': panDrop, 'salt-depth': saltDepthChart, 'tomahawk-weight': tomahawkWeight, 'pasta-salt': pastaSalt, 'starch-window': starchWindow, 'oil-crowd': oilCrowd, 'holland-heat': hollandHeat, 'custard-line': custardLine, 'rest-loss': restLoss, 'sear-heat': searHeat, 'brown-ladder': brownLadder, 'brine-limit': brineLimit, 'braise-line': braiseLine, 'egg-ladder': eggLadder, 'egg-clock': eggClock, 'ph-line': phLine, 'salt-day': saltDay, 'msg-swap': msgSwap, 'potato-temps': potatoTemps, 'onion-steps': onionSteps, 'pop-share': popShare, 'stale-places': stalePlaces, 'apple-stops': appleStops, 'green-clock': greenClock};
