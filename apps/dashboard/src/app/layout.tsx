import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import "./globals.css";
import { envConfigured, getMissingEnvVars } from "@/lib/env";
import { SetupPage } from "./setup/page";
import { DEFAULT_LOCALE, getDict } from "@/i18n";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Italia Hotel Cairo — Dashboard",
  icons: { icon: [{ url: "/images/logo-crest.webp", type: "image/webp" }] },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  /* Show a clear setup page when env variables are missing.
     Never crashes the build — missing env only shows at runtime. */
  if (!envConfigured()) {
    const dict = getDict(DEFAULT_LOCALE);
    const missing = getMissingEnvVars();
    return (
      <html lang="ar" dir="rtl" suppressHydrationWarning>
        <body>
          <SetupPage missing={missing} dict={dict} />
        </body>
      </html>
    );
  }

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
          <Toaster position="bottom-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
