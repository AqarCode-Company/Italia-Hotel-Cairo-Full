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
  acceptInvite: {
    title: string;
    body: string;
    password: string;
    confirm: string;
    submit: string;
    submitting: string;
    checking: string;
    invalid: string;
    errorShort: string;
    errorMismatch: string;
    errorWeak: string;
    error: string;
  };
  noAccess: { title: string; body: string; signOut: string };
  setup: { title: string; body: string; hint: string };
}
