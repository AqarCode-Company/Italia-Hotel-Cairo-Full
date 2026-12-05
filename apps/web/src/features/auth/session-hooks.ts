import { createContext, useContext } from "react";

import type { SessionUser } from "@/lib/auth/session";

export interface AuthSessionValue {
  user: SessionUser | null;
  signOut: () => Promise<void>;
}

/**
 * Default value keeps header and menu entries renderable outside the provider
 * (for example in isolated component tests) as signed out.
 */
export const AuthSessionContext = createContext<AuthSessionValue>({
  user: null,
  signOut: async () => {},
});

export function useAuthSession(): AuthSessionValue {
  return useContext(AuthSessionContext);
}
