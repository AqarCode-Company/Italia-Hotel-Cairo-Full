import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";

export function NotificationsPanel() {
  const { t } = useSiteCopy("account");
  return (
    <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
      <h2 className="font-display text-lg font-semibold text-foreground">
        {t("notifications.heading")}
      </h2>
      <p className="text-sm leading-6 text-muted-foreground">{t("notifications.soon")}</p>
    </section>
  );
}
