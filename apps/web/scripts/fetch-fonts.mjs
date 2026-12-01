import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const FONTS_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Tajawal:wght@400;500;700&display=swap";

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const fontsDir = resolve(process.cwd(), "public/fonts");
const fontsCssPath = resolve(process.cwd(), "src/fonts.css");
mkdirSync(fontsDir, { recursive: true });

const cssRes = await fetch(FONTS_CSS_URL, { headers: { "User-Agent": CHROME_UA } });
if (!cssRes.ok) throw new Error(`Failed to fetch Google Fonts CSS: ${cssRes.status}`);
const rawCss = await cssRes.text();

const urlMatches = [...rawCss.matchAll(/https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2/g)];
const uniqueUrls = [...new Set(urlMatches.map((m) => m[0]))];
console.log(`Found ${uniqueUrls.length} woff2 subsets`);

// Parse blocks to name files deterministically: family-weight-subset.woff2
let outCss = rawCss;
const blockRegex = /\/\*\s*([^*]+?)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
let index = 0;
const preloads = { ar: new Set(), en: new Set() };

outCss = "";
for (const match of rawCss.matchAll(blockRegex)) {
  const subset = match[1].trim().replace(/\s+/g, "-");
  const body = match[2];
  const family = body.match(/font-family:\s*'([^']+)'/)?.[1] ?? "font";
  const weight = body.match(/font-weight:\s*(\d+)/)?.[1] ?? "400";
  const remoteUrl = body.match(/url\((https:\/\/[^)]+\.woff2)\)/)?.[1];
  if (!remoteUrl) continue;

  // Keep only latin and arabic subsets to avoid bloating public/fonts with cyrillic/vietnamese
  if (!["latin", "arabic"].includes(subset)) continue;

  const slug = family.toLowerCase().replace(/\s+/g, "-");
  const filename = `${slug}-${weight}-${subset}.woff2`;
  const filePath = resolve(fontsDir, filename);

  const fontRes = await fetch(remoteUrl);
  if (!fontRes.ok) throw new Error(`Failed to fetch ${remoteUrl}: ${fontRes.status}`);
  const buf = Buffer.from(await fontRes.arrayBuffer());
  writeFileSync(filePath, buf);
  index++;

  if (
    subset === "arabic" &&
    ((family === "Amiri" && weight === "700") || (family === "Tajawal" && weight === "400"))
  ) {
    preloads.ar.add(`/fonts/${filename}`);
  }
  if (
    subset === "latin" &&
    ((family === "Cormorant Garamond" && weight === "600") ||
      (family === "Montserrat" && weight === "400"))
  ) {
    preloads.en.add(`/fonts/${filename}`);
  }

  const rewrittenBody = body.replace(remoteUrl, `/fonts/${filename}`);
  outCss += `/* ${subset} */\n@font-face {${rewrittenBody}}\n\n`;
}

writeFileSync(fontsCssPath, outCss, "utf8");
console.log(`Downloaded ${index} woff2 files to public/fonts`);
console.log("AR preloads:", [...preloads.ar]);
console.log("EN preloads:", [...preloads.en]);
