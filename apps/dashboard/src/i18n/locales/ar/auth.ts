import type { AuthDict } from "@/i18n/types/auth";

export const auth: AuthDict = {
  login: {
    title: "تسجيل الدخول",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "دخول",
    submitting: "جاري الدخول…",
    error: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    emailPlaceholder: "staff@example.com",
  },
  noAccess: {
    title: "لا يوجد وصول",
    body: "الحساب ده مش مرتبط بملف موظف نشط. كلّم المسؤول علشان يفعّل حسابك.",
    signOut: "تسجيل الخروج",
  },
  setup: {
    title: "إعداد البيئة ناقص",
    body: "المتغيرات التالية غير موجودة:",
    hint: 'حطّهم في ملف <code>.env.local</code> في مجلد <code>apps/dashboard</code> وأعد تشغيل السيرفر.',
  },
};
