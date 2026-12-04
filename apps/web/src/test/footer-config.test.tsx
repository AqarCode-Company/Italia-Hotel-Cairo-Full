import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AnchorHTMLAttributes, ReactNode } from "react";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
    <a href={to} {...props} />
  ),
}));

vi.mock("@/features/hotel-site/components/reveal", () => ({
  RevealItem: ({ children, className }: { children: ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
}));

vi.mock("@/features/hotel-site/site-context-hooks", async () => {
  const { getT } = await import("@/i18n");
  return {
    useSiteCopy: (namespace: "footer" | "nav" | "booking" | "hotel" | "a11y" | "gallery") => ({
      locale: "ar" as const,
      t: (key: string, options?: Record<string, unknown>) =>
        options ? getT("ar", namespace)(key, options) : getT("ar", namespace)(key),
    }),
  };
});

vi.mock("@/lib/published", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/published")>();
  return { ...actual, isVisiblePagePath: vi.fn(actual.isVisiblePagePath) };
});

import { FACEBOOK_URL, INSTAGRAM_URL, X_URL, hotel } from "@/data/hotel";
import { publicValue } from "@/data/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { isVisiblePagePath } from "@/lib/published";
import { allPageRoutes } from "@/features/hotel-site/header/nav-items";
import {
  FOOTER_EXCLUDED_PATHS,
  PAYMENT_METHODS,
  buildFooterSocials,
  footerLegalItems,
  footerLinkColumns,
} from "@/features/hotel-site/layout/footer-config";
import { PaymentIcon, SiteFooter } from "@/features/hotel-site/layout/site-footer";

afterEach(() => {
  vi.mocked(isVisiblePagePath).mockImplementation(() => true);
});

describe("footer link config", () => {
  const columnPaths = footerLinkColumns.flatMap((column) => column.items.map((item) => item.to));
  const legalPaths = footerLegalItems.map((item) => item.to);
  const allPaths = [...columnPaths, ...legalPaths];

  it("keeps every footer link unique and present in allPageRoutes", () => {
    expect(new Set(allPaths).size).toBe(allPaths.length);
    for (const path of allPaths) {
      expect(allPageRoutes.some((route) => route.to === path)).toBe(true);
    }
  });

  it("uses essential columns and excludes pages already in the sidebar", () => {
    expect(footerLinkColumns.map((column) => column.id)).toEqual(["explore", "helps", "more"]);
    expect(footerLinkColumns[0]?.items.map((item) => item.to)).toEqual([
      "/",
      "/rooms",
      "/booking",
      "/about",
      "/contact",
    ]);
    expect(footerLinkColumns[1]?.items.map((item) => item.to)).toEqual([
      "/how-to-book",
      "/hotel-policies",
      "/cancellation",
      "/legal-notice",
    ]);
    expect(footerLinkColumns[2]?.items.map((item) => item.to)).toEqual([
      "/reviews",
      "/faq",
      "/location",
      "/cookies",
      "/accessibility",
    ]);

    for (const excluded of FOOTER_EXCLUDED_PATHS) {
      expect(allPaths).not.toContain(excluded);
    }
  });

  it("keeps only Privacy and Terms in the bottom legal row", () => {
    expect(legalPaths).toEqual(["/privacy", "/terms"]);
    expect(legalPaths).not.toContain("/cookies");
  });
});

describe("footer social config", () => {
  it("orders the four socials and only links the published ones", () => {
    const whatsappNumber = publicValue(hotel.contact.whatsapp);
    expect(whatsappNumber).toBeTruthy();

    const socials = buildFooterSocials("footer-test");
    expect(socials.map((social) => social.id)).toEqual(["facebook", "whatsapp", "instagram", "x"]);
    expect(socials[0]?.href).toBe(FACEBOOK_URL);
    expect(socials[1]?.href).toBe(buildWhatsAppLink(whatsappNumber!, "footer-test"));
    expect(socials[2]?.href).toBe(INSTAGRAM_URL);
    expect(socials[3]?.href).toBe(X_URL);
    expect(INSTAGRAM_URL).toBeNull();
    expect(X_URL).toBeNull();
  });
});

describe("footer payment config", () => {
  it("lists exactly cash, InstaPay and Paymob in order with their logos", () => {
    expect(PAYMENT_METHODS.map((method) => method.id)).toEqual(["cash", "instapay", "paymob"]);
    expect(PAYMENT_METHODS.map((method) => method.logoSrc)).toEqual([
      "/images/payments/cash-logo.png",
      "/images/payments/instapay-logo.png",
      "/images/payments/paymob-logo.png",
    ]);
    for (const method of PAYMENT_METHODS) {
      expect(method.label).not.toMatch(/visa|mastercard|apple pay|mada/i);
    }
  });
});

describe("SiteFooter rendering", () => {
  it("renders phone and email links from repo data, each with an icon", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "02 2773 4778" })).toHaveAttribute(
      "href",
      "tel:+20227734778",
    );
    expect(screen.getByRole("link", { name: "italiahotelcai@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:italiahotelcai@gmail.com",
    );
  });

  it("renders WhatsApp once, and Instagram/X as non-clickable spans", () => {
    render(<SiteFooter />);
    expect(screen.getAllByRole("link", { name: "واتساب" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "فيسبوك" })).toHaveAttribute("href", FACEBOOK_URL);
    expect(screen.getByRole("link", { name: "فيسبوك" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );

    const instagram = screen.getByLabelText("إنستجرام");
    expect(instagram.tagName).toBe("SPAN");
    expect(instagram).not.toHaveAttribute("href");
    expect(instagram).not.toHaveAttribute("tabindex");

    const x = screen.getByLabelText("إكس");
    expect(x.tagName).toBe("SPAN");
    expect(x).not.toHaveAttribute("href");
    expect(x).not.toHaveAttribute("tabindex");
  });

  it("renders only the confirmed payment logos in order", () => {
    render(<SiteFooter />);
    const list = screen.getByRole("list", { name: "طرق الدفع المقبولة في الفندق" });
    const logos = within(list).getAllByRole("img");
    expect(logos.map((logo) => logo.getAttribute("alt"))).toEqual(["نقداً", "InstaPay", "Paymob"]);
    expect(logos.map((logo) => logo.getAttribute("src"))).toEqual([
      "/images/payments/cash-logo.png",
      "/images/payments/instapay-logo.png",
      "/images/payments/paymob-logo.png",
    ]);
    expect(screen.queryByText("طرق الدفع المقبولة في الفندق")).not.toBeInTheDocument();
    expect(screen.queryByText(/visa|mastercard|apple pay/i)).not.toBeInTheDocument();
  });

  it("renders Privacy and Terms as links, without a Cookies page link", () => {
    render(<SiteFooter />);
    const legal = screen.getByRole("navigation", { name: "السياسات" });
    expect(within(legal).getByRole("link", { name: "الخصوصية" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(within(legal).getByRole("link", { name: "الشروط" })).toHaveAttribute("href", "/terms");
    expect(within(legal).queryByRole("link", { name: "الكوكيز" })).not.toBeInTheDocument();
  });

  it("opens the cookie consent modal from the bottom legal row", () => {
    const dispatch = vi.spyOn(window, "dispatchEvent");
    render(<SiteFooter />);
    fireEvent.click(screen.getByRole("button", { name: "الكوكيز" }));
    expect(dispatch).toHaveBeenCalled();
  });

  it("does not render a column when every link in it is hidden", () => {
    vi.mocked(isVisiblePagePath).mockImplementation(
      (path) => !["/", "/rooms", "/booking", "/about", "/contact"].includes(path),
    );
    render(<SiteFooter />);
    expect(screen.queryByText("استكشف")).not.toBeInTheDocument();
    expect(screen.getByText("المساعدة")).toBeInTheDocument();
  });
});

describe("PaymentIcon", () => {
  it("renders the logo with an accessible payment name and keyboard focus", () => {
    render(
      <ul>
        <PaymentIcon
          method={{
            id: "instapay",
            label: "InstaPay",
            logoSrc: "/images/payments/instapay-logo.png",
          }}
          label="InstaPay"
        />
      </ul>,
    );
    const logo = screen.getByRole("img", { name: "InstaPay" });
    expect(logo).toHaveAttribute("src", "/images/payments/instapay-logo.png");
    expect(logo).toHaveAttribute("tabindex", "0");
  });
});
