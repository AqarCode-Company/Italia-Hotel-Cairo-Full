import { hotel } from "./hotel";

/** Staff names stay hidden until the hotel confirms that they may be published. */
export const showTeam: boolean = false;

type PolicyStatus = "confirmed" | "draft";

export type PolicyPageKey =
  | "privacy"
  | "terms"
  | "cancellation"
  | "hotel-policies"
  | "cookies"
  | "accessibility"
  | "legal-notice"
  | "about"
  | "how-to-book";

type PolicyValue =
  { readonly kind: "literal"; readonly text: string } | { readonly kind: "i18n" } | null;

export interface PolicyItem {
  readonly id: string;
  readonly status: PolicyStatus;
  readonly value: PolicyValue;
}

export interface PolicySection {
  readonly id: string;
  readonly hasBody: boolean;
  readonly items: readonly PolicyItem[];
}

interface PolicyRelatedLink {
  readonly to: string;
  readonly labelKey: string;
}

export interface PolicyPageContent {
  readonly id: PolicyPageKey;
  readonly namespace: "policies" | "legal";
  readonly path: string;
  readonly status: PolicyStatus;
  readonly related: readonly PolicyRelatedLink[];
  /** The sections are steps to follow in order. */
  readonly numbered?: true;
  readonly sections: readonly PolicySection[];
}

function confirmed(id: string, value: PolicyValue = { kind: "i18n" }): PolicyItem {
  return { id, status: "confirmed", value };
}

function draft(id: string): PolicyItem {
  return { id, status: "draft", value: null };
}

function section(id: string, hasBody: boolean, items: readonly PolicyItem[] = []): PolicySection {
  return { id, hasBody, items };
}

const googlePrivacy: PolicyRelatedLink = {
  to: "https://policies.google.com/privacy",
  labelKey: "googlePrivacy",
};
const faqLink: PolicyRelatedLink = { to: "/faq", labelKey: "faq" };
const cancellationLink: PolicyRelatedLink = { to: "/cancellation", labelKey: "cancellation" };
const hotelPoliciesLink: PolicyRelatedLink = { to: "/hotel-policies", labelKey: "hotelPolicies" };

export const policyPages: readonly PolicyPageContent[] = [
  {
    id: "privacy",
    namespace: "policies",
    path: "/privacy",
    status: "confirmed",
    related: [googlePrivacy],
    sections: [
      section("inquiry", true, [draft("retention")]),
      section("account", true, []),
      section("local", true, []),
      section("map", true, []),
      section("hosting", true, []),
      section("rights", true, []),
      section("missing", false, [draft("controller"), draft("privacy-email")]),
    ],
  },
  {
    id: "terms",
    namespace: "policies",
    path: "/terms",
    status: "confirmed",
    related: [faqLink],
    sections: [
      section("purpose", true, []),
      section("rates", true, []),
      section("booking", true, []),
      section("content", true, []),
      section("external", true, []),
      section("missing", false, [draft("governing-law"), draft("entity")]),
    ],
  },
  {
    id: "cancellation",
    namespace: "policies",
    path: "/cancellation",
    status: "confirmed",
    related: [hotelPoliciesLink],
    sections: [
      section("free", false, [confirmed("free-window")]),
      section("late", false, [confirmed("late-window"), draft("late-charge")]),
      section("no-show", false, [draft("no-show-charge")]),
      section("changes", false, [draft("change-window")]),
      section("deposit", false, [draft("deposit-amount"), confirmed("payment-methods")]),
      section("refund", false, [draft("refund-method"), draft("refund-window")]),
      section("force-majeure", false, [draft("force-majeure-rule")]),
    ],
  },
  {
    id: "hotel-policies",
    namespace: "policies",
    path: "/hotel-policies",
    status: "confirmed",
    related: [faqLink],
    sections: [
      section("arrival", false, [
        confirmed("check-in", { kind: "literal", text: hotel.checkIn.value }),
        draft("early-check-in"),
        draft("late-arrival"),
      ]),
      section("departure", false, [
        confirmed("check-out", { kind: "literal", text: hotel.checkOut.value }),
      ]),
      section("guests", false, [confirmed("children"), draft("extra-bed"), draft("max-occupancy")]),
      section("pets", false, [
        confirmed("pets", {
          kind: "i18n",
        }),
      ]),
      section("breakfast", false, [confirmed("breakfast", { kind: "i18n" })]),
      section("transfer", false, [confirmed("transfer", { kind: "i18n" })]),
      section("smoking", false, [confirmed("smoking-policy")]),
      section("id", false, [draft("id-egyptian"), draft("id-foreign")]),
      section("damage", false, [draft("damage-charge")]),
    ],
  },
  {
    id: "cookies",
    namespace: "policies",
    path: "/cookies",
    status: "confirmed",
    related: [googlePrivacy],
    sections: [
      section("tracking", true, []),
      section("storage", true, []),
      section("map", true, []),
      section("changes", true, []),
    ],
  },
  {
    id: "accessibility",
    namespace: "policies",
    path: "/accessibility",
    status: "confirmed",
    related: [],
    sections: [
      section("commitment", true, []),
      section("present", true, []),
      section("limits", true, []),
      section("report", true, []),
    ],
  },
  {
    id: "legal-notice",
    namespace: "legal",
    path: "/legal-notice",
    status: "confirmed",
    related: [],
    sections: [
      section("operator", false, [
        confirmed("trade-name", { kind: "literal", text: hotel.name }),
        confirmed("address", { kind: "i18n" }),
        confirmed("phone", { kind: "literal", text: hotel.contact.landline.display }),
        confirmed("email", { kind: "literal", text: hotel.contact.email.value }),
      ]),
      section("registration", false, [
        draft("legal-name"),
        draft("commercial-register"),
        draft("tourism-license"),
        draft("tax-number"),
      ]),
    ],
  },
  {
    id: "about",
    namespace: "policies",
    path: "/about",
    status: "confirmed",
    related: [hotelPoliciesLink],
    sections: [
      section("location", true, []),
      section("around", true, []),
      section("stay", true, []),
      ...(showTeam ? [section("team", true)] : []),
      section("story", false, [draft("owner-story")]),
    ],
  },
  {
    id: "how-to-book",
    namespace: "policies",
    path: "/how-to-book",
    status: "confirmed",
    related: [cancellationLink, hotelPoliciesLink],
    numbered: true,
    sections: [
      section("choose", true, []),
      section("send", true, []),
      section("confirm", true, [draft("confirmation-time")]),
      section("pay", true, [confirmed("payment-methods")]),
    ],
  },
];
