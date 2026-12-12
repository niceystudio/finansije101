# Finansije101 - Design System

> Referentni dokument za stvarno implementirano vizuelno stanje sajta. Ovo je radni opis onoga sto je trenutno u kodu, ne istorijski plan.

---

## 1. Status

Trenutno stanje u repou odgovara rollout-u kroz tri sloja:

- `Faza 1`: globalni editorial token sistem, baza tipografije, card/button/input/prose stilovi, navbar/footer/blog shell
- `Faza 2`: shared kalkulator i data UI sloj za svih 6 glavnih kalkulatora
- `Faza 3`: homepage i hronika reusable editorial patterns

Primarni izvor istine za globalni vizuelni sistem je:

- [app/globals.css](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/app/globals.css:1)

Primarni izvor istine za reusable editorial komponente je:

- [components/EditorialSectionHeader.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/EditorialSectionHeader.tsx:1)
- [components/EditorialFeaturedCard.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/EditorialMetricBlock.tsx:1)
- [components/EditorialTopicCard.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/EditorialTopicCard.tsx:1)
- [components/EditorialMetaRow.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/EditorialMetaRow.tsx:1)
- [components/EditorialDisclaimer.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/EditorialDisclaimer.tsx:1)
- [components/EditorialPanelLink.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/EditorialPanelLink.tsx:1)

Primarni izvor istine za shared kalkulator UI je:

- [components/calculators/CalculatorPrimitives.tsx](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/calculators/CalculatorPrimitives.tsx:1)
- [components/calculators/chartTheme.ts](/abs/path/c:/Users/Nicey/Documents/Finansije101%20Vault/finansije101/components/calculators/chartTheme.ts:1)

---

## 2. Vizuelni pravac

Trenutni pravac je "Moderni urednički" (pravac A, odluka iz decembra 2026): ista disciplina boja na toploj editorial osnovi, ali sa modernijim fontovima, dubljom navy bojom, tekstualnim logom i tamnim režimom.

- topla skoro bela pozadina (`#faf8f4`)
- ivory (`#f2eee6`) je akcentni panel (npr. rezultat traka kalkulatora)
- charcoal tekst
- navy je JEDINA akciona boja (CTA, linkovi, aktivna stanja, primarna chart serija)
- gold je sveden na sitne detalje (logo akcenat, sekundarna chart serija, mali akcenti); ne koristi se za bordere, dividere i hover efekte svuda
- serif (Source Serif 4, debljina 600) je rezervisan za H1, hero brojke, rezultat kalkulatora i H2 u tekstu članka; sve ostale naslove nosi Inter kroz debljinu
- logo je tekstualni (`components/Wordmark.tsx`): "Finansije" u boji teksta, "101" u zlatnoj, pa radi u oba režima
- tonirani paneli umesto okvira svuda: sadrzaj se odvaja povrsinom, ne borderom

Kljucevi dizajna:

- svaka boja ima tacno jedan zadatak; boja je signal, ne dekoracija
- rezultat kalkulatora je najglasniji element na stranici
- input labeli su tamni i podebljani (13px/600), nikad uppercase muted
- sadrzaj treba da deluje mirno, premium i urednicki
- blog, hronika i kalkulatori moraju delovati kao isti proizvod

---

## 3. Tipografija

### Fontovi

| Uloga | Token | Font |
|---|---|---|
| Display / naslovi | `--font-display` | Source Serif 4 (variable, opsz) |
| Body / UI | `--font-body` | Inter (variable, opsz) |
| Mono | `--font-mono` | sistemski mono stack |

Fontovi su povezani kroz `app/layout.tsx` (`next/font/google`, subsets latin + latin-ext). Oba fonta su besplatna (Google Fonts, OFL) i imaju srpsku latinicu i ćirilicu. U inline stilovima uvek `var(--font-display)`, nikad ime fonta, jer ga next/font preimenuje.

Cifre su iste širine (`font-variant-numeric: tabular-nums`) na inputima, tabelama, `calc-*` i `metric*` klasama i uz klasu `.tabular`.

### Implementirana skala

| Uloga | Token / vrednost |
|---|---|
| H1 / page hero | `--text-3xl: clamp(34px, 5vw, 56px)` |
| Large display | `--text-display: clamp(42px, 7vw, 72px)` |
| H2 | `--text-2xl: 28px` |
| H3 | `--text-xl: 22px` |
| Large UI text | `--text-lg: 18px` |
| Body default | `--text-md: 16px` |
| UI compact | `--text-base: 15px` |
| Small UI | `--text-sm: 13px` |
| Micro label | `--text-xs: 12px` |

### Line-height tokeni

| Token | Vrednost |
|---|---|
| `--leading-tight` | `1.05` |
| `--leading-heading` | `1.12` |
| `--leading-ui` | `1.4` |
| `--leading-body` | `1.65` |
| `--leading-article` | `1.75` |

### Pravila

- `Source Serif 4` ide SAMO na H1, hero brojke i rezultat kalkulatora (debljina 600).
- `Inter` nosi sve ostalo, ukljucujuci H2/H3 u sadrzaju (`.prose h2` = 26px/700, `.prose h3` = 19px/700).
- Input labeli u kalkulatorima: 13px / 600 / `--text-primary`, bez uppercase (`calcMicroLabelStyle`).
- Uppercase muted eyebrow (`calcEyebrowStyle`, `.micro-label`) je rezervisan za eyebrow iznad rezultata, breadcrumb i meta redove, NE za input labele.

### Micro-label standard

`.micro-label` (globalna klasa) ostaje uppercase eyebrow stil:

```css
.micro-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}
```

U kalkulatorima se za input labele koristi `calcMicroLabelStyle` (13px/600, tamni, bez uppercase), a za eyebrow `calcEyebrowStyle`.

---

## 4. Token sistem

### Brand tokeni

```css
--brand-ivory: #f2eee6;
--brand-paper: #faf8f4;
--brand-charcoal: #16191f;
--brand-gold: #8c6a36;      /* zlatna kao tekst, prelazi 4,5:1 */
--brand-gold-soft: #b89662; /* dekorativna zlatna */
--brand-gold-dark: #6f5328;
--brand-navy: #1e4a78;
--brand-navy-hover: #173a60;
```

### Surface tokeni

```css
--surface-page: #faf8f4;
--surface-paper: #ffffff;
--surface-card: #ffffff;
--surface-soft: #f2eee6;
--surface-muted: #e8e2d6;
--surface-inset: #f7f4ee;
--surface-callout: #fbf5ea;
--surface-inverse: #16191f;  /* uvek tamne sekcije: hero tema, footer */
--surface-overlay: rgba(250, 248, 244, 0.88); /* lepljivi meni */
```

Podloge za hover i aktivna stanja su izvedene iz tokena kroz `color-mix`, pa rade i u tamnom režimu: `--wash-accent`, `--wash-accent-soft`, `--wash-gold`, `--wash-neutral`, `--border-hairline`, `--border-control`. Ne pisati nove `rgba(38,56,77,…)` literale: koristiti `color-mix(in srgb, var(--brand-navy) X%, transparent)` ili ove tokene.

Uloge:

- `--surface-soft` (ivory) je akcentni panel: rezultat traka kalkulatora, istaknute sekcije
- `--surface-callout` (krem) je callout u sadrzaju: prose blockquote, article CTA
- `--surface-inset` je blagi inset za table headere i stat kartice

### Text tokeni

```css
--text-primary: #16191f;
--text-secondary: rgba(22, 25, 31, 0.78);
--text-muted: rgba(22, 25, 31, 0.68);
--text-inverse: #faf8f4;   /* tekst na navy dugmetu; u tamnom režimu je taman */
--text-on-inverse: #ffffff; /* tekst na --surface-inverse, isti u oba režima */
```

### Border tokeni

```css
--border-subtle: #eae5dc;
--border-medium: #d9d2c6;
--border-strong: rgba(35, 35, 35, 0.24);
--border-gold: rgba(184, 150, 98, 0.45);
```

`--border-subtle` i `--border-medium` su sada topli solidni hairline tonovi (kartice i inputi na beloj podlozi). `--border-gold` postoji ali se vise ne koristi za nove povrsine.

### Semantic tokeni

```css
--success: #4f7a5a;
--success-soft: #e8f1e7;
--warning: #b86b3d;
--warning-soft: #f6e7dc;
--danger: #a64a3c;
--danger-soft: #f3dfdc;
--info: #4f708a;
--info-soft: #e4ecf0;
```

### Legacy map

Postoji i kompatibilni legacy map koji jos hrane starije komponente:

```css
--grey-dark: var(--brand-charcoal);
--blue-primary: var(--brand-navy);
--blue-dark: var(--brand-navy-hover);
--beige: var(--brand-gold);
--beige-light: var(--surface-soft);
--bg-light: var(--surface-page);
--white: var(--surface-card);
--green: var(--success);
--green-light: var(--success-soft);
--orange: var(--warning);
--orange-light: var(--warning-soft);
--red: var(--danger);
```

Ovo je namerno ostavljeno aktivno da bi inline stilovi i starije TSX komponente ostale kompatibilne.

---

## 4a. Tamni režim

- Tema je atribut `data-theme="light|dark"` na `<html>`. Postavlja ga inline skripta u `app/layout.tsx` pre prvog iscrtavanja: prvo izbor sačuvan u `localStorage` (ključ `tema`), inače podešavanje sistema (`prefers-color-scheme`).
- Dugme u meniju je `components/ThemeToggle.tsx`; logika je u `lib/tema.ts` (`useTema`, `postaviTemu`, `cssVar`).
- Tamne vrednosti tokena su u bloku `:root[data-theme="dark"]` u `app/globals.css`. Komponente ne znaju za temu: menjaju se samo tokeni.
- Izuzetak su canvas i iframe grafikoni (Chart.js, TradingView) koji ne vide CSS promenljive: oni zovu `useTema()` i biraju paletu iz `chartPalette(tema)` u `components/calculators/chartTheme.ts`. Nove boje grafikona dodati u obe palete.

---

## 5. Spacing, radius, shadow, motion

### Spacing

Sistem koristi tokene:

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### Container tokeni

```css
--container-sm: 760px;
--container-md: 960px;
--container-lg: 1120px;
--container-xl: 1240px;
```

### Radius tokeni

```css
--radius-xs: 4px;
--radius-sm: 8px;
--radius-md: 12px;
--radius-lg: 18px;
--radius-xl: 24px;
--radius-pill: 999px;
```

### Shadow tokeni

```css
--shadow-xs: 0 1px 2px rgba(35, 35, 35, 0.04);
--shadow-sm: 0 2px 8px rgba(35, 35, 35, 0.06);
--shadow-md: 0 8px 24px rgba(35, 35, 35, 0.08);
--shadow-lg: 0 16px 48px rgba(35, 35, 35, 0.12);
```

### Motion tokeni

```css
--transition-fast: 150ms var(--ease-standard);
--transition-base: 220ms var(--ease-standard);
--transition-slow: 360ms var(--ease-soft);
```

---

## 6. Global base layer

Trenutno implementirana baza:

- `html` i `body` koriste `--surface-page` i `--font-body`
- `scroll-padding-top` je `88px`
- focus state je standardizovan kroz `--focus-ring`
- linkovi koriste `--brand-navy` i `--brand-navy-hover`
- headings koriste `--font-display`
- body copy koristi `--text-secondary`
- selection koristi gold tint

Globalne utility klase koje su aktivne:

- `.micro-label`
- `.card`
- `.card-interactive`
- `.card-hover`
- `.btn-primary`
- `.btn-secondary`
- `.btn-ghost`
- `.btn-full`
- `.input`
- `.divider`
- `.divider-medium`
- `.divider-gold`
- `.table-wrap`

---

## 7. Editorial shell

### Homepage i hronika reusable patterns

Uvedeni shared obrasci:

- `EditorialSectionHeader`
- `EditorialFeaturedCard`
- `EditorialMetricBlock`
- `EditorialTopicCard`
- `EditorialPanelLink`
- `EditorialMetaRow`
- `EditorialDisclaimer`

Primena:

- homepage koristi editorial section shell i topic/blog preview ritam
- hronika listing koristi konzistentniji feed tretman
- hronika detail koristi disclaimer/meta pristup uskladjen sa blog article shell-om

### Feed i blog utility klase

Aktivne klase u CSS-u:

- `.blog-grid-editorial`
- `.feed-item`
- `.blog-tab`
- `.blog-tab-active`
- `.reference-card`

---

## 8. Blog i article sistem

### Prose sistem

Article prose je standardizovan kroz `.prose` blok i pokriva:

- heading hijerarhiju
- paragraph rhythm
- blockquote tretman
- liste sa eksplicitnim markerima
- slike
- tabele
- hover redove u tabelama

Bitno:

- markdown liste su sada eksplicitno stilizovane
- prikaz listi vise ne zavisi od browser default-a

### Thumbnail i hero logika

Blog kartice koriste prvu sliku iz teksta kao thumbnail kada ona postoji i kada asset stvarno postoji u `Content/assets` / `public/assets`.

Ako post nema sliku:

- thumbnail zona ostaje prazna
- ne generise se lazna hero slika

Ovo je deo content/render pipeline-a, ali utice i na vizuelnu konzistentnost blog listinga.

---

### Stranice članaka (blog i Hronika)

Od decembra 2026. obe vrste članaka koriste isti raspored (`components/clanak/`, stilovi `.clanak-*` u `app/globals.css`, obrada sadržaja u `lib/clanak.ts`):

- Zaglavlje (`ClanakZaglavlje`): putanja, H1, podnaslov, oznaka teme i datumi (objava, ažuriranje, vreme čitanja). H1 se uzima iz markdown-a i ne ponavlja se u tekstu.
- Blog: prvi citat sa vrha teksta (`> ...`) je podnaslov, ostali uvodni citati idu u karticu "Ukratko". Hronika: sekcija `## Ukratko` dobija isti izgled kartice.
- Tekst je 18px u koloni do 680px. H2 u tekstu članka su u serifu (Source Serif 4, 600). Razdelnici `---` se ne crtaju kao linije, ostaju samo razmak.
- Sadržaj teksta (iz H2) stoji sa strane i prati skrol od 1080px naviše, a ispod toga je sklopiv blok "U ovom tekstu". Na vrhu ekrana je traka napretka čitanja.
- "Česta pitanja" se pretvaraju u `<details>` (radi bez JavaScript-a, tastaturom i na dodir).
- *Kurziv* odmah ispod slike prikazuje se kao potpis slike.
- Kraj članka: kartica sa povezanim kalkulatorom (samo ako tekst već nema `.article-cta`), dugmad za deljenje (obični linkovi, bez skripti trećih strana), napomena i "Pročitajte i ovo" / "Još iz Hronike".
- Hronika: `## Izvori` sitnijim tekstom, `## Povezano` kao kartice sa strelicom.
- Serije (`lib/serije.ts`): tekst koji je deo serije dobija čipove sa svim delovima ispod zaglavlja i "Prethodni / Sledeći deo" na kraju. Novi deo serije se dodaje u taj fajl, redom čitanja. Bitcoin serija u opisu nosi napomenu o volatilnosti.
- "Ključni podaci" (`lib/kljucni-podaci.ts`): kartica sa nekoliko brojeva iznad teksta (zlatna linija gore). Vrednosti moraju da se slažu sa tekstom; kad se tekst ažurira, ažurirati i karticu.
- Sadržaj teksta pokazuje i napredak: traka i "Još oko N min" na računaru, tanka linija ispod lepljive trake na telefonu.
- Slike u tekstu se uvećavaju na klik, dodir ili Enter (`Lightbox`, `<dialog>`; strelice za sledeću sliku, Esc zatvara). Slike koje su već link se ne diraju.
- Dugme "Idi na vrh" se pojavljuje posle dva ekrana skrola.
- Prekidač teme u meniju ima tri stanja: svetla, tamna i "kao na uređaju" (bez sačuvanog izbora tema prati sistem i kad se on promeni).

---

## 9. Kalkulator i data UI sistem

### Shared layout

Standard za kalkulatore je spojena kartica, implementirana na svih 6 kalkulatora:

```css
.calc-joined-card   /* bela kartica, border-subtle, radius-md, overflow hidden */
.calc-joined-grid   /* grid: 380px minmax(0, 1fr), bez gap-a */
.calc-joined-inputs /* leva kolona: padding 28, border-right, flex gap 20 */
.calc-result-band   /* ivory (surface-soft) traka sa serif rezultatom */
.calc-result-body   /* beli deo ispod trake: legenda, chart, disclaimer */
```

Ispod `860px` grid prelazi u jednu kolonu, a border-right postaje border-bottom.

Stariji dvopanelni layout (`.kalkulator-full-grid`) vise nije u upotrebi ni na jednom kalkulatoru; klasa jos postoji u CSS-u kao legacy.

### Shared kalkulator utility klase

Trenutno implementirane klase:

- `.calc-stack`
- `.calc-panel`
- `.calc-panel-soft`
- `.calc-stat-grid`
- `.calc-segmented`
- `.calc-chip-group`
- `.calc-chip-btn`
- `.calc-chart-shell`
- `.calc-table-wrap`
- `.calc-table`
- `.range-slider`

### Shared TS primitive sloj

Aktivni reusable elementi iz `CalculatorPrimitives.tsx`:

- `calcMicroLabelStyle`
- `calcInputStyle`
- `calcCompactInputStyle`
- `calcFieldWrapStyle`
- `calcPanelStyle`
- `calcHeroPanelStyle`
- `calcSoftPanelStyle`
- `calcTableHeaderStyle`
- `calcTableCellStyle`
- `getRangeStyle()`
- `CalculatorPanel`
- `CalculatorSectionLabel`
- `CalculatorStatCard`
- `CalculatorCallout`
- `CalculatorBandStat` (dot + label + vrednost stat u rezultat traci; svih 6 kalkulatora)
- `CalculatorResultBand` (eyebrow + serif broj + stats red; svih 6 kalkulatora)
- `CalculatorDisclaimer` (kanonski disclaimer, podrazumevani tekst)

Shared tooltip je `components/TooltipIcon.tsx` (varijante `on="dark"` za tamne hero povrsine i `on="light"` za svetle kalkulator povrsine; dostupan tastaturom, `aria-expanded` + `aria-describedby`).

### Shared chart theme

Aktivni helper-i:

- `createCartesianChartOptions()`
- `createDoughnutChartOptions()`

Obuhvataju:

- tooltip base styling
- legend styling
- axis tick styling
- grid styling
- interaction mode i shared chart ritam

### Kalkulatori pokriveni shared slojem

Shared data UI je trenutno povezan na:

- investiranje
- inflacija
- penzija
- stambeni kredit
- iznajmljivanje vs kupovina
- orocena stednja

Napomena:

- ovo nije potpuni logic refactor
- cilj trenutne implementacije je shared presentation layer i chart/table konzistentnost

---

## 10. Dugmad i interaktivni elementi

### Primary button

Implementirano stanje:

```css
.btn-primary {
  background: var(--brand-navy);
  color: var(--text-inverse);
  border: 1px solid var(--brand-navy);
}
```

Hover:

- `background: var(--brand-navy-hover)`
- blagi `translateY(-1px)`
- `box-shadow: var(--shadow-sm)`

### Secondary button

- transparent background
- navy tekst
- medium border
- light navy hover wash

### Ghost button

- transparent background
- muted text
- light hover

### Segmented controls

Kalkulator segmented/toggle stil ide kroz `.calc-segmented`.

### Chip buttons

Kalkulator scenario / period / izbor dugmad idu kroz `.calc-chip-btn`.

---

## 11. Table i range UI

### Table shell

Standardizovani kalkulator table obrasci:

- `calcTableHeaderStyle`
- `calcTableCellStyle`
- `.calc-table-wrap`
- `.calc-table`

### Range slider

Svi shared slideri koriste:

- `.range-slider`
- CSS promenljivu `--range-progress`
- helper `getRangeStyle(value, min, max)`

Time se dobija dosledan visual progress prikaz umesto oslanjanja na browser default.

---

## 12. Responsive pravila

Bitna implementirana responsive pravila:

- `kalkulator-full-grid` prelazi u 1 kolonu ispod `860px`
- homepage grid sistemi (`hronika`, `tema`, `metrik`, demo sekcije) se lome u jednu kolonu na manjim ekranima
- blog listing grid smanjuje broj kolona na manjim breakpoint-ima
- prose tabele ostaju unutar horizontalnog wrap-a

---

## 13. Sta vise nije tacno iz starog dokumenta

Sledece tvrdnje iz starijeg dokumenta vise nisu tacne i ne treba ih koristiti kao smernice:

- da je izvor istine `investicioni-kalkulator.html`
- da je primarna paleta `#6C9EAB / #4A7A89 / #D6C3AA / #F3F3F3`
- da je sajt pre svega zasnovan na starom hladnom kalkulator skin-u
- da su `600` micro-labeli i stari shadow/radius tokeni jedini standard
- da je design sistem ogranicen samo na kalkulatore

Trenutni sistem je siri:

- globalni editorial shell
- homepage/hub/chronicle patterns
- prose/article sistem
- shared kalkulator i data UI

---

## 14. Prakticna pravila za buduce izmene

- Nove stranice treba da se oslanjaju na globalne tokene iz `app/globals.css`.
- Ako obrazac vec postoji u `Editorial*` komponentama, treba ga reuse-ovati pre pisanja novog inline UI-ja.
- Ako kalkulator uvodi novi input/result/chart obrazac, prvo proveriti da li treba prosiriti `CalculatorPrimitives.tsx` ili `chartTheme.ts`.
- Ne uvoditi nove hardcoded boje ako vec postoji odgovarajuci token.
- Inline stilovi su i dalje dozvoljeni, ali treba da se oslanjaju na postojece tokene i shared obrasce.

---

## 15. Dokumentaciona napomena

Ovaj dokument sada opisuje implementirano stanje sajta zakljucno sa:

- editorial global redesign
- homepage/hronika reusable rollout
- shared kalkulator/data UI rollout

Ako se kasnije menja logo sistem, art direction hero sekcija ili dodje novi UI refactor, ovaj dokument treba azurirati paralelno sa kodom.
