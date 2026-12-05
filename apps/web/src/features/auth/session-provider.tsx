import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import type { SessionUser } from "@/lib/auth/session";
import { AuthSessionContext } from "./session-hooks";

function userFromSession(session: { user: { id: string; email?: string | null } } | null) {
  if (!session?.user) return null;
  return { id: session.user.id, email: session.user.email ?? null };
}

export function AuthSessionProvider({
  initialUser,
  children,
}: {
  initialUser: SessionUser | null;
  children: ReactNode;
}) {
  // Seeded from the server render so the first client paint matches the HTML.
  const [user, setUser] = useState<SessionUser | null>(initialUser);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    const client = getAuthBrowserClient();
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setUser(userFromSession(session));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = useCallback(async () => {
    const client = getAuthBrowserClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch {
        // A failed network sign-out still clears local state below.
      }
    }
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, signOut }), [signOut, user]);

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}
