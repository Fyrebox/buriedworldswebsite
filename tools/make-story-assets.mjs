import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import sharp from 'sharp';

// Builds public/story/ for the "In My Father's Footsteps" journal at /story.
//
// Sources are the game's own narrative assets, not copies made for the web:
//   ~/Documents/BuriedWorlds/Assets/Audio/Narrative   mastered voice (Cast A) + cues
//   ~/Documents/BuriedWorlds/Assets/Images            the five destination shots
//   ~/Documents/BuriedWorlds/Logs/Footsteps           in-game renders of the book
//   output/footsteps/                                 storyboard art and music beds
//
// Every output name carries a "-1". public/ is cached immutable for a year
// (README § Static assets), so a re-render must bump the suffix here and in
// data/story.mjs rather than overwrite a file in place.
//
// Run: node tools/make-story-assets.mjs   (needs ffmpeg on the PATH)

const HOME = os.homedir();
const GAME = path.join(HOME, 'Documents/BuriedWorlds');
const BOARD = 'output/footsteps';
const OUT = 'public/story';
const V = '-1';

fs.mkdirSync(OUT, { recursive: true });

async function webp(src, name, { width, quality = 80, crop } = {}) {
  let image = sharp(src);
  if (crop) image = image.extract(crop);
  if (width) image = image.resize({ width, withoutEnlargement: true });
  const out = path.join(OUT, `${name}${V}.webp`);
  const info = await image.webp({ quality, alphaQuality: 90, effort: 6 }).toFile(out);
  console.log(out, `${info.width}x${info.height}`, Math.round(info.size / 1024) + ' KB');
}

// Storyboard plates. The four 3×2 object sheets and the two 2×2 cut-out
// sheets are addressed by cell from the script, so they keep their aspect.
for (const key of ['ballarat-family', 'first-gold']) await webp(`${BOARD}/art/${key}.png`, key, { width: 1100 });
for (const key of ['family', 'destinations']) await webp(`${BOARD}/art/${key}.png`, key, { width: 1254, quality: 82 });
for (const key of ['equipment', 'claims', 'relics', 'shore']) await webp(`${BOARD}/art/illustrated/${key}.png`, key, { width: 1536, quality: 82 });
for (const key of ['puddler', 'bench', 'mine']) await webp(`${BOARD}/art/illustrated/${key}.png`, key, { width: 1200 });
for (const place of ['Ballarat', 'Coloma', 'Carcassonne', 'Hoxne', 'Bolonia']) {
  await webp(`${GAME}/Assets/Images/${place}Shot.png`, `place-${place.toLowerCase()}`, { width: 1024 });
}
await webp(path.join(HOME, 'Documents/BuriedWorldsAssets/GameImagesShots/06-Prospectors-Hut.jpg'), 'hut', { width: 1200 });

// In-game renders of the journal, cropped to the book: the 1560×990 capture
// carries the headset's button row underneath, which means nothing on a page.
// Only the spoiler-safe pages: the prologue and each destination's arrival.
const stills = ['1-photo', '2-bench', '3-letter', '4-gold', '6-mines', '8-chapel', '10-friends', '12-tide'];
const book = { left: 100, top: 124, width: 1362, height: 732 };
for (const still of stills) {
  const src = `${GAME}/Logs/Footsteps/en-${still}.png`;
  await webp(src, `book-${still}`, { crop: book, quality: 82 });
  await webp(src, `book-${still}-720`, { crop: book, width: 720, quality: 80 });
}

// Share card for /story: the opening spread at 1200×630, as a JPEG because
// not every link preview reads WebP. The game's dark green fills the margin.
{
  const spread = await sharp(`${GAME}/Logs/Footsteps/en-1-photo.png`).extract(book).resize({ width: 1140 }).toBuffer();
  const out = path.join(OUT, `story-share${V}.jpg`);
  const info = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#152c27' } })
    .composite([{ input: spread, gravity: 'center' }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out);
  console.log(out, `${info.width}x${info.height}`, Math.round(info.size / 1024) + ' KB');
}

// Audio. Voices are re-encoded to 80 kbps mono, which is plenty for speech
// and roughly halves the 192 kbps masters. Music beds and cues are copied.
function mp3(src, name, args = []) {
  const out = path.join(OUT, `${name}${V}.mp3`);
  if (args.length) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, ...args, out]);
  } else {
    fs.copyFileSync(src, out);
  }
  console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB');
}
for (let i = 0; i < 17; i++) {
  mp3(`${GAME}/Assets/Audio/Narrative/voice${i}.mp3`, `voice${i}`, ['-ac', '1', '-b:a', '80k', '-map_metadata', '-1']);
}
for (const cue of ['bird', 'chimes', 'creak', 'hawk', 'meadow', 'snap', 'surf', 'wood']) {
  mp3(`${GAME}/Assets/Audio/Narrative/${cue}.mp3`, `cue-${cue}`);
}
for (const bed of ['Prologue', 'Ballarat', 'Coloma', 'Carcassonne', 'Hoxne', 'Bolonia', 'Homecoming']) {
  mp3(`${BOARD}/audio/${bed}.mp3`, `bed-${bed.toLowerCase()}`);
}

// Voice durations drive the page timing in the player (data/story.mjs).
const durations = Array.from({ length: 17 }, (_, i) => Number(execFileSync('ffprobe', [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(OUT, `voice${i}${V}.mp3`)
]).toString().trim()).toFixed(2));
console.log('voice durations', JSON.stringify(durations.map(Number)));
