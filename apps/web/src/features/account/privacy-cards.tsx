import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import {
  exportMyAccount,
  requestAccountDeletion,
  type DeletionRequestSummary,
} from "@/lib/account-data";
import { accountExportHtml } from "@/lib/account-export";
import { accountExportFilename, formatAccountTimestamp } from "@/lib/account-profile";
import type { BookingSummary } from "@/lib/bookings";
import { AccountCard } from "./account-card";
import { useBookingRoomName } from "./booking-room";

/** A readable copy of the guest's data: a page to open, print or keep. */
export function DataCopyCard({
  email,
  bookings,
}: {
  email: string | null;
  bookings: BookingSummary[];
}) {
  const { t, locale } = useSiteCopy("account");
  const roomNameOf = useBookingRoomName();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const download = async () => {
    setPending(true);
    setFailed(false);
    try {
      const result = await exportMyAccount();
      if (!result.ok) throw new Error("export");
      const html = accountExportHtml(result.data, {
        locale,
        email,
        roomName: (reference) => {
          const booking = bookings.find((item) => item.reference_code === reference);
          return booking && roomNameOf(booking);
        },
      });
      const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = accountExportFilename(new Date());
      anchor.click();
      // Some browsers start reading the file only after the click returns.
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      toast.success(t("privacy.exported"));
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <AccountCard title={t("privacy.exportTitle")} body={t("privacy.exportBody")}>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          {t("privacy.exportError")}
        </p>
      ) : null}
      <Button
        type="button"
        variant="outline"
        className="w-fit"
        disabled={pending}
        onClick={() => void download()}
      >
        <Download aria-hidden="true" />
        {pending ? t("privacy.exporting") : t("privacy.export")}
      </Button>
    </AccountCard>
  );
}

export function DeleteAccountCard({
  request,
  onRequested,
}: {
  request: DeletionRequestSummary | null;
  onRequested: () => Promise<void> | void;
}) {
  const { t, locale } = useSiteCopy("account");
  const { t: tA11y } = useSiteCopy("a11y");
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const send = async () => {
    setPending(true);
    setFailed(false);
    try {
      const result = await requestAccountDeletion();
      if (!result.ok) throw new Error("deletion");
      await onRequested();
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <AccountCard title={t("privacy.deleteTitle")} body={t("privacy.deleteBody")}>
      {request ? (
        <p role="status" className="text-sm font-semibold text-foreground">
          {t("privacy.deleteRequested", {
            date: formatAccountTimestamp(request.requested_at, locale),
          })}
        </p>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="w-fit text-destructive"
          onClick={() => setOpen(true)}
        >
          {t("privacy.delete")}
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          closeLabel={tA11y("close")}
          className="max-w-[min(28rem,calc(100vw-2rem))] rounded-2xl border-border bg-card"
        >
          <DialogTitle className="pe-12 font-display text-2xl leading-tight">
            {t("privacy.deleteConfirmTitle")}
          </DialogTitle>
          <DialogDescription className="leading-6">
            {t("privacy.deleteConfirmBody")}
          </DialogDescription>
          {failed ? (
            <p role="alert" className="text-sm text-destructive">
              {t("privacy.deleteError")}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() => void send()}
            >
              {pending ? t("privacy.deleting") : t("privacy.deleteConfirm")}
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("privacy.deleteCancel")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AccountCard>
  );
}
