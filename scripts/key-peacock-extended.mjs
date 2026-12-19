// Chroma-key the extended-legs peacock bridge PNG into a transparent webp.
// Usage: node scripts/key-peacock-extended.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcPath = 'C:\\Users\\PATEN174\\.cursor\\projects\\c-Users-PATEN174-Documents-test\\assets\\peacock-bridge-extended-raw.png';
const outPath = path.join(root, 'public', 'scenes', 'peacock-bridge-extended.webp');

function sampleKey(data, w, h) {
  let r = 0, g = 0, b = 0, n = 0;
  const patch = 16;
  for (const [cx, cy] of [[0, 0], [w - patch, 0], [0, h - patch], [w - patch, h - patch]]) {
    for (let y = cy; y < cy + patch; y++) {
      for (let x = cx; x < cx + patch; x++) {
        const i = (y * w + x) * 4;
        if (data[i + 1] - Math.max(data[i], data[i + 2]) < 150) continue;
        r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
      }
    }
  }
  return n ? [r / n, g / n, b / n] : [0, 255, 0];
}

const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const [kr, kg, kb] = sampleKey(data, w, h);
const keyDom = kg - Math.max(kr, kb);
const fgMax = 60;
const bgMin = keyDom * 0.9;
const R = 6;
const orig = Buffer.from(data);
const dom = (i) => orig[i + 1] - Math.max(orig[i], orig[i + 2]);

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const d = dom(i);
    if (d <= fgMax) continue;
    if (d >= bgMin) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
      continue;
    }
    let best = -1, bestDist = Infinity;
    for (let dy = -R; dy <= R; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= h) continue;
      for (let dx = -R; dx <= R; dx++) {
        const xx = x + dx;
        if (xx < 0 || xx >= w) continue;
        const dist = dx * dx + dy * dy;
        if (dist >= bestDist) continue;
        const j = (yy * w + xx) * 4;
        if (dom(j) <= fgMax) { best = j; bestDist = dist; }
      }
    }
    let a = 0;
    let fr = 0, fg = 0, fb = 0;
    if (best >= 0) {
      fr = orig[best]; fg = orig[best + 1]; fb = orig[best + 2];
      const vr = fr - kr, vg = fg - kg, vb = fb - kb;
      const len2 = vr * vr + vg * vg + vb * vb || 1;
      a = ((orig[i] - kr) * vr + (orig[i + 1] - kg) * vg + (orig[i + 2] - kb) * vb) / len2;
      a = Math.max(0, Math.min(1, a));
    }
    if (a <= 0.08) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
      continue;
    }
    data[i] = fr;
    data[i + 1] = fg;
    data[i + 2] = fb;
    data[i + 3] = Math.round(a * 255);
  }
}

// Wood despill next to green screen
const near = 3;
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!data[i + 3]) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r < 0.7 * g || b > 0.6 * g || g <= 0.85 * r) continue;
    let touches = false;
    for (let dy = -near; dy <= near && !touches; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= h) continue;
      for (let dx = -near; dx <= near; dx++) {
        const xx = x + dx;
        if (xx >= 0 && xx < w && dom((yy * w + xx) * 4) > fgMax) { touches = true; break; }
      }
    }
    if (touches) data[i + 1] = Math.round(0.85 * r);
  }
}

const keyed = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
const trimmed = await sharp(keyed).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
const res = await sharp(trimmed.data)
  .resize({ width: Math.min(1000, trimmed.info.width) })
  .webp({ quality: 84, alphaQuality: 92, effort: 5 })
  .toFile(outPath);

console.log(`peacock-bridge-extended.webp: ${res.width}x${res.height}, ${(res.size / 1024).toFixed(0)} KB`);
