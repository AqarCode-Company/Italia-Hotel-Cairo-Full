import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { saveAvatarPath, saveGuestProfile, type GuestProfile } from "@/lib/account-data";
import {
  checkAvatarFile,
  displayNameFor,
  normalizeProfileInput,
  PROFILE_LIMITS,
  type ProfileErrors,
  type ProfileField,
} from "@/lib/account-profile";
import { getAuthBrowserClient } from "@/lib/auth/browser-client";
import { focusFirstInvalid } from "@/lib/forms";
import { AccountAvatar } from "./account-avatar";
import { AccountCard } from "./account-card";

export function PersonalPanel({
  profile,
  email,
  avatarUrl,
  onSaved,
}: {
  profile: GuestProfile;
  email: string | null;
  avatarUrl: string | null;
  /** Reloads the account so every place that shows these details agrees. */
  onSaved: () => Promise<void> | void;
}) {
  const { t } = useSiteCopy("account");
  const [values, setValues] = useState({
    displayName: profile.display_name,
    phone: profile.phone ?? "",
    country: profile.country ?? "",
  });
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [avatarPending, setAvatarPending] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const changed =
    values.displayName.trim() !== profile.display_name ||
    values.phone.trim() !== (profile.phone ?? "") ||
    values.country.trim() !== (profile.country ?? "");

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const showErrors = (found: ProfileErrors) => {
      setErrors(found);
      focusFirstInvalid(form);
    };
    const { value: stored, errors: found } = normalizeProfileInput(values);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    setPending(true);
    setFailed(false);
    try {
      const result = await saveGuestProfile({ data: values });
      if (result.ok) {
        // Show what was stored: digits typed in Arabic are saved as Latin ones.
        setValues({
          displayName: stored.displayName,
          phone: stored.phone ?? "",
          country: stored.country ?? "",
        });
        await onSaved();
        toast.success(t("personal.saved"));
      } else if (result.reason === "invalid") {
        showErrors(result.errors);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  /** Uploads the photo, or removes the current one when there is no file. */
  const changeAvatar = async (file: File | null) => {
    setAvatarError(null);
    const check = file ? checkAvatarFile(file) : null;
    if (check && !check.ok) {
      setAvatarError(check.reason === "type" ? t("personal.avatarType") : t("personal.avatarSize"));
      return;
    }
    setAvatarPending(true);
    try {
      const storage = getAuthBrowserClient()?.storage.from("avatars");
      if (!storage) throw new Error("unavailable");
      const avatarPath = check ? `${profile.user_id}/avatar.${check.extension}` : null;
      if (file && avatarPath) {
        const { error } = await storage.upload(avatarPath, file, {
          upsert: true,
          contentType: file.type,
        });
        if (error) throw error;
      }
      const saved = await saveAvatarPath({ data: { avatarPath } });
      if (!saved.ok) throw new Error(saved.reason);
      if (profile.avatar_path && profile.avatar_path !== avatarPath) {
        // The change is saved; removing the old file is best-effort so a
        // cleanup failure can never undo it.
        await storage.remove([profile.avatar_path]).catch(() => null);
      }
      await onSaved();
      toast.success(t("personal.avatarSaved"));
    } catch {
      setAvatarError(t("personal.avatarError"));
    } finally {
      setAvatarPending(false);
    }
  };

  const pickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void changeAvatar(file);
  };

  const field = (name: ProfileField) => {
    const error = errors[name];
    return {
      id: `profile-${name}`,
      error: error && (error === "invalid" ? t("personal.phoneInvalid") : t("personal.tooLong")),
      input: {
        id: `profile-${name}`,
        value: values[name],
        maxLength: PROFILE_LIMITS[name],
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `profile-${name}-error` : undefined,
        onChange: (event: ChangeEvent<HTMLInputElement>) => {
          const { value } = event.target;
          setValues((current) => ({ ...current, [name]: value }));
          setErrors(({ [name]: _cleared, ...rest }) => rest);
        },
      },
    };
  };
  const nameField = field("displayName");
  const phoneField = field("phone");
  const countryField = field("country");

  return (
    <AccountCard title={t("personal.heading")} body={t("personal.body")}>
      <div className="grid gap-3 rounded-xl bg-muted/50 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <AccountAvatar url={avatarUrl} name={displayNameFor(values.displayName, email)} />
          <div className="grid gap-2">
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                variant="outline"
                className="focus-within:ring-2 focus-within:ring-ring"
              >
                <label htmlFor="avatar-file">
                  {avatarPending ? t("personal.avatarUploading") : t("personal.avatarChoose")}
                  <input
                    id="avatar-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={avatarPending}
                    onChange={pickFile}
                  />
                </label>
              </Button>
              {profile.avatar_path ? (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={avatarPending}
                  onClick={() => void changeAvatar(null)}
                >
                  {t("personal.avatarRemove")}
                </Button>
              ) : null}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">{t("personal.avatarHint")}</p>
          </div>
        </div>
        {avatarError ? (
          <p role="alert" className="text-sm text-destructive">
            {avatarError}
          </p>
        ) : null}
      </div>

      <form className="grid gap-5 sm:grid-cols-2" onSubmit={(event) => void save(event)} noValidate>
        <FormField
          id={nameField.id}
          label={t("personal.displayName")}
          error={nameField.error}
          className="sm:col-span-2"
        >
          <Input
            {...nameField.input}
            autoComplete="name"
            placeholder={t("personal.displayNamePlaceholder")}
          />
        </FormField>
        <FormField id={phoneField.id} label={t("personal.phone")} error={phoneField.error}>
          <Input
            {...phoneField.input}
            type="tel"
            autoComplete="tel"
            placeholder={t("personal.phonePlaceholder")}
          />
        </FormField>
        <FormField id={countryField.id} label={t("personal.country")} error={countryField.error}>
          <Input
            {...countryField.input}
            autoComplete="country-name"
            placeholder={t("personal.countryPlaceholder")}
          />
        </FormField>
        {failed ? (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            {t("personal.error")}
          </p>
        ) : null}
        <Button type="submit" className="w-fit" disabled={pending || !changed}>
          {pending ? t("personal.saving") : t("personal.save")}
        </Button>
      </form>
    </AccountCard>
  );
}
