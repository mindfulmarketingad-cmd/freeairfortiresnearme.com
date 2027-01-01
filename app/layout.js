import { Big_Shoulders, Inter } from "next/font/google";
import Footer from "../components/Footer";
import Header from "../components/Header";
import TrustBar from "../components/TrustBar";
import { DIRECTIONS_SCRIPT } from "../lib/directions-script";
import { SITE_NAME } from "../lib/site";
import "./globals.css";

const display = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-display",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
        <link rel="preconnect" href="https://tiles.openfreemap.org" crossOrigin="anonymous" />
        <meta name="google-adsense-account" content="ca-pub-9332749804326149" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9332749804326149"
          crossOrigin="anonymous"
        />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-KQL9G1N874" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-KQL9G1N874');",
          }}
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
        <script dangerouslySetInnerHTML={{ __html: DIRECTIONS_SCRIPT }} />
      </body>
    </html>
  );
}
