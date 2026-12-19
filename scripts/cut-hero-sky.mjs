// Cuts out the contiguous open sky from the Rajwadi Chowk hero images
// so the Date Reveal sky/clouds can be seen directly through the open courtyard sky
// during the scroll-zoom transition.
// Usage: node scripts/cut-hero-sky.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenes = path.join(root, 'public', 'scenes');

const jobs = [
  {
    src: 'rajwadi-chowk-desktop.webp',
    out: 'rajwadi-chowk-desktop-cutout.webp',
    // Seed point right in the open sky at the top center
    seedXFrac: 0.48,
    seedY: 4,
    // Sky sits strictly above yFracMax
    yFracMax: 0.30,
    // Color similarity threshold to neighbor & sky brightness floor
    stepDist: 22,
    minLum: 175,
  },
  {
    src: 'rajwadi-chowk-mobile.webp',
    out: 'rajwadi-chowk-mobile-cutout.webp',
    seedXFrac: 0.50,
    seedY: 4,
    yFracMax: 0.34,
    stepDist: 24,
    minLum: 165,
  },
];

async function cutSky({ src, out, seedXFrac, seedY, yFracMax, stepDist, minLum }) {
  const { data, info } = await sharp(path.join(scenes, src))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const maxY = Math.floor(h * yFracMax);
  const visited = new Uint8Array(w * h);
  const skyMask = new Uint8Array(w * h); // 1 = sky

  const idx = (x, y) => (y * w + x) * 4;
  const lum = (i) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

  // Start BFS from a horizontal band of seeds near the top center
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const sx = Math.floor(w * seedXFrac);
  for (let dx = -20; dx <= 20; dx++) {
    const x = sx + dx;
    if (x < 0 || x >= w) continue;
    const p = seedY * w + x;
    if (!visited[p]) {
      visited[p] = 1;
      skyMask[p] = 1;
      queue[tail++] = p;
    }
  }

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    const pi = p * 4;
    const pr = data[pi];
    const pg = data[pi + 1];
    const pb = data[pi + 2];

    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= w || ny < 0 || ny >= maxY) continue;
      const np = ny * w + nx;
      if (visited[np]) continue;

      const ni = np * 4;
      const nr = data[ni];
      const ng = data[ni + 1];
      const nb = data[ni + 2];

      // Check luminance floor and color continuity
      if (lum(ni) < minLum) continue;
      const dr = nr - pr;
      const dg = ng - pg;
      const db = nb - pb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist > stepDist) continue;

      // Reject strongly saturated marigold/garland pixels (high R, low B)
      if (nr - nb > 95 && ng < 185) continue;

      visited[np] = 1;
      skyMask[np] = 1;
      queue[tail++] = np;
    }
  }

  // Dilate skyMask by 1px to eat any 1px bright fringe along the parapet
  const dilated = new Uint8Array(skyMask);
  for (let y = 1; y < maxY - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const p = y * w + x;
      if (skyMask[p]) continue;
      if (skyMask[p - 1] || skyMask[p + 1] || skyMask[p - w] || skyMask[p + w]) {
        const i = p * 4;
        if (lum(i) > minLum - 25) dilated[p] = 1;
      }
    }
  }

  // Create a 1-channel alpha mask (255 = opaque haveli, 0 = transparent sky)
  // and apply a subtle 2-pass 3x3 box blur in JS for clean anti-aliased edges.
  let alpha = new Uint8Array(w * h);
  for (let p = 0; p < w * h; p++) {
    alpha[p] = dilated[p] ? 0 : 255;
  }

  for (let pass = 0; pass < 2; pass++) {
    const next = new Uint8Array(alpha);
    for (let y = 1; y < maxY + 2 && y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const sum =
          alpha[p - w - 1] + alpha[p - w] + alpha[p - w + 1] +
          alpha[p - 1]     + alpha[p]     + alpha[p + 1] +
          alpha[p + w - 1] + alpha[p + w] + alpha[p + w + 1];
        next[p] = Math.round(sum / 9);
      }
    }
    alpha = next;
  }

  for (let p = 0; p < w * h; p++) {
    const a = alpha[p];
    const i = p * 4;
    if (a < 8) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
    } else {
      data[i + 3] = a;
    }
  }

  const res = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 92, effort: 5 })
    .toFile(path.join(scenes, out));

  let skyPixels = 0;
  for (let p = 0; p < w * h; p++) if (dilated[p]) skyPixels++;
  console.log(
    `${out}: ${res.width}x${res.height}, ${(res.size / 1024).toFixed(0)} KB, sky=${((skyPixels / (w * h)) * 100).toFixed(1)}%`,
  );
}

for (const job of jobs) await cutSky(job);
