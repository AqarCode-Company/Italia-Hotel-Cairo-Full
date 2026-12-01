import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  level = 2,
  inverse = false,
  className = "",
}: {
  title: string;
  subtitle: string;
  eyebrow: string;
  level?: 1 | 2;
  inverse?: boolean;
  className?: string | undefined;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div className={cn("mx-auto mb-10 max-w-2xl text-center md:mb-12", className)}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-eyebrow text-brand-gold">
        {eyebrow}
      </p>
      <Heading
        className={cn(
          "font-display text-balance text-4xl font-semibold leading-tight md:text-5xl",
          inverse ? "text-secondary-foreground" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      <p
        className={cn(
          "mx-auto mt-4 max-w-prose text-pretty text-sm leading-7 md:text-base",
          inverse ? "text-secondary-foreground/75" : "text-muted-foreground",
        )}
      >
        {subtitle}
      </p>
    </div>
  );
}
