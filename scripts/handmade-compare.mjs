/*
 * Side-by-side images for the handmade pass: pairs of screenshots, the left of each pair labelled
 * "before" (or the first label), the right "after".
 *   node scripts/handmade-compare.mjs <out.jpg> <leftLabel> <rightLabel> <left1> <right1> [<left2> <right2> ...]
 */
import sharp from "sharp";

const [out, leftLabel, rightLabel, ...files] = process.argv.slice(2);
const W = 1000; // each image's width
const GAP = 24;
const LABEL = 56;
const rows = [];
for (let i = 0; i < files.length; i += 2) {
  const [a, b] = await Promise.all([files[i], files[i + 1]].map((f) => sharp(f).resize({ width: W }).toBuffer({ resolveWithObject: true })));
  rows.push({ a, b, h: Math.max(a.info.height, b.info.height) });
}
const width = W * 2 + GAP * 3;
const height = rows.reduce((s, r) => s + r.h + LABEL + GAP, GAP);
const label = (text) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${LABEL}"><text x="0" y="38" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="600" fill="#064d2a">${text}</text></svg>`);
const parts = [];
let y = GAP;
for (const r of rows) {
  parts.push({ input: label(leftLabel), left: GAP, top: y }, { input: label(rightLabel), left: GAP * 2 + W, top: y });
  parts.push({ input: r.a.data, left: GAP, top: y + LABEL }, { input: r.b.data, left: GAP * 2 + W, top: y + LABEL });
  y += r.h + LABEL + GAP;
}
await sharp({ create: { width, height, channels: 3, background: "#ffffff" } }).composite(parts).jpeg({ quality: 84 }).toFile(out);
console.log(out, `${width}x${height}`);
