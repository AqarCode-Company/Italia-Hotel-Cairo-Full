export interface FaqItem {
  id: string;
  status: "verified" | "unconfirmed";
}

const faq: FaqItem[] = [
  { id: "nearest-metro", status: "verified" },
  { id: "airport", status: "verified" },
  { id: "breakfast", status: "verified" },
  { id: "check-in", status: "verified" },
  { id: "check-out", status: "verified" },
  { id: "children", status: "verified" },
  { id: "pets", status: "verified" },
  { id: "nearby", status: "verified" },
  { id: "booking", status: "verified" },
  { id: "payment", status: "verified" },
  { id: "smoking", status: "verified" },
  { id: "cancellation", status: "verified" },
];

export function getPublishedFaq(): FaqItem[] {
  return faq.filter((item) => item.status === "verified");
}
