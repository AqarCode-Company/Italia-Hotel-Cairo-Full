export const MIN_PASSWORD_LENGTH = 8;

export interface InviteTokens {
  access_token: string;
  refresh_token: string;
}

/** Reads the session Supabase puts after `#` when an invitation link is opened. */
export function parseInviteHash(hash: string): InviteTokens | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  if (params.get("type") !== "invite" || !access_token || !refresh_token) return null;
  return { access_token, refresh_token };
}

export function passwordIssue(password: string, confirm: string): "short" | "mismatch" | null {
  if (password.length < MIN_PASSWORD_LENGTH) return "short";
  return password === confirm ? null : "mismatch";
}
