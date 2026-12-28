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
  console.error("Playwright is not available. Install it outside the repository, then retry.");
  process.exit(2);
}

const [base, out, ...given] = process.argv.slice(2);
if (!base || !out) {
  console.error("Usage: node check-ui.cjs <base-url> <output-dir> [path ...]");
  process.exit(2);
}
const paths = given.length ? given : ["/", "/rooms", "/booking", "/faq", "/contact", "/login"];
const widths = { mobile: { width: 360, height: 800 }, desktop: { width: 1440, height: 900 } };

// Runs in the page.
function inspect(locale) {
  const faults = [];
  const root = document.documentElement;
  const dir = locale === "ar" ? "rtl" : "ltr";
  if (root.lang !== locale) faults.push(`lang is "${root.lang}"`);
  if (getComputedStyle(root).direction !== dir) faults.push(`direction is not ${dir}`);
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
  const labels = [...document.querySelectorAll("[aria-label]")].map((el) => el.ariaLabel);
  const isKey = (text) =>
    /^([a-z][\w-]*:)?[a-z][\w-]*(\.[\w-]+)+$/i.test(text) && !/\.(com|net|org|eg)$/i.test(text);
  const keys = [...lines, ...labels].map((text) => text.trim()).filter(isKey);
  if (keys.length) faults.push(`untranslated keys: ${[...new Set(keys)].slice(0, 5).join(", ")}`);
  // Controls cut off by the screen edge do not make the page scroll when an
  // ancestor clips them. Skip carousels, where being cut off is expected.
  for (const el of document.querySelectorAll("a[href], button, input, select, textarea")) {
    const box = el.getBoundingClientRect();
    const seen = box.width > 1 && box.height > 1 && box.right > 0 && box.left < innerWidth;
    if (!seen || (box.left >= -1 && box.right <= innerWidth + 1)) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let parent = el.parentElement;
    while (parent && !["auto", "scroll", "hidden"].includes(getComputedStyle(parent).overflowX)) {
      parent = parent.parentElement;
    }
    if (parent && parent !== document.body && parent !== root) continue;
    const name = el.getAttribute("aria-label") || el.innerText.trim().slice(0, 40) || el.tagName;
    faults.push(`control cut off by the screen edge: "${name}"`);
  }
  for (const img of document.images) {
    if (img.complete && img.naturalWidth === 0) faults.push(`broken image ${img.currentSrc || img.src}`);
  }
  return faults;
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const jobs = [];
  for (const locale of ["ar", "en"])
    for (const theme of ["light", "dark"])
      for (const size of Object.keys(widths)) jobs.push({ locale, theme, size });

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
      page.on("pageerror", (error) => errors.push(`script error: ${error.message.split("\n")[0]}`));
      for (const route of paths) {
        errors = [];
        const label = `${locale}-${theme}-${size} ${route}`;
        let faults;
        try {
          const url = new URL(route, base);
          url.searchParams.set("lang", locale);
          const response = await page.goto(url.href, { waitUntil: "load", timeout: 30000 });
          await page.waitForTimeout(800); // hydration and font swap
          faults = await page.evaluate(inspect, locale);
          if (!response || response.status() >= 400) faults.push(`HTTP ${response?.status()}`);
          const name = route.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "home";
          await page.screenshot({ path: path.join(out, `${name}-${locale}-${theme}-${size}.png`) });
          shots++;
        } catch (error) {
          faults = [error.message.split("\n")[0]];
        }
        faults.push(...errors);
        for (const fault of faults) found.set(fault, [...(found.get(fault) ?? []), label]);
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
  console.log(`${shots} screenshots in ${out}, ${found.size} distinct fault(s)`);
  process.exit(found.size ? 1 : 0);
})();
