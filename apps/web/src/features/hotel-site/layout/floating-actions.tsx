import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle, Phone } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useSiteCopy } from "../site-context-hooks";

export function FloatingActions() {
  const { t } = useSiteCopy("a11y");
  const { t: tBooking } = useSiteCopy("booking");
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const whatsapp = publicValue(hotel.contact.whatsapp);

  useEffect(() => {
    const updateVisibility = () => setShowScrollToTop(window.scrollY > 320);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  return (
    <div
      dir="ltr"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 flex items-end justify-between md:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]"
    >
      {showScrollToTop && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => {
                const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
              }}
              className="pointer-events-auto inline-flex size-12 items-center justify-center rounded-full border border-border/70 bg-card/95 text-foreground shadow-lift backdrop-blur transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t("scrollToTop")}
            >
              <ArrowUp className="size-5" aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top">{t("scrollToTop")}</TooltipContent>
        </Tooltip>
      )}

      {whatsapp && (
        <Tooltip>
          <TooltipTrigger asChild>
            <a
              href={buildWhatsAppLink(whatsapp, tBooking("whatsapp.prefix"))}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto ml-auto inline-flex size-12 items-center justify-center rounded-full bg-whatsapp text-white shadow-lift transition-colors hover:bg-whatsapp-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label={t("openWhatsApp")}
            >
              <span
                className="relative inline-flex size-6 items-center justify-center"
                aria-hidden="true"
              >
                <MessageCircle className="size-6" />
                <Phone className="absolute size-2.5 -rotate-45 stroke-[2.5]" />
              </span>
            </a>
          </TooltipTrigger>
          <TooltipContent side="top">{t("openWhatsApp")}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}
