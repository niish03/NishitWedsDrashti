// One-off: chroma-key the painted cloud PNGs into transparent webps.
// Usage: node scripts/key-clouds.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scenes = path.join(root, 'public', 'scenes');

const jobs = [
  { src: 'cloud-painted-a.png', out: 'cloud-a.webp', width: 1200 },
  { src: 'cloud-painted-b.png', out: 'cloud-b.webp', width: 1400 },
];

function sampleKey(data, w, h) {
  // Average a few corner patches to estimate the screen colour.
  let r = 0, g = 0, b = 0, n = 0;
  const patch = 12;
  for (const [cx, cy] of [[0, 0], [w - patch, 0], [0, h - patch], [w - patch, h - patch]]) {
    for (let y = cy; y < cy + patch; y++) {
      for (let x = cx; x < cx + patch; x++) {
        const i = (y * w + x) * 4;
        if (data[i + 1] - Math.max(data[i], data[i + 2]) < 100) continue;
        r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
      }
    }
  }
  return n ? [r / n, g / n, b / n] : [0, 255, 0];
}

async function key({ src, out, width }) {
  const { data, info } = await sharp(path.join(scenes, src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const [kr, kg, kb] = sampleKey(data, w, h);
  const keyDom = kg - Math.max(kr, kb);
  const lo = 10;
  const hi = keyDom * 0.82;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i], g = data[i + 1], b = data[i + 2];
    const dom = g - Math.max(r, b);
    let a = 1 - Math.min(1, Math.max(0, (dom - lo) / (hi - lo)));

    if (a <= 0.02) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
      continue;
    }
    if (a < 1) {
      // Un-premultiply the green screen out of the mixed edge colour.
      r = (r - (1 - a) * kr) / a;
      g = (g - (1 - a) * kg) / a;
      b = (b - (1 - a) * kb) / a;
    }
    // Despill: green never exceeds the brighter of red/blue in these clouds.
    g = Math.min(g, Math.max(r, b));
    data[i] = Math.max(0, Math.min(255, Math.round(r)));
    data[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
    data[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
    data[i + 3] = Math.round(a * 255);
  }

  const keyed = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toBuffer();
  const trimmed = await sharp(keyed).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  const finalW = Math.min(width, trimmed.info.width);
  const res = await sharp(trimmed.data)
    .resize({ width: finalW })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(path.join(scenes, out));
  console.log(`${out}: ${res.width}x${res.height}, ${(res.size / 1024).toFixed(0)} KB (key ${kr.toFixed(0)},${kg.toFixed(0)},${kb.toFixed(0)})`);
}

for (const job of jobs) await key(job);
