import { createContext, useContext } from "react";

import type { SessionUser } from "@/lib/auth/session";

export interface AuthSessionValue {
  user: SessionUser | null;
  /** Resolves true only when the persisted session was actually cleared. */
  signOut: () => Promise<boolean>;
}

/**
 * Default value keeps header and menu entries renderable outside the provider
 * (for example in isolated component tests) as signed out.
 */
export const AuthSessionContext = createContext<AuthSessionValue>({
  user: null,
  signOut: async () => false,
});

export function useAuthSession(): AuthSessionValue {
  return useContext(AuthSessionContext);
}
