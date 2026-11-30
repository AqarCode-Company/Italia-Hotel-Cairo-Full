import type { Fact, LocalizedText } from "./types";

export interface FaqItem {
  id: string;
  q: LocalizedText;
  a: LocalizedText;
  status: "verified" | "unconfirmed";
}

export const faq: FaqItem[] = [
  {
    id: "nearest-metro",
    q: { en: "What is the nearest metro station?", ar: "إيه أقرب محطة مترو؟" },
    a: {
      en: "Gamal Abdel Nasser station is about 190 meters away. Orabi station is about 620 meters away.",
      ar: "محطة جمال عبد الناصر على بعد حوالي ١٩٠ متر. ومحطة العرابي حوالي ٦٢٠ متر.",
    },
    status: "verified",
  },
  {
    id: "airport",
    q: { en: "How far is the airport?", ar: "المطار بعيد قد إيه؟" },
    a: {
      en: "Cairo International Airport is about 16–17 km away. Paid airport transfers can be arranged on request.",
      ar: "مطار القاهرة الدولي على بعد حوالي ١٦–١٧ كم. ويمكن ترتيب نقل من وإلى المطار برسوم عند الطلب.",
    },
    status: "verified",
  },
  {
    id: "breakfast",
    q: { en: "Is breakfast available?", ar: "فيه فطار؟" },
    a: {
      en: "An Egyptian breakfast is made to order. It may be included in some rates or available for a fee at the property.",
      ar: "الفطار المصري بيتحضر على الطلب. ممكن يكون مشمول في بعض الأسعار أو متاح برسوم في الفندق.",
    },
    status: "verified",
  },
  {
    id: "check-in",
    q: { en: "What time is check-in?", ar: "ميعاد الدخول الساعة كام؟" },
    a: {
      en: "Check-in begins at 14:00. Please confirm the check-out time directly with reception.",
      ar: "الدخول من الساعة ١٤:٠٠. من فضلك أكد ميعاد الخروج مباشرة مع الاستقبال.",
    },
    status: "verified",
  },
  {
    id: "pets",
    q: { en: "Are pets allowed?", ar: "الحيوانات الأليفة مسموحة؟" },
    a: { en: "No, pets are not allowed.", ar: "لا، الحيوانات الأليفة غير مسموحة." },
    status: "verified",
  },
  {
    id: "nearby",
    q: { en: "What is nearby?", ar: "إيه الأماكن القريبة؟" },
    a: {
      en: "The Egyptian Museum, Tahrir Square, metro stations and Downtown Cairo are nearby.",
      ar: "المتحف المصري وميدان التحرير ومحطات المترو ووسط البلد قريبين من الفندق.",
    },
    status: "verified",
  },
  {
    id: "booking",
    q: { en: "How do I ask about a room?", ar: "إزاي أسأل عن غرفة؟" },
    a: {
      en: "Send a booking inquiry and the hotel will confirm availability and today's rate directly.",
      ar: "ابعت طلب حجز، والفندق هيأكد التوفر وسعر النهاردة مباشرة.",
    },
    status: "verified",
  },
];

export function getPublishedFaq(): FaqItem[] {
  return faq.filter((item) => item.status === "verified");
}

export const checkOutFact = { value: "13:00", status: "unconfirmed" } satisfies Fact<string>;
