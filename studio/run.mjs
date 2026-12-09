#!/usr/bin/env node
// Open for Business studio pipeline.
//
//   brief.json  ->  base design  ->  chain of precise edits  ->  social formats  ->  manifest.json
//
// Usage:
//   npm run studio                     generate everything
//   npm run studio -- --only little-kettle
//   npm run studio -- --skip-formats   base + edits only
//   npm run studio:quote               price the base images without generating anything

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, download } from './ideogram.mjs';
import { toWeb } from './optimize.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'generated');
const manifestPath = path.join(outDir, 'manifest.json');

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const dryRun = flag('dry-run');
const skipFormats = flag('skip-formats');
const only = option('only', null);
const quality = option('quality', process.env.IDEOGRAM_QUALITY || 'medium');

if (existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));

const brief = JSON.parse(await readFile(path.join(root, 'campaign', 'brief.json'), 'utf8'));
const client = createClient({ apiKey: process.env.IDEOGRAM_API_KEY, model: brief.campaign.model });

const shops = brief.shops.filter((s) => !only || s.id === only);
if (!shops.length) {
  console.error(`No shop with id "${only}". Options: ${brief.shops.map((s) => s.id).join(', ')}`);
  process.exit(1);
}

const imageCount = shops.reduce(
  (n, s) => n + 1 + s.edits.length + (skipFormats ? 0 : s.formats.length),
  0
);
console.log(`Open for Business studio: ${shops.length} shop(s), ${imageCount} image(s), model ${client.model}, quality ${quality}`);

if (dryRun) {
  for (const shop of shops) {
    const q = await client.quote({ prompt: shop.base.prompt, size: shop.base.size, quality });
    console.log(`\n${shop.name} base image quote:\n${JSON.stringify(q, null, 2)}`);
  }
  console.log(`\nEdits and formats are priced per image too; total calls for this run: ${imageCount}.`);
  process.exit(0);
}

const manifest = existsSync(manifestPath)
  ? JSON.parse(await readFile(manifestPath, 'utf8'))
  : { shops: {} };
manifest.shops ??= {};

// Saves the full-size original plus a compressed copy for the site.
async function save(shopDir, name, file) {
  const filename = `${name}.${file.ext}`;
  const full = path.join(shopDir, filename);
  await writeFile(full, file.buffer);
  const web = await toWeb(full);
  const rel = (f) => `generated/${path.basename(shopDir)}/${path.basename(f)}`;
  return { src: rel(web), full: rel(full) };
}

for (const shop of shops) {
  console.log(`\n${shop.name} (${shop.piece})`);
  const shopDir = path.join(outDir, shop.id);
  await mkdir(shopDir, { recursive: true });
  const steps = [];

  // 1. Base design from the brief.
  const base = await client.generate({
    prompt: shop.base.prompt,
    size: shop.base.size,
    quality,
    seed: shop.seed
  });
  let current = await download(base.url);
  steps.push({
    label: 'First design',
    instruction: shop.base.prompt,
    ...(await save(shopDir, '00-base', current)),
    seed: base.seed,
    resolution: base.resolution
  });
  console.log(`  ✓ base ${base.resolution}`);

  // 2. Chain of precise edits, each one applied to the previous result.
  for (const [i, edit] of shop.edits.entries()) {
    const result = await client.preciseEdit({ image: current, instruction: edit.instruction });
    current = await download(result.url);
    steps.push({
      label: edit.label,
      instruction: edit.instruction,
      ...(await save(shopDir, `${String(i + 1).padStart(2, '0')}-edit`, current)),
      resolution: result.resolution
    });
    console.log(`  ✓ edit ${i + 1}: ${edit.label}`);
  }

  // 3. Social formats from the final design.
  const formats = [];
  if (!skipFormats) {
    for (const format of shop.formats) {
      const result = await client.reframe({
        image: current,
        size: format.size,
        quality,
        instruction: `Recompose this exact design for a ${format.label.toLowerCase()} frame. Keep every word, price, colour and lettering style exactly as it is; extend the background to fill the new shape.`
      });
      const file = await download(result.url);
      formats.push({
        id: format.id,
        label: format.label,
        size: format.size,
        ...(await save(shopDir, `format-${format.id}`, file))
      });
      console.log(`  ✓ format ${format.label} ${format.size}`);
    }
  }

  manifest.shops[shop.id] = {
    name: shop.name,
    kind: shop.kind,
    piece: shop.piece,
    steps,
    formats,
    // A shop only shows on the site once someone has checked its images.
    // Re-runs keep the previous decision; new shops start hidden.
    approved: manifest.shops[shop.id]?.approved ?? false
  };
  manifest.model = client.model;
  manifest.quality = quality;
  manifest.generatedAt = new Date().toISOString();
  // Write after every shop so a failure late in the run keeps earlier results.
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}

console.log(`\nDone. Manifest written to public/generated/manifest.json`);
