// Photos and videos used on the site.
// Photos: Pexels licence (free for websites, credit optional). We credit every photographer and load the files from Pexels.
import {escapeHtml} from './markdown.mjs';

// key: [Pexels id, photographer, alt text]
export const PHOTOS = {
  hero: [4253299, 'cottonbro studio', 'A steak searing in a cast-iron pan'],
  ribeye: [11898916, 'Pits Riccardo', 'A raw, well-marbled ribeye steak'],
  'ribeye-fork': [32167342, 'Will Su', 'A piece of cooked steak on a fork with a strip of fat along its edge'],
  'steak-sliced': [8694617, 'Nadin Sh', 'Slices of grilled steak with pink centers'],
  'steak-frites': [41557135, 'Tetiana Stepanets', 'Plates of grilled steak and fries with small pots of sauce'],
  bistro: [20380436, 'Karography', 'Small round tables outside a bistro with a lunch menu painted on the wall'],
  'butter-steak': [39028239, 'Bimbim Sindu', 'A steak in a pan of foaming butter with garlic and rosemary on top'],
  'butter-pan': [7613443, 'Los Muertos Crew', 'Tongs turning a browned piece of meat in a dry gray pan'],
  'burger-grill': [37245456, 'Caio Niceas', 'Burger patties browning on a grill'],
  'burger-raw': [8477222, 'Los Muertos Crew', 'Raw burger patties on a steel tray'],
  'dry-aged': [11898906, 'Pits Riccardo', 'A thick bone-in piece of dark-crusted beef on a board beside a bottle of wine'],
  'dry-aged-slab': [13279401, 'Dana Sredojevic', 'A large raw slab of beef on the bone, seen from the cut side'],
  salting: [10201880, 'Skyler Ewing', 'Coarse salt falling onto a thick raw steak'],
  'salt-rack': [9698109, 'Airam Dato-on', 'Two raw steaks on a wire rack over a metal tray'],
  tomahawk: [36750232, 'Mohamed Olwy', 'A grilled tomahawk steak with a long bare bone on a wooden board'],
  'tomahawk-board': [29306152, 'Engin Akyurt', 'A sliced steak beside its long bone on a round wooden board'],
  tools: [29462835, 'Owen.outdoors', 'Steel frying pans hanging from hooks in a shop'],
  knife: [32878603, 'Jonathan', 'A kitchen knife with a wooden handle on a thick board'],
  board: [8093950, 'Mikhail Nilov', 'A knife resting on a cutting board'],
  scale: [5964491, 'Anna Shvets', 'A baker tipping flour from a tub to weigh it'],
  utensils: [211760, 'Mike Bird', 'Cooking utensils'],
  'carryover-cooking': [40366703, 'Samira Abdullaeva', 'Meat cooking over heat'],
  'does-resting-steak-keep-it-juicy': [8477294, 'Los Muertos Crew', 'A cooked steak on a board'],
  'does-searing-seal-in-juices': [8477345, 'Los Muertos Crew', 'A steak searing'],
  'maillard-reaction-vs-caramelisation': [36734912, 'Mohamed Olwy', 'Meat browning over high heat'],
  'how-brining-works': [10842249, 'Karyna Panchenko', 'Raw chicken ready for the kitchen'],
  'why-braised-meat-gets-tender': [5638533, 'Shameel Mukkath', 'A slow-cooked meat stew'],
  'what-temperature-do-eggs-cook': [4397269, 'Antoni Shkraba', 'Eggs cooking'],
  'green-ring-hard-boiled-eggs': [806457, 'Mona Sabha Cabrera', 'Boiled eggs cut open to show the yolk'],
  'why-fresh-eggs-are-hard-to-peel': [8858694, 'Ron Lach', 'Eggs being peeled'],
  'why-custard-curdles': [32084630, 'Sofia Lonshakova', 'A creamy custard dessert'],
  'is-pink-himalayan-salt-healthier': [9974508, 'Marek Kupiec', 'Pink rock salt'],
  'what-is-msg': [9974498, 'Marek Kupiec', 'White crystals of seasoning in close-up'],
  'should-you-salt-pasta-water': [6287466, 'Klaus Nielsen', 'Pasta going into a pot of water'],
  'should-you-store-potatoes-in-the-fridge': [4110462, 'Polina Tankilevitch', 'Raw potatoes'],
  'why-onions-make-you-cry': [8859774, 'Ron Lach', 'An onion being cut'],
  'why-popcorn-pops': [57043, 'Keegan Evans', 'Popcorn'],
  'why-bread-goes-stale': [33534834, 'Gülsüm Çoban', 'A loaf of bread'],
  'why-cut-apples-turn-brown': [15831000, 'Iryna Velychko', 'Cut apples'],
  'why-green-vegetables-turn-grey': [2942331, 'Cats Coming', 'Cooked green vegetables'],
  'why-sauces-split': [7708514, 'Kiro Wang', 'Poached eggs under a smooth yellow sauce'],
};

export const photoUrl = (key, w, h) => {
  const photo = PHOTOS[key];
  if (!photo) throw new Error(`Unknown photo "${key}"`);
  return `https://images.pexels.com/photos/${photo[0]}/pexels-photo-${photo[0]}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${h}`;
};
// ratio is height ÷ width. sizes follows the HTML attribute.
export function photo(key, {ratio = 2 / 3, sizes = '100vw', eager = false, cls = '', alt} = {}) {
  const at = w => photoUrl(key, w, Math.round(w * ratio)).replaceAll('&', '&amp;');
  const widths = [400, 640, 960, 1280, 1800];
  return `<img${cls ? ` class="${cls}"` : ''} src="${at(960)}" srcset="${widths.map(w => `${at(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="960" height="${Math.round(960 * ratio)}" alt="${escapeHtml(alt ?? PHOTOS[key][2])}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
// Cut faces at two or more temperatures, made with an image generator (Nano Banana 3). They show what the text says; they are never evidence.
// Every caption on the page has to say so. key: [[file, label, alt text], ...]
export const CUTS = {
  ribeye: [
    ['ribeye-130f', 'Medium rare, 130°F (54°C)', 'The cut side of a ribeye: red meat on both sides of a pale, solid wedge of fat'],
    ['ribeye-140f', 'Medium, 140°F (60°C)', 'The same ribeye with rosy pink meat and a softer, more golden, see-through wedge of fat'],
  ],
};
export function cuts(key) {
  if (!CUTS[key]) throw new Error(`Unknown cuts "${key}"`);
  return CUTS[key].map(([file, label, alt]) => `<p class="cut-name">${escapeHtml(label)}</p><img src="/assets/cuts/${file}.webp" srcset="/assets/cuts/${file}-800.webp 800w, /assets/cuts/${file}.webp 1568w" sizes="(min-width: 1024px) 680px, 100vw" width="1568" height="597" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`).join('');
}
export const credit = key => `Photo: ${escapeHtml(PHOTOS[key][1])} / Pexels`;

export const CHANNEL = {name: 'NerdBites', url: 'https://www.youtube.com/@TheNerdBites'};

// Every public video on the channel, with its exact title. `article` is the page with the same title.
// `read` is an older guide that covers part of the same question, and `also` lists more of them. Those pages show the video too.
export const VIDEOS = [
  {id: '8Ig6nP3oD_w', title: 'Every Steak Explained by a Chef: Worth It or Skip It?', long: true, length: '8:36', read: 'stop-ordering-your-ribeye-medium-rare'},
  {id: 'Qr_5P729qw0', title: 'Stop Ordering Your Ribeye Medium Rare', article: 'stop-ordering-your-ribeye-medium-rare', also: ['does-resting-steak-keep-it-juicy', 'carryover-cooking']},
  {id: 'qOAI1Ua2Y2U', title: 'Never Order Your Steak Medium in Paris', article: 'never-order-your-steak-medium-in-paris'},
  {id: 'pQ3oTMbUwhQ', title: 'Stop Putting Butter in Before Your Steak', article: 'stop-putting-butter-in-before-your-steak', also: ['maillard-reaction-vs-caramelisation']},
  {id: 'na-nh-puJ6U', title: 'You’re Ruining Your Steak 10 Minutes Before You Cook It', article: 'youre-ruining-your-steak-10-minutes-before-you-cook-it', also: ['does-searing-seal-in-juices', 'how-brining-works']},
  {id: 'e_Hnk30e1wg', title: 'Is Dry-Aged Beef Actually Worth It?', article: 'is-dry-aged-beef-actually-worth-it'},
  {id: 'GGKZVF2h_MI', title: 'Stop Ordering Your Burger Medium Rare', article: 'stop-ordering-your-burger-medium-rare'},
  {id: 'uiA0V9qNXZs', title: 'Stop Ordering the Tomahawk Steak', article: 'stop-ordering-the-tomahawk-steak'},
  {id: 'uD1iPJvRyrs', title: 'Your Wagyu Steak Can Legally Be Half Angus'},
  {id: 'UKKX-WM70ak', title: 'Is “Sashimi-Grade” Salmon Worth $5 Extra?'},
  {id: 'eQkyiu2sIzk', title: 'There’s Milk in McDonald’s Fries'},
  {id: 'Q4QTklmDOA4', title: 'Why Is Beer So Expensive in Australia?'},
  {id: 'BuHKDIE6jh0', title: 'This Chocolate Legally Isn’t Chocolate Anymore'},
];
export const videoUrl = v => v.long ? `https://www.youtube.com/watch?v=${v.id}` : `https://www.youtube.com/shorts/${v.id}`;
export const videoFor = slug => VIDEOS.find(v => v.read === slug && !v.long) || VIDEOS.find(v => v.also?.includes(slug));
// YouTube serves a Short’s cover as a wide picture with the real frame in the middle, so a portrait crop shows the cover.
export const cover = (v, {eager = false} = {}) => `<img src="https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg" width="1280" height="720" alt=""${eager ? '' : ' loading="lazy"'} decoding="async">`;

// A cover that turns into the player when pressed. Nothing but the picture loads from YouTube before that.
export const player = v => `<a class="player${v.long ? ' player-long' : ''}" href="${videoUrl(v)}" data-video="${v.id}"><span class="player-cover">${cover(v)}<span class="play" aria-hidden="true"></span></span><span class="sr-only">Play the video: ${escapeHtml(v.title)}</span></a>`;

// One portrait card. It opens the page with the same title when there is one, and the video on YouTube when there isn't.
export const reel = v => `<li><a class="reel" href="${v.article ? `/${v.article}/` : videoUrl(v)}"${v.article ? '' : ' rel="noopener"'}><span class="reel-pic">${cover(v)}</span><span class="reel-do">${v.article ? 'Read the long answer' : 'Watch on YouTube'}</span><span class="reel-title">${escapeHtml(v.title)}</span></a></li>`;
