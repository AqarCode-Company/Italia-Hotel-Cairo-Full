export const ar = {
  locale: "ar" as const,
  dir: "rtl" as const,

  /* ── meta ── */
  appName: "لوحة تحكم فندق إيطاليا",
  loading: "جاري التحميل…",
  saving: "جاري الحفظ…",
  comingSoon: "قريباً",

  /* ── auth ── */
  login: {
    title: "تسجيل الدخول",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "دخول",
    submitting: "جاري الدخول…",
    error: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    emailPlaceholder: "staff@example.com",
  },

  /* ── no-access ── */
  noAccess: {
    title: "لا يوجد وصول",
    body: "الحساب ده مش مرتبط بملف موظف نشط. كلّم المسؤول علشان يفعّل حسابك.",
    signOut: "تسجيل الخروج",
  },

  /* ── setup (env missing) ── */
  setup: {
    title: "إعداد البيئة ناقص",
    body: "المتغيرات التالية غير موجودة:",
    hint: 'حطّهم في ملف <code>.env.local</code> في مجلد <code>apps/dashboard</code> وأعد تشغيل السيرفر.',
  },

  /* ── nav ── */
  nav: {
    overview: "نظرة عامة",
    inquiries: "الاستفسارات",
    rooms: "الغرف",
    rates: "الأسعار",
    users: "الموظفون",
    audit: "سجل التدقيق",
  },

  /* ── topbar ── */
  topbar: {
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    toggleTheme: "تبديل المظهر",
    switchToEn: "English",
    switchToAr: "العربية",
    signOut: "تسجيل الخروج",
    myAccount: "حسابي",
  },

  /* ── sidebar ── */
  sidebar: {
    expand: "توسيع الشريط الجانبي",
    collapse: "طي الشريط الجانبي",
  },

  /* ── roles ── */
  roles: {
    admin: "مسؤول",
    reception: "استقبال",
  },

  /* ── overview ── */
  overview: {
    greeting: "أهلاً، {{name}}!",
    subtitle: "هذه لوحة التحكم الخاصة بفندق إيطاليا القاهرة.",
    placeholder: "بيانات الاستفسارات ستظهر هنا قريباً.",
  },

  /* ── placeholder pages ── */
  placeholder: {
    title: "{{page}} — قريباً",
    body: "الصفحة دي تحت الإنشاء.",
  },
} as const;

export type Dict = {
  locale: "ar" | "en";
  dir: "rtl" | "ltr";
  appName: string;
  loading: string;
  saving: string;
  comingSoon: string;
  login: { title: string; email: string; password: string; submit: string; submitting: string; error: string; emailPlaceholder: string };
  noAccess: { title: string; body: string; signOut: string };
  setup: { title: string; body: string; hint: string };
  nav: { overview: string; inquiries: string; rooms: string; rates: string; users: string; audit: string };
  topbar: { openMenu: string; closeMenu: string; toggleTheme: string; switchToEn: string; switchToAr: string; signOut: string; myAccount: string };
  sidebar: { expand: string; collapse: string };
  roles: { admin: string; reception: string };
  overview: { greeting: string; subtitle: string; placeholder: string };
  placeholder: { title: string; body: string };
};
