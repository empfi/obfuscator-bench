import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SITE } from "@/lib/site";
import "@/styles/brand.css";
import "./globals.css";
import "@/styles/start-button.css";
import "@/styles/navbar.css";
import "@/styles/marketing.css";
import "@/styles/bars.css";
import "@/styles/final-cta.css";
import "@/styles/bench.css";
import "@/styles/footer.css";
import "@/styles/legal.css";
import "@/styles/report.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const title = `${SITE.name} | ${SITE.tagline}`;

export const metadata: Metadata = {
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  metadataBase: new URL(SITE.url),
  title: { default: title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  applicationName: SITE.name,
  other: { "darkreader-lock": "lock" },
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: SITE.name, locale: SITE.locale, title, description: SITE.description },
  twitter: { card: "summary_large_image", title, description: SITE.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <head><link rel="alternate" type="application/rss+xml" title="Benchmark updates" href="/updates.xml" /></head>
      <body>
        <div className="mk-page">
          <a href="#main" className="skip-link">Skip to content</a>
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
