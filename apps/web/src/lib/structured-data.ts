import { getPublishedFaq } from "@/data/faq";
import { photoByKey } from "@/data/gallery";
import { hotel } from "@/data/hotel";
import { policyMode } from "@/data/policies";
import { ratings } from "@/data/reviews";
import { type Room } from "@/data/rooms";
import { publicValue, type Locale } from "@/data/types";
import { getPublishedAmenities, getPublishedRooms, isVisiblePagePath } from "@/lib/published";
import { getT } from "@/i18n";

type JsonLd = Record<string, unknown>;

export function buildHotelJsonLd(locale: Locale): JsonLd {
  const tHotel = getT(locale, "hotel");
  const amenityT = getT(locale, "amenities");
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
  const schema: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: tHotel("summary"),
    address: { "@type": "PostalAddress", ...address },
    geo: {
      "@type": "GeoCoordinates",
      latitude: publicValue(hotel.geo.latitude),
      longitude: publicValue(hotel.geo.longitude),
    },
    amenityFeature: getPublishedAmenities().map((amenity) => ({
      "@type": "LocationFeatureSpecification",
      name: amenityT(`items.${amenity.id}`),
      value: true,
    })),
    sameAs: hotel.geo.mapsUrl,
  };

  const checkIn = publicValue(hotel.checkIn);
  if (checkIn) schema["checkinTime"] = checkIn;
  const checkOut = publicValue(hotel.checkOut);
  if (checkOut) schema["checkoutTime"] = checkOut;
  const numberOfRooms = publicValue(hotel.numberOfRooms);
  if (numberOfRooms !== null && numberOfRooms !== undefined)
    schema["numberOfRooms"] = numberOfRooms;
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

export function buildFaqJsonLd(locale: Locale): JsonLd {
  const tFaq = getT(locale, "faq");
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: getPublishedFaq().map((item) => ({
      "@type": "Question",
      name: tFaq(`items.${item.id}.q`),
      acceptedAnswer: { "@type": "Answer", text: tFaq(`items.${item.id}.a`) },
    })),
  };
}

export function buildRoomJsonLd(room: Room, locale: Locale, origin = ""): JsonLd {
  const tRoom = getT(locale, "room");
  const beds = publicValue(room.beds);
  const size = publicValue(room.sizeM2);
  const sleeps = publicValue(room.sleeps);
  const features = room.features
    .filter((feature) => feature.status === "verified")
    .map((feature) => tRoom(`items.${room.id}.features.${feature.id}`));
  const photo = room.photoKeys.map(photoByKey).find((image) => Boolean(image));
  const description = [beds ? tRoom(`items.${room.id}.beds`) : null, ...features]
    .filter(Boolean)
    .join(". ");

  return {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: tRoom(`items.${room.id}.name`),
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

export function buildBreadcrumbJsonLd(locale: Locale, pathname: string, origin = ""): JsonLd {
  const nav = getT(locale, "nav");
  const roomNs = getT(locale, "room");
  const segments = pathname.split("/").filter(Boolean);
  const labels: Record<string, string> = {
    rooms: nav("rooms"),
    amenities: nav("amenities"),
    gallery: nav("gallery"),
    location: nav("location"),
    reviews: nav("reviews"),
    faq: nav("faq"),
    contact: nav("contact"),
  };
  const itemListElement: JsonLd[] = [
    { "@type": "ListItem", position: 1, name: nav("home"), item: `${origin}/` },
  ];

  segments.forEach((segment, index) => {
    const roomFromSlug =
      index === 1 && segments[0] === "rooms"
        ? getPublishedRooms().find((item) => item.id === segment)
        : undefined;
    const name = roomFromSlug
      ? roomNs(`items.${roomFromSlug.id}.name`)
      : (labels[segment] ?? segment);
    itemListElement.push({
      "@type": "ListItem",
      position: index + 2,
      name,
      item: `${origin}/${segments.slice(0, index + 1).join("/")}`,
    });
  });

  return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement };
}
