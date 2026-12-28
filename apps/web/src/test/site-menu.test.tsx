import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HeaderActions } from "@/features/hotel-site/header/header-actions";
import { HeaderNav } from "@/features/hotel-site/header/header-nav";
import { SiteMenu } from "@/features/hotel-site/header/site-menu";

const router = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    activeProps,
    activeOptions: _activeOptions,
    ...props
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    activeProps?: Record<string, unknown>;
    activeOptions?: unknown;
  }) => (
    <a
      href={to}
      {...activeProps}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        props.onClick?.(event);
      }}
    />
  ),
  useRouterState: ({ select }: { select: (state: unknown) => unknown }) =>
    select({ location: { pathname: router.pathname } }),
}));

vi.mock("@/features/hotel-site/site-context-hooks", () => ({
  useSiteCopy: () => ({
    locale: "ar",
    t: (key: string) =>
      ({
        home: "الرئيسية",
        rooms: "الغرف",
        amenities: "المرافق",
        gallery: "الصور",
        location: "الموقع",
        reviews: "التقييمات",
        faq: "الأسئلة الشائعة",
        contact: "التواصل",
        more: "المزيد",
        book: "احجز دلوقتي",
        openMenu: "افتح قائمة التنقل",
        closeMenu: "اقفل قائمة التنقل",
        switchLanguage: "English",
        mainNavigation: "التنقل الرئيسي",
        languageToggle: "تغيير اللغة",
        switchToDark: "التبديل للمظهر الداكن",
        switchToLight: "التبديل للمظهر الفاتح",
      })[key] ?? key,
  }),
  useHotelSite: () => ({
    setLocale: vi.fn(),
    resolvedTheme: "light",
    toggleTheme: vi.fn(),
  }),
}));

describe("Header navigation", () => {
  it("keeps the option icons in the header and primary links from tablet width", () => {
    render(
      <>
        <HeaderNav />
        <HeaderActions />
      </>,
    );

    expect(screen.getByRole("button", { name: "تغيير اللغة" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "التبديل للمظهر الداكن" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "احجز دلوقتي" })).toBeInTheDocument();

    const navigation = screen.getByRole("navigation", { name: "التنقل الرئيسي" });
    expect(navigation).toHaveClass("md:flex");
    expect(within(navigation).getAllByRole("link")).toHaveLength(3);
    expect(screen.queryByText("المزيد")).not.toBeInTheDocument();
  });
});

describe("SiteMenu disclosure", () => {
  beforeEach(() => {
    router.pathname = "/";
    document.documentElement.dir = "rtl";
    document.body.style.overflow = "";
  });

  it("opens with all links in Arabic and does not lock page scrolling", async () => {
    render(<SiteMenu />);
    const trigger = screen.getByRole("button", { name: "افتح قائمة التنقل" });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const navigation = screen.getByRole("navigation", { name: "التنقل الرئيسي" });
    expect(navigation).toBeInTheDocument();
    expect(within(navigation).getAllByRole("link")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "الغرف" })).toHaveAttribute("href", "/rooms");
    expect(screen.getByRole("link", { name: "الغرف" })).toHaveClass("text-center");
    expect(screen.queryByRole("link", { name: "الأسئلة الشائعة" })).not.toBeInTheDocument();
    expect(screen.queryByText("المزيد")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "احجز دلوقتي" })).not.toBeInTheDocument();
    // The rounded panel clips; only the box inside it scrolls.
    const panel = navigation.closest('[data-slot="site-menu-panel"]');
    expect(panel).not.toBeNull();
    expect(panel).not.toHaveClass("overflow-y-auto");
    expect(navigation.parentElement).toHaveClass("overflow-y-auto", "overscroll-y-contain");
    expect(navigation.parentElement?.parentElement).toHaveClass(
      "overflow-hidden",
      "max-h-[calc(100dvh-6.25rem)]",
    );
    expect(document.body.style.overflow).toBe("");
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    render(<SiteMenu />);
    const trigger = screen.getByRole("button", { name: "افتح قائمة التنقل" });
    fireEvent.click(trigger);
    const firstLink = await screen.findByRole("link", { name: "الغرف" });
    firstLink.focus();
    fireEvent.keyDown(firstLink, { key: "Escape" });

    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(trigger).toHaveFocus();
  });

  it("closes on outside press, navigation, and route change", async () => {
    const view = render(
      <div>
        <SiteMenu />
        <button type="button">Outside</button>
      </div>,
    );
    const trigger = screen.getByRole("button", { name: "افتح قائمة التنقل" });

    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));

    fireEvent.click(trigger);
    fireEvent.click(await screen.findByRole("link", { name: "الغرف" }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));

    fireEvent.click(trigger);
    router.pathname = "/rooms";
    view.rerender(
      <div>
        <SiteMenu />
        <button type="button">Outside</button>
      </div>,
    );
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "افتح قائمة التنقل" })).toHaveAttribute(
        "aria-expanded",
        "false",
      ),
    );
  });
});
