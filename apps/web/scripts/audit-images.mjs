import { readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import sharp from "sharp";

const publicImagesDir = resolve(process.cwd(), "public/images");

function collectWebps(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectWebps(fullPath));
    } else if (/-(640|1080|1920)\.webp$/i.test(entry)) {
      results.push(fullPath);
    }
  }
  return results;
}

const files = collectWebps(publicImagesDir);
const byBase = new Map();

for (const file of files) {
  const meta = await sharp(file).metadata();
  const rel = relative(publicImagesDir, file).replace(/\\/g, "/");
  const match = rel.match(/^(.*)-(640|1080|1920)\.webp$/);
  if (!match) continue;
  const [, stem, target] = match;
  if (!byBase.has(stem)) byBase.set(stem, {});
  byBase.get(stem)[target] = { width: meta.width, height: meta.height };
}

for (const [stem, variants] of byBase.entries()) {
  const w640 = variants["640"]?.width ?? 0;
  const w1080 = variants["1080"]?.width ?? 0;
  const w1920 = variants["1920"]?.width ?? 0;
  console.log(`${stem}: 640->${w640}px, 1080->${w1080}px, 1920->${w1920}px`);
}
