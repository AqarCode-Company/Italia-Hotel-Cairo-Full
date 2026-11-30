import type { Fact, LocalizedText } from "./types";

export const hotel = {
  name: "Italia Hotel Cairo",
  tagline: {
    en: "A hotel in the heart of everything",
    ar: "فندق في قلب كل حاجة",
  } satisfies LocalizedText,
  summary: {
    en: "A city-centre stay on 45 Champollion Road in Downtown Cairo, near Gamal Abdel Nasser metro station, Tahrir Square and the Egyptian Museum.",
    ar: "إقامة في قلب وسط البلد، في ٤٥ شارع شامبليون، بالقرب من محطة مترو جمال عبد الناصر وميدان التحرير والمتحف المصري.",
  } satisfies LocalizedText,
  address: {
    street: { value: "45 Champollion Road", status: "verified" },
    floor: { value: "6th floor", status: "verified" },
    district: { value: "Downtown Cairo", status: "verified" },
    city: { value: "Cairo", status: "verified" },
    country: { value: "Egypt", status: "verified" },
    countryCode: { value: "EG", status: "verified" },
    postalCode: { value: "11757", status: "unconfirmed" },
    localized: {
      en: "45 Champollion Road, 6th floor, Downtown Cairo, Egypt",
      ar: "٤٥ شارع شامبليون، الدور السادس، وسط البلد، القاهرة، مصر",
    } satisfies LocalizedText,
  },
  geo: {
    latitude: { value: 30.0521591, status: "verified" },
    longitude: { value: 31.2400226, status: "verified" },
    placeId: "ChIJjXYqbABBWBQR0ZNuG8MRQ1g",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Italia+Hotel+Cairo&query_place_id=ChIJjXYqbABBWBQR0ZNuG8MRQ1g",
    mapEmbedUrl: "https://www.google.com/maps?q=Italia+Hotel+Cairo&z=16&output=embed",
  },
  checkIn: { value: "14:00", status: "verified" } satisfies Fact<string>,
  checkOut: { value: "13:00", status: "unconfirmed" } satisfies Fact<string>,
  petsAllowed: { value: false, status: "verified" } satisfies Fact<boolean>,
  policies: {
    parking: { value: "available", status: "unconfirmed" } satisfies Fact<string>,
    breakfast: {
      value: "available_paid_or_included_by_rate",
      status: "verified",
    } satisfies Fact<string>,
    airportTransfer: { value: "available_paid", status: "verified" } satisfies Fact<string>,
  },
  contact: {
    landline: {
      value: "+20227734778",
      display: "02 2773 4778",
      status: "verified",
    } satisfies Fact<string> & { display: string },
    whatsapp: { value: "+201030909222", status: "owner" } satisfies Fact<string>,
    email: { value: "italiahotelcai@gmail.com", status: "owner" } satisfies Fact<string>,
  },
  nearby: [
    {
      name: { en: "Gamal Abdel Nasser metro station", ar: "محطة مترو جمال عبد الناصر" },
      distance: { value: "190 m", status: "verified" },
    },
    {
      name: { en: "Orabi metro station", ar: "محطة مترو العرابي" },
      distance: { value: "620 m", status: "verified" },
    },
    {
      name: { en: "Egyptian Museum", ar: "المتحف المصري" },
      distance: { value: "0.8 km", status: "verified" },
    },
    {
      name: { en: "Tahrir Square", ar: "ميدان التحرير" },
      distance: { value: "0.9 km", status: "verified" },
    },
    {
      name: { en: "Talaat Harb Street", ar: "شارع طلعت حرب" },
      distance: { value: "walking distance", status: "verified" },
    },
    {
      name: { en: "Zamalek", ar: "الزمالك" },
      distance: { value: "1.5 km", status: "verified" },
    },
    {
      name: { en: "Cairo International Airport", ar: "مطار القاهرة الدولي" },
      distance: { value: "about 16–17 km", status: "verified" },
    },
  ],
} as const;