"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  BedDouble,
  DollarSign,
  Users,
  ClipboardList,
  PieChart,
  Image as ImageIcon,
  ChevronRight,
  Wifi,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "./sidebar-provider";
import { useLocale } from "./locale-provider";
import { useRealtime } from "./realtime-provider";
import type { StaffRole } from "@/lib/session";

import type { NavDict } from "@/i18n/types/nav";

type NavKey = keyof NavDict["nav"];

interface NavItem {
  key: NavKey;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { key: "overview", href: "/overview", icon: BarChart3, adminOnly: false },
  { key: "inquiries", href: "/inquiries", icon: BookOpen, adminOnly: false },
  { key: "reports", href: "/reports", icon: PieChart, adminOnly: false },
  { key: "rooms", href: "/rooms", icon: BedDouble, adminOnly: true },
  { key: "rates", href: "/rates", icon: DollarSign, adminOnly: true },
  { key: "wifi", href: "/wifi", icon: Wifi, adminOnly: true },
  { key: "media", href: "/media", icon: ImageIcon, adminOnly: true },
  { key: "users", href: "/users", icon: Users, adminOnly: true },
  { key: "audit", href: "/audit", icon: ClipboardList, adminOnly: true },
];

function NavLink({
  item,
  collapsed,
  onClick,
}: {
  item: NavItem;
  collapsed: boolean;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const { dict } = useLocale();
  const { newCount, clearCount } = useRealtime();
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = item.icon;
  const showBadge = item.key === "inquiries" && newCount > 0;

  return (
    <Link
      href={item.href}
      onClick={() => {
        if (item.key === "inquiries") clearCount();
        onClick?.();
      }}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-sidebar-foreground hover:bg-muted hover:text-foreground",
        collapsed && "justify-center px-0",
      )}
      title={collapsed ? dict.nav[item.key as NavKey] : undefined}
    >
      <Icon
        className={cn(
          "size-5 shrink-0",
          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
        )}
        aria-hidden="true"
      />
      {!collapsed && (
        <span className="truncate">{dict.nav[item.key as NavKey]}</span>
      )}
      {showBadge && (
        <span
          aria-label={`${newCount} new`}
          className="ms-auto inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
        >
          {newCount > 9 ? "9+" : newCount}
        </span>
      )}
    </Link>
  );
}

export function Sidebar({ role }: { role: StaffRole }) {
  const { collapsed, toggleCollapsed, closeMobile } = useSidebar();
  const { dict } = useLocale();
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || role === "admin");

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-e border-border bg-sidebar transition-[width] duration-300",
        collapsed ? "w-16" : "w-64",
      )}
      aria-label={dict.nav.overview}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-border px-4",
          collapsed && "justify-center px-0",
        )}
      >
        <img
          src="/images/logo-crest.webp"
          alt="Italia Hotel Cairo"
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-full object-cover ring-1 ring-border/60"
        />
        {!collapsed && (
          <span className="ms-2.5 truncate text-sm font-semibold text-foreground">
            Italia Hotel
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-0.5">
          {visibleItems.map((item) => (
            <li key={item.key}>
              <NavLink item={item} collapsed={collapsed} onClick={closeMobile} />
            </li>
          ))}
        </ul>
      </nav>

      {/* Collapse toggle (desktop) */}
      <div className="border-t border-border p-2">
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-expanded={!collapsed}
          aria-label={collapsed ? dict.sidebar.expand : dict.sidebar.collapse}
          className={cn(
            "flex h-10 w-full items-center rounded-lg px-3 text-sm text-muted-foreground",
            "hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            collapsed && "justify-center px-0",
          )}
        >
          <ChevronRight
            className={cn(
              "size-4 shrink-0 transition-transform duration-300",
              /* Mirror icon in RTL */
              "rtl:-scale-x-100",
              !collapsed && "rotate-180 rtl:rotate-0",
            )}
            aria-hidden="true"
          />
          {!collapsed && (
            <span className="ms-2 truncate">{dict.sidebar.collapse}</span>
          )}
        </button>
      </div>
    </aside>
  );
}

export function MobileDrawer({ role }: { role: StaffRole }) {
  const { mobileOpen, closeMobile } = useSidebar();
  const { dict } = useLocale();
  const visibleItems = NAV_ITEMS.filter((item) => !item.adminOnly || role === "admin");

  return (
    <>
      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
          onClick={closeMobile}
        />
      )}

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={dict.nav.overview}
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-72 flex-col border-e border-border bg-sidebar transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/logo-crest.webp"
              alt="Italia Hotel Cairo"
              width={28}
              height={28}
              className="size-7 rounded-full object-cover ring-1 ring-border/60"
            />
            <span className="text-sm font-semibold">Italia Hotel</span>
          </div>
          <button
            type="button"
            onClick={closeMobile}
            aria-label={dict.topbar.closeMenu}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-0.5">
            {visibleItems.map((item) => (
              <li key={item.key}>
                <NavLink item={item} collapsed={false} onClick={closeMobile} />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
