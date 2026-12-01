import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const fontsDir = resolve(process.cwd(), "public/fonts");
const fontsCssPath = resolve(process.cwd(), "src/fonts.css");
mkdirSync(fontsDir, { recursive: true });

// Remove amiri-400-* files (Option 4B: normal-weight display spots upgraded to font-semibold / 700)
for (const oldFile of ["amiri-400-arabic.woff2", "amiri-400-latin.woff2"]) {
  rmSync(resolve(fontsDir, oldFile), { force: true });
}

let outCss = "";

// 1. Fetch static per-weight Latin woff2 files from google-webfonts-helper
const STATIC_LATIN_FONTS = [
  { id: "montserrat", family: "Montserrat", weights: ["regular", "500", "600", "700"] },
  {
    id: "cormorant-garamond",
    family: "Cormorant Garamond",
    weights: ["regular", "500", "600", "700"],
  },
];

for (const spec of STATIC_LATIN_FONTS) {
  const res = await fetch(`https://gwfh.mranftl.com/api/fonts/${spec.id}?subsets=latin`);
  if (!res.ok) throw new Error(`Failed gwfh for ${spec.id}: ${res.status}`);
  const data = await res.json();
  for (const w of spec.weights) {
    const variant = data.variants.find((v) => v.id === w);
    if (!variant?.woff2) throw new Error(`Missing variant ${w} for ${spec.id}`);
    const weightNum = w === "regular" ? "400" : w;
    const filename = `${spec.id}-${weightNum}-latin.woff2`;
    const fileRes = await fetch(variant.woff2);
    if (!fileRes.ok) throw new Error(`Failed download ${variant.woff2}: ${fileRes.status}`);
    writeFileSync(resolve(fontsDir, filename), Buffer.from(await fileRes.arrayBuffer()));
    console.log(`Downloaded ${filename}`);
    outCss += `/* latin */\n@font-face {\n  font-family: '${spec.family}';\n  font-style: normal;\n  font-weight: ${weightNum};\n  font-display: swap;\n  src: url('/fonts/${filename}') format('woff2');\n}\n\n`;
  }
}

// 2. Fetch Arabic + Tajawal Latin subsets from Google Fonts CSS2 (Amiri 700 + Tajawal 400/500/700)
const ARABIC_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Tajawal:wght@400;500;700&display=swap";
const cssRes = await fetch(ARABIC_CSS_URL, { headers: { "User-Agent": CHROME_UA } });
if (!cssRes.ok) throw new Error(`Failed Google Fonts CSS: ${cssRes.status}`);
const rawCss = await cssRes.text();

const blockRegex = /\/\*\s*([^*]+?)\s*\*\/\s*@font-face\s*\{([^}]+)\}/g;
for (const match of rawCss.matchAll(blockRegex)) {
  const subset = match[1].trim().replace(/\s+/g, "-");
  const body = match[2];
  const family = body.match(/font-family:\s*'([^']+)'/)?.[1] ?? "font";
  const weight = body.match(/font-weight:\s*(\d+)/)?.[1] ?? "400";
  const remoteUrl = body.match(/url\((https:\/\/[^)]+\.woff2)\)/)?.[1];
  if (!remoteUrl) continue;
  if (!["latin", "arabic"].includes(subset)) continue;

  const slug = family.toLowerCase().replace(/\s+/g, "-");
  const filename = `${slug}-${weight}-${subset}.woff2`;
  const fontRes = await fetch(remoteUrl);
  if (!fontRes.ok) throw new Error(`Failed ${remoteUrl}: ${fontRes.status}`);
  writeFileSync(resolve(fontsDir, filename), Buffer.from(await fontRes.arrayBuffer()));
  console.log(`Downloaded ${filename}`);
  const rewrittenBody = body.replace(remoteUrl, `/fonts/${filename}`);
  outCss += `/* ${subset} */\n@font-face {${rewrittenBody}}\n\n`;
}

writeFileSync(fontsCssPath, outCss, "utf8");
console.log("Updated src/fonts.css");
