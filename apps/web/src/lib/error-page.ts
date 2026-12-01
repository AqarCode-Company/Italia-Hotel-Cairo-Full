import { getT } from "@/i18n";

export function renderErrorPage(): string {
  const en = getT("en", "notfound");
  const ar = getT("ar", "notfound");
  const a11yAr = getT("ar", "a11y");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
      .lang { margin: 1.5rem 0 0; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6b7280; }
      .links { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; margin-top: 0.5rem; }
      .links a { color: #111; text-decoration: underline; text-underline-offset: 0.2em; padding: 0.5rem; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>${en("error.title")}</h1>
      <p>${en("error.body")}</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">${en("error.retry")}</button>
        <a class="secondary" href="/">${en("error.home")}</a>
      </div>
      <p class="lang">English</p>
      <nav class="links" aria-label="English links">
        <a href="/">${en("home")}</a>
        <a href="/rooms">${en("rooms")}</a>
        <a href="/contact">${en("contact")}</a>
      </nav>
      <p class="lang" lang="ar" dir="rtl">${a11yAr("languageNameArabic")}</p>
      <nav class="links" aria-label="${a11yAr("arabicLinks")}" lang="ar" dir="rtl">
        <a href="/">${ar("home")}</a>
        <a href="/rooms">${ar("rooms")}</a>
        <a href="/contact">${ar("contact")}</a>
      </nav>
    </div>
  </body>
</html>`;
}
