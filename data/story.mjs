// "In My Father's Footsteps", the illustrated journal that runs through the
// game: one source for the interactive book at /story, its server-rendered
// transcript, the homepage section and each destination page's arrival entry.
//
// The words are the game's own. They match the English Travel string table in
// the Unity project (keys footsteps.<key>.title / .body / .caption) and must be
// changed there first. Asset files come from tools/make-story-assets.mjs.

// Off until the store build that carries the story is live. While it is off,
// /story still answers so it can be reviewed on the real site, but it is
// noindex, missing from the sitemap and linked from nowhere.
export const showStory = false;

export const story = {
  title: 'In My Father’s Footsteps',
  path: '/story',
  // Sitemap lastmod. Set it to the day showStory goes on.
  lastModified: '2026-12-20',
  pageTitle: 'In My Father’s Footsteps — the story of Buried Worlds VR',
  description:
    'Read and hear the illustrated journal at the heart of Buried Worlds VR: a son follows his late father’s '
    + 'notes to five real treasure sites. 17 voiced pages.',
  synopsis: [
    'After his father dies, a son goes back to clear out the old prospector’s hut. Under a pile of maps '
      + 'he finds Dad’s journal, and inside the cover a note: there are still a few things out there '
      + 'Dad never managed to find.',
    'Each destination opens with a page from Dad’s journal and closes with one in the son’s own hand: '
      + 'the puddler Dad always meant to fix, six abandoned mines, a chapel missing seven relics, an old '
      + 'friend in Suffolk who would like his hammer back, and a merchant’s cargo waiting for the right tide.'
  ],
  // Index of the first page that belongs to the ending. The book asks before
  // it turns to it, and the transcript keeps it folded.
  endingFrom: 13
};

const V = '-1';
export const storyAsset = (name, ext = 'webp') => `/story/${name}${V}.${ext}`;

// [key, chapter, beat, title, voice, caption, landscape, cut-out, objects, cue]
// voice: who is writing or speaking. Son, Dad, Thurlow (letter), Entry (the
// son's last journal entry), Voice (Dad, remembered), End (the dedication).
const rows = [
  ['photo', 'Prologue', 'The photograph', 'In My Father’s Footsteps', 'Son', 'Dad and me, Ballarat', 'ballarat-family', null, ['photo'], 'bird'],
  ['bench', 'Prologue', 'The workbench', 'The things he left', 'Son', 'Just as he left it', 'bench', null, ['detector', 'hat'], 'wood'],
  ['letter', 'Prologue', 'Inside the cover', 'For my son', 'Dad', 'In his own hand', 'hut', 'journal', ['book'], null],
  ['gold', 'Ballarat', 'Arrival', 'The first speck', 'Dad', 'Beside the river', 'ballarat-family', null, ['pan', 'gold'], 'bird'],
  ['puddler', 'Ballarat', 'Completion', 'The old puddler', 'Son', 'Back in working order', 'Ballarat', 'father', ['wheel', 'gold'], 'creak'],
  ['mines', 'Coloma', 'Arrival', 'Six abandoned mines', 'Dad', 'The road to the claims', 'Coloma', 'miner', ['mine'], 'hawk'],
  ['kept', 'Coloma', 'Completion', 'The things you kept', 'Son', 'Six claims, six stories', 'mine', null, ['bell', 'locket', 'plate', 'rattle', 'quartz', 'scales'], 'hawk'],
  ['chapel', 'Carcassonne', 'Arrival', 'Seven empty spaces', 'Dad', 'A local legend, imagined', 'Carcassonne', 'monk', ['magnet', 'well'], null],
  ['seventh', 'Carcassonne', 'Completion', 'The seventh relic', 'Son', 'At the chapel altar', 'Carcassonne', null, ['crown', 'plaque'], 'chimes'],
  ['friends', 'Hoxne', 'Arrival', 'An old friend', 'Thurlow', 'Dad and J. Thurlow', 'Hoxne', 'friends', ['hammer'], 'meadow'],
  ['supper', 'Hoxne', 'Completion', 'Supper at the farm', 'Son', 'The fence mended, the goat home', 'Hoxne', 'supper', ['spoon', 'coin', 'hoard', 'hammer'], 'snap'],
  ['tide', 'Bolonia', 'Arrival', 'When the tide is right', 'Dad', 'The voyage, imagined', 'Bolonia', 'ship', ['pot'], 'surf'],
  ['entry', 'Bolonia', 'Completion', 'The last blank page', 'Entry', 'Baelo Claudia, at low tide', 'Bolonia', null, ['coffer', 'urn', 'seal'], 'surf'],
  ['journey', 'Homecoming', 'The hut', 'The journey home', 'Son', 'The journal, filled at last', 'bench', null, ['cup', 'book'], 'wood'],
  ['river', 'Homecoming', 'Ballarat, a memory', 'Beside the river', 'Son', 'Dad and me, Ballarat', 'first-gold', null, ['gold', 'pan'], 'bird'],
  ['mate', 'Homecoming', 'Ballarat, a memory', 'Ready to try again, mate?', 'Voice', 'One more afternoon', 'Ballarat', 'together', ['photo'], 'bird'],
  ['dedication', 'Homecoming', 'End of the expedition', 'Buried Worlds', 'End', 'Where it all began', 'Ballarat', null, ['photo'], null]
];

const text = {
  photo: [
    'My father spent most of his life looking for gold.',
    'When I was a boy, I’d follow him everywhere. I carried his shovel, watched him work the pan and listened to his stories.',
    'Back then, I thought we were going to get rich.'
  ],
  bench: [
    'As I grew older, I found other things to do. Dad never stopped looking.',
    'After he died, I went back to clear out his hut. I found his journal under a pile of maps.',
    'I never realised how far he’d travelled.'
  ],
  letter: [
    'There are still a few things out there I never managed to find.',
    'Perhaps you’ll have better luck.'
  ],
  gold: [
    'Took the boy down to the river again today. He spent half the morning collecting shiny stones and the other half chasing kangaroos.',
    'He found his first little piece of gold just before we packed up.',
    'I’ve never seen anyone so pleased with something so small.'
  ],
  puddler: [
    'You always said you’d get that old machine working again, Dad.',
    'Took me a little while, but I managed it.',
    'I wish you could have seen it.'
  ],
  mines: [
    'Thousands of men came here hoping to make their fortune. Some did. Most didn’t.',
    'Six abandoned mines remain near the settlement. Each has a story, and I suspect each still holds something worth recovering.',
    'I’ve marked them down for another visit.'
  ],
  kept: [
    'I remember laughing at the things you used to bring home. Old buckles, broken tools, bits of brass.',
    'You’d spend hours trying to work out who they belonged to.',
    'I’m beginning to understand why.'
  ],
  chapel: [
    'Seven empty spaces in the wall of a ruined chapel.',
    'According to an old local story, the missing relics were hidden when the city came under threat.',
    'I’ve searched the chapel and the surrounding buildings. Tomorrow, I’ll try the wells.'
  ],
  seventh: [
    'Seven relics, Dad. You were right about the wells.',
    'I wonder how many nights you spent thinking about this place.',
    'You would have loved what happened next.'
  ],
  friends: [
    'Dear friend,',
    'I was very sorry to hear about your father. We spent many happy afternoons walking these fields together. He was convinced there was something special buried up here.',
    'You’re welcome to come and have a look. And if you happen to find my old hammer, I’d be grateful to have it back.'
  ],
  supper: [
    'He remembered you, Dad.',
    'He told me how you’d spend the whole afternoon searching his fields, then stay for supper and talk until midnight.',
    'You came all this way looking for treasure. You made a good friend here, too.'
  ],
  tide: [
    'The remains of an ancient Roman trading town stand just beyond the beach.',
    'Fragments of pottery occasionally appear along the shoreline after a storm. Somewhere beneath this sand, I believe there’s part of a merchant’s cargo waiting to be found.',
    'I’ll come back when the tide is right.'
  ],
  entry: [
    'Found the missing pieces.',
    'Recovered the merchant’s treasure.',
    'Finished the expedition.',
    'Wish you were here, Dad.'
  ],
  journey: [
    'I spent all those months following your footsteps.',
    'I found gold. Silver. Things that had been buried for hundreds of years.',
    'And do you know what I remember most?'
  ],
  river: ['Sitting beside that river with you, trying to find my first little piece of gold.'],
  mate: ['Ready to try again, mate?'],
  dedication: ['For everyone who shared their love of treasure hunting with someone else.']
};

// Who is speaking, as the transcript and the book's byline name them.
export const speakers = {
  Son: 'The son',
  Dad: 'Dad’s journal',
  Entry: 'The son’s journal',
  Thurlow: 'A letter from Suffolk',
  Voice: 'Dad',
  End: ''
};

// Seconds of mastered narration per page, measured by the asset script.
export const durations = [14.89, 14.76, 5.8, 17.42, 9.25, 17.66, 13.4, 16.04, 11.08, 20.17, 14.03, 18.99, 9.56, 12.38, 5.96, 3.06, 5.2];

export const pages = rows.map(([key, chapter, beat, title, voice, caption, land, cut, items, cue], index) => ({
  n: index + 1,
  key, chapter, beat, title, voice, caption, land, cut, items, cue,
  text: text[key],
  audio: storyAsset(`voice${index}`, 'mp3')
}));

export const chapters = [...new Set(pages.map((p) => p.chapter))];

// In-game renders of the book (tools/make-story-assets.mjs), cropped to the
// spread. Only the prologue and the arrival pages, which give nothing away.
function still(name, alt) {
  return {
    src: storyAsset(`book-${name}`),
    srcset: `${storyAsset(`book-${name}-720`)} 720w, ${storyAsset(`book-${name}`)} 1362w`,
    width: 1362,
    height: 732,
    alt
  };
}

export const stills = {
  photo: still('1-photo', 'The journal open in the game: a photograph of a father and his young son panning gold at Ballarat, beside the first page of the story.'),
  bench: still('2-bench', 'The journal open at “The things he left”, with Dad’s detector and hat on the workbench in his hut.'),
  letter: still('3-letter', 'The journal open at Dad’s note inside the cover: “Perhaps you’ll have better luck.”'),
  gold: still('4-gold', 'The journal open at “The first speck”, Dad’s entry about his son’s first piece of gold at Ballarat.'),
  mines: still('6-mines', 'The journal open at “Six abandoned mines”: a miner and his mule on the main street of Coloma.'),
  chapel: still('8-chapel', 'The journal open at “Seven empty spaces”: a monk holds a relic plaque by candlelight in Carcassonne.'),
  friends: still('10-friends', 'The journal open at “An old friend”: Dad and J. Thurlow arm in arm in Hoxne, a hammer beside them.'),
  tide: still('12-tide', 'The journal open at “When the tide is right”: a Roman merchant ship off the beach at Bolonia.')
};

// The page each destination's journey opens on: Dad's entry as you arrive.
export const arrivals = {
  ballarat: 'gold',
  coloma: 'mines',
  carcassonne: 'chapel',
  hoxne: 'friends',
  bolonia: 'tide'
};

export function arrivalFor(slug) {
  const key = arrivals[slug];
  if (!key) return null;
  const page = pages.find((p) => p.key === key);
  return { page, still: stills[key] };
}

// Everything the player in the browser needs, as one JSON payload. Image and
// audio paths are resolved here so the client never builds a URL by hand.
export function playerData() {
  const media = {};
  for (const key of ['ballarat-family', 'first-gold', 'family', 'destinations', 'equipment', 'claims', 'relics', 'shore', 'puddler', 'bench', 'mine', 'hut']) {
    media[key] = storyAsset(key);
  }
  for (const place of ['Ballarat', 'Coloma', 'Carcassonne', 'Hoxne', 'Bolonia']) {
    media[place] = storyAsset(`place-${place.toLowerCase()}`);
  }
  for (const chapter of chapters) media[`bed${chapter}`] = storyAsset(`bed-${chapter.toLowerCase()}`, 'mp3');
  for (const cue of ['bird', 'chimes', 'creak', 'hawk', 'meadow', 'snap', 'surf', 'wood']) media[`cue${cue}`] = storyAsset(`cue-${cue}`, 'mp3');
  return {
    endingFrom: story.endingFrom,
    durations,
    media,
    pages: pages.map(({ key, chapter, beat, title, voice, caption, land, cut, items, cue, text: lines, audio }) => ({
      key, chapter, beat, title, voice, caption, land, cut, items, cue, text: lines, audio
    }))
  };
}
