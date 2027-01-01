// The front page and the video page. Both are built from the channel's videos and the guides that go with them.
import {site} from '../site/site.config.mjs';
import {escapeHtml} from './markdown.mjs';
import {CHANNEL, VIDEOS, cover, credit, photo, player, videoUrl} from './media.mjs';
import {LABEL_PATH} from './labels.mjs';
import {CALC_PATH} from './owners.mjs';

const esc = escapeHtml;
const find = (articles, slug) => {
  const article = articles.find(a => a.slug === slug);
  if (!article) throw new Error(`Front page: no article ${slug}`);
  return article;
};

// One portrait card. It opens the page with the same title when there is one, and the video on YouTube when there isn't.
const reel = v => `<li><a class="reel" href="${v.article ? `/${v.article}/` : videoUrl(v)}"${v.article ? '' : ' rel="noopener"'}><span class="reel-pic">${cover(v)}</span><span class="reel-do">${v.article ? 'Read the long answer' : 'Watch on YouTube'}</span><span class="reel-title">${esc(v.title)}</span></a></li>`;

export function frontPage(articles, card) {
  const get = slug => find(articles, slug);
  const lead = (big, ...small) => `<div class="lead-grid">${card(get(big), {size: 'big'})}<div class="stack">${small.map(s => card(get(s))).join('\n')}</div></div>`;
  const shown = ['stop-ordering-your-ribeye-medium-rare', 'does-resting-steak-keep-it-juicy', 'does-searing-seal-in-juices', 'how-to-choose-kitchen-tools', 'maillard-reaction-vs-caramelisation', 'carryover-cooking'];
  const latest = ['what-temperature-do-eggs-cook', 'why-sauces-split', 'why-onions-make-you-cry', 'why-braised-meat-gets-tender', 'should-you-salt-pasta-water', 'what-is-msg', 'why-bread-goes-stale', 'how-brining-works'].map(get);
  const shorts = VIDEOS.filter(v => !v.long).sort((a, b) => Boolean(b.article) - Boolean(a.article));
  const long = VIDEOS.find(v => v.long);
  const body = `<section class="hero">
  ${photo('hero', {ratio: 0.5, sizes: '100vw', eager: true, alt: ''})}
  <div class="hero-in"><div class="hero-text">
    <h1>You saw the video. Here’s the why.</h1>
    <p>Howloop takes the questions from the ${CHANNEL.name} videos and answers them properly, with pictures, numbers and sources.</p>
    <p class="hero-go"><a class="btn-light" href="/stop-ordering-your-ribeye-medium-rare/">Start with the ribeye</a><a class="btn-line" href="/videos/">See every video</a></p>
  </div></div>
</section>
<div class="wrap front">
  <div class="rail-row">
    <nav class="rail" aria-label="On this page"><p class="rail-name">Start here</p><ul><li><a href="#steak">Steak, explained</a></li><li><a href="#watch">Watch first</a></li><li><a href="#tools">Kitchen tools</a></li><li><a href="#questions">Kitchen questions</a></li></ul></nav>
    <section aria-labelledby="steak"><h2 id="steak">Steak, explained</h2>${lead(...shown.slice(0, 3))}</section>
  </div>
</div>
<section class="reels" aria-labelledby="watch"><div class="wrap">
  <div class="reels-head"><h2 id="watch">Watch first</h2><p>Short films from <a href="${CHANNEL.url}" rel="noopener">${CHANNEL.name} on YouTube</a>.</p></div>
  <ul class="reel-row" tabindex="0" aria-label="Videos">${shorts.map(reel).join('')}</ul>
  <div class="long-row">${player(long)}<div><p class="kicker">The long one, ${long.length}</p><h3>${esc(long.title)}</h3><p>Sixteen cuts, one by one, each with a verdict. Then read <a href="/${long.read}/">why the ribeye wants more heat than the others</a>.</p></div></div>
</div></section>
<div class="wrap front">
  <div class="rail-row">
    <div class="rail"><p class="rail-name">Before you buy</p><p>One knife, one board, one thermometer, one heavy pan, one scale. Most of the rest can wait.</p></div>
    <section aria-labelledby="tools"><h2 id="tools">Kitchen tools</h2>${lead(...shown.slice(3))}</section>
  </div>
  <section class="questions" aria-labelledby="questions"><h2 id="questions">Kitchen questions</h2>
    <div class="grid-cards">${latest.slice(0, 3).map(a => card(a)).join('\n')}</div>
    <div class="grid-two">${latest.slice(3, 5).map(a => card(a, {size: 'wide'})).join('\n')}</div>
    <div class="grid-cards">${latest.slice(5, 8).map(a => card(a)).join('\n')}</div>
    <p class="more"><a class="btn-line-dark" href="/articles/">See all ${articles.length} guides</a></p>
  </section>
  <section class="about-strip" aria-labelledby="who"><h2 id="who">How these guides are made</h2>
    <p>Each guide starts from one question, often one from a video. We read the studies and the official advice, do the sums ourselves where we can, and say so when nobody has tested it. AI tools help with the research and the drafting, and every guide lists its sources. <a href="/editorial-policy/">How we write and check</a></p>
    <p class="small">Selling food? The free <a href="${LABEL_PATH}">food label maker</a> and the <a href="${CALC_PATH}">break-even calculator</a> are still here.</p>
  </section>
</div>
<script>{const h=location.hash;if(['#form','#maker','#label-pack'].includes(h))location.replace('${LABEL_PATH}'+h)}</script>`;
  return {
    title: site.name, description: site.description, pagePath: '/', body,
    jsonLd: [{'@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: `${site.url}/`, description: site.description, publisher: {'@type': 'Organization', name: site.name, url: site.url, logo: `${site.url}/assets/logo-512.png`, sameAs: [CHANNEL.url]}}],
  };
}

export function videosPage(articles) {
  const row = v => {
    const page = v.article && find(articles, v.article), near = v.read && find(articles, v.read);
    return `<li class="video${v.long ? ' video-long' : ''}">${player(v)}<div><h2>${page ? `<a href="${page.path}">${esc(v.title)}</a>` : esc(v.title)}</h2>${page ? `<p>${esc(page.description)}</p><p><a class="read" href="${page.path}">Read the long answer</a></p>` : near ? `<p>Goes with: <a class="read" href="${near.path}">${esc(near.title)}</a></p>` : ''}<p class="small"><a href="${videoUrl(v)}" rel="noopener">Open on YouTube</a></p></div></li>`;
  };
  // The wide video takes a whole row, so it goes third: two upright ones fill the row above it.
  const list = VIDEOS.filter(v => !v.long).sort((a, b) => Boolean(b.article) - Boolean(a.article));
  list.splice(2, 0, ...VIDEOS.filter(v => v.long));
  const body = `<div class="wrap">
<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span>Videos</span></nav>
<header class="page-header"><h1>From the videos</h1><p class="lede">Every ${CHANNEL.name} video. Where there is a long answer on Howloop, it carries the same title as the video.</p></header>
<ul class="video-list">${list.map(row).join('\n')}</ul>
</div>`;
  return {title: 'NerdBites videos and the long answers behind them', description: `Every ${CHANNEL.name} video in one place, from ribeye and dry-aged beef to beer prices, with links to the Howloop guides that explain the why.`, pagePath: '/videos/', body};
}
