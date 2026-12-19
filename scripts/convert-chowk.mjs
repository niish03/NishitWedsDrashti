import sharp from 'sharp';

const jobs = [
  ['public/scenes/rajwadi-chowk-mobile.png', 'public/scenes/rajwadi-chowk-mobile.webp', 900],
  ['public/scenes/rajwadi-chowk-desktop.png', 'public/scenes/rajwadi-chowk-desktop.webp', 1920],
];

for (const [src, out, width] of jobs) {
  const info = await sharp(src).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
  console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`);
}
