import type { Metadata, Viewport } from "next";
import { Caveat, Alex_Brush, Inter, Space_Grotesk } from "next/font/google";
import { introBootScript } from "@/components/intro/intro-state";
import { lightBootScript } from "@/components/light/light-state";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { PencilCursor } from "@/components/ui/PencilCursor";
import { PerfGuard } from "@/components/ui/PerfGuard";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { liteBootScript } from "@/components/ui/perf-guard";
import { POSITIONING } from "@/data/personal";
import { pageMeta, SITE_URL } from "@/data/seo";
import "./globals.css";

const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", weight: ["400", "500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", weight: ["400", "600"] });
// The signature at the foot of the intro sheet.
const signature = Alex_Brush({ subsets: ["latin"], variable: "--font-signature", weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...pageMeta({ title: "Arpit Jindal — The Illustrated Corridor", description: POSITIONING, path: "/" }),
  authors: [{ name: "Arpit Jindal", url: SITE_URL }],
};

export const viewport: Viewport = {
  themeColor: "#F4F0E6",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${grotesk.variable} ${inter.variable} ${caveat.variable} ${signature.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript + lightBootScript + liteBootScript }} />
        <noscript>
          <style>{`[data-intro-sheet]{display:none}[data-chrome]{opacity:1}`}</style>
        </noscript>
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <PencilCursor />
        <PerfGuard />
      </body>
    </html>
  );
}
