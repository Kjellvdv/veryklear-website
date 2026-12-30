// Checks the built site in dist/ for mistakes a build doesn't catch. Run after a build:
//   npm run check:dist
// Fails on: an internal link or anchor that goes nowhere or to a retired URL, a missing
// picture, video, poster, script or drawing map (data-ink), a missing share image, a language pair that doesn't point back, a missing or repeated title, a
// missing description, a sitemap entry without a page, and leftover notes in the text.
// Added 2026-12-29, after a link on /in-house had pointed at a 404 on the live site.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
import { REDIRECTS } from '../src/redirects.js';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SITE = 'https://www.veryklear.com';
const problems = [];
const report = (page, text) => problems.push(`${page}: ${text}`);

const files = readdirSync(DIST, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const pathOf = (f) => (f === 'index.html' ? '/' : `/${relative('', f).replace(/\/?index\.html$/, '').replace(/\.html$/, '')}`);
const pages = new Map();
for (const f of files) {
  const path = pathOf(f);
  if (!(path in REDIRECTS)) pages.set(path, readFileSync(join(DIST, f), 'utf8'));
}

const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];
const meta = (html, key) => tags(html, 'meta').find((t) => attr(t, 'name') === key || attr(t, 'property') === key);
const hreflangs = (html) => Object.fromEntries(tags(html, 'link').filter((t) => attr(t, 'hreflang')).map((t) => [attr(t, 'hreflang'), attr(t, 'href').replace(SITE, '') || '/']));

const titles = new Map();
for (const [path, html] of pages) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) report(path, 'no title');
  else if (titles.has(title)) report(path, `same title as ${titles.get(title)}`);
  titles.set(title, path);
  if (!attr(meta(html, 'description') ?? '', 'content')) report(path, 'no description');

  const image = attr(meta(html, 'og:image') ?? '', 'content')?.replace(SITE, '');
  if (!image || !existsSync(join(DIST, image))) report(path, `share image missing (${image})`);

  const lang = html.match(/<html lang="([^"]*)"/)?.[1];
  if (lang !== (path === '/en' || path.startsWith('/en/') ? 'en' : 'nl')) report(path, `lang is "${lang}"`);

  for (const [code, target] of Object.entries(hreflangs(html))) {
    if (!pages.has(target)) report(path, `hreflang ${code} points at ${target}, which doesn't exist`);
    else if (code !== 'x-default' && !Object.values(hreflangs(pages.get(target))).includes(path)) report(path, `hreflang ${code}: ${target} doesn't point back`);
  }

  for (const tag of tags(html, 'a')) {
    const href = attr(tag, 'href');
    if (!href) { report(path, `link without an address: ${tag.slice(0, 80)}`); continue; }
    if (!href.startsWith('/') && !href.startsWith('#')) continue;
    const [to, anchor] = href.split('#');
    const target = (to || path).split('?')[0];
    if (target in REDIRECTS) report(path, `link to the retired ${target}`);
    else if (!pages.has(target) && !existsSync(join(DIST, target))) report(path, `link to ${target}, which doesn't exist`);
    else if (anchor && pages.has(target) && !pages.get(target).includes(`id="${anchor}"`)) report(path, `link to ${target}#${anchor}, but that spot doesn't exist`);
  }

  for (const name of ['img', 'video', 'source', 'script', 'figure']) for (const tag of tags(html, name)) {
    for (const key of ['src', 'poster', 'data-ink']) {
      const file = attr(tag, key);
      if (file?.startsWith('/') && !existsSync(join(DIST, decodeURI(file)))) report(path, `${name} ${key} ${file} doesn't exist`);
    }
    if (name === 'video' && !attr(tag, 'aria-label')) report(path, `video without a description: ${attr(tag, 'src')}`);
  }

  for (const note of ['[Check:', 'TODO', 'lorem ipsum', '>undefined<', '[object Object]']) if (html.includes(note)) report(path, `leftover "${note}"`);
}

for (const [, url] of readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8').matchAll(/<loc>([^<]*)<\/loc>/g)) {
  const path = url.replace(SITE, '') || '/';
  if (!pages.has(path)) report('sitemap', `${path} has no page`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${pages.size} pages`);
  process.exit(1);
}
console.log(`${pages.size} pages checked, no problems`);
