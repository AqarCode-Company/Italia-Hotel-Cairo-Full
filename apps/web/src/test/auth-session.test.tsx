import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthSessionProvider } from "@/features/auth/session-provider";
import { useAuthSession } from "@/features/auth/session-hooks";

const mocks = vi.hoisted(() => ({ signOut: vi.fn() }));

vi.mock("@/lib/auth/browser-client", () => ({
  getAuthBrowserClient: () => ({
    auth: {
      signOut: mocks.signOut,
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  }),
}));

function Probe() {
  const { user, signOut } = useAuthSession();
  const [result, setResult] = useState("");
  return (
    <div>
      <span data-testid="user">{user?.email ?? "signed-out"}</span>
      <span data-testid="result">{result}</span>
      <button
        type="button"
        onClick={() => {
          void signOut().then((signedOut) => setResult(String(signedOut)));
        }}
      >
        Sign out
      </button>
    </div>
  );
}

function renderProvider(initialUser: { id: string; email: string } | null) {
  return render(
    <AuthSessionProvider initialUser={initialUser}>
      <Probe />
    </AuthSessionProvider>,
  );
}

describe("AuthSessionProvider sign-out", () => {
  beforeEach(() => {
    mocks.signOut.mockReset();
  });

  it("keeps the signed-in user when Supabase returns an error", async () => {
    mocks.signOut.mockResolvedValue({ error: { message: "unavailable" } });
    renderProvider({ id: "user-1", email: "guest@example.com" });

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("false"));
    expect(screen.getByTestId("user")).toHaveTextContent("guest@example.com");
  });

  it("clears the user only after a successful sign-out", async () => {
    mocks.signOut.mockResolvedValue({ error: null });
    renderProvider({ id: "user-1", email: "guest@example.com" });

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent("signed-out"));
    expect(screen.getByTestId("result")).toHaveTextContent("true");
  });
});
