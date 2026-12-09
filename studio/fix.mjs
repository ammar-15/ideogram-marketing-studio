#!/usr/bin/env node
// One-off precise edits on existing images, listed in campaign/fixes.json.
// Results land in manifest.pending and only go on the site after review.
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, download } from './ideogram.mjs';
import { toWeb } from './optimize.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));
const fixes = JSON.parse(await readFile(path.join(root, 'campaign', 'fixes.json'), 'utf8'));
const manifestPath = path.join(root, 'public', 'generated', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
manifest.pending ??= {};
const client = createClient({ apiKey: process.env.IDEOGRAM_API_KEY, model: 'ideogram-4-5' });

for (const fix of fixes) {
  if (manifest.pending[fix.id] || manifest.done?.includes(fix.id)) continue;
  const buffer = await readFile(path.join(root, fix.source));
  const image = { buffer, type: 'image/png', ext: 'png' };
  const result = await client.preciseEdit({ image, instruction: fix.instruction });
  const file = await download(result.url);
  const full = path.join(root, 'public', 'generated', `${fix.out}.${file.ext}`);
  await writeFile(full, file.buffer);
  const web = await toWeb(full);
  const rel = (f) => path.relative(path.join(root, 'public'), f);
  manifest.pending[fix.id] = { id: fix.id, label: fix.label, src: rel(web), full: rel(full) };
  console.log(`  ✓ ${fix.id}`);
}
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
