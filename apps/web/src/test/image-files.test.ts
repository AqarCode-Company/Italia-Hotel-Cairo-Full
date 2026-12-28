import { readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

import { gallery, photoThumbUrl, responsiveImageProps } from "@/data/gallery";
import { guestPhotos } from "@/data/guest-photos";
import { roomPhotos } from "@/data/room-photos";

const root = join(process.cwd(), "public/images");
const folders = ["rooms", "common-areas", "food", "city", "impressions"];

const filesOnDisk = folders.flatMap((folder) =>
  readdirSync(join(root, folder), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `/images/${relative(root, join(entry.parentPath, entry.name))}`),
);

const photoUrls = [
  ...gallery.map((photo) => photo.url),
  ...roomPhotos.map((photo) => photo.url),
  ...guestPhotos.map((photo) => photo.src),
].filter((url) => folders.some((folder) => url.startsWith(`/images/${folder}/`)));

const filesUsed = photoUrls.flatMap((url) => {
  const srcSet = responsiveImageProps(url, "editorial").srcSet ?? "";
  return [photoThumbUrl(url), ...srcSet.split(", ").map((candidate) => candidate.split(" ")[0])];
});

describe("photo files", () => {
  it("offers only files that exist, and keeps no unused copies", () => {
    expect([...new Set(filesUsed)].sort()).toEqual([...filesOnDisk].sort());
  });
});
