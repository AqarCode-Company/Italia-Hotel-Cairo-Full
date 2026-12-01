import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, RotateCcw, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteCopy } from "../site-context";

export function BookingConfirmation({
  checkIn,
  checkOut,
  guests,
  roomName,
  onReset,
}: {
  checkIn: string;
  checkOut: string;
  guests: number;
  roomName: string;
  onReset: () => void;
}) {
  const { t } = useSiteCopy("booking");
  const reduceMotion = useReducedMotion() ?? false;
  const guestText =
    guests === 1
      ? t("bar.guestCount", { count: guests })
      : t("bar.guestCountPlural", { count: guests });

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-primary/25 bg-primary/5 p-6 text-center sm:p-8"
    >
      <motion.div
        initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          delay: reduceMotion ? 0 : 0.08,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-primary/15 text-primary"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-7 fill-none stroke-current"
          strokeWidth={2.4}
          aria-hidden="true"
        >
          <motion.path
            d="M5 13l4 4L19 7"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: reduceMotion ? 0 : 0.45,
              delay: reduceMotion ? 0 : 0.18,
              ease: "easeOut",
            }}
          />
        </svg>
      </motion.div>

      <h3 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
        {t("thankYou")}
      </h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
        {t("thankYouBody")}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-foreground/85">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5">
          <CalendarDays className="size-3.5 text-brand-gold" aria-hidden="true" />
          <span>
            {checkIn} → {checkOut}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5">
          <Users className="size-3.5 text-brand-gold" aria-hidden="true" />
          <span>{guestText}</span>
        </span>
        <span className="inline-flex items-center rounded-full border border-border bg-background/80 px-3 py-1.5 font-medium">
          {roomName}
        </span>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onReset}
        className="mt-6 rounded-full"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {t("submit")}
      </Button>
    </motion.div>
  );
}
