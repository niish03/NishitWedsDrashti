import sharp from 'sharp';
import { unlink } from 'node:fs/promises';

const jobs = [
  ['public/scenes/chowk-named-mobile.png', 'public/scenes/rajwadi-chowk-mobile.webp'],
  ['public/scenes/chowk-named-desktop.png', 'public/scenes/rajwadi-chowk-desktop.webp'],
];

for (const [src, out] of jobs) {
  const info = await sharp(src).webp({ quality: 82, effort: 6 }).toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${(info.size / 1024).toFixed(0)}KB`);
  await unlink(src);
}
