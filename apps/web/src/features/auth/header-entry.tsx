import { Link } from "@tanstack/react-router";
import { LogIn, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HEADER_CONTROL_CLASS } from "@/features/hotel-site/header/header-control";
import { useSiteCopy } from "@/features/hotel-site/site-context-hooks";
import { cn } from "@/lib/utils";
import { useAuthSession } from "./session-hooks";

/**
 * One auth entry shared by the desktop header and the mobile menu panel.
 * Desktop keeps the same compact round tone as language/theme; `mobile`
 * renders the roomier row that lives at the bottom of the menu panel.
 */
export function AuthHeaderLink({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const { user } = useAuthSession();
  const { t } = useSiteCopy("auth");
  const label = user ? t("header.account") : t("header.signIn");
  const to = user ? "/account" : "/login";
  const Icon = user ? UserRound : LogIn;

  if (mobile) {
    return (
      <Link
        to={to}
        onClick={onNavigate}
        className="flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-center text-base text-foreground transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Icon className="size-5" aria-hidden="true" />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant="outline"
          size="icon"
          className={cn(HEADER_CONTROL_CLASS, "hidden md:inline-flex")}
        >
          <Link to={to} aria-label={label} title={label}>
            <Icon aria-hidden="true" />
          </Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
