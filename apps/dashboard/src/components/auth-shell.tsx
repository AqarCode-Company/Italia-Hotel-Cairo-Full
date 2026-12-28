import type { ReactNode } from "react";

/** Centered logo, title and card used by the signed-out pages. */
export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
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
          <h1 className="mt-6 text-2xl font-semibold text-foreground">{title}</h1>
        </div>
        {children}
      </div>
    </main>
  );
}
