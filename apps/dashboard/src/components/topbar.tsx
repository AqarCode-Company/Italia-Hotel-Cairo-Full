"use client";

import { useTheme } from "next-themes";
import { Menu, Sun, Moon, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useSidebar } from "./sidebar-provider";
import { useLocale } from "./locale-provider";
import type { StaffRole } from "@/lib/session";

export function Topbar({ fullName, role }: { fullName: string; role: StaffRole }) {
  const { openMobile } = useSidebar();
  const { dict, locale, setLocale } = useLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();

  /* Avoid hydration mismatch: next-themes resolvedTheme is undefined on the
     server and during the first client render. Render a neutral icon until
     mounted, then switch to the real one. */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-4">
      {/* Hamburger — mobile only */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={openMobile}
          aria-label={dict.topbar.openMenu}
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Locale toggle */}
        <button
          type="button"
          onClick={() => setLocale(locale === "ar" ? "en" : "ar")}
          aria-label={locale === "ar" ? dict.topbar.switchToEn : dict.topbar.switchToAr}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {locale === "ar" ? "EN" : "ع"}
        </button>

        {/* Theme toggle — deferred until mount to avoid SSR/client mismatch */}
        <button
          type="button"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label={dict.topbar.toggleTheme}
          suppressHydrationWarning
          className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {mounted && resolvedTheme === "dark" ? (
            <Sun className="size-4" aria-hidden="true" />
          ) : (
            <Moon className="size-4" aria-hidden="true" />
          )}
        </button>

        {/* User info */}
        <div className="hidden items-center gap-2 sm:flex">
          <span className="max-w-[12rem] truncate text-sm font-medium text-foreground">
            {fullName}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-semibold",
              role === "admin"
                ? "bg-primary/15 text-primary"
                : "bg-muted text-muted-foreground",
            )}
          >
            {dict.roles[role]}
          </span>
        </div>

        {/* Sign out */}
        <button
          type="button"
          onClick={handleSignOut}
          aria-label={dict.topbar.signOut}
          className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LogOut className="size-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
