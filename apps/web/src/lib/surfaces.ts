/**
 * The site's shared card, photo and label styles. Every page builds on these,
 * so radius, border and shadow stay the same from one page to the next.
 */
export const surface = "rounded-2xl border border-border bg-card text-card-foreground shadow-soft";

/** Only for cards that react as a whole, such as room cards. */
export const surfaceHover = "transition-all duration-300 hover:-translate-y-1 hover:shadow-lift";

export const photoSurface = "relative overflow-hidden rounded-2xl bg-muted shadow-soft";

/**
 * One vertical rhythm for the whole site. Every block carries half of the gap
 * above and below it, so two neighbours always sit 64 px apart on phones and
 * 96 px from tablets up. The footer follows the same rule.
 */
export const sectionSpacing = "py-8 md:py-12";

/** One top offset for every page, so the title does not jump between pages. */
export const pageSpacing = "pt-10 pb-8 md:pt-20 md:pb-12";

export const eyebrow =
  "text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal";

/** The chosen item in a group: tabs, filters and room types. */
export const selectedPill =
  "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background";

/** Box shared by every form control, so inputs, selects and dates look the same. */
export const fieldControl =
  "w-full rounded-md border border-input bg-background text-base shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive md:text-sm";
