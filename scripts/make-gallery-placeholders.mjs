import { mkdirSync, writeFileSync } from 'node:fs';

const palettes = [
  ['#5C0A1B', '#D4AF37'],
  ['#0F5257', '#F6E6B4'],
  ['#38040E', '#E09F3E'],
  ['#E09F3E', '#5C0A1B'],
  ['#5C0A1B', '#F6E6B4'],
  ['#0F5257', '#D4AF37'],
  ['#38040E', '#F6E6B4'],
  ['#D4AF37', '#38040E'],
  ['#5C0A1B', '#E09F3E'],
];
const sizes = { tall: [600, 860], mid: [600, 700], short: [600, 520] };
const heights = ['tall', 'short', 'mid', 'short', 'tall', 'mid', 'mid', 'tall', 'short'];

mkdirSync('public/gallery', { recursive: true });
palettes.forEach(([bg, fg], i) => {
  const [w, h] = sizes[heights[i]];
  const cx = w / 2;
  const cy = h / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
<defs>
<radialGradient id="g" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="${fg}" stop-opacity=".35"/><stop offset="1" stop-color="${bg}"/></radialGradient>
<pattern id="d" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.8" fill="${fg}" opacity=".35"/><circle cx="18" cy="18" r="1.3" fill="${fg}" opacity=".25"/></pattern>
</defs>
<rect width="${w}" height="${h}" fill="${bg}"/><rect width="${w}" height="${h}" fill="url(#g)"/><rect width="${w}" height="${h}" fill="url(#d)"/>
<path d="M${cx - 120} ${cy + 110} V${cy - 30} Q${cx - 120} ${cy - 150} ${cx} ${cy - 190} Q${cx + 120} ${cy - 150} ${cx + 120} ${cy - 30} V${cy + 110} Z" fill="none" stroke="${fg}" stroke-width="3" opacity=".8"/>
<circle cx="${cx}" cy="${cy - 20}" r="34" fill="none" stroke="${fg}" stroke-width="2" opacity=".7"/>
<path d="M${cx - 60} ${cy + 80} Q${cx} ${cy + 20} ${cx + 60} ${cy + 80}" fill="none" stroke="${fg}" stroke-width="2" opacity=".7"/>
<text x="${cx}" y="${h - 40}" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${fg}" opacity=".85" letter-spacing="4">PHOTO ${i + 1}</text>
</svg>`;
  writeFileSync(`public/gallery/${i + 1}.svg`, svg);
});
console.log('done');
