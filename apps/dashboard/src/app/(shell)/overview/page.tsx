import { getSessionProfile } from "@/lib/session";
import { redirect } from "next/navigation";
import { OverviewClient } from "./overview-client";

export const metadata = { title: "Overview — Italia Hotel Dashboard" };

export default async function OverviewPage() {
  const session = await getSessionProfile();
  if (!session) redirect("/login");
  return <OverviewClient fullName={session.fullName} />;
}
