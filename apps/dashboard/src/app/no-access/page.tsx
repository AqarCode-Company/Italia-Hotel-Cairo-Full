import { NoAccessClient } from "./no-access-client";
import { DEFAULT_LOCALE, getDict } from "@/i18n";

export const metadata = { title: "No access — Italia Hotel Dashboard" };

export default function NoAccessPage() {
  const dict = getDict(DEFAULT_LOCALE);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
        <h1 className="text-xl font-semibold text-foreground">{dict.noAccess.title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{dict.noAccess.body}</p>
        <NoAccessClient dict={dict} />
      </div>
    </main>
  );
}
