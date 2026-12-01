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
});
