export interface Amenity {
  id: string;
  icon: string;
  status: "confirmed" | "ownerOnly";
}

const amenities: Amenity[] = [
  { id: "wifi", icon: "Wifi", status: "confirmed" },
  { id: "front-desk-24", icon: "Clock3", status: "confirmed" },
  { id: "security-24", icon: "ShieldCheck", status: "confirmed" },
  { id: "ac", icon: "Snowflake", status: "confirmed" },
  { id: "satellite-tv", icon: "Tv", status: "confirmed" },
  { id: "private-bathroom", icon: "Bath", status: "confirmed" },
  { id: "kettle", icon: "Coffee", status: "confirmed" },
  { id: "breakfast", icon: "UtensilsCrossed", status: "confirmed" },
  { id: "shared-kitchen", icon: "CookingPot", status: "confirmed" },
  { id: "airport-transfer", icon: "Car", status: "confirmed" },
  { id: "elevator", icon: "ArrowUpDown", status: "confirmed" },
  { id: "luggage-storage", icon: "Briefcase", status: "confirmed" },
  { id: "laundry", icon: "Shirt", status: "confirmed" },
  { id: "housekeeping", icon: "Sparkles", status: "confirmed" },
  { id: "currency-exchange", icon: "Banknote", status: "confirmed" },
  { id: "minimarket", icon: "Store", status: "ownerOnly" },
  { id: "tours-tickets", icon: "Map", status: "confirmed" },
  { id: "microwave-safe", icon: "Lock", status: "ownerOnly" },
];

export const excludedFakeClaims = [
  "jacuzzi",
  "executive lounge",
  "outdoor fireplace",
  "in-room kitchen",
  "minibar",
  "swimming pool",
  "tennis courts",
  "horse riding",
] as const;

export function getConfirmedAmenities(): Amenity[] {
  return amenities.filter((amenity) => amenity.status === "confirmed");
}
