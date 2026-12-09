#!/usr/bin/env node
// Mascot: a character sheet, meme scenes that reuse it as a character reference (no text),
// then the captions added with a precise edit, which renders text more reliably.
//   npm run mascot
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, download } from './ideogram.mjs';
import { toWeb } from './optimize.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'public', 'generated', 'manifest.json');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const spec = JSON.parse(await readFile(path.join(root, 'campaign', 'mascot.json'), 'utf8'));
const outDir = path.join(root, 'public', 'generated', spec.slug);
const fill = (p) => p.replace('CHARACTER', spec.character);
const client = createClient({ apiKey: process.env.IDEOGRAM_API_KEY, model: 'ideogram-4-5' });
await mkdir(outDir, { recursive: true });

async function save(name, file) {
  const full = path.join(outDir, `${name}.${file.ext}`);
  await writeFile(full, file.buffer);
  const web = await toWeb(full);
  return { src: `generated/${spec.slug}/${path.basename(web)}`, full: `generated/${spec.slug}/${path.basename(full)}` };
}

console.log(`${spec.name}: character sheet`);
const sheetResult = await client.generate({
  prompt: fill(spec.sheet.prompt),
  size: spec.sheet.size,
  quality: 'medium',
  seed: spec.seed
});
const sheet = await download(sheetResult.url);
const images = [{ id: 'sheet', label: 'Character sheet', ...(await save('00-sheet', sheet)) }];

for (const meme of spec.memes) {
  let scene;
  try {
    scene = await client.withCharacter({ prompt: fill(meme.scene), reference: sheet });
  } catch (err) {
    // Fall back to the full text description with the same seed.
    console.warn(`  character reference failed for ${meme.id}: ${err.message.slice(0, 200)}`);
    scene = await client.generate({ prompt: fill(meme.scene), size: '2048x2048', quality: 'medium', seed: spec.seed });
  }
  const sceneFile = await download(scene.url);
  await save(`${meme.id}-scene`, sceneFile);
  const captioned = await client.preciseEdit({ image: sceneFile, instruction: meme.caption });
  const file = await download(captioned.url);
  images.push({ id: meme.id, label: meme.label, ...(await save(meme.id, file)) });
  console.log(`  ✓ ${meme.id}`);
}

const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : { shops: {} };
manifest.mascot = { name: spec.name, images, approved: manifest.mascot?.approved ?? false };
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('Done.');
