import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

vi.mock("@/features/hotel-site/site-context", () => ({
  useSiteCopy: () => ({
    locale: "ar",
    t: (key: string) =>
      ({
        "nav.home": "الرئيسية",
        "nav.rooms": "الغرف",
        "nav.amenities": "المرافق",
        "nav.gallery": "الصور",
        "nav.location": "الموقع",
        "nav.reviews": "التقييمات",
        "nav.faq": "الأسئلة الشائعة",
        "nav.contact": "التواصل",
        "nav.more": "المزيد",
        "nav.book": "احجز دلوقتي",
        "nav.openMenu": "افتح قائمة التنقل",
        "nav.closeMenu": "اقفل قائمة التنقل",
        "nav.switchLanguage": "English",
        "aria.mainNavigation": "التنقل الرئيسي",
        "aria.languageToggle": "تغيير اللغة",
        "theme.switchToDark": "التبديل للمظهر الداكن",
        "theme.switchToLight": "التبديل للمظهر الفاتح",
      })[key] ?? key,
  }),
  useHotelSite: () => ({
    setLocale: vi.fn(),
    resolvedTheme: "light",
    toggleTheme: vi.fn(),
  }),
}));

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
    expect(within(navigation).getAllByRole("link")).toHaveLength(8);
    expect(screen.getByRole("link", { name: "الرئيسية" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "الرئيسية" })).toHaveClass("text-center");
    expect(screen.getByRole("link", { name: "الأسئلة الشائعة" })).toHaveAttribute("href", "/faq");
    expect(screen.getByRole("link", { name: "احجز دلوقتي" })).toBeInTheDocument();
    expect(navigation.parentElement).toHaveClass(
      "site-menu-panel",
      "overflow-y-auto",
      "overscroll-y-contain",
      "max-h-[calc(100dvh-6.25rem)]",
    );
    expect(document.body.style.overflow).toBe("");
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    render(<SiteMenu />);
    const trigger = screen.getByRole("button", { name: "افتح قائمة التنقل" });
    fireEvent.click(trigger);
    const firstLink = await screen.findByRole("link", { name: "الرئيسية" });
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
