// Builds howloop.how into dist/ — a static, text-first article site. No npm dependencies.
import {cp, mkdir, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {categories, site} from '../site/site.config.mjs';
import {calculatorPage, CALC_PATH} from './owners.mjs';
import {LABEL_PATH, allergenPage, checkPage, examplePage, labelPage, marketPage, methodPage, needPage} from './labels.mjs';
import {figures} from './figures.mjs';
import {frontPage, videosPage} from './front.mjs';
import {CHANNEL, PHOTOS, VIDEOS, cover, credit, cuts, photo, photoUrl, player, reel, videoFor, videoUrl} from './media.mjs';
import {countWords, escapeHtml, parseFrontMatter, renderInline, renderMarkdown, smartQuotes} from './markdown.mjs';

// The ::: blocks an article can use besides callouts.
const blocks = {
  figure: (name, caption) => {
    if (!figures[name]) throw new Error(`Unknown figure "${name}"`);
    return `<figure class="figure">${figures[name]()}<figcaption>${caption}</figcaption></figure>`;
  },
  cuts: (key, caption) => `<figure class="picture cuts">${cuts(key)}<figcaption>${caption}</figcaption></figure>`,
  photo: (key, caption) => `<figure class="picture">${photo(key, {sizes: '(min-width: 1024px) 680px, 100vw'})}<figcaption>${caption} <span class="credit">${credit(key)}</span></figcaption></figure>`,
};

const root = path.resolve(import.meta.dirname, '..');
const contentDir = path.join(root, 'site/content');
const staticDir = path.join(root, 'site/static');
const dist = path.join(root, 'dist');

// ---------- load content ----------

export async function loadArticles() {
  const dir = path.join(contentDir, 'articles');
  const files = (await readdir(dir)).filter(f => f.endsWith('.md')).sort();
  const articles = [];
  for (const file of files) {
    const {data, body} = parseFrontMatter(await readFile(path.join(dir, file), 'utf8'));
    for (const key of ['title', 'description', 'category', 'published']) {
      if (!data[key]) throw new Error(`${file}: missing front matter "${key}"`);
    }
    if (!categories.some(c => c.id === data.category)) throw new Error(`${file}: unknown category ${data.category}`);
    const slug = file.replace(/\.md$/, '');
    const [main, sources = ''] = body.split(/\n## Sources\s*\n/);
    const rendered = renderMarkdown(main, blocks);
    const words = countWords(rendered.html.replace(/<svg[\s\S]*?<\/svg>/g, ''));
    const video = data.video && VIDEOS.find(v => v.id === data.video);
    if (data.video && !video) throw new Error(`${file}: unknown video ${data.video}`);
    if (video && video.title !== smartQuotes(data.title)) throw new Error(`${file}: the page and its video need the same title`);
    const photoKey = data.photo || slug;
    if (!PHOTOS[photoKey]) throw new Error(`${file}: no photo`);
    articles.push({
      ...data,
      title: smartQuotes(data.title),
      description: smartQuotes(data.description),
      slug,
      path: `/${slug}/`,
      photo: photoKey,
      video,
      related: (data.related || '').split(',').map(x => x.trim()).filter(Boolean),
      updated: data.updated || data.published,
      summary: Array.isArray(data.summary) ? data.summary : [],
      html: rendered.html,
      headings: rendered.headings.filter(h => h.level === 2),
      sourcesHtml: sources.trim() ? renderMarkdown(sources).html : '',
      words,
      minutes: Math.max(1, Math.round(words / 220)),
    });
  }
  return articles.sort((a, b) => (Number(a.order || 99) - Number(b.order || 99)) || a.title.localeCompare(b.title));
}

async function loadPages() {
  const dir = path.join(contentDir, 'pages');
  const files = (await readdir(dir)).filter(f => f.endsWith('.md')).sort();
  const pages = [];
  for (const file of files) {
    const {data, body} = parseFrontMatter(await readFile(path.join(dir, file), 'utf8'));
    const slug = file.replace(/\.md$/, '');
    pages.push({...data, title: smartQuotes(data.title), dek: data.dek && smartQuotes(data.dek), slug, path: `/${slug}/`, html: renderMarkdown(body).html});
  }
  return pages;
}

// ---------- templates ----------

const absolute = p => site.url + p;
const formatDate = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});

const TOOLS_GUIDE = '/how-to-choose-kitchen-tools/';
const NAV = [['/videos/', 'Videos'], ['/topics/meat/', 'Steak and meat'], [TOOLS_GUIDE, 'Kitchen tools'], ['/articles/', 'All guides'], ['/about/', 'About']];
const FOOT = [
  ['Read', [['/videos/', 'From the videos'], [TOOLS_GUIDE, 'Kitchen tools'], ...categories.filter(c => c.topic !== false).map(c => [`/topics/${c.id}/`, c.name]), ['/articles/', 'All guides']]],
  ['Free tools', [[LABEL_PATH, 'Food label maker'], ['/food-label-example/', 'Food label example'], ['/market-stall-food-labels/', 'Labels for market stalls'], ['/do-i-need-a-label/', 'Do I need a label?'], ['/allergen-names/', 'Allergen names'], ['/nutrition-panel-method/', 'Nutrition panel'], [CALC_PATH, 'Break-even calculator']]],
  ['About', [['/about/', 'About Howloop'], ['/editorial-policy/', 'How we write and check'], ['/how-we-check/', 'How we check the label maker'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy policy'], ['/terms/', 'Terms of use'], ['/feed.xml', 'RSS']]],
];
const MENU = `const b=document.getElementById('menu'),n=document.getElementById('nav');b.onclick=()=>{const o=n.classList.toggle('max-lg:hidden');b.setAttribute('aria-expanded',String(!o))};n.onclick=e=>{if(e.target.closest('a')){n.classList.add('max-lg:hidden');b.setAttribute('aria-expanded','false')}}`;
// A video cover becomes the player on the first press. Without JavaScript it is a plain link to YouTube.
const PLAYER = `document.addEventListener('click',e=>{const a=e.target.closest('a.player');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.video+'?autoplay=1&playsinline=1&rel=0';f.title=a.querySelector('.sr-only').textContent;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.className=a.className.replace('player','player on');a.replaceWith(f);f.focus()})`;

function layout({title, description, pagePath, body, ogType = 'website', ogImage = `${site.url}/assets/og-default.png`, jsonLd = [], noindex = false, head = '', version}) {
  const fullTitle = pagePath === '/' ? `${site.name}: ${site.tagline}` : `${title} | ${site.name}`;
  const ld = jsonLd.map(item => `<script type="application/ld+json">${JSON.stringify(item).replaceAll('<', '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(fullTitle)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${absolute(pagePath)}">
${noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="google-adsense-account" content="${site.adsensePublisher}">
${site.ads ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsensePublisher}" crossorigin="anonymous"></script>
` : ''}<meta property="og:site_name" content="${site.name}">
<meta property="og:type" content="${ogType}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${absolute(pagePath)}">
<meta property="og:image" content="${escapeHtml(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#171412">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="/feed.xml">
<link rel="preconnect" href="https://images.pexels.com">
<link rel="preload" href="/assets/fonts/source-serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/source-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/styles.css?v=${version}">
${head}${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="bar">
    <a class="brand" href="/" aria-label="${site.name} home"><img src="/assets/icon.svg" alt="" width="44" height="44"><span>howloop</span></a>
    <button type="button" id="menu" class="group menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">
      <span aria-hidden="true" class="my-1 h-0.5 w-6 bg-white transition duration-200 group-aria-expanded:translate-y-2.5 group-aria-expanded:rotate-45"></span>
      <span aria-hidden="true" class="my-1 h-0.5 w-6 bg-white transition duration-200 group-aria-expanded:opacity-0"></span>
      <span aria-hidden="true" class="my-1 h-0.5 w-6 bg-white transition duration-200 group-aria-expanded:-translate-y-2.5 group-aria-expanded:-rotate-45"></span>
    </button>
    <div id="nav" class="max-lg:hidden">
      <nav aria-label="Main"><ul>${NAV.map(([href, name]) => `<li><a href="${href}"${href === pagePath ? ' aria-current="page"' : ''}>${name}</a></li>`).join('')}</ul></nav>
      <a class="channel-link" href="${CHANNEL.url}" rel="noopener">${CHANNEL.name} on YouTube</a>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="foot-grid">
    <div>
      <a class="brand" href="/"><img src="/assets/icon.svg" alt="" width="44" height="44"><span>howloop</span></a>
      <p>${escapeHtml(site.tagline)}.</p>
      <p><a href="${CHANNEL.url}" rel="noopener">${CHANNEL.name} on YouTube</a></p>
    </div>
    ${FOOT.map(([name, links]) => `<nav aria-label="${name}"><p class="foot-name">${name}</p><ul>${links.map(([href, text]) => `<li><a href="${href}">${escapeHtml(text)}</a></li>`).join('')}</ul></nav>`).join('')}
  </div>
  <p class="foot-note">© ${new Date().getUTCFullYear()} ${site.name}. General information, not legal, medical, dietary or food-safety advice for your situation.</p>
</footer>
<script>${MENU}</script>
${body.includes('class="player') ? `<script>${PLAYER}</script>\n` : ''}</body>
</html>
`;
}

const byCategory = a => categories.find(c => c.id === a.category);
const topicLink = c => c.topic === false ? escapeHtml(c.name) : `<a href="/topics/${c.id}/">${escapeHtml(c.name)}</a>`;
export function card(article, {size = '', heading = 'h3'} = {}) {
  const sizes = size === 'big' ? '(min-width: 1024px) 760px, 100vw' : '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw';
  return `<article class="card${size ? ` card-${size}` : ''}">
  <div class="card-pic">${photo(article.photo, {sizes, alt: ''})}${article.video ? '<span class="tag">From the video</span>' : ''}</div>
  <${heading}><a href="${article.path}">${escapeHtml(article.title)}</a></${heading}>
  <p class="meta">${escapeHtml(byCategory(article).name)} · ${article.minutes} min read</p>
  <p class="text">${escapeHtml(article.description)}</p>
</article>`;
}

function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({'@type': 'ListItem', position: index + 1, name: item.name, item: absolute(item.path)})),
  };
}

function articlePage(article, articles, version) {
  const category = byCategory(article);
  const picked = article.related.map(slug => {
    const found = articles.find(a => a.slug === slug);
    if (!found) throw new Error(`${article.slug}: related article ${slug} does not exist`);
    return found;
  });
  const rest = [...articles.filter(a => a.category === article.category), ...articles].filter(a => a.slug !== article.slug && !picked.includes(a));
  const related = [...new Set([...picked, ...rest])].slice(0, 3);
  const updated = article.updated !== article.published ? `<br>Updated <time datetime="${article.updated}">${formatDate(article.updated)}</time>` : '';
  const summary = article.summary.length
    ? `<aside class="in-short" aria-label="In short"><p class="callout-title">In short</p><ul>${article.summary.map(s => `<li>${renderInline(s)}</li>`).join('')}</ul></aside>`
    : '';
  const toc = article.headings.length >= 4
    ? `<nav class="toc" aria-label="On this page"><p class="side-name">On this page</p><ol>${article.headings.map(h => `<li><a href="#${h.id}">${renderInline(h.text.replace(/^\d+\.\s*/, ''))}</a></li>`).join('')}</ol></nav>`
    : '';
  // The video with the same title, or else one that raises part of the same question.
  const clip = article.video || videoFor(article.slug), clipName = article.video ? 'The video' : 'Goes with this video';
  const video = clip ? `<aside class="watch${clip.long ? ' watch-long' : ''}" aria-label="${clipName}"><p class="side-name">${clipName}</p>${player(clip)}<p class="small">“${escapeHtml(clip.title)}” on <a href="${CHANNEL.url}" rel="noopener">${CHANNEL.name}</a>. Plays here from YouTube.</p></aside>` : '';
  const body = `<article class="story">
<header class="story-head">
  <div class="story-pic">${photo(article.photo, {ratio: 0.72, sizes: '(min-width: 1024px) 64vw, 100vw', eager: true})}</div>
  <div class="story-title">
    <p class="kicker">${topicLink(category)}</p>
    <h1>${escapeHtml(article.title)}</h1>
    <p class="byline">By <a href="/about/">${site.name}</a> <span aria-hidden="true">·</span> <time datetime="${article.published}">${formatDate(article.published)}</time></p>
    <p class="dek">${escapeHtml(article.description)}</p>
  </div>
</header>
<p class="story-credit">${credit(article.photo)}</p>
<div class="story-grid${video ? ' has-video' : ''}">
  ${video}
  <div class="side side-left">
    <div class="about-guide"><p class="side-name">About this guide</p><p>${article.minutes} minute read${updated}</p><p>Researched with AI tools and checked against <a href="#sources">the sources we list</a>. <a href="/editorial-policy/">How we write and check</a>.</p></div>
    ${toc}
  </div>
  <div class="story-main">
    ${summary}
    <div class="prose">
${article.html}
    </div>
    ${article.sourcesHtml ? `<section class="sources" aria-labelledby="sources"><h2 id="sources">Sources and further reading</h2>${article.sourcesHtml}</section>` : ''}
    <section class="author-box" aria-label="Corrections"><p>Found a mistake? <a href="/contact/">Tell us</a> and we’ll fix it and change the date above.</p></section>
  </div>
</div>
</article>
<section class="wrap related" aria-labelledby="related"><h2 id="related">Read next</h2><div class="grid-cards">${related.map(a => card(a)).join('\n')}</div></section>
<section class="reels" aria-labelledby="watch"><div class="wrap">
  <div class="reels-head"><h2 id="watch">Watch next</h2><p>Short films from <a href="${CHANNEL.url}" rel="noopener">${CHANNEL.name} on YouTube</a>.</p></div>
  <ul class="reel-row" tabindex="0" aria-label="Videos">${VIDEOS.filter(v => !v.long && v !== clip).sort((a, b) => Boolean(b.article) - Boolean(a.article)).slice(0, 6).map(reel).join('')}</ul>
</div></section>`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.title,
      description: article.description,
      datePublished: article.published,
      dateModified: article.updated,
      wordCount: article.words,
      articleSection: category.name,
      mainEntityOfPage: absolute(article.path),
      image: photoUrl(article.photo, 1200, 675),
      author: {'@type': 'Organization', name: site.name, url: site.url},
      publisher: {'@type': 'Organization', name: site.name, url: site.url, logo: {'@type': 'ImageObject', url: `${site.url}/assets/logo-512.png`}},
    },
    breadcrumbLd([{name: 'Home', path: '/'}, category.topic === false ? {name: 'All guides', path: '/articles/'} : {name: category.name, path: `/topics/${category.id}/`}, {name: article.title, path: article.path}]),
  ];
  return layout({title: article.title, description: article.description, pagePath: article.path, body, ogType: 'article', ogImage: photoUrl(article.photo, 1200, 630), jsonLd, version});
}

function categoryPage(category, articles, version) {
  const [first, ...list] = articles.filter(a => a.category === category.id);
  const body = `<div class="wrap">
<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span>${escapeHtml(category.name)}</span></nav>
<header class="page-header">
  <h1>${escapeHtml(category.title)}</h1>
  ${category.intro.map(p => `<p class="lede">${escapeHtml(p)}</p>`).join('\n')}
</header>
<div class="lead-grid">${card(first, {size: 'big', heading: 'h2'})}<div class="stack">${list.slice(0, 2).map(a => card(a, {heading: 'h2'})).join('\n')}</div></div>
${list.length > 2 ? `<div class="grid-cards">${list.slice(2).map(a => card(a, {heading: 'h2'})).join('\n')}</div>` : ''}
</div>`;
  return layout({title: category.title, description: `${category.intro[0]} ${list.length + 1} plain-English guides.`.slice(0, 300), pagePath: `/topics/${category.id}/`, body, version,
    jsonLd: [breadcrumbLd([{name: 'Home', path: '/'}, {name: category.name, path: `/topics/${category.id}/`}])]});
}

function allArticlesPage(articles, version) {
  const groups = categories.map(c => [c, articles.filter(a => a.category === c.id)]).filter(([, list]) => list.length);
  const body = `<div class="wrap">
<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span>All guides</span></nav>
<header class="page-header"><h1>All guides</h1><p class="lede">Every guide on Howloop, by topic. Each one says what happens in the pan, what it means for your dinner and where the evidence comes from.</p></header>
${groups.map(([c, list]) => `<section class="topic-section" aria-labelledby="all-${c.id}"><div class="section-head"><h2 id="all-${c.id}">${escapeHtml(c.title)}</h2>${c.topic === false ? '' : `<a href="/topics/${c.id}/">See ${escapeHtml(c.name.toLowerCase())}</a>`}</div><ul class="link-list">${list.map(a => `<li><a href="${a.path}">${photo(a.photo, {ratio: 1, sizes: '96px', alt: ''})}<span>${escapeHtml(a.title)}</span></a></li>`).join('')}</ul></section>`).join('\n')}
</div>`;
  return layout({title: 'All guides', description: `All ${articles.length} Howloop guides: steak and meat, kitchen tools, eggs, fruit and vegetables, heat and browning, sauces and seasoning.`, pagePath: '/articles/', body, version});
}

function staticPage(page, version) {
  const updated = page.updated ? `<p class="byline">Last updated <time datetime="${page.updated}">${formatDate(page.updated)}</time></p>` : '';
  const body = `<div class="wrap article-wrap">
<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">›</span><span>${escapeHtml(page.title)}</span></nav>
<article class="article">
  <header class="article-header"><h1>${escapeHtml(page.title)}</h1>${page.dek ? `<p class="dek">${escapeHtml(page.dek)}</p>` : ''}${updated}</header>
  <div class="prose">
${page.html}
  </div>
</article>
</div>`;
  const jsonLd = page.slug === 'about' ? [{
    '@context': 'https://schema.org', '@type': 'AboutPage', url: absolute(page.path),
    mainEntity: {'@type': 'Organization', name: site.name, url: site.url, email: site.email},
  }] : [];
  return layout({title: page.title, description: page.description, pagePath: page.path, body, jsonLd, version});
}

function notFoundPage(articles, version) {
  const body = `<div class="wrap article-wrap"><article class="article"><header class="article-header"><h1>Page not found</h1><p class="dek">That address doesn’t exist on Howloop. It may belong to an older version of this site.</p></header>
<div class="prose"><p>Try one of these instead:</p><ul><li><a href="/videos/">From the videos</a></li><li><a href="${LABEL_PATH}">Food label maker</a></li>${articles.slice(0, 6).map(a => `<li><a href="${a.path}">${escapeHtml(a.title)}</a></li>`).join('')}</ul><p>Or browse <a href="/articles/">all articles</a>.</p></div></article></div>`;
  return layout({title: 'Page not found', description: 'This page could not be found on Howloop. Browse our kitchen guides instead.', pagePath: '/404.html', body, noindex: true, version});
}

function rss(articles) {
  const items = [...articles].sort((a, b) => b.published.localeCompare(a.published)).map(a => `<item><title>${escapeHtml(a.title)}</title><link>${absolute(a.path)}</link><guid>${absolute(a.path)}</guid><pubDate>${new Date(a.published + 'T00:00:00Z').toUTCString()}</pubDate><description>${escapeHtml(a.description)}</description></item>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${site.name}</title><link>${site.url}/</link><description>${escapeHtml(site.description)}</description><language>en</language>${items}</channel></rss>\n`;
}

// ---------- build ----------

async function writePage(pagePath, html) {
  const file = pagePath.endsWith('.html') ? path.join(dist, pagePath) : path.join(dist, pagePath, 'index.html');
  await mkdir(path.dirname(file), {recursive: true});
  await writeFile(file, html);
}

export async function build() {
  const articles = await loadArticles();
  const pages = await loadPages();
  const topics = categories.filter(c => c.topic !== false);
  for (const category of topics) {
    const count = articles.filter(a => a.category === category.id).length;
    if (count < 3) throw new Error(`Topic ${category.id} has only ${count} articles; every topic page needs at least three.`);
  }

  await rm(dist, {recursive: true, force: true});
  await mkdir(dist, {recursive: true});
  await cp(staticDir, dist, {recursive: true});
  // One version for every asset, so a returning visitor never gets a new page with an old script or logo.
  const assetNames = (await readdir(path.join(staticDir, 'assets'))).filter(n => /\.(css|js|json|svg)$/.test(n)).sort();
  const hash = createHash('sha256');
  for (const n of assetNames) hash.update(n).update(await readFile(path.join(staticDir, 'assets', n)));
  const version = hash.digest('hex').slice(0, 10);
  const stamp = text => text
    .replace(/(["'])(\/assets\/[\w-]+\.(?:js|json|svg))\1/g, `$1$2?v=${version}$1`)
    .replace(/from '(\.\/[\w-]+\.js)'/g, `from '$1?v=${version}'`);

  const fronts = [frontPage(articles, card), videosPage(articles)];
  const tools = [...fronts, labelPage(), examplePage(), marketPage(), needPage(), allergenPage(), methodPage(), checkPage(), calculatorPage()];
  for (const page of tools) await writePage(page.pagePath, layout({...page, version}));
  await writePage('/articles/', allArticlesPage(articles, version));
  for (const category of topics) await writePage(`/topics/${category.id}/`, categoryPage(category, articles, version));
  for (const article of articles) await writePage(article.path, articlePage(article, articles, version));
  for (const page of pages) await writePage(page.path, staticPage(page, version));
  await writePage('/404.html', notFoundPage(articles, version));

  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...tools.map(p => ({loc: p.pagePath, lastmod: today})),
    {loc: '/articles/', lastmod: today},
    ...topics.map(c => ({loc: `/topics/${c.id}/`, lastmod: today})),
    ...articles.map(a => ({loc: a.path, lastmod: a.updated})),
    ...pages.map(p => ({loc: p.path, lastmod: p.updated || today})),
  ];
  await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${absolute(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
  await writeFile(path.join(dist, 'ads.txt'), `google.com, ${site.adsensePublisher.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`);
  await writeFile(path.join(dist, 'feed.xml'), rss(articles));

  for (const n of await readdir(dist, {recursive: true})) {
    if (!/\.(html|js)$/.test(n)) continue;
    const file = path.join(dist, n);
    const text = await readFile(file, 'utf8');
    const stamped = stamp(text);
    if (stamped !== text) await writeFile(file, stamped);
  }

  const totalWords = articles.reduce((sum, a) => sum + a.words, 0);
  console.log(`Built ${articles.length} articles (${totalWords.toLocaleString('en-AU')} words), ${topics.length} topic pages and ${pages.length} site pages into dist/.`);
  return {articles, pages};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await build();
