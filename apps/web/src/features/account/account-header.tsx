import type { AccountHeaderData } from "@/lib/account-data";
import { displayNameFor, initialsFor } from "@/lib/account-profile";
import { formatAccountTimestamp } from "@/lib/account-profile";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";

/**
 * Avatar or initials, display name (email local part when empty), email,
 * member since and booking count. Stacks at 390px: avatar and name on one
 * row, email and the two facts beneath.
 */
export function AccountHeader({ header }: { header: AccountHeaderData }) {
  const { t, locale } = useSiteCopy("account");
  const name = displayNameFor(header.profile.display_name, header.email, t("header.guest"));
  const initials = initialsFor(name);
  const memberSince = formatAccountTimestamp(header.profile.created_at, locale);

  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {header.avatarUrl ? (
          <img
            src={header.avatarUrl}
            alt=""
            className="size-16 shrink-0 rounded-full border border-border object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-gold/15 font-display text-xl font-semibold text-brand-gold"
          >
            {initials}
          </span>
        )}
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-semibold tracking-tight text-foreground">
            {name}
          </h1>
        </div>
      </div>
      <div className="grid gap-1">
        <p className="truncate text-sm text-muted-foreground" dir="ltr">
          {header.email ?? header.profile.user_id}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("header.memberSince", { date: memberSince })}
          {" · "}
          {header.bookingCount === 1
            ? t("header.bookingCount", { count: header.bookingCount })
            : t("header.bookingCountPlural", { count: header.bookingCount })}
        </p>
      </div>
    </header>
  );
}
