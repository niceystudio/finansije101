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

Sajt vise nije zasnovan na starom hladnom plavo-sivom sistemu kao primarnom vizuelnom identitetu. Trenutni pravac je:

- topao editorial izgled
- ivory/paper povrsine
- charcoal tekst
- muted gold akcenti
- deep navy za CTA i interaktivne akcije
- serif + sans kombinacija sa jasnom hijerarhijom

Kljucevi dizajna:

- sadrzaj treba da deluje mirno, premium i urednicki
- utility i kalkulator povrsine treba da deluju precizno, ali ne tehnokratski
- blog, hronika i kalkulatori moraju delovati kao isti proizvod

---

## 3. Tipografija

### Fontovi

| Uloga | Token | Font |
|---|---|---|
| Display / naslovi | `--font-display` | DM Serif Display |
| Body / UI | `--font-body` | DM Sans |
| Mono | `--font-mono` | sistemski mono stack |

Fontovi su povezani kroz `app/layout.tsx`, a ne kroz stari direktni HTML import obrazac.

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

- `DM Serif Display` ide na glavne naslovne nivoe, hero brojke i urednicki akcentovane vrednosti.
- `DM Sans` ide na body, navigaciju, inpute, dugmad, tabele, meta redove i kalkulator UI.
- `micro-label` je standardizovan kroz klasu `.micro-label` i shared primitive stil.

### Micro-label standard

Implementirano stanje:

```css
.micro-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}
```

Napomena:

- raniji dokument je pominjao `600`
- trenutno implementirano stanje koristi `700`

---

## 4. Token sistem

### Brand tokeni

```css
--brand-ivory: #f6f0e8;
--brand-paper: #fbf8f3;
--brand-charcoal: #232323;
--brand-gold: #b89662;
--brand-gold-dark: #8f7048;
--brand-navy: #26384d;
--brand-navy-hover: #1d2c3d;
```

### Surface tokeni

```css
--surface-page: #f6f0e8;
--surface-paper: #fbf8f3;
--surface-card: #ffffff;
--surface-soft: #eee2d2;
--surface-muted: #e7d8c3;
--surface-inset: #f2e9dd;
```

### Text tokeni

```css
--text-primary: #232323;
--text-secondary: rgba(35, 35, 35, 0.72);
--text-muted: rgba(35, 35, 35, 0.54);
--text-inverse: #fbf8f3;
```

### Border tokeni

```css
--border-subtle: rgba(35, 35, 35, 0.08);
--border-medium: rgba(35, 35, 35, 0.14);
--border-strong: rgba(35, 35, 35, 0.24);
--border-gold: rgba(184, 150, 98, 0.45);
```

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

## 9. Kalkulator i data UI sistem

### Shared layout

Aktivna grid osnova:

```css
.kalkulator-full-grid {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 24px;
  align-items: start;
}
```

Na manjim sirinama prelazi na jednu kolonu.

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
