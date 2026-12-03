"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionProfile } from "@/lib/session";
import type { InquiryStatus } from "@/lib/inquiry-types";

/** Update inquiry status. The DB trigger writes the history row. */
export async function updateStatusAction(
  inquiryId: string,
  newStatus: InquiryStatus,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session) return { ok: false, error: "auth" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("inquiries")
    .update({ status: newStatus })
    .eq("id", inquiryId);

  if (error) return { ok: false, error: "db" };
  revalidatePath(`/inquiries/${inquiryId}`);
  revalidatePath("/inquiries");
  revalidatePath("/overview");
  return { ok: true };
}

/** Add an internal note. author_id = verified current user id. */
export async function addNoteAction(
  inquiryId: string,
  body: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session) return { ok: false, error: "auth" };

  const trimmed = body.trim();
  if (trimmed.length === 0) return { ok: false, error: "empty" };
  if (trimmed.length > 2000) return { ok: false, error: "long" };

  const supabase = await createClient();
  const { error } = await supabase.from("inquiry_notes").insert({
    inquiry_id: inquiryId,
    author_id: session.userId,
    body: trimmed,
  });

  if (error) return { ok: false, error: "db" };
  revalidatePath(`/inquiries/${inquiryId}`);
  return { ok: true };
}

/** Update quoted amount and currency (internal only, never shown to guest). */
export async function updateQuoteAction(
  inquiryId: string,
  amount: number | null,
  currency: "EGP" | "USD" | null,
): Promise<{ ok: boolean; error?: string }> {
  const session = await getSessionProfile();
  if (!session) return { ok: false, error: "auth" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("inquiries")
    .update({ quoted_amount: amount, quoted_currency: currency })
    .eq("id", inquiryId);

  if (error) return { ok: false, error: "db" };
  revalidatePath(`/inquiries/${inquiryId}`);
  return { ok: true };
}

/** Create a manual inquiry. Only these fields are accepted; source is forced. */
export async function createInquiryAction(formData: FormData): Promise<{
  ok: boolean;
  id?: string;
  referenceCode?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}> {
  const session = await getSessionProfile();
  if (!session) return { ok: false, error: "auth" };

  const get = (k: string) => (formData.get(k) as string | null)?.trim() ?? "";
  const guestName = get("guest_name");
  const phone = get("contact_phone") || null;
  const email = get("contact_email") || null;
  const source = get("source");
  const checkIn = get("check_in") || null;
  const checkOut = get("check_out") || null;
  const guestsRaw = get("guests");
  const roomId = get("room_id") || null;
  const language = get("language") || null;
  const nationalityGroup = get("nationality_group") || null;
  const arrivalTime = get("arrival_time") || null;
  const notes = get("notes") || null;

  const fieldErrors: Record<string, string> = {};

  if (guestName.length < 2 || guestName.length > 120) fieldErrors.guest_name = "errorName";
  if (!phone && !email) fieldErrors.contact = "errorContact";
  if (phone && !/^[0-9+() -]{6,25}$/.test(phone)) fieldErrors.contact_phone = "errorPhone";
  if (email && (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))
    fieldErrors.contact_email = "errorEmail";

  if (checkIn && checkOut && checkOut <= checkIn) fieldErrors.check_out = "errorDateOrder";

  const guests = guestsRaw ? parseInt(guestsRaw, 10) : null;
  if (guests !== null && (!Number.isInteger(guests) || guests < 1 || guests > 20))
    fieldErrors.guests = "errorGuests";

  if (arrivalTime && arrivalTime.length > 40) fieldErrors.arrival_time = "errorArrival";
  if (notes && notes.length > 1000) fieldErrors.notes = "errorNotes";

  const validSources = ["phone", "walk_in", "whatsapp", "manual"];
  if (!validSources.includes(source)) fieldErrors.source = "errorSubmit";

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };

  const supabase = await createClient();

  // Resolve room_label from the selected room (read under RLS; null if no room chosen)
  let roomLabel: string | null = null;
  if (roomId) {
    const { data: room } = await supabase
      .from("rooms")
      .select("name_en, name_ar")
      .eq("id", roomId)
      .single();
    if (room) roomLabel = room.name_en ?? room.name_ar ?? null;
  }

  const { data, error } = await supabase
    .from("inquiries")
    .insert({
      guest_name: guestName,
      contact_phone: phone,
      contact_email: email,
      source,
      check_in: checkIn,
      check_out: checkOut,
      guests: guests ?? null,
      room_id: roomId,
      room_label: roomLabel,
      language: language || null,
      nationality_group: nationalityGroup || null,
      arrival_time: arrivalTime,
      notes: notes,
      created_by: session.userId,
    })
    .select("id, reference_code")
    .single();

  if (error || !data) return { ok: false, error: "db" };
  revalidatePath("/inquiries");
  revalidatePath("/overview");
  return { ok: true, id: data.id as string, referenceCode: data.reference_code as string };
}
