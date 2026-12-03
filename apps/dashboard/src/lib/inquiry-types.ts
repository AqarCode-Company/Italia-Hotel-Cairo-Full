export type InquiryStatus = "new" | "contacted" | "confirmed" | "cancelled" | "no_show";
export type InquirySource = "web_form" | "whatsapp" | "phone" | "walk_in" | "manual";
export const MANUAL_SOURCES: InquirySource[] = ["phone", "walk_in", "whatsapp", "manual"];
export const ALL_STATUSES: InquiryStatus[] = [
  "new",
  "contacted",
  "confirmed",
  "cancelled",
  "no_show",
];

export interface InquiryRow {
  id: string;
  reference_code: string;
  status: InquiryStatus;
  source: InquirySource;
  room_id: string | null;
  room_label: string | null;
  check_in: string | null;
  check_out: string | null;
  guests: number | null;
  guest_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  language: string | null;
  nationality_group: string | null;
  arrival_time: string | null;
  notes: string | null;
  consent_at: string | null;
  consent_version: string | null;
  quoted_amount: number | null;
  quoted_currency: string | null;
  assigned_to: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface NoteRow {
  id: string;
  inquiry_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
}

export interface HistoryRow {
  id: string;
  inquiry_id: string;
  from_status: string | null;
  to_status: string;
  changed_by: string | null;
  changed_at: string;
}

export interface RoomRow {
  id: string;
  name_en: string | null;
  name_ar: string | null;
  is_bookable: boolean;
  sort_order: number;
}

/** Parsed URL filter params for the inquiry list. */
export interface InquiryFilters {
  statuses: InquiryStatus[];
  sources: InquirySource[];
  checkInFrom: string | null;
  checkInTo: string | null;
  createdFrom: string | null;
  createdTo: string | null;
  search: string;
  page: number;
}

export const DEFAULT_FILTERS: InquiryFilters = {
  statuses: ["new"],
  sources: [],
  checkInFrom: null,
  checkInTo: null,
  createdFrom: null,
  createdTo: null,
  search: "",
  page: 1,
};

export const PAGE_SIZE = 25;
