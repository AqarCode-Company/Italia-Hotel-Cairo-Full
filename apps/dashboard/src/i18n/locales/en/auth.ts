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
