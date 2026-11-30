import { amenities, getConfirmedAmenities } from "@/data/amenities";
import { faq, getPublishedFaq } from "@/data/faq";
import { gallery } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import ar from "@/data/i18n/ar.json";
import en from "@/data/i18n/en.json";
import { ratings } from "@/data/reviews";
import { rooms, type Room } from "@/data/rooms";
import { publicValue, type Locale } from "@/data/types";

export function getPublishedRooms() {
  return rooms.filter((room) => room.status === "verified");
}

export function getPublishedAmenities() {
  return getConfirmedAmenities();
}

export function buildHotelJsonLd(locale: Locale): Record<string, unknown> {
  const address: Record<string, string> = {};
  const street = publicValue(hotel.address.street);
  const district = publicValue(hotel.address.district);
  const city = publicValue(hotel.address.city);
  const country = publicValue(hotel.address.country);
  const countryCode = publicValue(hotel.address.countryCode);
  const postalCode = publicValue(hotel.address.postalCode);
  if (street) address["streetAddress"] = `${street}, ${hotel.address.floor.value}`;
  if (district) address["addressLocality"] = district;
  if (city) address["addressRegion"] = city;
  if (country) address["addressCountry"] = countryCode ?? country;
  if (postalCode) address["postalCode"] = postalCode;

  const rating = ratings.find((item) => item.platform === "Google" && item.status === "verified");
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: hotel.summary[locale],
    address: { "@type": "PostalAddress", ...address },
    geo: {
      "@type": "GeoCoordinates",
      latitude: publicValue(hotel.geo.latitude),
      longitude: publicValue(hotel.geo.longitude),
    },
    amenityFeature: getPublishedAmenities().map((amenity) => ({
      "@type": "LocationFeatureSpecification",
      name: amenity.label[locale],
      value: true,
    })),
    sameAs: hotel.geo.mapsUrl,
  };

  const checkIn = publicValue(hotel.checkIn);
  if (checkIn) schema["checkInTime"] = checkIn;
  const petsAllowed = publicValue(hotel.petsAllowed);
  if (typeof petsAllowed === "boolean") schema["petsAllowed"] = petsAllowed;
  if (rating) {
    schema["aggregateRating"] = {
      "@type": "AggregateRating",
      ratingValue: rating.score,
      bestRating: rating.outOf,
      ratingCount: rating.reviewCount,
    };
  }
  return schema;
}

export function buildFaqJsonLd(locale: Locale): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: getPublishedFaq().map((item) => ({
      "@type": "Question",
      name: item.q[locale],
      acceptedAnswer: { "@type": "Answer", text: item.a[locale] },
    })),
  };
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const normalizedPhone = phone.replace(/\D/g, "");
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export function getPublishedFaqCount(): number {
  return getPublishedFaq().length;
}

export function getUnconfirmedFaqCount(): number {
  return faq.filter((item) => item.status === "unconfirmed").length;
}

export function getOwnerOnlyAmenityCount(): number {
  return amenities.filter((amenity) => amenity.status === "ownerOnly").length;
}

/** Structured data for one published room. Never emits a price. */
export function buildRoomJsonLd(room: Room, locale: Locale, origin = ""): Record<string, unknown> {
  const beds = publicValue(room.beds);
  const size = publicValue(room.sizeM2);
  const sleeps = publicValue(room.sleeps);
  const features = room.features
    .filter((feature) => feature.status === "verified")
    .map((feature) => feature.value[locale]);
  const photo = room.photoKeys
    .map((key) => gallery.find((image) => image.key === key))
    .find((image): image is (typeof gallery)[number] => Boolean(image));
  const description = [beds?.[locale], ...features].filter(Boolean).join(". ");

  return {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: room.name[locale],
    description,
    url: `${origin}/rooms/${room.id}`,
    ...(photo ? { image: `${origin}${photo.url}` } : {}),
    ...(size ? { floorSize: { "@type": "QuantitativeValue", value: size, unitCode: "MTK" } } : {}),
    ...(sleeps ? { occupancy: { "@type": "QuantitativeValue", value: sleeps } } : {}),
    amenityFeature: features.map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
    containedInPlace: { "@type": "Hotel", name: hotel.name },
  };
}

/** Breadcrumbs for the current URL, using only published, localized labels. */
export function buildBreadcrumbJsonLd(
  locale: Locale,
  pathname: string,
  origin = "",
): Record<string, unknown> {
  const copy = locale === "ar" ? ar : en;
  const segments = pathname.split("/").filter(Boolean);
  const labels: Record<string, string> = {
    rooms: copy.nav.rooms,
    amenities: copy.nav.amenities,
    gallery: copy.nav.gallery,
    location: copy.nav.location,
    reviews: copy.nav.reviews,
    faq: copy.nav.faq,
    contact: copy.nav.contact,
  };
  const itemListElement: Array<Record<string, unknown>> = [
    { "@type": "ListItem", position: 1, name: copy.nav.home, item: `${origin}/` },
  ];

  segments.forEach((segment, index) => {
    const roomFromSlug =
      index === 1 && segments[0] === "rooms"
        ? getPublishedRooms().find((item) => item.id === segment)
        : undefined;
    const name = roomFromSlug?.name[locale] ?? labels[segment] ?? segment;
    itemListElement.push({
      "@type": "ListItem",
      position: index + 2,
      name,
      item: `${origin}/${segments.slice(0, index + 1).join("/")}`,
    });
  });

  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement };
}
