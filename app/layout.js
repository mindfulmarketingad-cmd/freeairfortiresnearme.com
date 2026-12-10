import { Fraunces, Source_Sans_3 } from "next/font/google";
import Footer from "../components/Footer";
import Header from "../components/Header";
import TrustBar from "../components/TrustBar";
import { SITE_NAME } from "../lib/site";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const metadata = {
  metadataBase: new URL("https://www.freeairfortiresnearme.com"),
  title: { default: SITE_NAME },
  description:
    "Find free air for tires near you. A directory of gas stations, tire shops, and other places across the United States.",
  applicationName: SITE_NAME,
  other: { "google-adsense-account": "ca-pub-9332749804326149" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <head>
        <link rel="preconnect" href="https://a.tile.openstreetmap.org" />
        <link rel="preconnect" href="https://b.tile.openstreetmap.org" />
        <link rel="preconnect" href="https://c.tile.openstreetmap.org" />
        <meta name="google-adsense-account" content="ca-pub-9332749804326149" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9332749804326149"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Header />
        <TrustBar />
        <main id="content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
