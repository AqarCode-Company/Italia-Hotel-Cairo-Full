import type { OverviewDict } from "@/i18n/types/overview";

export const overview: OverviewDict = {
  appName: "لوحة تحكم فندق إيطاليا",
  loading: "جاري التحميل…",
  saving: "جاري الحفظ…",
  comingSoon: "قريباً",
  overview: {
    greeting: "أهلاً، {{name}}!",
    subtitle: "هذه لوحة التحكم الخاصة بفندق إيطاليا القاهرة.",
    placeholder: "بيانات الاستفسارات ستظهر هنا قريباً.",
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
  placeholder: { title: "{{page}} — قريباً", body: "الصفحة دي تحت الإنشاء." },
  errorState: {
    title: "حدث خطأ غير متوقع",
    body: "تعذّر تحميل هذه الصفحة. حاول مرة أخرى.",
    retry: "إعادة المحاولة",
  },
};
