import type { Fact } from "./types";

export const FACEBOOK_URL =
  "https://www.facebook.com/profile.php?id=61576867114795&mibextid=wwXIfr&rdid=cVWoz9RkdlhFmlrh&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1Z4D5LfkgN%2F%3Fmibextid%3DwwXIfr#";

// Set when the official page exists; icon stays non-clickable while null.
export const INSTAGRAM_URL: string | null = null;
export const X_URL: string | null = null;

export const hotel = {
  name: "Italia Hotel Cairo",
  alternateNames: ["Italia House Hotel", "Italia House Hotel Cairo"],
  address: {
    street: { value: "45 Champollion Road", status: "verified" },
    floor: { value: "6th floor", status: "verified" },
    district: { value: "Downtown Cairo", status: "verified" },
    city: { value: "Cairo", status: "verified" },
    country: { value: "Egypt", status: "verified" },
    countryCode: { value: "EG", status: "verified" },
    postalCode: { value: "11757", status: "unconfirmed" },
  },
  geo: {
    latitude: { value: 30.0521591, status: "verified" },
    longitude: { value: 31.2400226, status: "verified" },
    placeId: "ChIJjXYqbABBWBQR0ZNuG8MRQ1g",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Italia+Hotel+Cairo&query_place_id=ChIJjXYqbABBWBQR0ZNuG8MRQ1g",
    mapEmbedUrl: "https://www.google.com/maps?q=Italia+Hotel+Cairo&z=16&output=embed",
  },
  // Context only. These are not rendered as public facts until verified.
  openedYear: { value: 2025, status: "unconfirmed" } satisfies Fact<number>,
  starRating: { value: 3, status: "unconfirmed" } satisfies Fact<number>,
  numberOfRooms: { value: 5, status: "owner" } satisfies Fact<number>,
  checkIn: { value: "14:00", status: "verified" } satisfies Fact<string>,
  checkOut: { value: "12:00", status: "owner" } satisfies Fact<string>,
  petsAllowed: { value: false, status: "verified" } satisfies Fact<boolean>,
  policies: {
    parking: { value: "available", status: "unconfirmed" } satisfies Fact<string>,
    breakfast: {
      value: "available_paid_or_included_by_rate",
      status: "verified",
    } satisfies Fact<string>,
    airportTransfer: { value: "available_paid", status: "verified" } satisfies Fact<string>,
    children: { value: "unconfirmed", status: "unconfirmed" } satisfies Fact<string>,
  },
  contact: {
    phone: {
      value: "+201030909222",
      display: "0103 090 9222",
      status: "owner",
    } satisfies Fact<string> & { display: string },
    landline: {
      value: "+20227734778",
      display: "02 2773 4778",
      status: "verified",
    } satisfies Fact<string> & { display: string },
    whatsapp: { value: "+201112227679", status: "owner" } satisfies Fact<string>,
    email: { value: "italiahotelcai@gmail.com", status: "owner" } satisfies Fact<string>,
  },
  social: {
    facebook: { value: FACEBOOK_URL, status: "owner" } satisfies Fact<string>,
  },
  nearby: [
    { id: "metro-gamal-abdel-nasser", distance: { value: "190 m", status: "verified" } },
    { id: "metro-orabi", distance: { value: "620 m", status: "verified" } },
    { id: "museum", distance: { value: "0.8 km", status: "verified" } },
    { id: "tahrir", distance: { value: "0.9 km", status: "verified" } },
    { id: "talaat-harb", distance: { value: "walking distance", status: "verified" } },
    { id: "zamalek", distance: { value: "1.5 km", status: "verified" } },
    { id: "airport", distance: { value: "about 16–17 km", status: "verified" } },
  ],
} as const;
