/**
 * 读取 public/logo.png，将浅色背景转为透明，写到 src/assets/logo-hero.png
 * - 任一路明度明显偏低 → 视为主体，绝不抠掉（避免把脸/高光当白底）
 * - 仅对「整片都很淡、偏灰/白」的像素做去底 + 柔边
 * - 3×3 alpha 中值，减轻盐点，避免 5×5 把细线/五官吃掉
 */
import { access, constants, copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const publicDir = join(root, "public");
const assetsDir = join(root, "src", "assets");
const input = join(publicDir, "logo.png");
const output = join(assetsDir, "logo-hero.png");
const backup = join(publicDir, "logo.original.png");

const T = 245;
const FEATHER = 32;

function saturation(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0) return 0;
  return (max - min) / max;
}

/**
 * 是否像整片白/浅灰底（不是黄脸/深色描边等）
 * 任一路 < 200：一定有足够颜色，不当纯底
 */
function isLikelyFigurePixel(r, g, b) {
  const minC = Math.min(r, g, b);
  if (minC < 200) return true;
  const sat = saturation(r, g, b);
  if (sat > 0.08) return true;
  return false;
}

try {
  await access(backup, constants.F_OK);
} catch {
  await copyFile(input, backup);
  console.log("Backup:", backup);
}

const { data, info } = await sharp(input)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const w = info.width;
const h = info.height;
const n = w * h;

function idx(x, y) {
  return (y * w + x) * 4;
}

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = idx(x, y);
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a === 0) continue;
    if (isLikelyFigurePixel(r, g, b)) continue;

    const lum = (r + g + b) / 3;

    if (lum >= T) {
      data[i + 3] = 0;
    } else if (lum > T - FEATHER) {
      const t = (T - lum) / FEATHER;
      const s = t * t;
      data[i + 3] = Math.round(a * s);
    }
  }
}

const alphaIn = new Uint8Array(n);
const alphaOut = new Uint8Array(n);
for (let i = 0; i < n; i++) {
  alphaIn[i] = data[i * 4 + 3];
}
const tmp = new Uint8Array(9);
for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    let k = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx;
        const yy = y + dy;
        tmp[k++] =
          xx >= 0 && xx < w && yy >= 0 && yy < h
            ? alphaIn[yy * w + xx]
            : 0;
      }
    }
    tmp.sort((u, v) => u - v);
    alphaOut[y * w + x] = tmp[4];
  }
}
for (let i = 0; i < n; i++) {
  data[i * 4 + 3] = alphaOut[i];
}

await mkdir(assetsDir, { recursive: true });
await sharp(data, {
  raw: { width: w, height: h, channels: 4 },
})
  .png({ compressionLevel: 9, effort: 10 })
  .toFile(output);

console.log("OK:", output, `(${w}×${h})`);
