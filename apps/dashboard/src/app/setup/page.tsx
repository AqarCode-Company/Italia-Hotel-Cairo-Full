import type { Dict } from "@/i18n";

/** Shown at runtime when NEXT_PUBLIC_SUPABASE_URL or the publishable key are missing.
    Never exposes any value — only names the missing variable NAMES. */
export function SetupPage({ missing, dict }: { missing: string[]; dict: Dict }) {
  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <div className="max-w-md rounded-xl border border-destructive/40 bg-destructive/5 p-8 text-center">
        <h1 className="text-xl font-semibold text-destructive">{dict.setup.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{dict.setup.body}</p>
        <ul className="mt-3 space-y-1">
          {missing.map((name) => (
            <li key={name} className="font-mono text-sm font-medium">
              {name}
            </li>
          ))}
        </ul>
        <p
          className="mt-4 text-xs text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: dict.setup.hint }}
        />
      </div>
    </div>
  );
}

export default function SetupRoute() {
  return null;
}
