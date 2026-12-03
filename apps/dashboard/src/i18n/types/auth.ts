export interface AuthDict {
  login: {
    title: string;
    email: string;
    password: string;
    submit: string;
    submitting: string;
    error: string;
    emailPlaceholder: string;
  };
  noAccess: { title: string; body: string; signOut: string };
  setup: { title: string; body: string; hint: string };
}
