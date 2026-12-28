import type { Dict } from "@/i18n/types/index";
import { auth } from "./auth";
import { nav } from "./nav";
import { overview } from "./overview";
import { statuses, inquiryList, inquiryDetail, newInquiry } from "./inquiries";
import { rooms, rates, wifi, users, audit, reports, realtime, media } from "./admin";

export const en: Dict = {
  locale: "en",
  dir: "ltr",
  ...auth,
  ...nav,
  ...overview,
  ...statuses,
  ...inquiryList,
  ...inquiryDetail,
  ...newInquiry,
  ...rooms,
  ...rates,
  ...wifi,
  ...users,
  ...audit,
  ...reports,
  ...realtime,
  ...media,
};
