import { SITE_URL } from "@/constants/constants";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

import { Providers } from "@/components/Providers";
import { ConditionalShell } from "@/components/layout/ConditionalShell";
import { LayoutWrapper } from "@/components/layout/LayoutWrapper";
import { BackToTop } from "@/components/common/BackToTop";
import { PWAInstallPrompt } from "@/components/pwa/PWAInstallPrompt";
import NextTopLoader from "nextjs-toploader";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // No maximum-scale - capping zoom fails accessibility (users must be able to
  // pinch-zoom).
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: translate("seo.home.title"), template: `%s | ${translate("common.brandName")}` },
  description: translate("seo.home.description"),
  // "./" resolves against metadataBase to each page's own URL, so every page gets its own canonical.
  alternates: { canonical: "./" },
  //  manifest: "/manifest.json", //restore when lauch

  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: translate("auth.common.brandTagline"),
  },
  formatDetection: { telephone: false },
  themeColor: "#1a1a1a",
  openGraph: {
    type: "website",
    title: translate("auth.common.brandTagline"),
    description: translate("seo.openGraphDescription"),
    siteName: translate("auth.common.brandTagline"),
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: "/icons/icon-32.png",
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/icons/icon-192.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased overflow-x-hidden`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans overflow-x-hidden" suppressHydrationWarning>
        <Providers session={session}>
          <NextTopLoader color="#95473D" height={2} showSpinner={false} />
          <ConditionalShell>
            <LayoutWrapper>
              {children}
            </LayoutWrapper>
          </ConditionalShell>
          <BackToTop />
          <PWAInstallPrompt />
        </Providers>
      </body>
    </html>
  );
}
