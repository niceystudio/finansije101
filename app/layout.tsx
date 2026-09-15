import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgentationWidget from "@/components/AgentationWidget";
import UmamiScript from "@/components/analytics/UmamiScript";
import { JsonLd, organizationSchema, websiteSchema } from "@/components/JsonLd";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmSerifDisplay = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
  display: "swap",
});

const SITE_URL = "https://finansije101.rs";
const DEFAULT_TITLE = "Finansije101 | Finansijska pismenost za svakoga";
const DEFAULT_DESCRIPTION =
  "Kalkulatori, vodiči i praktični saveti koji vam pomažu da donosite bolje finansijske odluke.";

export const metadata: Metadata = {
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Finansije101",
  },
  description: DEFAULT_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    siteName: "Finansije101",
    locale: "sr_RS",
    url: SITE_URL,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "Finansije101" }],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sr-Latn" className={`${dmSans.variable} ${dmSerifDisplay.variable}`}>
      <head>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-MV3GZ49E1B"
          strategy="afterInteractive"
        />
        <Script id="google-tag" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-MV3GZ49E1B');
          `}
        </Script>
        <UmamiScript />
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </head>
      <body className={dmSans.className}>
        <a href="#sadrzaj" className="skip-link">
          Preskoči na sadržaj
        </a>
        <Navbar />
        <div id="sadrzaj">{children}</div>
        <Footer />
        {process.env.NODE_ENV !== "production" && <AgentationWidget />}
      </body>
    </html>
  );
}
