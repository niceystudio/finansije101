import type { NextConfig } from "next";

// Stara struktura URL-ova bila je /blog/[kategorija]/[slug].
// Nova je /[tema]/[slug], gde su teme: investiranje, inflacija, nekretnine.
// Redirekcije su trajne (301) da bi se sačuvala vrednost starih linkova.
const BLOG_REDIRECTS: { from: string; to: string }[] = [
  // kategorije koje su se preimenovale u drugu temu
  { from: '/blog/bitcoin/:slug', to: '/investiranje/:slug' },
  { from: '/blog/stednja/:slug', to: '/investiranje/:slug' },
  { from: '/blog/penzija/:slug', to: '/inflacija/:slug' },
  { from: '/blog/penzije/:slug', to: '/inflacija/:slug' },
  // kategorije koje su zadržale ime
  { from: '/blog/investiranje/:slug', to: '/investiranje/:slug' },
  { from: '/blog/inflacija/:slug', to: '/inflacija/:slug' },
  { from: '/blog/nekretnine/:slug', to: '/nekretnine/:slug' },
];

// Stare stranice kategorija (/blog/[kategorija], bez teksta) vode na
// odgovarajući tab bloga. Nepoznate kategorije namerno ostaju 404.
const BLOG_KATEGORIJE: Record<string, string> = {
  investiranje: 'investiranje',
  bitcoin: 'investiranje',
  stednja: 'investiranje',
  inflacija: 'inflacija',
  penzija: 'inflacija',
  penzije: 'inflacija',
  nekretnine: 'nekretnine',
  porezi: 'porezi',
};

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Stranice tema (/investiranje, /inflacija, /nekretnine) su privremeno
      // skrivene: vode na /blog. Tekstovi pod /[tema]/[slug] i dalje rade.
      // Kod stranica je ostao u app/[tema]/page.tsx; za vraćanje obriši ova
      // tri pravila i vrati linkove u Navbar, Footer, sitemap i llms.txt.
      ...['investiranje', 'inflacija', 'nekretnine'].map((tema) => ({
        source: `/${tema}`,
        destination: '/blog',
        permanent: false,
      })),
      // Tema "Porezi" nema svoju stranicu: vodi na tab bloga.
      { source: '/porezi', destination: '/blog?tab=porezi', permanent: false },
      // Tekst kome se promenio i slug, ne samo kategorija: mora pre opštih pravila.
      {
        source: '/blog/ostalo/tednja-u-banci-vs-investicioni-fondovi',
        destination: '/investiranje/stednja-u-banci-vs-investicioni-fondovi',
        permanent: true,
      },
      {
        source: '/blog/stednja/stednja-u-banci-vs-investiranje',
        destination: '/investiranje/stednja-u-banci-vs-investicioni-fondovi',
        permanent: true,
      },
      // Mesečni pregled štednje: majski tekst zamenjen decembarskim.
      {
        source: '/investiranje/orocena-stednja-srbija-maj-2026',
        destination: '/investiranje/orocena-stednja-srbija-decembar-2026',
        permanent: true,
      },
      // Kalkulator je izašao iz /nekretnine/ podfoldera.
      {
        source: '/kalkulatori/nekretnine/iznajmljivanje-vs-kupovina',
        destination: '/kalkulatori/iznajmljivanje-vs-kupovina',
        permanent: true,
      },
      // Stranica /ponude više ne postoji: poređenje banaka je sada u kalkulatoru.
      {
        source: '/ponude',
        destination: '/kalkulatori/orocena-stednja',
        permanent: true,
      },
      ...Object.entries(BLOG_KATEGORIJE).map(([kategorija, tab]) => ({
        source: `/blog/${kategorija}`,
        destination: `/blog?tab=${tab}`,
        permanent: true,
      })),
      ...BLOG_REDIRECTS.map(({ from, to }) => ({
        source: from,
        destination: to,
        permanent: true,
      })),
      // Sve preostalo pod /blog/[nesto]/[slug] vodi na blog listing
      // umesto na 404, da se ne gubi crawl budget.
      {
        source: '/blog/:kategorija/:slug',
        destination: '/blog',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
