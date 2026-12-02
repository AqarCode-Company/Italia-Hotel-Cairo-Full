import type { Dict } from "./ar";

export const en: Dict = {
  locale: "en" as const,
  dir: "ltr" as const,

  appName: "Italia Hotel Cairo — Dashboard",
  loading: "Loading…",
  saving: "Saving…",
  comingSoon: "Coming soon",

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

  nav: {
    overview: "Overview",
    inquiries: "Inquiries",
    rooms: "Rooms",
    rates: "Rates",
    users: "Staff",
    audit: "Audit log",
  },

  topbar: {
    openMenu: "Open menu",
    closeMenu: "Close menu",
    toggleTheme: "Toggle theme",
    switchToEn: "English",
    switchToAr: "العربية",
    signOut: "Sign out",
    myAccount: "My account",
  },

  sidebar: {
    expand: "Expand sidebar",
    collapse: "Collapse sidebar",
  },

  roles: {
    admin: "Admin",
    reception: "Reception",
  },

  overview: {
    greeting: "Hello, {{name}}!",
    subtitle: "This is the Italia Hotel Cairo management dashboard.",
    placeholder: "Inquiry data will appear here soon.",
  },

  placeholder: {
    title: "{{page}} — Coming soon",
    body: "This page is under construction.",
  },
};
