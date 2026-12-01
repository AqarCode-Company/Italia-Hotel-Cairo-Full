import type { Locale } from "@/i18n/config";
import type { Fact } from "./types";

// TODO: confirm English spelling
export interface TeamMember {
  id: string;
  name: Fact<{ ar: string; en: string }>;
  role: "chairman" | "manager" | "reception";
}

export const team: readonly TeamMember[] = [
  {
    id: "ahmed-bakhit",
    name: { value: { ar: "أحمد بخيت", en: "Ahmed Bakhit" }, status: "owner" },
    role: "chairman",
  },
  {
    id: "mahmoud-bakhit",
    name: { value: { ar: "محمود بخيت", en: "Mahmoud Bakhit" }, status: "owner" },
    role: "manager",
  },
  {
    id: "jana-mamdouh",
    name: { value: { ar: "جنى ممدوح", en: "Jana Mamdouh" }, status: "owner" },
    role: "reception",
  },
  {
    id: "rafat-bakhit",
    name: { value: { ar: "رافت بخيت", en: "Rafat Bakhit" }, status: "owner" },
    role: "reception",
  },
  {
    id: "basant-bakhit",
    name: { value: { ar: "بسنت بخيت", en: "Basant Bakhit" }, status: "owner" },
    role: "reception",
  },
];

export function getTeamMemberName(member: TeamMember, locale: Locale): string {
  switch (locale) {
    case "ar":
      return member.name.value.ar;
    default:
      return member.name.value.en;
  }
}
