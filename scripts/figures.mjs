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

export const figures = {'words-ladder': wordsLadder, anatomy, juiciness, 'fat-scale': fatScale, carryover, knife, pans, probe, rise, 'paris-ladder': parisLadder};
