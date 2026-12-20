// "In My Father's Footsteps" at /story, and the places that point to it.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';

import { links, product, siteUrl, trailer, worlds, loopSteps, signalRows, wordmark } from './data/content.mjs';
import { study } from './data/playtest.mjs';
import { destinations } from './data/destinations.mjs';
import { arrivalFor, arrivals, durations, pages, playerData, showStory, stills, story } from './data/story.mjs';
import { createDestinationsRouter } from './destinations.mjs';
import { createStoryRouter, shareImage } from './story.mjs';
import { sitemapEntries } from './blog.mjs';
import { notFoundHandler } from './errors.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const onDisk = (url) => fs.existsSync(path.join(publicDir, url));

async function startServer({ enabled }) {
  const app = express();
  app.set('view engine', 'pug');
  app.set('views', path.join(root, 'views'));
  Object.assign(app.locals, {
    siteUrl, product, links, trailer, wordmark,
    showStory: enabled, story, storyStills: stills, arrivalFor
  });
  app.get('/', (req, res) => res.render('index', {
    heroVariant: 'poster', showLockedCard: false, loopSteps, worlds, signalRows, pagePath: '/', playtestOpen: false, study
  }));
  app.use(createStoryRouter({ siteUrl, product, publicDir, enabled }));
  app.use(createDestinationsRouter({ siteUrl, product }));
  app.use(notFoundHandler);
  const server = await new Promise((resolve) => { const l = app.listen(0, '127.0.0.1', () => resolve(l)); });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    stop: () => new Promise((resolve) => server.close(resolve))
  };
}

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- Data ---------------------------------------------------------------

test('the journal has seventeen pages, each with words, a voice and a duration', () => {
  assert.equal(pages.length, 17);
  assert.equal(durations.length, pages.length);
  for (const page of pages) {
    assert.ok(page.title && page.caption && page.text.length > 0, page.key);
    assert.ok(onDisk(page.audio), `${page.key}: ${page.audio}`);
  }
  assert.ok(story.endingFrom > 0 && story.endingFrom < pages.length);
});

test('every image and sound the player asks for exists under public/', () => {
  const { media } = playerData();
  for (const [key, url] of Object.entries(media)) assert.ok(onDisk(url), `${key}: ${url}`);
  for (const still of Object.values(stills)) {
    assert.ok(onDisk(still.src), still.src);
    for (const candidate of still.srcset.split(',').map((s) => s.trim().split(' ')[0])) assert.ok(onDisk(candidate), candidate);
    assert.ok(still.alt.length > 20);
  }
  assert.ok(onDisk(shareImage.src), shareImage.src);
});

test('every destination opens on a journal page, and only on an arrival page', () => {
  assert.deepEqual(Object.keys(arrivals).sort(), destinations.map((d) => d.slug).sort());
  for (const d of destinations) {
    const arrival = arrivalFor(d.slug);
    assert.equal(arrival.page.beat, 'Arrival', d.slug);
    assert.equal(arrival.page.chapter, d.name, d.slug);
    assert.ok(arrival.still, d.slug);
  }
});

test('the title and description are sized for a search result', () => {
  assert.ok(story.pageTitle.length <= 65, `title ${story.pageTitle.length} chars`);
  assert.ok(story.description.length >= 120 && story.description.length <= 160, `description ${story.description.length} chars`);
});

// ---- The page -----------------------------------------------------------

test('/story renders the book and writes out every page, with the ending folded away', async () => {
  const server = await startServer({ enabled: true });
  try {
    const response = await fetch(`${server.url}/story`);
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html, /<main[^>]*id="content"/);
    assert.match(html, /<section class="fj" id="journal"|<section id="journal" class="fj"/);
    assert.match(html, /\/css\/story\.css\?v=[0-9a-f]{10}/);
    assert.match(html, /\/js\/story\.js\?v=[0-9a-f]{10}/);
    assert.ok(!html.includes('noindex'));
    for (const page of pages) {
      for (const line of page.text) assert.ok(html.includes(escapeHtml(line)), `${page.key}: ${line}`);
    }
    const ending = html.slice(html.indexOf('<details class="story__ending"'));
    for (const page of pages.slice(story.endingFrom)) assert.ok(ending.includes(escapeHtml(page.title)), page.key);
    const payload = JSON.parse(/<script id="story-data" type="application\/json">([\s\S]*?)<\/script>/.exec(html)[1]);
    assert.equal(payload.pages.length, pages.length);
    assert.equal(payload.endingFrom, story.endingFrom);
    assert.match(html, new RegExp(`og:image" content="${siteUrl}${shareImage.src}"`));
  } finally {
    await server.stop();
  }
});

test('until the story is switched on, /story answers but asks not to be indexed', async () => {
  const server = await startServer({ enabled: false });
  try {
    const response = await fetch(`${server.url}/story`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /<meta name="robots" content="noindex,nofollow">/);
  } finally {
    await server.stop();
  }
});

test('the homepage and destination pages point to the story only once it is on', async () => {
  const off = await startServer({ enabled: false });
  const on = await startServer({ enabled: true });
  try {
    const homeOff = await (await fetch(`${off.url}/`)).text();
    const homeOn = await (await fetch(`${on.url}/`)).text();
    assert.ok(!homeOff.includes('href="/story"'));
    assert.ok(homeOn.includes('id="story"') && homeOn.includes('href="/story"'));
    // The story sits inside main, before the loop section.
    assert.ok(homeOn.indexOf('id="story"') > homeOn.indexOf('<main') && homeOn.indexOf('id="story"') < homeOn.indexOf('id="vr"'));

    for (const d of destinations) {
      const { page } = arrivalFor(d.slug);
      const pageOff = await (await fetch(`${off.url}/destinations/${d.slug}`)).text();
      const pageOn = await (await fetch(`${on.url}/destinations/${d.slug}`)).text();
      assert.ok(!pageOff.includes('journal-entry'), d.slug);
      assert.ok(pageOn.includes(`href="/story#page-${page.n}"`), d.slug);
      assert.ok(pageOn.includes(`src="${page.audio}"`), d.slug);
      assert.ok(pageOn.includes(escapeHtml(page.text.at(-1))), d.slug);
    }
  } finally {
    await off.stop();
    await on.stop();
  }
});

test('the sitemap lists /story exactly when the story is on', async () => {
  const entries = await sitemapEntries({ siteUrl });
  assert.equal(entries.some((e) => e.loc === `${siteUrl}/story`), showStory);
});

// ---- Styles -------------------------------------------------------------

test('every rule in the journal stylesheet is scoped to the book', () => {
  const css = fs.readFileSync(path.join(publicDir, 'css', 'story.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)]
    .map((m) => m[1].trim())
    .filter((s) => !s.startsWith('@'))
    .flatMap((s) => s.split(',').map((x) => x.trim()));
  assert.ok(selectors.length > 100);
  for (const selector of selectors) assert.match(selector, /^\.fj(\b|[ :.#-])/, selector);
});

test('the story section’s light-on-green text clears WCAG AA', () => {
  const luminance = (hex) => {
    const c = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const [r, g, b] = hex.slice(1).match(/../g).map((h) => c(parseInt(h, 16) / 255));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  // The lightest point of the section's gradient is the worst case.
  const background = '#32473e';
  for (const text of ['#f6e7c6', '#dbcaa4', '#e5dcc6', '#c8bfa6', '#fff3d6']) {
    assert.ok(contrast(text, background) >= 4.5, `${text} on ${background}: ${contrast(text, background).toFixed(2)}`);
  }
  assert.ok(contrast('#24332c', '#ebc07d') >= 4.5, 'button');
  assert.ok(contrast('#24332c', '#ffda9e') >= 4.5, 'button hover');
});
