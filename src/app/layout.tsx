import type { Metadata, Viewport } from "next";
import { Caveat, Alex_Brush, Inter, Space_Grotesk } from "next/font/google";
import { introBootScript } from "@/components/intro/intro-state";
import { lightBootScript } from "@/components/light/light-state";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { PencilCursor } from "@/components/ui/PencilCursor";
import { PerfGuard } from "@/components/ui/PerfGuard";
import { liteBootScript } from "@/components/ui/perf-guard";
import "./globals.css";

const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", weight: ["400", "500", "600", "700"] });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", weight: ["400", "600"] });
// The signature at the foot of the intro sheet.
const signature = Alex_Brush({ subsets: ["latin"], variable: "--font-signature", weight: "400" });

// The site's public address, used to make social-card image URLs absolute.
// Set SITE_URL when the domain is decided; on Vercel the production URL is picked up automatically.
const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3002");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Arpit Jindal — The Illustrated Corridor",
  description: "Software Engineer and Creative Developer. Walk the corridor and open a door.",
  openGraph: {
    type: "website",
    siteName: "Arpit Jindal",
    title: "Arpit Jindal — The Illustrated Corridor",
    description: "Software Engineer and Creative Developer. Walk the corridor and open a door.",
  },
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
        <PencilCursor />
        <PerfGuard />
      </body>
    </html>
  );
}
