"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { cn } from "@/lib/utils";
import { updateRatePriceAction } from "./actions";
import type { RatePlanRow } from "@/lib/admin-queries";
import type { Dict } from "@/i18n";

interface Props {
  ratePlans: RatePlanRow[];
  dict: Dict;
}

interface PendingSave {
  planId: string;
  field: "price_egp" | "price_usd";
  value: number | null;
}

export function RatesClient({ ratePlans, dict: _dict }: Props) {
  const { dict } = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmTarget, setConfirmTarget] = useState<PendingSave | null>(null);
  // Local draft values keyed by `${planId}:${field}`
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const confirmFocusRef = useRef<HTMLButtonElement>(null);

  const draftKey = (planId: string, field: "price_egp" | "price_usd") => `${planId}:${field}`;

  const getDraft = (planId: string, field: "price_egp" | "price_usd", current: number | null) => {
    const k = draftKey(planId, field);
    return k in drafts ? drafts[k] : (current !== null ? String(current) : "");
  };

  const validatePrice = (raw: string): { value: number | null; error: string | null } => {
    if (raw === "" || raw === null) return { value: null, error: null };
    const n = parseFloat(raw);
    if (Number.isNaN(n) || n < 0) return { value: null, error: dict.rates.validationPositive };
    if (Math.round(n * 100) !== n * 100) return { value: null, error: dict.rates.validationDecimals };
    return { value: n, error: null };
  };

  const handleEdit = (planId: string, field: "price_egp" | "price_usd", raw: string) => {
    const k = draftKey(planId, field);
    setDrafts((d) => ({ ...d, [k]: raw }));
    setFieldErrors((e) => ({ ...e, [k]: "" }));
  };

  const handleSaveRequest = (planId: string, field: "price_egp" | "price_usd", raw: string) => {
    const k = draftKey(planId, field);
    const { value, error } = validatePrice(raw);
    if (error) {
      setFieldErrors((e) => ({ ...e, [k]: error }));
      return;
    }
    setConfirmTarget({ planId, field, value });
  };

  const doSave = (target: PendingSave) => {
    startTransition(async () => {
      const res = await updateRatePriceAction(target.planId, target.field, target.value);
      if (res.ok) {
        toast.success(dict.rates.saved);
        const k = draftKey(target.planId, target.field);
        setDrafts((d) => { const next = { ...d }; delete next[k]; return next; });
        router.refresh();
      } else {
        toast.error(dict.rates.saveError);
      }
    });
  };

  return (
    <>
      <ConfirmDialog
        open={confirmTarget !== null}
        message={`${dict.rates.confirmSave}\n${dict.rates.confirmSaveBody}`}
        onConfirm={() => {
          if (confirmTarget) doSave(confirmTarget);
          setConfirmTarget(null);
        }}
        onCancel={() => setConfirmTarget(null)}
      />

      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">{dict.rates.pageTitle}</h1>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-400">
          {dict.rates.publicNotice}
        </div>

        {ratePlans.length === 0 ? (
          <p className="text-sm text-muted-foreground">{dict.rates.noRates}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">{dict.rates.colPlan}</th>
                  <th className="px-4 py-3 text-start">{dict.rates.colGuests}</th>
                  <th className="px-4 py-3 text-start">{dict.rates.colEgp}</th>
                  <th className="px-4 py-3 text-start">{dict.rates.colUsd}</th>
                  <th className="px-4 py-3 text-start">{dict.rates.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {ratePlans.map((plan) => (
                  <tr key={plan.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium capitalize">{plan.id}</td>
                    <td className="px-4 py-3 text-muted-foreground">{plan.guests}</td>
                    {(["price_egp", "price_usd"] as const).map((field) => {
                      const k = draftKey(plan.id, field);
                      const raw = getDraft(plan.id, field, field === "price_egp" ? plan.price_egp : plan.price_usd);
                      const err = fieldErrors[k];
                      return (
                        <td key={field} className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={raw}
                              onChange={(e) => handleEdit(plan.id, field, e.target.value)}
                              dir="ltr"
                              className={cn(
                                "h-9 w-28 rounded-lg border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                err ? "border-destructive" : "border-input",
                              )}
                            />
                            <button
                              type="button"
                              disabled={isPending}
                              ref={confirmFocusRef}
                              onClick={() => handleSaveRequest(plan.id, field, raw)}
                              className="h-9 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {dict.rates.save}
                            </button>
                          </div>
                          {err && <p className="mt-1 text-xs text-destructive">{err}</p>}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          plan.status === "verified"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
                        )}
                      >
                        {plan.status === "verified"
                          ? dict.rates.statusVerified
                          : dict.rates.statusUnconfirmed}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
