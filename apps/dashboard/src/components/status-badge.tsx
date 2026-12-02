"use client";
import { cn } from "@/lib/utils";
import type { InquiryStatus } from "@/lib/inquiry-types";
import { useLocale } from "./locale-provider";

const COLOR: Record<InquiryStatus, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  contacted: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  confirmed: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  no_show: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400",
};

export function StatusBadge({ status }: { status: InquiryStatus }) {
  const { dict } = useLocale();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        COLOR[status],
      )}
    >
      {dict.status[status]}
    </span>
  );
}
