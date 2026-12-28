import { LoginForm } from "./login-form";
import { AuthShell } from "@/components/auth-shell";
import { DEFAULT_LOCALE, getDict } from "@/i18n";
import { getSessionProfile } from "@/lib/session";
import { redirect } from "next/navigation";

export const metadata = { title: "Sign in — Italia Hotel Dashboard" };

export default async function LoginPage() {
  /* Already signed in with a valid profile → go to dashboard */
  const session = await getSessionProfile();
  if (session) redirect("/overview");

  const dict = getDict(DEFAULT_LOCALE);
  return (
    <AuthShell title={dict.login.title}>
      <LoginForm dict={dict} />
    </AuthShell>
  );
}
