import { useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuthSession } from "@/features/auth/session-hooks";
import { LtrValue } from "@/features/hotel-site/components/ltr-value";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import type { AccountHeaderData } from "@/lib/account-data";
import { displayNameFor, formatAccountTimestamp } from "@/lib/account-profile";
import { AccountAvatar } from "./account-avatar";

/** Who is signed in, and the way out of this device. */
export function AccountHeader({ header }: { header: AccountHeaderData }) {
  const { t, locale } = useSiteCopy("account");
  const { signOut } = useAuthSession();
  const [pending, setPending] = useState(false);
  const name = displayNameFor(header.profile.display_name, header.email, t("header.guest"));

  const leave = async () => {
    setPending(true);
    // On success the page itself notices the closed session and goes home.
    if (await signOut()) return;
    setPending(false);
    toast.error(t("security.signOutAllError"));
  };

  return (
    <header className="flex items-center gap-3">
      <AccountAvatar url={header.avatarUrl} name={name} />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <h1 className="truncate font-display text-2xl font-semibold leading-tight text-foreground">
          {name}
        </h1>
        {header.email ? (
          <LtrValue className="truncate text-sm text-muted-foreground rtl:text-end">
            {header.email}
          </LtrValue>
        ) : null}
        <p className="text-xs leading-5 text-muted-foreground">
          {t("header.memberSince", {
            date: formatAccountTimestamp(header.profile.created_at, locale),
          })}
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-11 shrink-0"
        aria-label={t("header.signOut")}
        title={t("header.signOut")}
        disabled={pending}
        onClick={() => void leave()}
      >
        <LogOut className="rtl:-scale-x-100" aria-hidden="true" />
      </Button>
    </header>
  );
}
