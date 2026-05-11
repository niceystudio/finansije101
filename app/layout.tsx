import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgentationWidget from "@/components/AgentationWidget";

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

export const metadata: Metadata = {
  title: {
    default: "Finansije101 | Finansijska pismenost za svakoga",
    template: "%s | Finansije101",
  },
  description:
    "Kalkulatori, vodiči i praktični saveti koji vam pomažu da donosite bolje finansijske odluke.",
  metadataBase: new URL("https://finansije101.rs"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sr" className={`${dmSans.variable} ${dmSerifDisplay.variable}`}>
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
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" />
      </head>
      <body className={dmSans.className}>
          <Navbar />
          {children}
          <Footer />
          <AgentationWidget />
        </body>
    </html>
  );
}
