@AGENTS.md

# Finansije101 - Claude Code Context

## Dokumentacija projekta
Uvek pročitaj ova dva fajla pre nego što kreiraš ili menjaš bilo koju stranicu ili komponentu:
- **Product spec** (sitemap, stranice, sadržaj, navigacija): `product-spec.md`
- **Design system** (boje, tipografija, komponente, spacing): `DESIGN.md`

## Tech stack
- Next.js 16, React 19, App Router
- Tailwind CSS 4
- TypeScript
- Fontovi: DM Serif Display (naslovi), DM Sans (body/UI)

## URL struktura
finansije101.rs/
finansije101.rs/kalkulatori/
finansije101.rs/kalkulatori/inflacija/
finansije101.rs/kalkulatori/orocena-stednja/
finansije101.rs/kalkulatori/penzija/
finansije101.rs/kalkulatori/stambeni-kredit/
finansije101.rs/kalkulatori/iznajmljivanje-vs-kupovina/
finansije101.rs/kalkulatori/investiranje/
finansije101.rs/investiranje/
finansije101.rs/inflacija/
finansije101.rs/nekretnine/
finansije101.rs/blog/
finansije101.rs/hronika/
finansije101.rs/hronika/[slug]/
## Pravila za sadržaj
- Nikad ne koristiti em dash (—). Koristiti dvotačku (:) ili restruktuirati rečenicu
- Nikad ne koristiti termine vezane za kockanje. Koristiti: "špekulisali", "rizikovali"
- Disclaimer dodavati samo ispod kalkulatora i na dnu vesti, nikad kao uvod u blog tekstove
- Prevremeni raskid oročene štednje = nula kamate, nikad "penali"
- Bitcoin uvek prikazati uz napomenu o volatilnosti. Napomena sme da stoji u tooltipu, ali samo ako je trigger pravo <button> koje se otvara na klik, dodir i fokus tastaturom i koje je povezano preko aria-describedby. Tooltip na čist CSS hover nije dovoljan jer je nedostupan na dodiru i tastaturi

## Design pravila
- CSS varijable su definisane u `app/globals.css`
- Boje, senke i radius koristiti isključivo kroz CSS varijable, ne hardcoded vrednosti
- H1, H2, H3 koriste DM Serif Display automatski (definisano u globals.css)
- Sve ostalo koristi DM Sans

## Komponente
Shared komponente idu u `components/` folder:
- `components/Navbar.tsx`
- `components/Footer.tsx`

## Kalkulatori
- Svaki kalkulator je samostalna stranica sa deljenim Navbar i Footer komponentama (renderuju se globalno u `app/layout.tsx`)
- Disclaimer ispod svakog kalkulatora mora počinjati rečenicom: "Rezultati su okvirna procena i ne predstavljaju finansijski savet." Dodatna pojašnjenja specifična za kalkulator idu posle te rečenice.