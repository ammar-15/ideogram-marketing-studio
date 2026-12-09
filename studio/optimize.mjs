// Makes web-sized WebP copies of generated PNGs so the site loads fast.
// The full-size PNGs stay in the repo as originals.
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

export async function toWeb(pngPath) {
  const out = pngPath.replace(/\.(png|jpg|webp)$/, '.web.webp');
  await sharp(pngPath).resize({ width: 1200, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  return out;
}

// Run directly: optimise everything under public/generated
if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.resolve('public/generated');
  for (const dir of await readdir(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of await readdir(path.join(root, dir.name))) {
      if (/\.(png|jpg)$/.test(f)) console.log(await toWeb(path.join(root, dir.name, f)));
    }
  }
}
