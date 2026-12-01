import { getConfirmedAmenities } from "@/data/amenities";
import {
  policyPages,
  type PolicyItem,
  type PolicyMode,
  type PolicyPageContent,
  type PolicySection,
} from "@/data/policies";
import { rooms, type PublishedRoom } from "@/data/rooms";

export function getPublishedRooms(): PublishedRoom[] {
  return rooms.filter((room): room is PublishedRoom => room.status === "verified");
}

export function getPublishedAmenities() {
  return getConfirmedAmenities();
}

export interface PublishedPolicyItem extends PolicyItem {
  readonly showPlaceholder: boolean;
}

export interface PublishedPolicySection extends Omit<PolicySection, "items"> {
  readonly items: readonly PublishedPolicyItem[];
}

export interface PublishedPolicyPage extends Omit<PolicyPageContent, "sections"> {
  readonly sections: readonly PublishedPolicySection[];
  readonly placeholderCount: number;
  readonly indexable: boolean;
}

function publishItems(items: readonly PolicyItem[], mode: PolicyMode): PublishedPolicyItem[] {
  return items
    .filter((item) => mode === "demo" || item.status === "confirmed")
    .map((item) => ({ ...item, showPlaceholder: item.status === "draft" }));
}

function publishSections(
  sections: readonly PolicySection[],
  mode: PolicyMode,
): PublishedPolicySection[] {
  return sections
    .map((section) => ({ ...section, items: publishItems(section.items, mode) }))
    .filter((section) => mode === "demo" || section.items.length > 0 || section.hasBody);
}

function publishPage(page: PolicyPageContent, mode: PolicyMode): PublishedPolicyPage | null {
  if (mode === "live" && page.status !== "confirmed") return null;
  const sections = publishSections(page.sections, mode);
  if (sections.length === 0) return null;
  const placeholderCount = sections.reduce(
    (total, section) => total + section.items.filter((item) => item.showPlaceholder).length,
    0,
  );
  return {
    ...page,
    sections,
    placeholderCount,
    indexable: mode === "live" || placeholderCount === 0,
  };
}

/**
 * The only place that decides which policy pages, sections and items are
 * visible. Demo mode keeps every page and renders draft values as open fields;
 * live mode hides draft items and removes pages whose basis is still a draft.
 */
export function getPublishedPolicies(mode: PolicyMode): PublishedPolicyPage[] {
  return policyPages
    .map((page) => publishPage(page, mode))
    .filter((page): page is PublishedPolicyPage => page !== null);
}

export function getPolicyPage(mode: PolicyMode, key: string): PublishedPolicyPage | undefined {
  return getPublishedPolicies(mode).find((page) => page.id === key || page.path === key);
}

/** True for static pages and for policy pages that are published in this mode. */
export function isVisiblePagePath(path: string, mode: PolicyMode): boolean {
  const isPolicyPage = policyPages.some((page) => page.path === path);
  return !isPolicyPage || getPolicyPage(mode, path) !== undefined;
}
