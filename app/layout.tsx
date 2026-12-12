import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgentationWidget from "@/components/AgentationWidget";
import { JsonLd, organizationSchema, websiteSchema } from "@/components/JsonLd";

// Inter (tekst i UI) i Source Serif 4 (naslovi): besplatni Google fontovi sa
// punom podrškom za srpsku latinicu (č, ć, đ, š, ž) i ćirilicu.
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

// Postavlja temu pre prvog iscrtavanja da tamni režim ne bi "trepnuo" svetlom.
// Redosled: izbor sačuvan dugmetom, pa podešavanje sistema.
// Tema pre prvog iscrtavanja: sačuvan izbor (svetla/tamna) ili tema sistema.
// Bez sačuvanog izbora tema prati i kasnije promene sistema.
const THEME_SCRIPT = `(function(){try{var m=window.matchMedia('(prefers-color-scheme: dark)');var s=function(){var t=null;try{t=localStorage.getItem('tema')}catch(e){}if(t!=='light'&&t!=='dark'){t=m.matches?'dark':'light'}document.documentElement.dataset.theme=t};s();m.addEventListener('change',function(){var t=null;try{t=localStorage.getItem('tema')}catch(e){}if(t!=='light'&&t!=='dark')s()})}catch(e){}})()`;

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
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sr-Latn" className={`${inter.variable} ${sourceSerif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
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
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </head>
      <body>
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
