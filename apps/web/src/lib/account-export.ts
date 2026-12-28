import type { JsonValue } from "./account-data";
import { formatAccountTimestamp } from "./account-profile";
import { formatDateForMessage } from "./booking-dates";
import { isBookingStatus } from "./bookings";
import { getT } from "@/i18n";
import { getDirection, type Locale } from "@/i18n/config";

/**
 * Turns the account export into a page a guest can read, print or save as PDF.
 * It is one self-contained file: it opens on any phone without the website, so
 * it carries its own small stylesheet.
 */

type Row = [label: string, value: string];
type JsonRecord = { [key: string]: JsonValue };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function record(value: JsonValue | undefined): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function text(value: JsonValue | undefined): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

/** Rows without a value are left out. */
function table(rows: Row[]): string {
  const body = rows
    .filter(([, value]) => value !== "")
    .map(
      ([label, value]) =>
        `<tr><th scope="row">${escapeHtml(label)}</th><td><bdi>${escapeHtml(value)}</bdi></td></tr>`,
    )
    .join("");
  return `<table>${body}</table>`;
}

const STYLE = `
body{font:16px/1.7 system-ui,sans-serif;color:#2b2419;background:#fff;max-width:44rem;margin:0 auto;padding:2rem 1.25rem}
h1{font-size:1.75rem;line-height:1.3;margin:0}
h2{font-size:1.25rem;margin:2.5rem 0 .75rem}
h3{font-size:1rem;margin:1.5rem 0 .5rem}
p{color:#665c4c;margin:.25rem 0 0}
table{width:100%;border-collapse:collapse}
th,td{border-bottom:1px solid #e6dfd1;padding:.5rem 0;text-align:start;vertical-align:top}
th{width:40%;font-weight:400;color:#665c4c}
button{font:inherit;margin-top:1.25rem;padding:.6rem 1.25rem;border:0;border-radius:99px;background:#7d5a14;color:#fff;cursor:pointer}
section{break-inside:avoid}
@media print{button{display:none}body{padding:0}}`;

export function accountExportHtml(
  data: JsonValue,
  {
    locale,
    email,
    roomName,
  }: {
    locale: Locale;
    email: string | null;
    /** The stored room label is English; the account knows the translated name. */
    roomName: (reference: string) => string | undefined;
  },
): string {
  const t = getT(locale, "account");
  const root = record(data);
  const profile = record(root["profile"]);
  const deletion = record(root["deletion_request"]);
  const bookings = Array.isArray(root["bookings"]) ? root["bookings"].map(record) : [];
  const day = (value: JsonValue | undefined) =>
    text(value) && formatDateForMessage(text(value), locale);
  const moment = (value: JsonValue | undefined) =>
    text(value) && formatAccountTimestamp(text(value), locale);

  const bookingSections = bookings.map((booking) => {
    const reference = text(booking["reference_code"]);
    const status = booking["status"];
    return `<section><h3>${escapeHtml(t("bookings.detail.heading", { reference }))}</h3>${table([
      [
        t("bookings.detail.status"),
        isBookingStatus(status) ? t(`status.${status}` as `status.${typeof status}`) : text(status),
      ],
      [t("bookings.detail.room"), roomName(reference) ?? text(booking["room_label"])],
      [t("bookings.detail.checkIn"), day(booking["check_in"])],
      [t("bookings.detail.checkOut"), day(booking["check_out"])],
      [t("bookings.detail.guests"), text(booking["guests"])],
      [t("bookings.detail.name"), text(booking["guest_name"])],
      [t("bookings.detail.phone"), text(booking["contact_phone"])],
      [t("bookings.detail.email"), text(booking["contact_email"])],
      [t("bookings.detail.createdAt"), moment(booking["created_at"])],
    ])}</section>`;
  });

  const title = escapeHtml(t("privacy.documentTitle"));
  return `<!doctype html>
<html lang="${locale}" dir="${getDirection(locale)}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${STYLE}</style></head>
<body>
<h1>${title}</h1>
<p>${escapeHtml(t("privacy.documentDate", { date: moment(root["exported_at"]) }))}</p>
<button type="button" onclick="print()">${escapeHtml(t("privacy.documentPrint"))}</button>
<h2>${escapeHtml(t("personal.heading"))}</h2>
${table([
  [t("personal.displayName"), text(profile["display_name"])],
  [t("bookings.detail.email"), email ?? ""],
  [t("personal.phone"), text(profile["phone"])],
  [t("personal.country"), text(profile["country"])],
  [t("privacy.documentJoined"), moment(profile["created_at"])],
  [t("privacy.documentDeletion"), moment(deletion["requested_at"])],
])}
<h2>${escapeHtml(t("tabs.bookings"))}</h2>
${bookingSections.join("\n") || `<p>${escapeHtml(t("bookings.empty"))}</p>`}
</body>
</html>`;
}
