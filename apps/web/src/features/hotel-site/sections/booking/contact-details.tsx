import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Copy, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hotel } from "@/data/hotel";
import { publicFact, publicValue } from "@/data/types";
import { LtrValue } from "../../components/ltr-value";
import { useSiteCopy } from "../../site-context-hooks";

export function ContactDetails() {
  const { t } = useSiteCopy("booking");
  const { t: tHotel } = useSiteCopy("hotel");
  const [copied, setCopied] = useState(false);
  const phone = publicFact(hotel.contact.landline);
  const email = publicValue(hotel.contact.email);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(tHotel("address"));
      setCopied(true);
      toast.success(t("copied"));
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-secondary-foreground/15 bg-secondary-foreground/5 p-5">
        <p className="text-xs font-semibold uppercase tracking-eyebrow text-brand-gold rtl:tracking-normal">
          {t("address")}
        </p>
        <p className="mt-2 text-sm leading-7 text-secondary-foreground/85">{tHotel("address")}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full border-secondary-foreground/25 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
            onClick={copyAddress}
          >
            <Copy className="size-4" aria-hidden="true" />
            {copied ? t("copied") : t("copyAddress")}
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-secondary-foreground/25 bg-transparent text-secondary-foreground hover:bg-secondary-foreground/10"
          >
            <a href={hotel.geo.mapsUrl} target="_blank" rel="noreferrer">
              <MapPin className="size-4" aria-hidden="true" />
              {t("openMaps")}
            </a>
          </Button>
        </div>
      </div>
      {phone && (
        <a
          href={`tel:${phone.value}`}
          className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-4 transition-colors hover:text-brand-gold"
        >
          <span>
            <span className="block text-xs text-secondary-foreground/70">{t("callUs")}</span>
            <LtrValue className="mt-1 block text-lg font-semibold">{phone.display}</LtrValue>
          </span>
          <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </a>
      )}
      {email && (
        <a
          href={`mailto:${email}`}
          className="flex items-center justify-between gap-4 border-b border-secondary-foreground/20 py-4 transition-colors hover:text-brand-gold"
        >
          <span>
            <span className="block text-xs text-secondary-foreground/70">{t("emailUs")}</span>
            <LtrValue className="mt-1 block break-all text-lg font-semibold">{email}</LtrValue>
          </span>
          <ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" />
        </a>
      )}
      {publicValue(hotel.checkIn) && (
        <p className="text-sm text-secondary-foreground/80">
          <span className="font-medium text-secondary-foreground">{t("checkInTime")}:</span>{" "}
          {publicValue(hotel.checkIn)}
        </p>
      )}
      <p className="max-w-sm text-sm leading-7 text-secondary-foreground/80">
        {t("availabilityNote")}
      </p>
    </div>
  );
}
