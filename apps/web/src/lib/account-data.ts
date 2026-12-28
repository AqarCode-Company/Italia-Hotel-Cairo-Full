import { createServerFn } from "@tanstack/react-start";

import { normalizeProfileInput, type ProfileErrors, type ProfileInput } from "./account-profile";
import { getAuthServerClient } from "./auth/server-client";
import { claimMyInquiries, listMyBookings, type BookingSummary } from "./bookings";
import { loadStayWifi, type StayWifi } from "./stay-wifi";

/**
 * Server functions for /account. Every one of them resolves the visitor from
 * the request cookies (getAuthServerClient) and touches only that visitor's
 * rows; RLS is the boundary. No service key is ever used in apps/web.
 */

export interface GuestProfile {
  user_id: string;
  display_name: string;
  phone: string | null;
  country: string | null;
  avatar_path: string | null;
  created_at: string;
  updated_at: string;
}

export type SignInMethod = "google" | "email";

export interface AccountHeaderData {
  profile: GuestProfile;
  email: string | null;
  signInMethods: SignInMethod[];
  avatarUrl: string | null;
}

export interface DeletionRequestSummary {
  status: string;
  requested_at: string;
}

export interface AccountData {
  header: AccountHeaderData | null;
  bookings: BookingSummary[];
  bookingsFailed: boolean;
  wifi: StayWifi | null;
  deletionRequest: DeletionRequestSummary | null;
  failed: boolean;
}

const AVATAR_SIGNED_URL_SECONDS = 600;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ServerClient = NonNullable<ReturnType<typeof getAuthServerClient>>;

async function sessionIdentity(client: ServerClient) {
  const { data } = await client.auth.getClaims();
  const claims = data?.claims as
    { sub?: unknown; email?: unknown; app_metadata?: { providers?: unknown } } | undefined;
  const providers = claims?.app_metadata?.providers;
  return {
    userId: typeof claims?.sub === "string" ? claims.sub : null,
    email: typeof claims?.email === "string" ? claims.email : null,
    signInMethods: (["google", "email"] as const).filter(
      (method) => Array.isArray(providers) && providers.includes(method),
    ),
  };
}

async function signedAvatarUrl(client: ServerClient, path: string | null) {
  if (!path) return null;
  const { data } = await client.storage
    .from("avatars")
    .createSignedUrl(path, AVATAR_SIGNED_URL_SECONDS);
  return data?.signedUrl ?? null;
}

async function openDeletionRequest(
  client: ServerClient,
  userId: string,
): Promise<DeletionRequestSummary | null> {
  const { data } = await client
    .from("account_deletion_requests")
    .select("status, requested_at")
    .eq("user_id", userId)
    .in("status", ["requested", "in_progress"])
    .order("requested_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

const FAILED_ACCOUNT: AccountData = {
  header: null,
  bookings: [],
  bookingsFailed: false,
  wifi: null,
  deletionRequest: null,
  failed: true,
};

/** Reads that do not depend on each other run together: each one is a round trip. */
export const loadAccount = createServerFn({ method: "GET" }).handler(
  async (): Promise<AccountData> => {
    const client = getAuthServerClient();
    if (!client) return FAILED_ACCOUNT;
    try {
      const { userId, email, signInMethods } = await sessionIdentity(client);
      if (!userId) return FAILED_ACCOUNT;

      // The inquiry claim is a POST action (claimGuestInquiries); this GET
      // load only reads, so it never runs claim_inquiries or its triggers.
      const [ensured, bookings, deletionRequest] = await Promise.all([
        client.rpc("ensure_guest_profile"),
        listMyBookings(client, userId).catch(() => null),
        openDeletionRequest(client, userId),
      ]);
      if (ensured.error) throw ensured.error;
      const profile = (
        Array.isArray(ensured.data) ? ensured.data[0] : ensured.data
      ) as GuestProfile;

      const [wifi, avatarUrl] = await Promise.all([
        loadStayWifi(client, bookings ?? []),
        signedAvatarUrl(client, profile.avatar_path),
      ]);

      return {
        header: { profile, email, signInMethods, avatarUrl },
        bookings: bookings ?? [],
        bookingsFailed: bookings === null,
        wifi,
        deletionRequest,
        failed: false,
      };
    } catch {
      return FAILED_ACCOUNT;
    }
  },
);

export interface GuestContact {
  name: string;
  phone: string;
}

/** Name and phone saved on the profile, to fill the booking form. */
export const loadGuestContact = createServerFn({ method: "GET" }).handler(
  async (): Promise<GuestContact | null> => {
    const client = getAuthServerClient();
    if (!client) return null;
    // Owner-only RLS: the only row this can return is the visitor's own.
    const { data } = await client
      .from("guest_profiles")
      .select("display_name, phone")
      .maybeSingle();
    return data ? { name: data.display_name ?? "", phone: data.phone ?? "" } : null;
  },
);

export type ClaimInquiriesResult = { ok: true; claimed: number } | { ok: false };

/**
 * POST-only: attaches unowned inquiries to the signed-in guest. Kept out of
 * loadAccount because the RPC mutates rows and fires the inquiry notification
 * triggers; the client calls it once per session after authentication.
 */
export const claimGuestInquiries = createServerFn({ method: "POST" }).handler(
  async (): Promise<ClaimInquiriesResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false };
    try {
      const claimed = await claimMyInquiries(client);
      return { ok: true, claimed };
    } catch {
      return { ok: false };
    }
  },
);

function profileInput(input: unknown): ProfileInput {
  const record = (input ?? {}) as Record<string, unknown>;
  return {
    displayName: typeof record["displayName"] === "string" ? record["displayName"] : "",
    phone: typeof record["phone"] === "string" ? record["phone"] : "",
    country: typeof record["country"] === "string" ? record["country"] : "",
  };
}

export type SaveProfileResult =
  | { ok: true }
  | { ok: false; reason: "invalid"; errors: ProfileErrors }
  | { ok: false; reason: "unavailable" | "failed" };

export const saveGuestProfile = createServerFn({ method: "POST" })
  .validator(profileInput)
  .handler(async ({ data }): Promise<SaveProfileResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false, reason: "unavailable" };
    const { value, errors } = normalizeProfileInput(data);
    if (Object.keys(errors).length > 0) return { ok: false, reason: "invalid", errors };
    const { userId } = await sessionIdentity(client);
    if (!userId) return { ok: false, reason: "unavailable" };
    const { error } = await client
      .from("guest_profiles")
      .update({
        display_name: value.displayName,
        phone: value.phone,
        country: value.country,
      })
      .eq("user_id", userId);
    return error ? { ok: false, reason: "failed" } : { ok: true };
  });

function avatarPathInput(input: unknown): { avatarPath: string | null } {
  const record = (input ?? {}) as Record<string, unknown>;
  return { avatarPath: record["avatarPath"] === null ? null : String(record["avatarPath"] ?? "") };
}

export type SaveAvatarResult =
  { ok: true } | { ok: false; reason: "invalid" | "unavailable" | "failed" };

/** Points the profile at an uploaded photo, or at none. */
export const saveAvatarPath = createServerFn({ method: "POST" })
  .validator(avatarPathInput)
  .handler(async ({ data }): Promise<SaveAvatarResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false, reason: "unavailable" };
    const { userId } = await sessionIdentity(client);
    if (!userId) return { ok: false, reason: "unavailable" };
    if (data.avatarPath !== null && !data.avatarPath.startsWith(`${userId}/avatar.`)) {
      return { ok: false, reason: "invalid" };
    }
    const { error } = await client
      .from("guest_profiles")
      .update({ avatar_path: data.avatarPath })
      .eq("user_id", userId);
    return error ? { ok: false, reason: "failed" } : { ok: true };
  });

function emailInput(input: unknown): { email: string } {
  const record = (input ?? {}) as Record<string, unknown>;
  return { email: typeof record["email"] === "string" ? record["email"].trim() : "" };
}

export type UpdateEmailResult =
  { ok: true } | { ok: false; reason: "invalid" | "unavailable" | "failed" };

export const updateAccountEmail = createServerFn({ method: "POST" })
  .validator(emailInput)
  .handler(async ({ data }): Promise<UpdateEmailResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false, reason: "unavailable" };
    if (!EMAIL_PATTERN.test(data.email)) return { ok: false, reason: "invalid" };
    // Sends a confirmation link to the new address; the address changes only
    // after that link is opened.
    const { error } = await client.auth.updateUser({ email: data.email });
    if (error) return { ok: false, reason: "failed" };
    return { ok: true };
  });

export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export type ExportResult = { ok: true; data: JsonValue } | { ok: false };

export const exportMyAccount = createServerFn({ method: "POST" }).handler(
  async (): Promise<ExportResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false };
    const { data, error } = await client.rpc("export_my_account");
    if (error) return { ok: false };
    return { ok: true, data: (data ?? {}) as JsonValue };
  },
);

export type DeletionRequestResult = { ok: true; requestedAt: string } | { ok: false };

export const requestAccountDeletion = createServerFn({ method: "POST" }).handler(
  async (): Promise<DeletionRequestResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false };
    const { data, error } = await client.rpc("request_account_deletion");
    if (error || typeof data !== "string") return { ok: false };
    return { ok: true, requestedAt: data };
  },
);
