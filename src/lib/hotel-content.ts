import { amenities, getConfirmedAmenities } from "@/data/amenities";
import { faq, getPublishedFaq } from "@/data/faq";
import { hotel } from "@/data/hotel";
import { ratings } from "@/data/reviews";
import { rooms } from "@/data/rooms";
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