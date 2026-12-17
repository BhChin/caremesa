/*
 * A contact sheet of frames: node scripts/handmade-sheet.mjs <out.jpg> <columns> <tile-width> <file>...
 */
import sharp from "sharp";
const [out, cols, tw, ...files] = process.argv.slice(2);
const C = Number(cols), W = Number(tw), GAP = 8;
const imgs = await Promise.all(files.map((f) => sharp(f).resize({ width: W }).toBuffer({ resolveWithObject: true })));
const h = Math.max(...imgs.map((i) => i.info.height));
const rows = Math.ceil(imgs.length / C);
await sharp({ create: { width: C * W + (C + 1) * GAP, height: rows * h + (rows + 1) * GAP, channels: 3, background: "#ffffff" } })
  .composite(imgs.map((im, i) => ({ input: im.data, left: GAP + (i % C) * (W + GAP), top: GAP + Math.floor(i / C) * (h + GAP) })))
  .jpeg({ quality: 82 })
  .toFile(out);
console.log(out);
