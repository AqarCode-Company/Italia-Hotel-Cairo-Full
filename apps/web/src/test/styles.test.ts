import { readdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sourceRoot = resolve(process.cwd(), "src");
const stylesheet = readFileSync(resolve(sourceRoot, "styles.css"), "utf8");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = `${directory}/${name}`;
    return statSync(path).isDirectory() ? sourceFiles(path) : path.endsWith(".tsx") ? [path] : [];
  });
}

describe("Tailwind source guard", () => {
  it("keeps global CSS to tokens, base rules, and required theme transitions", () => {
    const css = stylesheet.replace(/\/\*[\s\S]*?\*\//g, "");
    const classSelectors = [...css.matchAll(/(?<![-\w])\.([A-Za-z_][\w-]*)/g)].map(
      (match) => match[1],
    );
    const outsideThemeSwitch = css.replace(/\.theme-switching[^{}]*\{[^}]*\}/gs, "");

    expect(stylesheet.split(/\r?\n/).length).toBeLessThanOrEqual(200);
    expect(new Set(classSelectors)).toEqual(new Set(["theme-switching"]));
    expect(outsideThemeSwitch).not.toContain("!important");
    expect(css).not.toContain("@apply");
  });

  it("avoids styles and obsolete utilities that bypass Tailwind", () => {
    const forbidden = [/style=\{\{/, /bg-gradient-to-/, /\[var\(--/, /className=\{`/];
    const violations = sourceFiles(sourceRoot).flatMap((path) => {
      const source = readFileSync(path, "utf8");
      return forbidden
        .filter((pattern) => pattern.test(source))
        .map((pattern) => `${path}: ${pattern}`);
    });

    expect(violations).toEqual([]);
  });

  it("keeps every page on the shared shapes described in docs/design.md", () => {
    const rules: [RegExp, string][] = [
      [/rounded-(b-|t-)?3xl|rounded-\[[\d.]+rem\]/, "cards and photos: rounded-2xl"],
      [/text-\[(\d|0\.)[\d.]*(px|rem)\]/, "smallest text: text-xs"],
      [/text-(muted-)?foreground\/\d/, "faded text fails contrast: text-muted-foreground"],
      [/focus-visible:outline-none/, "focus-visible:outline-hidden with ring-2"],
      [/(?<!drop-)shadow-(md|lg|xl|2xl)\b/, "shadow-soft, shadow-lift or shadow-gold"],
    ];
    const buttonShape = /(?<![\w-])(rounded-full|h-9|h-10|h-11|h-12|min-h-11|min-h-12)(?![\w-])/;
    const violations = sourceFiles(sourceRoot)
      .filter((path) => !path.includes("/components/ui/") && !path.includes("/test/"))
      .flatMap((path) => {
        const source = readFileSync(path, "utf8");
        const found = rules.filter(([pattern]) => pattern.test(source)).map(([, fix]) => fix);
        for (const [tag] of source.matchAll(/<Button\b(?:[^<>]|=>)*>/g)) {
          const classes = /className="([^"]*)"/.exec(tag)?.[1] ?? "";
          if (!tag.includes('size="icon"') && buttonShape.test(classes)) {
            found.push("button height and shape come from its size prop");
          }
        }
        return found.map((fix) => `${path}: ${fix}`);
      });

    expect(violations).toEqual([]);
  });
});
