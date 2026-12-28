import type { OverviewDict } from "@/i18n/types/overview";

export const overview: OverviewDict = {
  loading: "جاري التحميل…",
  overview: {
    greeting: "أهلاً، {{name}}!",
    subtitle: "هذه لوحة التحكم الخاصة بفندق إيطاليا القاهرة.",
  },
  overviewCounts: {
    new: "جديد",
    contacted: "تم التواصل",
    todayArrivals: "وصول اليوم",
    last7Days: "آخر 7 أيام",
    viewNew: "عرض الجديد",
    viewContacted: "عرض المتواصل معهم",
    viewTodayArrivals: "عرض وصول اليوم",
    viewLast7Days: "عرض آخر 7 أيام",
  },
  errorState: {
    title: "حدث خطأ غير متوقع",
    body: "تعذّر تحميل هذه الصفحة. حاول مرة أخرى.",
    retry: "إعادة المحاولة",
  },
};
