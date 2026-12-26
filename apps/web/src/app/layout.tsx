import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import { Dock } from "@/components/site/dock";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SITE } from "@/lib/site";
import "./globals.css";

/* Two families, latin only, swap — the font budget from CLAUDE.md §6. */
const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-schibsted",
});

/* The site is set in JetBrains Mono; the demos keep Schibsted Grotesk. */
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s — ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, type: "website" },
};

/* Phones tint their browser bar to match the canvas, so the page has no light seam. */
export const viewport: Viewport = { themeColor: "#0b0a0e", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        {/* On a slow phone you can press Search before the page has woken up. Remember it. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `addEventListener("click",function(e){if(e.target.closest('[aria-label="Search components"]'))document.documentElement.dataset.askedToSearch="1"},{capture:true})`,
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface-4 focus:px-3 focus:py-2 focus:text-small"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Dock />
      </body>
    </html>
  );
}
