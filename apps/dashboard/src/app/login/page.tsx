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
          <div className="inline-flex items-center gap-3">
            <img
              src="/images/logo-crest.webp"
              alt="Italia Hotel Cairo"
              width={44}
              height={44}
              className="size-11 rounded-full object-cover ring-1 ring-border/60"
            />
            <span className="text-lg font-semibold tracking-tight text-foreground">
              Italia Hotel
            </span>
          </div>
          <h1 className="mt-6 text-2xl font-semibold text-foreground">{dict.login.title}</h1>
        </div>
        <LoginForm dict={dict} />
      </div>
    </main>
  );
}
