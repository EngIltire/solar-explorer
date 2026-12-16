import type { Metadata, Viewport } from "next";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/600.css";
import "./globals.css";

const SITE_URL = "https://solar.engabdalla.dev";
const DESCRIPTION =
  "Explore the Sun and the eight planets in realistic 3D. Watch them orbit and spin, fly to any planet and learn its key facts.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Solar System, in 3D",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "Solar System, in 3D",
    description: DESCRIPTION,
  },
  twitter: { card: "summary", title: "Solar System, in 3D", description: DESCRIPTION },
  authors: [{ name: "Abdalla Ali", url: "https://engabdalla.dev" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {/* Fetch the largest textures while the JavaScript is still downloading. */}
        <link rel="preload" as="image" href="/textures/earth_day.webp" type="image/webp" crossOrigin="anonymous" />
        <link rel="preload" as="image" href="/textures/sun.webp" type="image/webp" crossOrigin="anonymous" />
        <link rel="preload" as="image" href="/textures/stars.webp" type="image/webp" crossOrigin="anonymous" />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}
