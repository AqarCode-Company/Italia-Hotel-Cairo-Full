#!/usr/bin/env node
// Opens pages of the public site in every locale x theme x width, saves
// screenshots, and reports faults a machine can see.
// Usage: node check-ui.cjs <base-url> <output-dir> [path ...]
const fs = require("node:fs");
const path = require("node:path");

let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error(
    "Playwright is not available. Install it outside the repository, then retry.",
  );
  process.exit(2);
}

const [base, out, ...given] = process.argv.slice(2);
if (!base || !out) {
  console.error("Usage: node check-ui.cjs <base-url> <output-dir> [path ...]");
  process.exit(2);
}
const paths = given.length
  ? given
  : ["/", "/rooms", "/booking", "/faq", "/contact", "/login"];
const widths = {
  mobile: { width: 360, height: 800 },
  desktop: { width: 1440, height: 900 },
};

// Runs in the page.
function inspect(locale) {
  const faults = [];
  const root = document.documentElement;
  const dir = locale === "ar" ? "rtl" : "ltr";
  if (root.lang !== locale) faults.push(`lang is "${root.lang}"`);
  if (getComputedStyle(root).direction !== dir)
    faults.push(`direction is not ${dir}`);
  // Visit both edges: in RTL the overflow extends to negative scroll offsets.
  // "instant" because the site may set smooth scrolling.
  let reach = 0;
  for (const left of [1e5, -1e5]) {
    window.scrollTo({ left, behavior: "instant" });
    reach = Math.max(reach, Math.abs(window.scrollX));
  }
  window.scrollTo({ left: 0, behavior: "instant" });
  if (reach > 1) faults.push(`page scrolls sideways by ${Math.round(reach)}px`);
  // A missing translation renders as its own key: "items.airport.q" or
  // "booking:form.title". One-word keys ("title") look like text, so read the
  // screenshots for those.
  const lines = document.body.innerText.split("\n");
  const labels = [...document.querySelectorAll("[aria-label]")].map(
    (el) => el.ariaLabel,
  );
  const isKey = (text) =>
    /^([a-z][\w-]*:)?[a-z][\w-]*(\.[\w-]+)+$/i.test(text) &&
    !/\.(com|net|org|eg)$/i.test(text);
  const keys = [...lines, ...labels].map((text) => text.trim()).filter(isKey);
  if (keys.length)
    faults.push(
      `untranslated keys: ${[...new Set(keys)].slice(0, 5).join(", ")}`,
    );
  // Controls cut off by the screen edge do not make the page scroll when an
  // ancestor clips them. Skip carousels, where being cut off is expected.
  for (const el of document.querySelectorAll(
    "a[href], button, input, select, textarea",
  )) {
    const box = el.getBoundingClientRect();
    const seen =
      box.width > 1 && box.height > 1 && box.right > 0 && box.left < innerWidth;
    if (!seen || (box.left >= -1 && box.right <= innerWidth + 1)) continue;
    if (
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      continue;
    let parent = el.parentElement;
    while (
      parent &&
      !["auto", "scroll", "hidden"].includes(getComputedStyle(parent).overflowX)
    ) {
      parent = parent.parentElement;
    }
    if (parent && parent !== document.body && parent !== root) continue;
    const name =
      el.getAttribute("aria-label") ||
      el.innerText.trim().slice(0, 40) ||
      el.tagName;
    faults.push(`control cut off by the screen edge: "${name}"`);
  }
  for (const img of document.images) {
    if (img.complete && img.naturalWidth === 0)
      faults.push(`broken image ${img.currentSrc || img.src}`);
  }
  // Text contrast, WCAG AA. Text over a photo or drawing is skipped: judge it by eye.
  const canvas = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  const rgba = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, under) =>
    [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
  const light = (color) => {
    const [r, g, b] = color.map((v) =>
      (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  for (const el of document.querySelectorAll("body *")) {
    const text = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.data.trim())
      .join(" ")
      .trim();
    if (!text || el.closest("[disabled], [aria-disabled=true], .sr-only"))
      continue;
    if (
      !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    )
      continue;
    const layers = [];
    let photo = false;
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none") photo = true;
      // A photo or drawn shape placed behind the text, such as the header notch.
      const box = el.getBoundingClientRect();
      const behind = (other) => {
        const area = other.getBoundingClientRect();
        const painted =
          other.matches("img, svg") || other.querySelector("img, svg");
        const crosses =
          area.bottom > box.top &&
          area.top < box.bottom &&
          area.left < box.right &&
          area.right > box.left;
        return other !== node && painted && crosses;
      };
      if ([...(node.parentElement?.children ?? [])].some(behind)) photo = true;
      const colour = rgba(style.backgroundColor);
      if (colour[3] > 0) layers.push(colour);
      if (colour[3] === 1) break;
    }
    if (photo) continue;
    const back = layers
      .reverse()
      .reduce((under, layer) => over(layer, under), [255, 255, 255]);
    const style = getComputedStyle(el);
    const pair = [light(over(rgba(style.color), back)), light(back)].sort(
      (a, b) => b - a,
    );
    const ratio = (pair[0] + 0.05) / (pair[1] + 0.05);
    const size = parseFloat(style.fontSize);
    const need =
      size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
        ? 3
        : 4.5;
    if (ratio < need)
      faults.push(
        `contrast ${ratio.toFixed(1)}, needs ${need}: "${text.slice(0, 40)}"`,
      );
  }
  return faults;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const jobs = [];
  for (const locale of ["ar", "en"])
    for (const theme of ["light", "dark"])
      for (const size of Object.keys(widths))
        jobs.push({ locale, theme, size });

  const found = new Map(); // fault -> where it was seen
  let shots = 0;
  const work = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { locale, theme, size } = job;
      const context = await browser.newContext({
        viewport: widths[size],
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      let errors = [];
      page.on("pageerror", (error) =>
        errors.push(`script error: ${error.message.split("\n")[0]}`),
      );
      for (const route of paths) {
        errors = [];
        const label = `${locale}-${theme}-${size} ${route}`;
        let faults;
        try {
          const url = new URL(route, base);
          url.searchParams.set("lang", locale);
          const response = await page.goto(url.href, {
            waitUntil: "load",
            timeout: 30000,
          });
          await page.waitForTimeout(800); // hydration and font swap
          faults = await page.evaluate(inspect, locale);
          if (!response || response.status() >= 400)
            faults.push(`HTTP ${response?.status()}`);
          const name =
            route.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "home";
          await page.screenshot({
            path: path.join(out, `${name}-${locale}-${theme}-${size}.png`),
          });
          shots++;
        } catch (error) {
          faults = [error.message.split("\n")[0]];
        }
        faults.push(...errors);
        for (const fault of faults)
          found.set(fault, [...(found.get(fault) ?? []), label]);
      }
      await context.close();
    }
  };
  await Promise.all([work(), work(), work()]);
  await browser.close();
  for (const [fault, where] of found) {
    const more = where.length > 6 ? ` ... (${where.length} in all)` : "";
    console.log(`FAULT ${fault}\n  at ${where.slice(0, 6).join("; ")}${more}`);
  }
  console.log(
    `${shots} screenshots in ${out}, ${found.size} distinct fault(s)`,
  );
  process.exit(found.size ? 1 : 0);
})();
