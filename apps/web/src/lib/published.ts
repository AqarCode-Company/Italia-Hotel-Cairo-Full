import { policyPages, type PolicyPageContent, type PolicySection } from "@/data/policies";
import { rooms, type PublishedRoom } from "@/data/rooms";

export function getPublishedRooms(): PublishedRoom[] {
  return rooms.filter((room): room is PublishedRoom => room.status === "verified");
}

/**
 * The only place that decides which policy pages, sections and items are
 * visible: confirmed ones. Draft items stay in the data as a list of what the
 * hotel still has to answer, and appear once their status changes.
 */
export function getPublishedPolicies(): PolicyPageContent[] {
  return policyPages
    .filter((page) => page.status === "confirmed")
    .map((page) => ({ ...page, sections: publishSections(page.sections) }))
    .filter((page) => page.sections.length > 0);
}

function publishSections(sections: readonly PolicySection[]): PolicySection[] {
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => item.status === "confirmed"),
    }))
    .filter((section) => section.items.length > 0 || section.hasBody);
}

export function getPolicyPage(key: string): PolicyPageContent | undefined {
  return getPublishedPolicies().find((page) => page.id === key || page.path === key);
}

/** True for static pages and for policy pages that are published. */
export function isVisiblePagePath(path: string): boolean {
  const isPolicyPage = policyPages.some((page) => page.path === path);
  return !isPolicyPage || getPolicyPage(path) !== undefined;
}
