#!/usr/bin/env node
// Sepia mascot: one character sheet, then meme scenes that reuse it as a character reference.
//   npm run mascot
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, download } from './ideogram.mjs';
import { toWeb } from './optimize.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'generated', 'sepia');
const manifestPath = path.join(root, 'public', 'generated', 'manifest.json');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const spec = JSON.parse(await readFile(path.join(root, 'campaign', 'mascot.json'), 'utf8'));
const fill = (p) => p.replace('CHARACTER', spec.character);
const client = createClient({ apiKey: process.env.IDEOGRAM_API_KEY, model: 'ideogram-4-5' });
await mkdir(outDir, { recursive: true });

async function save(name, file) {
  const full = path.join(outDir, `${name}.${file.ext}`);
  await writeFile(full, file.buffer);
  const web = await toWeb(full);
  return { src: `generated/sepia/${path.basename(web)}`, full: `generated/sepia/${path.basename(full)}` };
}

console.log('Sepia: character sheet');
const sheetResult = await client.generate({
  prompt: fill(spec.sheet.prompt),
  size: spec.sheet.size,
  quality: 'medium',
  seed: spec.seed
});
const sheet = await download(sheetResult.url);
const images = [{ id: 'sheet', label: 'Character sheet', ...(await save('00-sheet', sheet)) }];

for (const meme of spec.memes) {
  let result;
  try {
    result = await client.withCharacter({ prompt: fill(meme.prompt), reference: sheet });
    console.log(`  ✓ ${meme.id} (character reference)`);
  } catch (err) {
    // Fall back to the full text description with the same seed.
    console.warn(`  character reference failed for ${meme.id}: ${err.message.slice(0, 200)}`);
    result = await client.generate({ prompt: fill(meme.prompt), size: '2048x2048', quality: 'medium', seed: spec.seed });
    console.log(`  ✓ ${meme.id} (text only)`);
  }
  const file = await download(result.url);
  images.push({ id: meme.id, label: meme.label, ...(await save(meme.id, file)) });
}

const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : { shops: {} };
manifest.mascot = { name: spec.name, images, approved: manifest.mascot?.approved ?? false };
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('Done.');
