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

export interface AccountHeaderData {
  profile: GuestProfile;
  email: string | null;
  bookingCount: number;
  avatarUrl: string | null;
}

export interface DeletionRequestSummary {
  status: string;
  requested_at: string;
}

export interface AccountData {
  header: AccountHeaderData | null;
  bookings: BookingSummary[];
  claimed: number;
  bookingsFailed: boolean;
  wifi: StayWifi | null;
  deletionRequest: DeletionRequestSummary | null;
  failed: boolean;
}

const AVATAR_SIGNED_URL_SECONDS = 600;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sessionEmail(client: NonNullable<ReturnType<typeof getAuthServerClient>>) {
  const { data } = await client.auth.getClaims();
  const claims = data?.claims as { sub?: unknown; email?: unknown } | undefined;
  return {
    userId: typeof claims?.sub === "string" ? claims.sub : null,
    email: typeof claims?.email === "string" ? claims.email : null,
  };
}

export const loadAccount = createServerFn({ method: "GET" }).handler(
  async (): Promise<AccountData> => {
    const client = getAuthServerClient();
    if (!client) {
      return {
        header: null,
        bookings: [],
        claimed: 0,
        bookingsFailed: false,
        wifi: null,
        deletionRequest: null,
        failed: true,
      };
    }
    try {
      const { userId, email } = await sessionEmail(client);
      if (!userId) {
        return {
          header: null,
          bookings: [],
          claimed: 0,
          bookingsFailed: false,
          wifi: null,
          deletionRequest: null,
          failed: true,
        };
      }

      const { data: ensured, error: ensureError } = await client.rpc("ensure_guest_profile");
      if (ensureError) throw ensureError;
      const profile = (Array.isArray(ensured) ? ensured[0] : ensured) as GuestProfile;

      let bookings: BookingSummary[] = [];
      let bookingsFailed = false;
      try {
        // The inquiry claim is a POST action (claimGuestInquiries); this GET
        // load only reads, so it never runs claim_inquiries or its triggers.
        bookings = await listMyBookings(client);
      } catch {
        bookingsFailed = true;
      }
      const wifi = await loadStayWifi(client, bookings);

      const { count } = await client
        .from("inquiries")
        .select("reference_code", { count: "exact", head: true });

      const { data: deletion } = await client
        .from("account_deletion_requests")
        .select("status, requested_at")
        .in("status", ["requested", "in_progress"])
        .order("requested_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      let avatarUrl: string | null = null;
      if (profile.avatar_path) {
        const { data: signed } = await client.storage
          .from("avatars")
          .createSignedUrl(profile.avatar_path, AVATAR_SIGNED_URL_SECONDS);
        avatarUrl = signed?.signedUrl ?? null;
      }

      return {
        header: { profile, email, bookingCount: count ?? 0, avatarUrl },
        bookings,
        claimed: 0,
        bookingsFailed,
        wifi,
        deletionRequest: (deletion as DeletionRequestSummary | null) ?? null,
        failed: false,
      };
    } catch {
      return {
        header: null,
        bookings: [],
        claimed: 0,
        bookingsFailed: false,
        wifi: null,
        deletionRequest: null,
        failed: true,
      };
    }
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
  | { ok: true; profile: NormalizedProfileResult }
  | { ok: false; reason: "invalid"; errors: ProfileErrors }
  | { ok: false; reason: "unavailable" | "failed" };

interface NormalizedProfileResult {
  display_name: string;
  phone: string | null;
  country: string | null;
}

export const saveGuestProfile = createServerFn({ method: "POST" })
  .validator(profileInput)
  .handler(async ({ data }): Promise<SaveProfileResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false, reason: "unavailable" };
    const { value, errors } = normalizeProfileInput(data);
    if (Object.keys(errors).length > 0) return { ok: false, reason: "invalid", errors };
    const { userId } = await sessionEmail(client);
    if (!userId) return { ok: false, reason: "unavailable" };
    const { error } = await client
      .from("guest_profiles")
      .update({
        display_name: value.displayName,
        phone: value.phone,
        country: value.country,
      })
      .eq("user_id", userId);
    if (error) return { ok: false, reason: "failed" };
    return {
      ok: true,
      profile: { display_name: value.displayName, phone: value.phone, country: value.country },
    };
  });

function avatarPathInput(input: unknown): { avatarPath: string } {
  const record = (input ?? {}) as Record<string, unknown>;
  return { avatarPath: typeof record["avatarPath"] === "string" ? record["avatarPath"] : "" };
}

export type SaveAvatarResult =
  | { ok: true; avatarPath: string; avatarUrl: string | null }
  | { ok: false; reason: "invalid" | "unavailable" | "failed" };

export const saveAvatarPath = createServerFn({ method: "POST" })
  .validator(avatarPathInput)
  .handler(async ({ data }): Promise<SaveAvatarResult> => {
    const client = getAuthServerClient();
    if (!client) return { ok: false, reason: "unavailable" };
    const { userId } = await sessionEmail(client);
    if (!userId) return { ok: false, reason: "unavailable" };
    const prefix = `${userId}/avatar.`;
    if (!data.avatarPath.startsWith(prefix)) return { ok: false, reason: "invalid" };
    const { error } = await client
      .from("guest_profiles")
      .update({ avatar_path: data.avatarPath })
      .eq("user_id", userId);
    if (error) return { ok: false, reason: "failed" };
    const { data: signed } = await client.storage
      .from("avatars")
      .createSignedUrl(data.avatarPath, AVATAR_SIGNED_URL_SECONDS);
    return { ok: true, avatarPath: data.avatarPath, avatarUrl: signed?.signedUrl ?? null };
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
