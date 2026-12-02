"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/components/locale-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { cn } from "@/lib/utils";
import { formatTimestamp } from "@/lib/dates";
import { inviteStaffAction, changeRoleAction, setActiveAction } from "./actions";
import type { StaffUser } from "./page";
import type { Dict } from "@/i18n";

interface Props {
  staff: StaffUser[];
  currentUserId: string;
  configured: boolean;
  dict: Dict;
}

type ConfirmKind = { type: "deactivate" | "demote"; userId: string };

export function UsersClient({ staff, currentUserId, configured, dict: _dict }: Props) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmTarget, setConfirmTarget] = useState<ConfirmKind | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"reception" | "admin">("reception");
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleAction = (
    action: () => Promise<{ ok: boolean; error?: string }>,
    successMsg: string,
  ) => {
    startTransition(async () => {
      const res = await action();
      if (res.ok) {
        toast.success(successMsg);
        router.refresh();
      } else {
        const errKey = res.error as keyof typeof dict.users | undefined;
        const msg =
          errKey && errKey in dict.users
            ? (dict.users[errKey] as string)
            : dict.users.actionError;
        toast.error(msg);
      }
    });
  };

  const handleInvite = () => {
    setInviteError(null);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inviteEmail)) {
      setInviteError(dict.users.errorEmail);
      return;
    }
    startTransition(async () => {
      const res = await inviteStaffAction(inviteEmail, inviteRole);
      if (res.ok) {
        toast.success(dict.users.inviteSuccess);
        setInviteEmail("");
        router.refresh();
      } else {
        const errKey = res.error as keyof typeof dict.users | undefined;
        const msg =
          errKey && errKey in dict.users
            ? (dict.users[errKey] as string)
            : dict.users.inviteError;
        setInviteError(msg);
      }
    });
  };

  const confirmMessage =
    confirmTarget?.type === "deactivate"
      ? dict.users.confirmDeactivate
      : dict.users.confirmDemote;

  if (!configured) {
    return (
      <div className="max-w-lg space-y-4">
        <h1 className="text-2xl font-semibold text-foreground">{dict.users.pageTitle}</h1>
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
          <p className="font-medium text-destructive">{dict.users.notConfigured}</p>
          <p className="mt-2 text-sm text-muted-foreground">{dict.users.notConfiguredHint}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ConfirmDialog
        open={confirmTarget !== null}
        message={confirmMessage}
        onConfirm={() => {
          if (!confirmTarget) return;
          const { type, userId } = confirmTarget;
          setConfirmTarget(null);
          if (type === "deactivate") {
            handleAction(
              () => setActiveAction(userId, false),
              dict.users.actionSuccess,
            );
          } else {
            handleAction(
              () => changeRoleAction(userId, "reception"),
              dict.users.actionSuccess,
            );
          }
        }}
        onCancel={() => setConfirmTarget(null)}
      />

      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-foreground">{dict.users.pageTitle}</h1>

        {/* Invite form */}
        <section className="rounded-xl border border-border bg-card p-5 shadow-soft">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            {dict.users.inviteTitle}
          </h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => { setInviteEmail(e.target.value); setInviteError(null); }}
              placeholder={dict.users.inviteEmail}
              dir="ltr"
              className="h-10 min-w-[16rem] flex-1 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as "reception" | "admin")}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="reception">{dict.users.roleReception}</option>
              <option value="admin">{dict.users.roleAdmin}</option>
            </select>
            <button
              type="button"
              disabled={isPending || !inviteEmail}
              onClick={handleInvite}
              className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-gold disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isPending ? dict.users.inviting : dict.users.inviteSubmit}
            </button>
          </div>
          {inviteError && <p className="mt-2 text-sm text-destructive">{inviteError}</p>}
          <p className="mt-2 text-xs text-muted-foreground">{dict.users.inviteSmtpHint}</p>
        </section>

        {/* Staff table */}
        {staff.length === 0 ? (
          <p className="text-sm text-muted-foreground">{dict.users.noUsers}</p>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
              <table className="w-full text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-start">{dict.users.colEmail}</th>
                    <th className="px-4 py-3 text-start">{dict.users.colRole}</th>
                    <th className="px-4 py-3 text-start">{dict.users.colActive}</th>
                    <th className="px-4 py-3 text-start">{dict.users.colLastSignIn}</th>
                    <th className="px-4 py-3 text-start">{dict.users.colCreated}</th>
                    <th className="px-4 py-3 text-start" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {staff.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium" dir="ltr">{u.email ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-semibold",
                          u.role === "admin"
                            ? "bg-primary/15 text-primary"
                            : "bg-muted text-muted-foreground",
                        )}>
                          {u.role === "admin" ? dict.users.roleAdmin : dict.users.roleReception}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "text-xs font-medium",
                          u.is_active ? "text-green-700 dark:text-green-400" : "text-muted-foreground",
                        )}>
                          {u.is_active ? dict.users.activeYes : dict.users.activeNo}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatTimestamp(u.last_sign_in_at, locale)}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatTimestamp(u.created_at, locale)}
                      </td>
                      <td className="px-4 py-3">
                        <UserActions
                          user={u}
                          currentUserId={currentUserId}
                          isPending={isPending}
                          dict={dict}
                          onDemote={() => setConfirmTarget({ type: "demote", userId: u.id })}
                          onActivate={() => handleAction(() => setActiveAction(u.id, true), dict.users.actionSuccess)}
                          onDeactivate={() => setConfirmTarget({ type: "deactivate", userId: u.id })}
                          onMakeAdmin={() => handleAction(() => changeRoleAction(u.id, "admin"), dict.users.actionSuccess)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="grid gap-3 md:hidden">
              {staff.map((u) => (
                <div key={u.id} className="rounded-xl border border-border bg-card p-4 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium" dir="ltr">{u.email ?? "—"}</span>
                    <span className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-semibold",
                      u.role === "admin" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
                    )}>
                      {u.role === "admin" ? dict.users.roleAdmin : dict.users.roleReception}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatTimestamp(u.created_at, locale)}
                    {" · "}
                    {u.is_active ? dict.users.activeYes : dict.users.activeNo}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <UserActions
                      user={u}
                      currentUserId={currentUserId}
                      isPending={isPending}
                      dict={dict}
                      onDemote={() => setConfirmTarget({ type: "demote", userId: u.id })}
                      onActivate={() => handleAction(() => setActiveAction(u.id, true), dict.users.actionSuccess)}
                      onDeactivate={() => setConfirmTarget({ type: "deactivate", userId: u.id })}
                      onMakeAdmin={() => handleAction(() => changeRoleAction(u.id, "admin"), dict.users.actionSuccess)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function UserActions({
  user,
  currentUserId,
  isPending,
  dict,
  onDemote,
  onActivate,
  onDeactivate,
  onMakeAdmin,
}: {
  user: StaffUser;
  currentUserId: string;
  isPending: boolean;
  dict: Dict;
  onDemote: () => void;
  onActivate: () => void;
  onDeactivate: () => void;
  onMakeAdmin: () => void;
}) {
  const isSelf = user.id === currentUserId;
  const btnClass =
    "h-8 rounded-full border border-border px-3 text-xs font-medium hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <>
      {user.role === "admin" && !isSelf && (
        <button type="button" disabled={isPending} onClick={onDemote} className={btnClass}>
          → {dict.users.roleReception}
        </button>
      )}
      {user.role === "reception" && (
        <button type="button" disabled={isPending} onClick={onMakeAdmin} className={btnClass}>
          → {dict.users.roleAdmin}
        </button>
      )}
      {user.is_active && !isSelf && (
        <button type="button" disabled={isPending} onClick={onDeactivate} className={cn(btnClass, "border-destructive/40 text-destructive hover:bg-destructive/5")}>
          {dict.users.deactivate}
        </button>
      )}
      {!user.is_active && (
        <button type="button" disabled={isPending} onClick={onActivate} className={cn(btnClass, "border-primary/40 text-primary hover:bg-primary/5")}>
          {dict.users.activate}
        </button>
      )}
    </>
  );
}
