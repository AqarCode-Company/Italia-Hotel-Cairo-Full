import type { AuthDict } from "@/i18n/types/auth";

export const auth: AuthDict = {
  login: {
    title: "Sign in",
    email: "Email",
    password: "Password",
    submit: "Sign in",
    submitting: "Signing in…",
    error: "Email or password is incorrect.",
    emailPlaceholder: "staff@example.com",
  },
  acceptInvite: {
    title: "Set your password",
    body: "You will sign in with",
    password: "New password",
    confirm: "Repeat the password",
    submit: "Save and continue",
    submitting: "Saving…",
    checking: "Checking the invitation…",
    invalid: "This invitation link is not valid or has expired. Ask the administrator for a new one.",
    errorShort: "Use at least 8 characters.",
    errorMismatch: "The two passwords do not match.",
    errorWeak: "This password is too easy to guess. Choose a stronger one.",
    error: "The password was not saved. Try again.",
  },
  noAccess: {
    title: "No access",
    body: "This account is not linked to an active staff profile. Contact the administrator to activate your account.",
    signOut: "Sign out",
  },
  setup: {
    title: "Environment setup incomplete",
    body: "The following variables are missing:",
    hint: "Add them to <code>.env.local</code> inside <code>apps/dashboard</code> and restart the server.",
  },
};
