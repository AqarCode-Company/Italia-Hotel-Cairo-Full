/**
 * The site's shared card, photo and label styles. Every page builds on these,
 * so radius, border and shadow stay the same from one page to the next.
 */
export const surface = "rounded-2xl border border-border bg-card text-card-foreground shadow-soft";

/** Only for cards that react as a whole, such as room cards. */
export const surfaceHover = "transition-all duration-300 hover:-translate-y-1 hover:shadow-lift";

export const photoSurface = "relative overflow-hidden rounded-2xl bg-muted shadow-soft";

export const eyebrow =
  "text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal";
