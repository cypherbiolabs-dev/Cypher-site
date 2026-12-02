import type { Metadata, Viewport } from "next";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { CartProvider } from "@/components/cart";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://cypherbiolabs.com"),
  title: { default: "Cypher Bio Labs — Research compounds, documented by lot", template: "%s — Cypher Bio Labs" },
  description: "Browse research compound specifications and look up the analytical report for any lot. For laboratory research only.",
  robots: process.env.SITE_STAGE === "production" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#040917", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
