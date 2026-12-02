import { LoginForm } from "./login-form";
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
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="inline-block rounded-xl bg-brand-teal px-4 py-2 font-semibold tracking-wide text-white">
            Italia Hotel
          </span>
          <h1 className="mt-6 text-2xl font-semibold text-foreground">{dict.login.title}</h1>
        </div>
        <LoginForm dict={dict} />
      </div>
    </main>
  );
}
