import { useMemo } from "react";
import { Copy, Wifi } from "lucide-react";
import { toast } from "sonner";
import { encode } from "uqr";

import { Button } from "@/components/ui/button";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { wifiQrText, type StayWifi } from "@/lib/stay-wifi";
import { surface } from "@/lib/surfaces";
import { cn } from "@/lib/utils";

/** Black on white in both themes, with the four-module margin scanners need. */
function WifiQrCode({ wifi, label }: { wifi: StayWifi; label: string }) {
  const { size, path } = useMemo(() => {
    const qr = encode(wifiQrText(wifi), { ecc: "M", border: 4 });
    return {
      size: qr.size,
      path: qr.data
        .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
        .join(""),
    };
  }, [wifi]);

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="size-44 rounded-xl border border-border bg-white"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}

export function StayWifiCard({ wifi }: { wifi: StayWifi }) {
  const { t } = useSiteCopy("account");
  const { password } = wifi;

  const copyPassword = async () => {
    if (password === null) return;
    try {
      await navigator.clipboard.writeText(password);
      toast.success(t("wifi.copied"));
    } catch {
      toast.error(t("wifi.copyError"));
    }
  };

  return (
    <section
      aria-labelledby="stay-wifi-title"
      className={cn(
        surface,
        "grid gap-5 border-primary/40 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6",
      )}
    >
      <div className="grid min-w-0 gap-4">
        <div>
          <h2
            id="stay-wifi-title"
            className="flex items-center gap-2 font-display text-2xl font-semibold text-foreground"
          >
            <Wifi className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {t("wifi.title")}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("wifi.body")}</p>
        </div>
        <dl className="grid gap-3">
          <div>
            <dt className="text-sm text-muted-foreground">{t("wifi.network")}</dt>
            <dd className="break-words font-semibold text-foreground">
              <bdi>{wifi.ssid}</bdi>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">{t("wifi.password")}</dt>
            <dd className="break-all font-semibold text-foreground">
              {password === null ? t("wifi.open") : <bdi dir="ltr">{password}</bdi>}
            </dd>
          </div>
        </dl>
        {password === null ? null : (
          <Button type="button" className="w-fit" onClick={() => void copyPassword()}>
            <Copy className="size-4" aria-hidden="true" />
            {t("wifi.copy")}
          </Button>
        )}
      </div>
      <div className="grid gap-2 sm:w-44">
        <WifiQrCode wifi={wifi} label={t("wifi.qrLabel", { ssid: wifi.ssid })} />
        <p className="text-sm leading-6 text-muted-foreground">{t("wifi.qrHint")}</p>
      </div>
    </section>
  );
}
