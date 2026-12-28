// Makes the smaller sizes of each photo in public/images. A new JPG or PNG also
// gets a .webp copy; delete the original afterwards, the site never loads it.
import { readdirSync, statSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import sharp from "sharp";

const publicImagesDir = resolve(process.cwd(), "public/images");
const VARIANT_WIDTHS = [
  { suffix: "-thumb", width: 320, quality: 76 },
  // Same limits as photoSrcSet in src/data/gallery.ts.
  { suffix: "-640", width: 640, quality: 78, minSourceWidth: 641 },
  { suffix: "-1080", width: 1080, quality: 80, minSourceWidth: 1101 },
];
const VARIANT_REGEX = /-(thumb|640|1080)\.webp$/i;
const SOURCE_FOLDERS = ["hero", "rooms", "food", "common-areas", "city", "impressions"];

function collectSourceImages(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...collectSourceImages(fullPath));
      continue;
    }
    const ext = extname(entry).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) continue;
    if (VARIANT_REGEX.test(entry)) continue;
    results.push(fullPath);
  }
  return results;
}

async function optimizeGalleryImages() {
  const sources = SOURCE_FOLDERS.flatMap((folder) =>
    collectSourceImages(join(publicImagesDir, folder)),
  );

  for (const sourcePath of sources) {
    const ext = extname(sourcePath);
    const stem = basename(sourcePath, ext);
    const folder = dirname(sourcePath);

    const { autoOrient } = await sharp(sourcePath).metadata();
    for (const variant of VARIANT_WIDTHS) {
      if (autoOrient.width < (variant.minSourceWidth ?? 0)) continue;
      const targetPath = join(folder, `${stem}${variant.suffix}.webp`);
      await sharp(sourcePath)
        .rotate()
        .resize({ width: variant.width, withoutEnlargement: true })
        .webp({ quality: variant.quality, effort: 5 })
        .toFile(targetPath);
    }

    if (ext.toLowerCase() !== ".webp") {
      const webpPath = join(folder, `${stem}.webp`);
      await sharp(sourcePath)
        .rotate()
        .resize({ width: 1920, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toFile(webpPath);
    }

    console.log(`Optimized ${stem}`);
  }
}

await optimizeGalleryImages();
