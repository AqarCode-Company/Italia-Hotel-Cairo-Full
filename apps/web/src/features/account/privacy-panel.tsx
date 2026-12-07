import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  exportMyAccount,
  requestAccountDeletion,
  type DeletionRequestSummary,
} from "@/lib/account-data";
import { accountExportFilename, formatAccountTimestamp } from "@/lib/account-profile";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";

export function PrivacyPanel({
  deletionRequest,
}: {
  deletionRequest: DeletionRequestSummary | null;
}) {
  const { t, locale } = useSiteCopy("account");
  const [openRequest, setOpenRequest] = useState(deletionRequest);
  const [exportPending, setExportPending] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

  const download = async () => {
    setExportPending(true);
    setExportFailed(false);
    const result = await exportMyAccount();
    setExportPending(false);
    if (!result.ok) {
      setExportFailed(true);
      return;
    }
    const blob = new Blob([JSON.stringify(result.data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = accountExportFilename(new Date());
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const requestDeletion = async () => {
    setDeletePending(true);
    setDeleteFailed(false);
    const result = await requestAccountDeletion();
    setDeletePending(false);
    if (!result.ok) {
      setDeleteFailed(true);
      return;
    }
    setOpenRequest({ status: "requested", requested_at: result.requestedAt });
  };

  const requestDate = openRequest ? formatAccountTimestamp(openRequest.requested_at, locale) : null;

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("privacy.exportTitle")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("privacy.exportBody")}</p>
        {exportFailed ? (
          <p role="alert" className="text-sm text-destructive">
            {t("privacy.exportError")}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-fit rounded-full px-5"
          disabled={exportPending}
          onClick={() => void download()}
        >
          {exportPending ? t("privacy.exporting") : t("privacy.export")}
        </Button>
      </section>

      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("privacy.deleteTitle")}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{t("privacy.deleteBody")}</p>
        {requestDate ? (
          <div className="grid gap-1 text-sm leading-6 text-muted-foreground">
            <p role="status">{t("privacy.deleteRequested", { date: requestDate })}</p>
            <p>{t("privacy.deleteNext")}</p>
          </div>
        ) : null}
        {deleteFailed ? (
          <p role="alert" className="text-sm text-destructive">
            {t("privacy.deleteError")}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="min-h-11 w-fit rounded-full px-5"
          disabled={deletePending || Boolean(openRequest)}
          onClick={() => void requestDeletion()}
        >
          {deletePending ? t("privacy.deleting") : t("privacy.delete")}
        </Button>
      </section>
    </div>
  );
}
