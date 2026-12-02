import { notFound, redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { fetchInquiryById, fetchNotes, fetchHistory } from "@/lib/inquiry-queries";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { InquiryDetailClient } from "./inquiry-detail-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function InquiryDetailPage({ params }: PageProps) {
  const session = await getSessionProfile();
  if (!session) redirect("/login");

  const { id } = await params;

  // Validate that id looks like a UUID (prevents junk requests)
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const [inquiry, notes, history] = await Promise.all([
    fetchInquiryById(supabase, id),
    fetchNotes(supabase, id),
    fetchHistory(supabase, id),
  ]);

  if (!inquiry) notFound();

  const dict = getDict(DEFAULT_LOCALE);

  return (
    <InquiryDetailClient
      inquiry={inquiry}
      notes={notes}
      history={history}
      currentUserId={session.userId}
      dict={dict}
    />
  );
}
