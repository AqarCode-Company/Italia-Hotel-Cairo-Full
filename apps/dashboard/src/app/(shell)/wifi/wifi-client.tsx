"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { cn } from "@/lib/utils";
import { validateWifi, type WifiErrors, type WifiInput } from "@/lib/wifi";
import { saveWifiAction } from "./actions";

const inputClass =
  "h-10 w-full rounded-lg border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

export function WifiClient({ wifi, failed }: { wifi: WifiInput | null; failed: boolean }) {
  const { dict } = useLocale();
  const t = dict.wifi;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [ssid, setSsid] = useState(wifi?.ssid ?? "");
  const [password, setPassword] = useState(wifi?.password ?? "");
  const [open, setOpen] = useState(wifi !== null && wifi.password === null);
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<WifiErrors>({});

  const save = (event: FormEvent) => {
    event.preventDefault();
    const input = { ssid: ssid.trim(), password: open ? null : password };
    const found = validateWifi(input);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    startTransition(async () => {
      const res = await saveWifiAction(input.ssid, input.password);
      if (res.ok) {
        toast.success(t.saved);
        router.refresh();
      } else {
        setErrors(res.errors ?? {});
        toast.error(t.saveError);
      }
    });
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-foreground">{t.pageTitle}</h1>
      <p className="max-w-xl text-sm leading-6 text-muted-foreground">{t.intro}</p>

      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          {t.loadError}
        </p>
      ) : (
        <form
          onSubmit={save}
          noValidate
          autoComplete="off"
          className="max-w-xl space-y-5 rounded-xl border border-border bg-card p-5"
        >
          <div>
            <label htmlFor="wifi-ssid" className="mb-1.5 block text-sm font-medium">
              {t.ssid}
            </label>
            <input
              id="wifi-ssid"
              value={ssid}
              onChange={(e) => setSsid(e.target.value)}
              dir="auto"
              autoComplete="off"
              aria-invalid={Boolean(errors.ssid)}
              aria-describedby="wifi-ssid-note"
              className={cn(inputClass, errors.ssid ? "border-destructive" : "border-input")}
            />
            <p
              id="wifi-ssid-note"
              className={cn("mt-1 text-xs", errors.ssid ? "text-destructive" : "text-muted-foreground")}
            >
              {errors.ssid ? t.ssidInvalid : t.ssidHint}
            </p>
          </div>

          <div>
            <label htmlFor="wifi-password" className="mb-1.5 block text-sm font-medium">
              {t.password}
            </label>
            <div className="flex gap-2">
              <input
                id="wifi-password"
                type={visible ? "text" : "password"}
                value={open ? "" : password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={open}
                dir="ltr"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby="wifi-password-note"
                className={cn(inputClass, errors.password ? "border-destructive" : "border-input")}
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                disabled={open}
                aria-pressed={visible}
                className="h-10 shrink-0 rounded-lg border border-input px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                {visible ? t.hide : t.show}
              </button>
            </div>
            <p
              id="wifi-password-note"
              className={cn("mt-1 text-xs", errors.password ? "text-destructive" : "text-muted-foreground")}
            >
              {errors.password ? t.passwordInvalid : t.passwordHint}
            </p>
          </div>

          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={open}
              onChange={(e) => setOpen(e.target.checked)}
              className="size-4 accent-primary"
            />
            {t.open}
          </label>

          <button
            type="submit"
            disabled={isPending}
            className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            {t.save}
          </button>
        </form>
      )}
    </div>
  );
}
