import { useState, type ChangeEvent } from "react";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { saveAvatarPath, saveGuestProfile, type GuestProfile } from "@/lib/account-data";
import { checkAvatarFile, type ProfileErrors } from "@/lib/account-profile";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";

type SavedProfile = { display_name: string; phone: string | null; country: string | null };

export function PersonalPanel({
  profile,
  avatarUrl,
  onProfileSaved,
  onAvatarSaved,
}: {
  profile: GuestProfile;
  avatarUrl: string | null;
  onProfileSaved: (profile: SavedProfile) => void;
  onAvatarSaved: (avatarPath: string, avatarUrl: string | null) => void;
}) {
  const { t } = useSiteCopy("account");
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [country, setCountry] = useState(profile.country ?? "");
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ProfileErrors>({});
  const [avatarPending, setAvatarPending] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const save = async () => {
    setPending(true);
    setSaved(false);
    setFailed(false);
    setFieldErrors({});
    const result = await saveGuestProfile({ data: { displayName, phone, country } });
    setPending(false);
    if (!result.ok) {
      if (result.reason === "invalid") {
        setFieldErrors(result.errors);
      } else {
        setFailed(true);
      }
      return;
    }
    onProfileSaved(result.profile);
    setSaved(true);
  };

  const uploadAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setAvatarMessage(null);
    setAvatarFailed(false);
    const check = checkAvatarFile(file);
    if (!check.ok) {
      setAvatarFailed(true);
      setAvatarMessage(
        check.reason === "type" ? t("personal.avatarType") : t("personal.avatarSize"),
      );
      return;
    }
    const client = getAuthBrowserClient();
    if (!client) {
      setAvatarFailed(true);
      setAvatarMessage(t("personal.avatarError"));
      return;
    }
    setAvatarPending(true);
    try {
      const avatarPath = `${profile.user_id}/avatar.${check.extension}`;
      const { error } = await client.storage
        .from("avatars")
        .upload(avatarPath, file, { upsert: true, contentType: file.type });
      if (error) throw error;
      const savedPath = await saveAvatarPath({ data: { avatarPath } });
      if (!savedPath.ok) throw new Error(savedPath.reason);
      onAvatarSaved(savedPath.avatarPath, savedPath.avatarUrl);
      setAvatarMessage(t("personal.avatarSaved"));
      if (profile.avatar_path && profile.avatar_path !== avatarPath) {
        // The new avatar is saved; removing the old object is best-effort so a
        // cleanup failure can never roll back a successful replacement.
        try {
          await client.storage.from("avatars").remove([profile.avatar_path]);
        } catch {
          // Leave the old object for a later cleanup.
        }
      }
    } catch {
      setAvatarFailed(true);
      setAvatarMessage(t("personal.avatarError"));
    } finally {
      setAvatarPending(false);
    }
  };

  const fieldError = (field: keyof ProfileErrors) =>
    fieldErrors[field] ? t("personal.tooLong") : undefined;

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("personal.avatar")}
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="size-16 rounded-full border border-border object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-16 place-items-center rounded-full bg-muted text-muted-foreground"
            >
              {t("personal.avatarEmpty")}
            </span>
          )}
          <div className="grid gap-2">
            <label
              htmlFor="avatar-file"
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-within:ring-2 focus-within:ring-ring"
            >
              {avatarPending ? t("personal.avatarUploading") : t("personal.avatarChoose")}
            </label>
            <input
              id="avatar-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={avatarPending}
              onChange={(event) => void uploadAvatar(event)}
            />
            <p className="text-xs leading-5 text-muted-foreground">{t("personal.avatarHint")}</p>
          </div>
        </div>
        {avatarMessage ? (
          <p
            role={avatarFailed ? "alert" : "status"}
            className={avatarFailed ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
          >
            {avatarMessage}
          </p>
        ) : null}
      </section>

      <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("personal.heading")}
        </h2>
        <FormField
          id="profile-name"
          label={t("personal.displayName")}
          error={fieldError("displayName")}
        >
          <Input
            id="profile-name"
            value={displayName}
            maxLength={120}
            placeholder={t("personal.displayNamePlaceholder")}
            onChange={(event) => setDisplayName(event.target.value)}
            className="min-h-11 rounded-xl"
          />
        </FormField>
        <FormField id="profile-phone" label={t("personal.phone")} error={fieldError("phone")}>
          <Input
            id="profile-phone"
            type="tel"
            value={phone}
            maxLength={40}
            placeholder={t("personal.phonePlaceholder")}
            onChange={(event) => setPhone(event.target.value)}
            className="min-h-11 rounded-xl"
          />
        </FormField>
        <FormField id="profile-country" label={t("personal.country")} error={fieldError("country")}>
          <Input
            id="profile-country"
            value={country}
            maxLength={80}
            placeholder={t("personal.countryPlaceholder")}
            onChange={(event) => setCountry(event.target.value)}
            className="min-h-11 rounded-xl"
          />
        </FormField>
        {failed ? (
          <p role="alert" className="text-sm text-destructive">
            {t("personal.error")}
          </p>
        ) : null}
        {saved ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t("personal.saved")}
          </p>
        ) : null}
        <Button
          type="button"
          className="min-h-11 w-fit rounded-full px-5"
          disabled={pending}
          onClick={() => void save()}
        >
          {pending ? t("personal.saving") : t("personal.save")}
        </Button>
      </section>
    </div>
  );
}
