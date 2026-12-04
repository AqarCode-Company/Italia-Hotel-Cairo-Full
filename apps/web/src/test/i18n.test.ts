import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { resources } from "@/i18n/resources";
import { namespaces, dynamicKeyPrefixes, type Namespace } from "@/i18n/config";
import { getT } from "@/i18n";

const ROOT = path.resolve(process.cwd(), "src");

function isNamespace(value: string): value is Namespace {
  return namespaces.some((namespace) => namespace === value);
}

function flatten(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out.push(...flatten(v as Record<string, unknown>, p));
    } else {
      out.push(p);
    }
  }
  return out;
}

function flattenStrings(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      out[fullKey] = value;
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(out, flattenStrings(value as Record<string, unknown>, fullKey));
    }
  }
  return out;
}

function interpolationTokens(value: string): string[] {
  return [...value.matchAll(/{{\s*-?\s*([^}\s]+)\s*}}/g)].map((match) => match[1]!).sort();
}

function allSourceFiles(): string[] {
  const result: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "i18n") continue;
        if (full.includes(path.join("src", "test"))) continue;
        walk(full);
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        result.push(full);
      }
    }
  }
  walk(ROOT);
  return result;
}

describe("i18n guards", () => {
  it("keeps English and Arabic key sets identical per namespace", () => {
    for (const ns of namespaces) {
      const enKeys = flatten(resources.en[ns]).sort();
      const arKeys = flatten(resources.ar[ns]).sort();
      expect(arKeys).toEqual(enKeys);
      expect(enKeys).toEqual(arKeys);
    }
  });

  it("keeps interpolation variables aligned across locales", () => {
    for (const ns of namespaces) {
      const enStrings = flattenStrings(resources.en[ns]);
      const arStrings = flattenStrings(resources.ar[ns]);
      for (const key of Object.keys(enStrings)) {
        expect(interpolationTokens(arStrings[key]!)).toEqual(interpolationTokens(enStrings[key]!));
      }
    }
  });

  it("keeps the newly added rate, team, policy and FAQ keys bilingual", () => {
    for (const ns of ["rooms", "policies", "faq", "footer", "hotel"] as const) {
      expect(flatten(resources.ar[ns]).sort()).toEqual(flatten(resources.en[ns]).sort());
    }
  });

  it("has no empty values", () => {
    for (const ns of namespaces) {
      for (const lang of ["en", "ar"] as const) {
        const keys = flatten(resources[lang][ns]);
        for (const key of keys) {
          const value = getT(lang, ns)(key);
          expect(String(value).trim()).not.toBe("");
        }
      }
    }
  });

  it("has no Arabic in English and no full Latin text in Arabic (allowlist)", () => {
    const allowlist = new Set([
      "English",
      "Booking.com",
      "Google",
      "WhatsApp",
      "Wi-Fi",
      "Trip.com",
      "TripAdvisor",
      "Agoda",
      "Expedia",
      "Vercel",
      "WCAG",
    ]);
    const arabic = /[\u0600-\u06FF]/;
    for (const ns of namespaces) {
      const enArabicAllow = new Set(["العربية", "روابط عربية"]);
      const enKeys = flatten(resources.en[ns]);
      for (const key of enKeys) {
        const value = String(getT("en", ns)(key));
        if (arabic.test(value)) {
          expect(enArabicAllow.has(value.trim())).toBe(true);
        }
      }
      const arKeys = flatten(resources.ar[ns]);
      for (const key of arKeys) {
        const value = String(getT("ar", ns)(key));
        const latinOnly =
          /^[A-Za-z0-9\s.,/&:+\-–—'’()²]+$/.test(value) && /[A-Za-z]{3,}/.test(value);
        if (latinOnly) {
          expect(allowlist.has(value.trim())).toBe(true);
        }
      }
    }
  });

  it('resolves every literal t("ns:key")', () => {
    const files = allSourceFiles();
    const hookMap: Record<string, string> = {};
    for (const file of files) {
      const src = fs.readFileSync(file, "utf8");
      const aliasRegex =
        /const\s*\{\s*(?:[^}]*?)t(?::\s*(\w+))?\s*(?:,[^}]*)?\}\s*=\s*(?:useTranslation|useSiteCopy)\(\s*["'](\w+)["']/g;
      let m: RegExpExecArray | null;
      while ((m = aliasRegex.exec(src)) !== null) {
        const alias = m[1] ? m[1] : "t";
        hookMap[alias] = m[2]!;
      }
      const getTRegex = /const\s+(\w+)\s*=\s*getT\([^,]+,\s*["'](\w+)["']\)/g;
      while ((m = getTRegex.exec(src)) !== null) {
        hookMap[m[1]!] = m[2]!;
      }
      const callRegex = /\b([A-Za-z_]\w*)\(\s*["']([^"']+)["']/g;
      while ((m = callRegex.exec(src)) !== null) {
        const fn = m[1]!;
        const key = m[2]!;
        if (!(fn in hookMap)) continue;
        let ns: string;
        let k: string;
        if (key.includes(":")) {
          const idx = key.indexOf(":");
          ns = key.slice(0, idx);
          k = key.slice(idx + 1);
        } else {
          ns = hookMap[fn]!;
          k = key;
        }
        if (!isNamespace(ns)) continue;
        if (k.includes("${")) continue;
        const val = String(getT("en", ns)(k));
        if (val === k) {
          throw new Error(`missing key ${ns}:${k}`);
        }
      }
    }
    expect(true).toBe(true);
  });

  it("has no unused keys (allowing dynamic prefixes)", () => {
    const files = allSourceFiles();
    const hookMapGlobal: Record<string, string> = {};
    const usedExact = new Set<string>();
    for (const file of files) {
      const src = fs.readFileSync(file, "utf8");
      const aliasRegex =
        /const\s*\{\s*(?:[^}]*?)t(?::\s*(\w+))?\s*(?:,[^}]*)?\}\s*=\s*(?:useTranslation|useSiteCopy)\(\s*["'](\w+)["']/g;
      let m: RegExpExecArray | null;
      while ((m = aliasRegex.exec(src)) !== null) {
        const alias = m[1] ? m[1] : "t";
        hookMapGlobal[alias] = m[2]!;
      }
      const getTRegex = /const\s+(\w+)\s*=\s*getT\([^,]+,\s*["'](\w+)["']\)/g;
      while ((m = getTRegex.exec(src)) !== null) {
        hookMapGlobal[m[1]!] = m[2]!;
      }
      const callRegex = /\b([A-Za-z_]\w*)\(\s*["']([^"']+)["']/g;
      while ((m = callRegex.exec(src)) !== null) {
        const fn = m[1]!;
        const key = m[2]!;
        if (!(fn in hookMapGlobal)) continue;
        let ns: string;
        let k: string;
        if (key.includes(":")) {
          const idx = key.indexOf(":");
          ns = key.slice(0, idx);
          k = key.slice(idx + 1);
        } else {
          ns = hookMapGlobal[fn]!;
          k = key;
        }
        if (!isNamespace(ns)) continue;
        if (k.includes("${")) continue;
        usedExact.add(`${ns}:${k}`);
      }
    }
    for (const ns of namespaces) {
      const keys = flatten(resources.en[ns]);
      for (const key of keys) {
        const full = `${ns}:${key}`;
        if (usedExact.has(full)) continue;
        if (dynamicKeyPrefixes.some((p) => full.startsWith(p))) continue;
        const prefixHit = [...usedExact].some((u) => {
          const idx = u.indexOf(":");
          const uns = u.slice(0, idx);
          const uk = u.slice(idx + 1);
          return uns === ns && (key === uk || key.startsWith(uk + "."));
        });
        if (!prefixHit) {
          throw new Error(`unused key ${full}`);
        }
      }
    }
    expect(true).toBe(true);
  });

  it("has no forbidden patterns in src (excluding i18n and tests)", () => {
    const arabic = /[\u0600-\u06FF]/;
    for (const file of allSourceFiles()) {
      const src = fs.readFileSync(file, "utf8");
      const lines = src.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]!;
        expect(arabic.test(line)).toBe(false);
        expect(line.includes("locale ===")).toBe(false);
        expect(/\w+\[locale\]/.test(line)).toBe(false);
        const hasEn = /\{\s*en\s*:/.test(line);
        const hasAr = /\bar\s*:/.test(line);
        expect(hasEn && hasAr).toBe(false);
      }
    }
  });
});
