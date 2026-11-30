import type { Fact, LocalizedText } from "./types";

export interface Amenity {
  id: string;
  category: "room" | "hotel" | "dining" | "services";
  label: LocalizedText;
  icon: string;
  status: "confirmed" | "ownerOnly";
}

export const amenities: Amenity[] = [
  { id: "wifi", category: "hotel", label: { en: "Free Wi-Fi", ar: "واي فاي مجاني" }, icon: "Wifi", status: "confirmed" },
  { id: "front-desk-24", category: "hotel", label: { en: "24-hour front desk", ar: "استقبال 24 ساعة" }, icon: "Clock3", status: "confirmed" },
  { id: "security-24", category: "hotel", label: { en: "24-hour security", ar: "أمن 24 ساعة" }, icon: "ShieldCheck", status: "confirmed" },
  { id: "ac", category: "room", label: { en: "Air conditioning", ar: "تكييف" }, icon: "Snowflake", status: "confirmed" },
  { id: "satellite-tv", category: "room", label: { en: "Satellite TV", ar: "تلفزيون ساتلايت" }, icon: "Tv", status: "confirmed" },
  { id: "private-bathroom", category: "room", label: { en: "Private bathroom with bidet", ar: "حمام خاص مع بيديه" }, icon: "Bath", status: "confirmed" },
  { id: "kettle", category: "room", label: { en: "Electric kettle", ar: "غلاية كهربائية" }, icon: "Coffee", status: "confirmed" },
  { id: "breakfast", category: "dining", label: { en: "Made-to-order Egyptian breakfast", ar: "فطار مصري يتحضر على الطلب" }, icon: "UtensilsCrossed", status: "confirmed" },
  { id: "shared-kitchen", category: "dining", label: { en: "Shared kitchen", ar: "مطبخ مشترك" }, icon: "CookingPot", status: "confirmed" },
  { id: "airport-transfer", category: "services", label: { en: "Paid airport transfers", ar: "نقل من وإلى المطار برسوم" }, icon: "Car", status: "confirmed" },
  { id: "elevator", category: "hotel", label: { en: "Elevator", ar: "أسانسير" }, icon: "ArrowUpDown", status: "confirmed" },
  { id: "luggage-storage", category: "services", label: { en: "Luggage storage", ar: "تخزين الحقائب" }, icon: "Briefcase", status: "confirmed" },
  { id: "laundry", category: "services", label: { en: "Laundry and ironing", ar: "غسيل وكي الملابس" }, icon: "Shirt", status: "confirmed" },
  { id: "currency-exchange", category: "services", label: { en: "Currency exchange and ATM", ar: "تبديل عملة وماكينة ATM" }, icon: "Banknote", status: "confirmed" },
  { id: "minimarket", category: "services", label: { en: "On-site mini market", ar: "سوبر ماركت صغير" }, icon: "Store", status: "ownerOnly" },
  { id: "tours-tickets", category: "services", label: { en: "Tours and ticket service", ar: "جولات وخدمة تذاكر" }, icon: "Map", status: "ownerOnly" },
  { id: "microwave-safe", category: "room", label: { en: "Microwave and in-room safe", ar: "ميكروويف وخزنة" }, icon: "Lock", status: "ownerOnly" },
];

export const excludedFakeClaims = [
  "jacuzzi",
  "executive lounge",
  "outdoor fireplace",
  "in-room kitchen",
  "minibar",
  "swimming pool",
  "tennis courts",
  "horse riding",
] as const;

export function getConfirmedAmenities(): Amenity[] {
  return amenities.filter((amenity) => amenity.status === "confirmed");
}

export function asVerifiedFeature(amenity: Amenity): Fact<LocalizedText> {
  return { value: amenity.label, status: amenity.status === "confirmed" ? "verified" : "unconfirmed" };
}