// /story — "In My Father's Footsteps", the illustrated journal from the game.
//
// The words and asset paths live in data/story.mjs; this file decides what a
// crawler is told about the page and whether it is public yet. Until
// showStory is on, the page answers (so it can be reviewed on the live site)
// but carries noindex and is linked from nowhere.

import path from 'node:path';

import express from 'express';

import { assetVersion } from './assets.mjs';
import { pages, playerData, showStory, speakers, stills, story } from './data/story.mjs';

export { showStory };

/** Share image: an in-game render of the opening spread, as a 1200×630 JPEG. */
export const shareImage = {
  src: '/story/story-share-1.jpg',
  width: 1200,
  height: 630,
  alt: 'Buried Worlds VR’s journal open at its first page: a father and his young son panning gold at Ballarat.'
};

export function storyJsonLd({ siteUrl, product }) {
  const url = `${siteUrl}${story.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: product.name, item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'The story', item: url }
      ]
    }, {
      '@type': 'WebPage',
      '@id': url,
      url,
      name: story.pageTitle,
      description: story.description,
      isPartOf: { '@type': 'WebSite', name: product.name, url: siteUrl },
      about: { '@type': 'VideoGame', name: product.name, url: siteUrl },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: `${siteUrl}${stills.photo.src}`,
        width: stills.photo.width,
        height: stills.photo.height
      }
    }]
  };
}

export function createStoryRouter({ siteUrl, product, publicDir, enabled = showStory }) {
  if (!siteUrl || !product || !publicDir) throw new Error('createStoryRouter requires siteUrl, product and publicDir');
  const router = express.Router();
  // Versioned by content, like the main stylesheet (assets.mjs), so a change
  // reaches returning visitors through the year-long cache.
  const storyStylesheet = `/css/story.css?v=${assetVersion(path.join(publicDir, 'css', 'story.css'))}`;
  const storyScript = `/js/story.js?v=${assetVersion(path.join(publicDir, 'js', 'story.js'))}`;
  const player = playerData();

  router.get(story.path, (req, res) => {
    res.render('story', {
      story,
      pages,
      speakers,
      player,
      storyScript,
      pageStylesheet: storyStylesheet,
      pagePath: story.path,
      pageTitle: story.pageTitle,
      pageDescription: story.description,
      pageImage: shareImage.src,
      pageImageWidth: shareImage.width,
      pageImageHeight: shareImage.height,
      pageImageAlt: shareImage.alt,
      noIndex: !enabled,
      jsonLd: storyJsonLd({ siteUrl, product })
    });
  });

  return router;
}
