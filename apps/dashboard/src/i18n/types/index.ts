export type { AuthDict } from "./auth";
export type { NavDict } from "./nav";
export type { OverviewDict } from "./overview";
export type {
  StatusDict,
  InquiryListDict,
  InquiryDetailDict,
  NewInquiryDict,
} from "./inquiries";

import type { AuthDict } from "./auth";
import type { NavDict } from "./nav";
import type { OverviewDict } from "./overview";
import type { StatusDict, InquiryListDict, InquiryDetailDict, NewInquiryDict } from "./inquiries";

/** The single Dict type that every component uses. Composed from domain slices. */
export type Dict = { locale: "ar" | "en"; dir: "rtl" | "ltr" }
  & AuthDict
  & NavDict
  & OverviewDict
  & StatusDict
  & InquiryListDict
  & InquiryDetailDict
  & NewInquiryDict;
