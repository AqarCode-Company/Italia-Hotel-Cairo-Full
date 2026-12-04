export interface GuestPhoto {
  key: string;
  src: string;
  width: number;
  height: number;
}

export const guestPhotos: GuestPhoto[] = [
  { key: "guest-01", src: "/images/impressions/guest-01.webp", width: 1200, height: 1600 },
  { key: "guest-02", src: "/images/impressions/guest-02.webp", width: 1600, height: 900 },
  { key: "guest-03", src: "/images/impressions/guest-03.webp", width: 900, height: 1600 },
  { key: "guest-04", src: "/images/impressions/guest-04.webp", width: 900, height: 1600 },
  { key: "guest-05", src: "/images/impressions/guest-05.webp", width: 900, height: 1600 },
  { key: "guest-06", src: "/images/impressions/guest-06.webp", width: 1200, height: 1600 },
  { key: "guest-07", src: "/images/impressions/guest-07.webp", width: 1600, height: 900 },
];
