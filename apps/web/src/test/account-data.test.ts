import { beforeEach, describe, expect, it, vi } from "vitest";

import { claimGuestInquiries, loadAccount } from "@/lib/account-data";

const mocks = vi.hoisted(() => ({
  claimMyInquiries: vi.fn(),
  listMyBookings: vi.fn(),
  getAuthServerClient: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => {
  const chain = {
    validator: () => chain,
    handler: (handler: unknown) => handler,
  };
  return { createServerFn: () => chain };
});

vi.mock("@/lib/auth/server-client", () => ({
  getAuthServerClient: mocks.getAuthServerClient,
}));

vi.mock("@/lib/bookings", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/bookings")>();
  return {
    ...actual,
    claimMyInquiries: mocks.claimMyInquiries,
    listMyBookings: mocks.listMyBookings,
  };
});

const PROFILE = {
  user_id: "user-1",
  display_name: "",
  phone: null,
  country: null,
  avatar_path: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

function fakeClient() {
  const rpc = vi.fn(async (name: string) => {
    if (name === "ensure_guest_profile") return { data: PROFILE, error: null };
    return { data: 0, error: null };
  });
  const from = vi.fn(() => {
    const builder = {
      select: () => builder,
      eq: () => builder,
      in: () => builder,
      order: () => builder,
      limit: () => builder,
      maybeSingle: async () => ({ data: null }),
    };
    return builder;
  });
  return {
    auth: {
      getClaims: async () => ({
        data: { claims: { sub: "user-1", email: "guest@example.com" } },
      }),
    },
    rpc,
    from,
    storage: {
      from: () => ({ createSignedUrl: async () => ({ data: { signedUrl: null } }) }),
    },
  };
}

describe("loadAccount", () => {
  beforeEach(() => {
    mocks.claimMyInquiries.mockReset();
    mocks.listMyBookings.mockReset();
    mocks.getAuthServerClient.mockReset();
  });

  it("does not call claim_inquiries on the GET path", async () => {
    const client = fakeClient();
    mocks.getAuthServerClient.mockReturnValue(client);
    mocks.listMyBookings.mockResolvedValue([]);

    const result = await loadAccount();

    expect(result.failed).toBe(false);
    expect(client.rpc).not.toHaveBeenCalledWith("claim_inquiries");
    expect(mocks.claimMyInquiries).not.toHaveBeenCalled();
  });
});

describe("loadAccount round trips", () => {
  it("starts the independent reads together", async () => {
    const client = fakeClient();
    mocks.getAuthServerClient.mockReturnValue(client);
    let finish = (_rows: never[]) => {};
    mocks.listMyBookings.mockReset().mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );

    const pending = loadAccount();
    await vi.waitFor(() => expect(client.from).toHaveBeenCalledWith("account_deletion_requests"));
    expect(client.rpc).toHaveBeenCalledWith("ensure_guest_profile");
    finish([]);
    expect((await pending).failed).toBe(false);
  });
});

describe("claimGuestInquiries", () => {
  beforeEach(() => {
    mocks.claimMyInquiries.mockReset();
    mocks.getAuthServerClient.mockReset();
  });

  it("runs the claim from the POST server function", async () => {
    mocks.getAuthServerClient.mockReturnValue(fakeClient());
    mocks.claimMyInquiries.mockResolvedValue(2);

    await expect(claimGuestInquiries()).resolves.toEqual({ ok: true, claimed: 2 });
    expect(mocks.claimMyInquiries).toHaveBeenCalledTimes(1);
  });
});
