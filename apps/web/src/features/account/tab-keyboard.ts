import type { KeyboardEvent } from "react";

import { accountTabForKey, type AccountTab, type ReadingDirection } from "@/lib/account-profile";

/**
 * Shared roving-tabindex rule for the strip and the panel. Arrow keys follow
 * the reading direction; after a keyboard selection focus moves into the
 * matching panel so the announced content is the visible one.
 */
export function handleAccountTabKey(
  event: KeyboardEvent<HTMLElement>,
  selected: AccountTab,
  direction: ReadingDirection,
  onSelect: (tab: AccountTab) => void,
) {
  const next = accountTabForKey(selected, event.key, direction);
  if (!next) return;
  event.preventDefault();
  onSelect(next);
  window.setTimeout(() => {
    document.getElementById(`account-panel-${next}`)?.focus();
  }, 0);
}
