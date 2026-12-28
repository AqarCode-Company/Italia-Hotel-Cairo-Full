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
  acceptInvite: {
    title: "حدد كلمة المرور",
    body: "هتسجل الدخول بالبريد",
    password: "كلمة المرور الجديدة",
    confirm: "أعد كتابة كلمة المرور",
    submit: "حفظ ومتابعة",
    submitting: "جاري الحفظ…",
    checking: "بنراجع الدعوة…",
    invalid: "لينك الدعوة غير صالح أو انتهت مدته. اطلب دعوة جديدة من المسؤول.",
    errorShort: "استخدم 8 حروف على الأقل.",
    errorMismatch: "كلمتا المرور مش متطابقتين.",
    errorWeak: "كلمة المرور سهلة التخمين. اختار كلمة أقوى.",
    error: "كلمة المرور ما اتحفظتش. جرّب تاني.",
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
