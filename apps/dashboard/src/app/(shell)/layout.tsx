import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "@/i18n";
import { SIDEBAR_COOKIE } from "@/components/sidebar-constants";
import { LocaleProvider } from "@/components/locale-provider";
import { SidebarProvider } from "@/components/sidebar-provider";
import { Sidebar, MobileDrawer } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { RealtimeProvider } from "@/components/realtime-provider";

export default async function ShellLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionProfile();

  if (!session) redirect("/login");

  /* Read the sidebar and locale cookies from the request */
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value as Locale | undefined;
  const locale: Locale =
    localeCookie === "ar" || localeCookie === "en" ? localeCookie : DEFAULT_LOCALE;

  const sidebarCookie = cookieStore.get(SIDEBAR_COOKIE)?.value;
  const initialCollapsed = sidebarCookie === "1";

  return (
    <LocaleProvider initialLocale={locale}>
      <SidebarProvider initialCollapsed={initialCollapsed}>
        <RealtimeProvider currentUserId={session.userId}>
          <div className="flex h-dvh overflow-hidden bg-background">
            {/* Desktop sidebar — sticky, never scrolls */}
            <div className="hidden lg:flex lg:shrink-0">
              <Sidebar role={session.role} />
            </div>

            {/* Mobile drawer */}
            <MobileDrawer role={session.role} />

            {/* Main column */}
            <div className="flex min-w-0 flex-1 flex-col">
              <Topbar fullName={session.fullName} role={session.role} />
              <main
                id="main-content"
                className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8"
              >
                {children}
              </main>
            </div>
          </div>
        </RealtimeProvider>
      </SidebarProvider>
    </LocaleProvider>
  );
}
