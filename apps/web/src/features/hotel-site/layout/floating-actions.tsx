import { useEffect, useState } from "react";
import { ArrowUp, MessageCircle, Phone } from "lucide-react";
import { hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { useSiteCopy } from "../site-context";

export function FloatingActions() {
  const { t } = useSiteCopy();
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const whatsapp = publicValue(hotel.contact.whatsapp);

  useEffect(() => {
    const updateVisibility = () => setShowScrollToTop(window.scrollY > 320);
    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-24 z-40 md:bottom-8">
      {showScrollToTop && (
        <button
          type="button"
          onClick={() => {
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
          }}
          className="pointer-events-auto absolute start-0 top-0 inline-flex size-12 items-center justify-center rounded-full border border-border/70 bg-card/95 text-foreground shadow-lift backdrop-blur transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={t("aria.scrollToTop")}
          title={t("aria.scrollToTop")}
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </button>
      )}

      {whatsapp && (
        <a
          href={buildWhatsAppLink(whatsapp, t("booking.whatsappPrefill"))}
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto absolute end-0 top-0 inline-flex size-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lift transition-colors hover:bg-[#1ebe5d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label={t("aria.openWhatsApp")}
          title={t("aria.openWhatsApp")}
        >
          <span className="relative inline-flex size-6 items-center justify-center" aria-hidden="true">
            <MessageCircle className="size-6" />
            <Phone className="absolute size-2.5 -rotate-45 stroke-[2.5]" />
          </span>
        </a>
      )}
    </div>
  );
}
