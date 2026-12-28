import { AcceptInviteForm } from "./accept-invite-form";
import { AuthShell } from "@/components/auth-shell";
import { DEFAULT_LOCALE, getDict } from "@/i18n";

export const metadata = { title: "Accept invitation — Italia Hotel Dashboard" };

export default function AcceptInvitePage() {
  const dict = getDict(DEFAULT_LOCALE);
  return (
    <AuthShell title={dict.acceptInvite.title}>
      <AcceptInviteForm dict={dict} />
    </AuthShell>
  );
}
