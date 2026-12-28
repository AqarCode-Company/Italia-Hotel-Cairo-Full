export interface GuestPhoto {
  key: string;
  src: string;
  width: number;
  height: number;
}

/**
 * The first seven start on the page, with the first in the centre. The rest
 * wait and take turns with the photos on the sides.
 */
export const guestPhotos: GuestPhoto[] = [
  { key: "guest-01", src: "/images/impressions/guest-01.webp", width: 1200, height: 1600 },
  { key: "guest-02", src: "/images/impressions/guest-02.webp", width: 1600, height: 900 },
  { key: "guest-03", src: "/images/impressions/guest-03.webp", width: 900, height: 1600 },
  { key: "guest-04", src: "/images/impressions/guest-04.webp", width: 900, height: 1600 },
  { key: "guest-05", src: "/images/impressions/guest-05.webp", width: 900, height: 1600 },
  { key: "guest-06", src: "/images/impressions/guest-06.webp", width: 1200, height: 1600 },
  { key: "guest-07", src: "/images/impressions/guest-07.webp", width: 1600, height: 900 },
  { key: "guest-08", src: "/images/impressions/guest-08.webp", width: 1920, height: 1543 },
  { key: "guest-09", src: "/images/impressions/guest-09.webp", width: 1200, height: 1600 },
  { key: "guest-10", src: "/images/impressions/guest-10.webp", width: 1200, height: 1600 },
];
