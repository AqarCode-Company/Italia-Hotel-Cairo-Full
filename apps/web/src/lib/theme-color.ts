export type ThemeName = "light" | "dark";

/** Browser chrome color; must match the `--background` token of each theme. */
export const THEME_COLOR: Record<ThemeName, string> = {
  light: "#FCF8F0",
  dark: "#04130F",
};

/**
 * Keep every `meta[name="theme-color"]` on the resolved palette so a manual
 * toggle wins over the server-rendered `prefers-color-scheme` defaults.
 */
export function applyThemeColor(theme: ThemeName) {
  const content = THEME_COLOR[theme];
  const metas = document.head.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  for (const meta of metas) {
    meta.removeAttribute("media");
    meta.content = content;
  }
}
