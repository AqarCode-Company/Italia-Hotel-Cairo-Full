import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthPage } from "@/features/auth/auth-page";

const mocks = vi.hoisted(() => ({
  signInWithOtp: vi.fn(),
  signInWithOAuth: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    activeProps,
    activeOptions: _activeOptions,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    activeProps?: Record<string, unknown>;
    activeOptions?: unknown;
  }) => (
    <a
      href={to}
      {...activeProps}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        props.onClick?.(event);
      }}
    />
  ),
}));

vi.mock("@/lib/auth/env", () => ({
  authConfigured: () => true,
  googleAuthEnabled: () => true,
}));

vi.mock("@/lib/auth/browser-client", () => ({
  getAuthBrowserClient: () => ({
    auth: {
      signInWithOtp: mocks.signInWithOtp,
      signInWithOAuth: mocks.signInWithOAuth,
    },
  }),
}));

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({
    locale: "en",
    t: (key: string, options?: Record<string, unknown>) => {
      const strings: Record<string, string> = {
        "meta.title": "Guest sign-in",
        "title.signIn": "Sign in",
        "title.createAccount": "Create account",
        subtitle: "Sign in to manage your booking.",
        "tabs.signIn": "Sign in",
        "tabs.createAccount": "Create account",
        "email.label": "Email address",
        "email.hint": "We will send a secure link.",
        "email.placeholder": "you@example.com",
        "errors.unavailable": "Sign-in is not available right now.",
        "errors.generic": "We could not send the magic link. Please try again.",
        "errors.sendFailed": "We could not send the sign-in email. Please try again in a moment.",
        "errors.rateLimited":
          "Too many sign-in emails were requested. Please wait a minute and try again.",
        "magicLink.pending": "Sending link...",
        "magicLink.submit": "Send magic link",
        "magicLink.sentTitle": "Check your email",
        "magicLink.sentBody": "We sent a link to {email}.",
        "magicLink.sentBodyNeutral":
          "If an account exists for this email, we have sent you a sign-in link.",
        "magicLink.resend": "Resend",
        "magicLink.resendIn": "Resend in {seconds}s",
        "magicLink.changeEmail": "Change email",
        divider: "or",
        "google.submit": "Continue with Google",
      };
      let value = strings[key] ?? key;
      if (typeof options?.["email"] === "string") {
        value = value.replace("{email}", options["email"]);
      }
      if (typeof options?.["seconds"] === "number") {
        value = value.replace("{seconds}", String(options["seconds"]));
      }
      return value;
    },
  }),
  useHotelSite: () => ({
    locale: "en",
    setLocale: () => {},
    theme: "system",
    resolvedTheme: "light",
    toggleTheme: () => {},
    selectedRoom: null,
    setSelectedRoom: () => {},
  }),
}));

function renderAuthPage(initialMode: "signin" | "signup" = "signin") {
  return render(<AuthPage initialMode={initialMode} next="/account" />);
}

describe("AuthPage auth request failures", () => {
  beforeEach(() => {
    mocks.signInWithOtp.mockReset();
    mocks.signInWithOAuth.mockReset();
  });

  it("resets the pending state and shows an error when the magic link request rejects", async () => {
    mocks.signInWithOtp.mockRejectedValueOnce(new Error("network down"));
    const { container } = renderAuthPage("signin");

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "guest@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Send magic link" })).toBeEnabled(),
    );
    expect(screen.queryByRole("button", { name: "Sending link..." })).not.toBeInTheDocument();
  });

  it("resets the pending state and shows an error when the Google sign-in rejects", async () => {
    mocks.signInWithOAuth.mockRejectedValueOnce(new Error("offline"));
    renderAuthPage("signin");

    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Continue with Google" })).toBeEnabled(),
    );
  });

  it("keeps the sign-in response neutral when the email has no account", async () => {
    mocks.signInWithOtp.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { name: "AuthApiError" },
    });
    const { container } = renderAuthPage("signin");

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "guest@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(
        screen.getByText("If an account exists for this email, we have sent you a sign-in link."),
      ).toBeInTheDocument(),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Check your email")).toBeInTheDocument();
  });

  it("shows the mail-delivery error instead of the neutral state", async () => {
    mocks.signInWithOtp.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: {
        name: "AuthApiError",
        status: 500,
        code: "unexpected_failure",
        message: "Error sending confirmation email",
      },
    });
    const { container } = renderAuthPage("signin");

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "guest@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "We could not send the sign-in email. Please try again in a moment.",
      ),
    );
    expect(screen.queryByText("Check your email")).not.toBeInTheDocument();
  });

  it("shows the rate-limit error instead of the neutral state", async () => {
    mocks.signInWithOtp.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: {
        name: "AuthApiError",
        status: 429,
        code: "over_email_send_rate_limit",
        message: "Email rate limit exceeded",
      },
    });
    const { container } = renderAuthPage("signin");

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "guest@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Too many sign-in emails were requested. Please wait a minute and try again.",
      ),
    );
    expect(screen.queryByText("Check your email")).not.toBeInTheDocument();
  });

  it("shows the generic error when create-account submission fails", async () => {
    mocks.signInWithOtp.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { name: "AuthApiError" },
    });
    const { container } = renderAuthPage("signup");

    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "guest@example.com" },
    });
    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Send magic link" })).toBeEnabled(),
    );
  });
});
