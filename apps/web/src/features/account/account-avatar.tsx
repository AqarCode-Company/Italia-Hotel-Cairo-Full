import { initialsFor } from "@/lib/account-profile";

/** The guest's photo, or the initials of their name. */
export function AccountAvatar({ url, name }: { url: string | null; name: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt=""
        className="size-14 shrink-0 rounded-full border border-border object-cover lg:size-16"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-gold/15 font-display text-xl font-semibold text-brand-gold lg:size-16"
    >
      {initialsFor(name)}
    </span>
  );
}
