import { getT } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { Fact } from "./types";

// TODO: confirm English spelling
export interface TeamMember {
  id: string;
  name: Fact<string>;
  role: "chairman" | "manager" | "reception";
}

export const team: readonly TeamMember[] = [
  {
    id: "ahmed-bakhit",
    name: { value: "pages.about.sections.team.members.ahmed-bakhit", status: "owner" },
    role: "chairman",
  },
  {
    id: "mahmoud-bakhit",
    name: { value: "pages.about.sections.team.members.mahmoud-bakhit", status: "owner" },
    role: "manager",
  },
  {
    id: "jana-mamdouh",
    name: { value: "pages.about.sections.team.members.jana-mamdouh", status: "owner" },
    role: "reception",
  },
  {
    id: "rafat-bakhit",
    name: { value: "pages.about.sections.team.members.rafat-bakhit", status: "owner" },
    role: "reception",
  },
  {
    id: "basant-bakhit",
    name: { value: "pages.about.sections.team.members.basant-bakhit", status: "owner" },
    role: "reception",
  },
];

export function getTeamMemberName(member: TeamMember, locale: Locale): string {
  return getT(locale, "policies")(member.name.value);
}
