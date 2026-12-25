import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Caveat_Brush, JetBrains_Mono, Schibsted_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { Overlays } from "@/components/shell/Overlays";
import { OfficeData } from "@/components/shell/OfficeData";
import { Providers } from "@/components/shell/Providers";
import { getContent } from "@/lib/content";
import { officeData } from "@/lib/officeData";
import { beforePaint } from "@/store";
import "./globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });
const hand = Caveat_Brush({ subsets: ["latin"], weight: "400", variable: "--font-caveat", preload: false });

export const viewport: Viewport = { themeColor: "#0f131b", viewportFit: "cover" };

export function generateMetadata(): Metadata {
  const { site, profile } = getContent();
  return {
    metadataBase: new URL(site.url),
    title: { default: site.title, template: `%s | ${profile.name}` },
    description: site.description,
    openGraph: { type: "website", siteName: site.title, images: ["/images/og.jpg"] },
  };
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
      </head>
      <body>
        {/* First, so saved preferences are read before any page effect writes to the store. */}
        <Providers />
        <OfficeData value={officeData(getContent())}>
          {children}
          <Overlays />
        </OfficeData>
        {/* These scripts exist only on Vercel, which sets this variable during its builds. */}
        {process.env.VERCEL_ENV === "production" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
