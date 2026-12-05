import { useEffect, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { CalendarDays, Copy, Hash, RotateCcw, Users } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { Locale } from "@/i18n/config";
import { useAuthSession } from "@/features/auth/session-hooks";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { requestMagicLink } from "@/lib/auth/magic-link";
import { formatDateForMessage } from "@/lib/booking-dates";
import { useSiteCopy } from "../site-context-hooks";

const RESEND_COOLDOWN_SECONDS = 60;

type LinkStatus = "idle" | "pending" | "sent" | "error";

export function BookingConfirmation({
  checkIn,
  checkOut,
  guests,
  locale,
  roomName,
  referenceCode,
  whatsappUrl,
  rateLimited,
  contactEmail,
  onReset,
}: {
  checkIn: string;
  checkOut: string;
  guests: number;
  locale: Locale;
  roomName: string;
  referenceCode: string | undefined;
  whatsappUrl: string | undefined;
  rateLimited: boolean;
  contactEmail: string;
  onReset: () => void;
}) {
  const { t } = useSiteCopy("booking");
  const { user } = useAuthSession();
  const reduceMotion = useReducedMotion() ?? false;
  const [linkStatus, setLinkStatus] = useState<LinkStatus>("idle");
  const [cooldown, setCooldown] = useState(0);
  const guestText =
    guests === 1
      ? t("bar.guestCount", { count: guests })
      : t("bar.guestCountPlural", { count: guests });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const sendAccountLink = async () => {
    if (linkStatus === "pending" || cooldown > 0) return;
    const client = getAuthBrowserClient();
    if (!client) {
      setLinkStatus("error");
      return;
    }
    setLinkStatus("pending");
    try {
      const { error } = await requestMagicLink(client, {
        email: contactEmail,
        mode: "signup",
        redirectTo: `${window.location.origin}/auth/callback?next=/account`,
      });
      if (error) {
        setLinkStatus("error");
        return;
      }
      setLinkStatus("sent");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      setLinkStatus("error");
    }
  };

  const copyCode = async () => {
    if (!referenceCode) return;
    try {
      await navigator.clipboard.writeText(referenceCode);
      toast.success(t("form.codeCopied"));
    } catch {
      /* Clipboard unavailable; the code is still visible for manual copy. */
    }
  };

  return (
    <m.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-primary/25 bg-primary/5 p-6 text-center sm:p-8"
    >
      <m.div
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
          <m.path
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
      </m.div>

      <h3 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
        {referenceCode ? t("thankYou") : t("thankYouNoCode")}
      </h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
        {referenceCode ? t("thankYouBody") : t("thankYouNoCodeBody")}
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-foreground/85">
        {referenceCode && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 font-semibold text-primary">
            <Hash className="size-3.5" aria-hidden="true" />
            <span>
              {t("referenceLabel")}: {referenceCode}
            </span>
            <button
              type="button"
              onClick={copyCode}
              aria-label={t("form.copyCode")}
              className="ms-1 inline-flex items-center rounded-full p-1 text-primary/80 transition-colors hover:bg-primary/15 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Copy className="size-3.5" aria-hidden="true" />
            </button>
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5">
          <CalendarDays className="size-3.5 text-brand-gold" aria-hidden="true" />
          <span>
            {formatDateForMessage(checkIn, locale)} → {formatDateForMessage(checkOut, locale)}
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

      {user ? (
        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-border bg-background/80 p-4 text-sm">
          <p className="font-semibold text-foreground">{t("accountOffer.signedInTitle")}</p>
          <p className="mt-1 leading-6 text-muted-foreground">{t("accountOffer.signedInBody")}</p>
          <Button asChild variant="outline" size="sm" className="mt-3 rounded-full">
            <Link to="/account">{t("accountOffer.openAccount")}</Link>
          </Button>
        </div>
      ) : contactEmail ? (
        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-border bg-background/80 p-4 text-sm">
          <p className="font-semibold text-foreground">{t("accountOffer.signedOutTitle")}</p>
          <p className="mt-1 leading-6 text-muted-foreground">
            {t("accountOffer.signedOutBody", { email: contactEmail })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 rounded-full"
            disabled={linkStatus === "pending" || cooldown > 0}
            onClick={() => void sendAccountLink()}
          >
            {linkStatus === "pending" ? t("accountOffer.sending") : t("accountOffer.sendLink")}
          </Button>
          {linkStatus === "sent" ? (
            <p role="status" className="mt-2 leading-6 text-muted-foreground">
              {t("accountOffer.sent", { email: contactEmail })}
              {cooldown > 0 ? ` ${t("accountOffer.resendIn", { seconds: cooldown })}` : null}
            </p>
          ) : null}
          {linkStatus === "error" ? (
            <p role="alert" className="mt-2 leading-6 text-destructive">
              {t("accountOffer.error")}
            </p>
          ) : null}
        </div>
      ) : null}

      {rateLimited && (
        <p role="status" className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground">
          {t("errors.rateLimited")}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {whatsappUrl && (
          <Button asChild size="lg" className="rounded-full shadow-gold">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              {t("form.openWhatsapp")}
            </a>
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReset}
          className="rounded-full"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          {t("form.reset")}
        </Button>
      </div>
    </m.div>
  );
}
