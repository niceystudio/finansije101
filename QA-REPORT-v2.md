# QA Report v2: finansije101.rs

**Date:** 2026-08-22
**Commit:** `32b0da7` (branch `claude/finansije101-qa-audit-f29098`)
**Method:** independent re-derivation. Every number below was computed from domain rules first, then compared against what the running production build renders. Source was read only to explain a mismatch after it was found. `QA-PLAN.md` / `QA-REPORT.md` were not used as evidence.

**Environment:** `npm install` (clean, no `node_modules` present) → `npm run build` → `npx next start -p 3111`. All route crawling, calculator driving, overflow measurement, contrast computation and keyboard/ARIA probing was done against `http://localhost:3111`, i.e. the production build, not the dev server.

**Route inventory (derived, not assumed):** 13 static/dynamic pages + 21 generated blog slugs + `robots.txt` + `sitemap.xml` = **36 addressable routes**. `app/hronika/[slug]` is declared SSG but generates **zero** paths (see M4).

---

## 1. Build & lint output (verbatim)

### `npm install`

```
added 508 packages, and audited 509 packages in 3m

259 packages are looking for funding
  run `npm fund` for details

7 vulnerabilities (1 low, 6 high)

To address issues that do not require attention, run:
  npm audit fix

To address all issues, run:
  npm audit fix --force

Run `npm audit` for details.
```

Exit code 0.

### `npm run build`

```
> finansije@0.1.0 prebuild
> npm run validate:assets && npm run sync:assets


> finansije@0.1.0 validate:assets
> node scripts/validate-content-assets.mjs

Validated blog assets in Content\1 - Blog against Content\assets.

> finansije@0.1.0 sync:assets
> node scripts/sync-content-assets.mjs

Synced assets from Content\assets to public\assets

> finansije@0.1.0 build
> next build

⚠ Warning: Next.js inferred your workspace root, but it may not be correct.
 We detected multiple lockfiles and selected the directory of C:\Users\babar\Documents\Projects\finansije101\package-lock.json as the root directory.
 To silence this warning, set `turbopack.root` in your Next.js config, or consider removing one of the lockfiles if it's not needed.
   See https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopack#root-directory for more information.
 Detected additional lockfiles:
   * C:\Users\babar\Documents\Projects\finansije101\.claude\worktrees\finansije101-qa-audit-f29098\package-lock.json

▲ Next.js 16.2.4 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 13.5s
  Running TypeScript ...
  Finished TypeScript in 31.4s ...
  Collecting page data using 11 workers ...
  Generating static pages using 11 workers (0/39) ...
  Generating static pages using 11 workers (9/39)
  Generating static pages using 11 workers (19/39)
  Generating static pages using 11 workers (29/39)
✓ Generating static pages using 11 workers (39/39) in 2.6s
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/assets/[filename]
├ ƒ /blog
├ ○ /hronika
├ ● /hronika/[slug]
├ ○ /inflacija
├ ● /inflacija/[slug]
│ ├ /inflacija/kako-se-racuna-penzija-u-srbiji
│ ├ /inflacija/kako-zastititi-novac-od-inflacije
│ ├ /inflacija/koliko-novca-za-penziju
│ └ [+3 more paths]
├ ○ /investiranje
├ ● /investiranje/[slug]
│ ├ /investiranje/da-li-je-kasno-bitcoin
│ ├ /investiranje/kako-kupiti-bitcoin
│ ├ /investiranje/sta-je-bitcoin
│ └ [+7 more paths]
├ ○ /kalkulatori
├ ○ /kalkulatori/inflacija
├ ○ /kalkulatori/investiranje
├ ○ /kalkulatori/iznajmljivanje-vs-kupovina
├ ○ /kalkulatori/orocena-stednja
├ ○ /kalkulatori/penzija
├ ○ /kalkulatori/stambeni-kredit
├ ○ /nekretnine
├ ● /nekretnine/[slug]
│ ├ /nekretnine/isplativost-nekretnina
│ ├ /nekretnine/nekretnine-vs-etf
│ ├ /nekretnine/prinos-izdavanje-stana
│ └ [+2 more paths]
├ ○ /robots.txt
└ ○ /sitemap.xml


○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand
```

Exit code 0. **Build passes.**

### `npm run lint`

```
> finansije@0.1.0 lint
> eslint


C:\...\app\kalkulatori\inflacija\page.tsx
  117:46  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  117:64  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  174:43  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  174:69  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities

C:\...\app\kalkulatori\investiranje\InvesticioniKalkulator.tsx
  733:52  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  733:82  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

C:\...\app\kalkulatori\iznajmljivanje-vs-kupovina\IznajmljivanjeVsKupovinaKalkulator.tsx
  223:22  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  275:22  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  276:20  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  491:34  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  492:40  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

C:\...\app\kalkulatori\iznajmljivanje-vs-kupovina\page.tsx
  105:37   error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  105:65   error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  105:73   error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  105:148  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities

C:\...\app\kalkulatori\penzija\PenzijaKalkulator.tsx
  215:20  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  434:53  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  434:83  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

C:\...\app\kalkulatori\stambeni-kredit\StambeniKreditKalkulator.tsx
  221:38  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  419:59  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  419:89  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

C:\...\app\kalkulatori\stambeni-kredit\page.tsx
  105:139  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities
  105:154  error  `"` can be escaped with `&quot;`, `&ldquo;`, `&#34;`, `&rdquo;`  react/no-unescaped-entities

C:\...\app\layout.tsx
  54:9  warning  A font-display parameter is missing (adding `&display=optional` is recommended). See: https://nextjs.org/docs/messages/google-font-display                       @next/next/google-font-display
  54:9  warning  Custom fonts not added in `pages/_document.js` will only load for a single page. This is discouraged. See: https://nextjs.org/docs/messages/no-page-custom-font  @next/next/no-page-custom-font

C:\...\components\BlogPostPage.tsx
   4:8   warning  'Link' is defined but never used      @typescript-eslint/no-unused-vars
  50:44  warning  'hubLabel' is defined but never used  @typescript-eslint/no-unused-vars
  50:54  warning  'hubHref' is defined but never used   @typescript-eslint/no-unused-vars

C:\...\components\InflacijaKategorijeChart.tsx
  110:41  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any
  110:66  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

✖ 30 problems (25 errors, 5 warnings)
```

Exit code **1**. **Lint fails.** (Absolute paths abbreviated to `C:\...\`; otherwise verbatim.)

---

## 2. Blockers

Wrong numbers shown to users, or broken core functionality.

### B1: Pension replacement rate is inflated by a net-salary constant below the mathematical minimum, producing a false reassuring verdict

**File:** [app/kalkulatori/penzija/PenzijaKalkulator.tsx:29](app/kalkulatori/penzija/PenzijaKalkulator.tsx:29), used at [:143-144](app/kalkulatori/penzija/PenzijaKalkulator.tsx:143), verdict thresholds at [:157-170](app/kalkulatori/penzija/PenzijaKalkulator.tsx:157)

```ts
const NETO_FAKTOR = 0.65
...
const netoPlata = plata * NETO_FAKTOR
const zamenskaStopa = netoPlata > 0 ? (penzijaDanas / netoPlata) * 100 : 0
```

The Serbian net/gross ratio has a hard floor. Employee contributions are 19.9 % of gross; income tax is 10 % of *only* the portion above the non-taxable threshold. So

```
net/gross = 1 − 0.199 − 0.10 × (1 − threshold/gross)
          = 0.701 + 0.10 × threshold/gross
          > 0.701   for every possible salary, whatever the threshold value
```

`0.65` is **below that floor**, so the divisor is too small for every input and the replacement rate is overstated by at least 7.8 % relative — and by 12.2 % at an average salary (threshold ≈ 28,423 → ratio 0.7294).

**Reproduction** (driven through the live wizard on `/kalkulatori/penzija`):

| Step | Input |
|---|---|
| 1 | Trenutna starost **64**, planirani odlazak u penziju **65** |
| 2 | Ukupni penzijski staž **34**, prosečna mesečna bruto plata **100.000** |
| 3 | defaults (rast 3 %, inflacija 5,3 %) |

| | Expected | Actual (app) |
|---|---|---|
| Očekivana penzija | 34.495 RSD | 34.495 RSD ✓ |
| Zamenska stopa vs **net** salary (72.942 RSD) | **47,3 %** | **53 %** |
| Zamenska stopa vs **gross** salary the user typed | **34,5 %** | **53 %** |
| Verdict | below half → amber/red | **green ✓ "Relativno dobra pozicija. Penzija pokriva više od polovine sadašnje zarade."** |

The 50 % threshold at [:158](app/kalkulatori/penzija/PenzijaKalkulator.tsx:158) is crossed at **staž ≈ 33,0** with the app's 0.65, but only at **staž ≈ 37,0** with the correct ratio. For any career of **33–37 years** the calculator tells the user their pension covers more than half their earnings when it does not.

Aggravating factor: the input is labelled `PROSEČNA MESEČNA BRUTO PLATA` and the verdict says *"sadašnje zarade"* — nothing in the UI states the percentage is measured against net pay, so the natural reading is 53 % of the 100.000 typed in, which is 18,5 pp off.

**Also:** because the factor is flat, the app reports the *same* replacement rate (68 %) for a 100.000 and a 169.921 salary at 45 years' staž, whereas the true rates differ (60,8 % vs 61,8 %) — the progressive income-tax threshold is ignored entirely.

### B2: Pension results chart ignores the user's own projection sliders, and its caption states a hardcoded rate

**File:** [app/kalkulatori/penzija/PenzijaKalkulator.tsx:32-33](app/kalkulatori/penzija/PenzijaKalkulator.tsx:32) (`CHART_RAST = 3`, `CHART_INFLACIJA = 5.3`), consumed at [:148](app/kalkulatori/penzija/PenzijaKalkulator.tsx:148) and [:151](app/kalkulatori/penzija/PenzijaKalkulator.tsx:151); caption hardcoded at [:437](app/kalkulatori/penzija/PenzijaKalkulator.tsx:437)

Step 3 of the wizard exposes `GODIŠNJI RAST PENZIJA` and `PROSEČNA INFLACIJA` sliders and states *"Ovi parametri utiču samo na projekciju u budućnosti"*. The headline KPIs honour them; the chart directly beneath does not.

**Reproduction:** age 35 → 65, staž 15, plata 100.000, then set **rast = 10 %** and **inflacija = 15 %**.

| | Expected | Actual |
|---|---|---|
| NOMINALNA ZA 30G. | 44.350 × 1,10³⁰ = **773.883** | 773.883 ✓ (respects slider) |
| REALNA VREDNOST DANAS | 773.883 / 1,15³⁰ = **11.688** | 11.688 ✓ (respects slider) |
| Chart series | should use 10 % / 15 % | uses **3 % / 5,3 %** (hardcoded) |
| Chart caption | should read "inflacije od 15,0%" | **"...opada zbog inflacije od 5,3%."** |

The chart and its caption contradict the KPI block above them on the same screen.

### B3: Loan calculator's yearly amortisation table mislabels calendar years and drops the final months

**File:** [app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:191-204](app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:191)

```ts
const startYear = startDate ? new Date(startDate).getFullYear() : new Date().getFullYear()
for (let y = 0; y < loanTerm; y++) {
  const slice = schedule.slice(y * 12, (y + 1) * 12)
  ...
  year: String(startYear + y),
```

Payments are grouped in blocks of 12 counted from payment #1 and labelled `startYear + y`, regardless of which calendar month the loan starts in.

**Reproduction:** defaults (cena 100.000, učešće 20.000, 3,5 %, 20 god.), `DATUM PRVE RATE = 2026-08-22` (today's default) → tab **Plan otplate** → **Godišnje**.

| | Expected | Actual |
|---|---|---|
| Row "2026" — payments falling in calendar 2026 | 5 (Aug–Dec) → **€2.319,85** | **€5.567,61** (12 payments) |
| Row "2026" — closing balance | balance after Dec 2026 = €78.840,08 | **€77.187,56** (balance after Jul **2027**) |
| Last row | **2046** (payments 235–240) | **2045**, balance €0,00 — no 2046 row at all |
| Number of rows | 21 (2026 partial … 2046 partial) | 20 |

Cross-checked against the **Mesečno** view, which is correct: it shows `avg 26.` first and `jul 46.` last (verified by paging to rows 229–240). The two views of the same schedule disagree.

### B4: Term-deposit calculator applies the effective annual rate (EKS) linearly instead of compounding it

**File:** [app/kalkulatori/orocena-stednja/OrocenaStedjnjaKalkulator.tsx:95](app/kalkulatori/orocena-stednja/OrocenaStedjnjaKalkulator.tsx:95)

```ts
const profit = iznos * (eks / 100) * (period / 12)
```

EKS is by definition an *effective annual* rate: it already contains the compounding. Pro-rating it linearly is the wrong transform for any term ≠ 12 months. Correct form: `iznos * ((1 + eks/100) ** (period/12) - 1)`. The column header on screen reads `EKS / godišnje`, so the rate is unambiguously presented as effective-annual.

**Reproduction** (€5.000, EUR, top offer of each term):

| Term | Bank / EKS | Expected `5000 × ((1+e)^(n/12) − 1)` | Actual | Δ |
|---|---|---|---|---|
| 3 mes. | Addiko 2,49 % | **€30,84** | €31,13 | **+0,9 %** |
| 6 mes. | Addiko 3,17 % | **€78,63** | €79,25 | **+0,8 %** |
| 12 mes. | Erste 2,98 % | €149,00 | €149,00 | 0 ✓ |
| 25 mes. | 3Bank 2,93 % | **€310,05** | €305,21 | **−1,6 %** |

Short terms are overstated, terms over a year understated. At the €50.000 slider maximum, the 25-month case understates the payout by **€48,43**. The 12-month case is right only because the two formulas coincide at exactly one year.

---

## 3. Majors

### M1: No structured data (JSON-LD) on any of the 36 routes

Verified by crawling every route and scanning for `<script type="application/ld+json">`: **zero matches, site-wide**. No `Article`/`BlogPosting` on 21 posts, no `FAQPage` despite explicit `<details>` FAQ blocks on 5 of 6 calculator pages (e.g. [app/kalkulatori/inflacija/page.tsx:136-176](app/kalkulatori/inflacija/page.tsx:136)), no `BreadcrumbList`, no `Organization`/`WebSite`. For a site whose acquisition model is search, this is the largest single SEO gap.

### M2: No Open Graph or Twitter card metadata anywhere

`grep -rn "openGraph|twitter:" app components` → **no matches**. Every share of every URL on Facebook, LinkedIn, X, Viber or WhatsApp renders with no image and a scraped fallback title. `metadataBase` is set in [app/layout.tsx:31](app/layout.tsx:31) but nothing consumes it.

### M3: `/hronika` renders zero `<h1>`

**Reproduction:** `curl -s http://localhost:3111/hronika | grep -oE "<h[1-6]"` → the first heading on the page is an `<h2>`.

The page's visual title *"Najnovije vesti iz sveta finansija"* is emitted as `<h2>` by `EditorialSectionHeader` ([app/hronika/page.tsx:29](app/hronika/page.tsx:29)). All 35 other routes have exactly one `<h1>`; this one has none. Breaks the document outline for screen readers and leaves the page with no primary heading signal.

### M4: `/hronika` is an empty hub — its content directory does not exist — yet it is in the nav and in the sitemap at priority 0.9

[lib/hronika.ts:6](lib/hronika.ts:6) reads from `Content/4 - Daily News`. That directory **does not exist** in the repo (`Content/` contains only `1 - Blog` and `assets`). Consequences, all verified live:

- `/hronika` renders the empty state *"Još nema vesti."* — 200 OK, 25 KB of chrome around one sentence.
- `app/hronika/[slug]` is marked `●` SSG in the build output but `generateStaticParams` returns `[]` — **zero pages generated**; the whole `/hronika/[slug]` route is dead.
- It is nonetheless linked from the Navbar ([components/Navbar.tsx:339](components/Navbar.tsx:339)) and the Footer ([components/Footer.tsx:20](components/Footer.tsx:20)) on every page, and listed in the sitemap at `priority: 0.9, changeFrequency: 'daily'` ([app/sitemap.ts:14](app/sitemap.ts:14)).
- `app/hronika/data.ts` is a second, entirely commented-out news source that nothing imports — dead file.

The sitemap totals 34 `<url>` entries (13 static + 21 posts + **0** vesti), confirming the emptiness.

### M5: Three hub `<h1>`s have no space between their two lines

The hero headings are built from two `display:block` spans with no separating whitespace, so the element's text content — what search engines and screen readers consume — is a run-on word.

| Route | Rendered `h1.textContent` | Intended |
|---|---|---|
| `/inflacija` | `Tvoj novacgubi vrednost.` | `Tvoj novac gubi vrednost.` |
| `/investiranje` | `Investiranjepametno.` | `Investiranje pametno.` |
| `/nekretnine` | `Nekretnineisplati se?` | `Nekretnine isplati se?` |

**Reproduction:** `curl -s http://localhost:3111/inflacija | grep -oE "<h1[^>]*>.*?</h1>"` →
`<h1 ...><span style="display:block;...">Tvoj novac</span><span style="display:block;...">gubi vrednost.</span></h1>`

Source: [app/investiranje/HeroTabs.tsx:65-68](app/investiranje/HeroTabs.tsx:65) and the equivalents in `InflacijaHero.tsx` / `NekretninaHero.tsx`. Visually fine; textually broken.

### M6: Horizontal overflow at 375 px on 13 of 34 content routes

Measured as `documentElement.scrollWidth − clientWidth` with the viewport pinned to exactly 375 px (scrollbar compensated). **768 px and 1280 px are clean on every route.**

| Route | Overflow @375 | Offender |
|---|---|---|
| `/kalkulatori/orocena-stednja` | **201 px** | bank comparison table + `.calc-segmented` |
| `/inflacija/kako-zastititi-novac-od-inflacije` | **141 px** | `<table>` in `.prose` |
| `/nekretnine` | **106 px** | `.hero-card` |
| `/kalkulatori/stambeni-kredit` | **97 px** | input row |
| `/investiranje` | **84 px** | `.hero-card` |
| `/investiranje/kako-kupiti-bitcoin` | **84 px** | `<table>` in `.prose` |
| `/investiranje/orocena-stednja-srbija-maj-2026` | **78 px** | `<table>` in `.prose` |
| `/kalkulatori/iznajmljivanje-vs-kupovina` | **69 px** | input row |
| `/inflacija` | **66 px** | `.hero-card` |
| `/investiranje/sta-je-bitcoin` | **62 px** | `<table>` in `.prose` |
| `/investiranje/orocena-stednja-srbija-mart-2026` | **56 px** | `<table>` in `.prose` |
| `/investiranje/sta-su-investicioni-fondovi` | **15 px** | `<table>` in `.prose` |
| `/investiranje/domaci-fondovi-vs-ibkr` | **3 px** | `<table>` in `.prose` |

Two distinct root causes: (a) markdown tables in `.prose` have no `overflow-x: auto` wrapper — one CSS rule fixes 7 routes; (b) the hub `.hero-card` grid and two calculator input rows don't collapse below ~440 px.

### M7: Focus indicator is effectively invisible — 1.33:1 against the page

[app/globals.css:153](app/globals.css:153) defines `--focus-ring: 0 0 0 3px rgba(38, 56, 77, 0.16)`, and [:255-262](app/globals.css:255) applies it while setting `outline: none` on every button, link, input, select and textarea — removing the browser default.

Computed contrast of the composited ring against the surface it sits on:

| Ring over | Ratio | WCAG 2.2 SC 2.4.11 requires |
|---|---|---|
| `--surface-page` `#f6f0e8` | **1.33:1** | 3:1 |
| `--surface-card` `#ffffff` | **1.34:1** | 3:1 |

Keyboard users get no usable focus indication anywhere on the site, including inside all six calculators.

### M8: All 20 calculator inputs are programmatically unlabelled

Probed live on each calculator: for every `<input>`, none has `aria-label`, `aria-labelledby`, a `<label for>` association, an ancestor `<label>`, or a `title`.

| Calculator | inputs | unlabelled |
|---|---|---|
| inflacija | 3 | **3** |
| orocena-stednja | 2 | **2** |
| penzija | 2 | **2** |
| stambeni-kredit | 5 | **5** |
| investiranje | 4 | **4** |
| iznajmljivanje-vs-kupovina | 4 | **4** |

The visible captions (`IZNOS KOJI ČUVAŠ`, `PROSEČNA MESEČNA BRUTO PLATA`, …) are plain `<span>`s. A screen reader announces every field as an unnamed edit box. WCAG 1.3.1 / 4.1.2.

### M9: The Navbar "Teme" dropdown is completely inoperable by keyboard and by touch

**File:** [components/Navbar.tsx:189-196](components/Navbar.tsx:189)

The panel is shown purely via Tailwind `invisible opacity-0 group-hover:visible group-hover:opacity-100`. Probed live on `/`:

```json
{ "btnAttrs": { "ariaExpanded": null, "ariaHaspopup": null, "type": "submit" },
  "dropdownVisibility": "hidden", "dropdownOpacity": "0",
  "linksFocusable": [false, false, false],
  "clickOpensDropdown": false }
```

- The `<button>Teme</button>` has **no click handler**, no `aria-expanded`, no `aria-haspopup`.
- Calling `.focus()` on the three links (`/investiranje`, `/inflacija`, `/nekretnine`) does not move `document.activeElement` — they are `visibility: hidden` and out of the tab order.
- Programmatically clicking the button changes nothing.

A keyboard user can Tab to "Teme", press Enter, and nothing happens. Same for any touch device without hover. WCAG 2.1.1. Mitigating factor: the same three hubs are reachable from the Footer, whose links are all focusable (verified).

### M10: Toggle-button groups convey their selected state by colour only

Selection is expressed purely through `background`/`borderColor`; `aria-pressed` is set on only one of the six calculators.

| Calculator | buttons | without any ARIA state |
|---|---|---|
| orocena-stednja | 6 | **0** ✓ (sets `aria-pressed` correctly) |
| penzija | 1 | 1 |
| investiranje | 4 | 3 |
| inflacija | 6 | 4 |
| stambeni-kredit | 8 | **8** |
| iznajmljivanje-vs-kupovina | 12 | **12** |

Verified on `/kalkulatori/iznajmljivanje-vs-kupovina`: all 12 buttons (`Bez`/`1 kirija`/`2 kirije`/`3 kirije`, `15/20/25/30 god.`, the `Pretpostavke` disclosure, `10/20/30 godina`) return `aria-pressed: null, aria-selected: null, aria-expanded: null`. A screen-reader user cannot tell which currency, term, deposit or horizon is active — and on this calculator the loan term silently changes the headline result by €26.419 (see M16). WCAG 1.4.1 / 4.1.2.

### M11: `--text-muted` fails WCAG AA on every surface; the homepage `<h1>` accent fails even the large-text threshold

Token-level, computed from `app/globals.css`:

| Foreground | `surface-page` | `surface-card` | `surface-soft` | `surface-inset` |
|---|---|---|---|---|
| `--text-primary` | 13.88 ✓ | 15.72 ✓ | 12.31 ✓ | 13.08 ✓ |
| `--text-secondary` | 5.88 ✓ | 6.26 ✓ | 5.52 ✓ | 5.70 ✓ |
| **`--text-muted`** | **3.42 ✗** | **3.55 ✗** | **3.30 ✗** | **3.36 ✗** |

`.micro-label` uses `--text-muted` at 12 px / 700 — 12 px bold is *not* WCAG "large text" (that needs ≥18.66 px bold), so it requires 4.5:1.

Scanned against the live DOM (element-level, real composited backgrounds, large-text exemption applied): **36 failing elements on `/` alone**, 25 on `/kalkulatori/orocena-stednja`, 28 on `/investiranje`, 8 on `/kalkulatori/penzija`. Distinct failures include:

| Text | Colour | Size/weight | Background | Ratio | Needs |
|---|---|---|---|---|---|
| `pismenost` (homepage `<h1>` accent word) | `#b89662` | 76.8 px / 400 | `#ffffff` | **2.77** | 3 |
| `Visok` (Bitcoin risk label, `/investiranje`) | `#b86b3d` | 14 px / 500 | `#232323` | **3.90** | 4.5 |
| `Inflacija` tag pill | `#b86b3d` | 11 px / 700 | `#f6e7dc` | **3.34** | 4.5 |
| `Penzija` tag pill | `#4f7a5a` | 11 px / 700 | `#e8f1e7` | **4.26** | 4.5 |
| `Investiranje` tag pill | `#4f708a` | 11 px / 700 | `#e4ecf0` | **4.37** | 4.5 |
| `© 2026 Finansije101` (footer) | `rgba(255,255,255,.4)` | 13 px / 400 | `#232323` | **3.71** | 4.5 |
| `€149,00` (best-offer profit) | `#4f7a5a` | 13 px / 400 | `#e8f1e7` | **4.26** | 4.5 |
| every `.micro-label` | `rgba(35,35,35,.54)` | 11–12 px | various | 3.30–3.55 | 4.5 |

The word carrying the site's risk warning (`Visok`) and the amounts users came to read are both among the failures.

### M12: The Bitcoin volatility note exists only inside a hover-only tooltip

CLAUDE.md: *"Bitcoin uvek prikazati uz napomenu o volatilnosti."*

The note lives at [app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:45](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:45) — *"…ilustrativan scenario za veoma volatilnu imovinu"* — and is rendered by `TooltipIcon`, which fires on `onMouseEnter`/`onMouseLeave` only ([components/TooltipIcon.tsx:15-16](components/TooltipIcon.tsx:15)). The trigger is a bare `<span>`: **not focusable, no `tabindex`, no `aria-describedby`**, and the panel itself has `pointerEvents: 'none'`. Probed live on `/kalkulatori/investiranje`: 1 tooltip span, not in the tab order.

**Reproduction:** on a touch device or with a keyboard, select the **30 % Bitcoin** preset, set 50 years, €1.000 initial + €50/month. The page renders **`KONACNI BILANS: EUR 1.792.542.603`** from €31.000 of contributions, with the on-screen text reading only *"30% · Bitcoin · Power Law projekcija"* — no volatility caveat is reachable by any non-mouse input.

The same pattern applies to the duplicate `TooltipIcon` on `/investiranje` ([app/investiranje/TooltipIcon.tsx](app/investiranje/TooltipIcon.tsx)), where the Bitcoin card's `~30% CAGR` figure carries its caveat the same hover-only way. Also fails WCAG 1.4.13 (Content on Hover or Focus) and 2.1.1.

### M13: Four of six calculators do not carry the mandated disclaimer

CLAUDE.md: *"Disclaimer ispod svakog kalkulatora: 'Rezultati su okvirna procena i ne predstavljaju finansijski savet.'"*

| Calculator | Disclaimer rendered | Compliant |
|---|---|---|
| inflacija | `Rezultati su okvirna procena i ne predstavljaju finansijski savet.` [:323](app/kalkulatori/inflacija/InflacijaKalkulator.tsx:323) | ✓ |
| investiranje | identical [:760](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:760) | ✓ |
| **orocena-stednja** | `Rezultati su indikativni. Prevremeni raskid oročenja rezultuje nultom kamatom.` [:345](app/kalkulatori/orocena-stednja/OrocenaStedjnjaKalkulator.tsx:345) | ✗ no financial-advice wording at all |
| **penzija** | `…ne predstavljaju zvanični obračun PIO fonda.` [:444](app/kalkulatori/penzija/PenzijaKalkulator.tsx:444) | ✗ |
| **stambeni-kredit** | `…Kalkulator koristi fiksnu nominalnu stopu i ne uključuje sve bankarske troškove.` [:532](app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:532) | ✗ |
| **iznajmljivanje-vs-kupovina** | `Rezultati su procena zasnovana na pretpostavkama. Stvarni rezultati mogu se razlikovati.` [:547](app/kalkulatori/iznajmljivanje-vs-kupovina/IznajmljivanjeVsKupovinaKalkulator.tsx:547) | ✗ |

The four non-compliant ones are exactly the four that model regulated products: deposits, pensions, mortgages and property.

### M14: Missing Serbian diacritics, mixed with correct forms inside the same file

Two areas ship transliterated ASCII copy while their own neighbouring strings are correctly accented.

**`/blog`** — page metadata is correct, the visible page is not:

| Location | Rendered | Should be |
|---|---|---|
| [app/blog/page.tsx:6](app/blog/page.tsx:6) `title` | `Blog: vodiči o novcu…` ✓ | — |
| [app/blog/page.tsx:80](app/blog/page.tsx:80) `<h1>` | **`Prakticni vodici i analize`** | `Praktični vodiči i analize` |
| [:91](app/blog/page.tsx:91) | **`Tekstovi koji pomazu…`** | `pomažu` |
| [:131](app/blog/page.tsx:131) | **`Jos nema tekstova.`** | `Još` |
| [:134](app/blog/page.tsx:134) | **`Novi tekstovi ce se pojaviti ovde cim budu objavljeni.`** | `će`, `čim` |

**`/kalkulatori/investiranje`** — 52 ASCII-ised words against 3 accented ones in `page.tsx`, with both forms inside one clause:

| Location | Text |
|---|---|
| [page.tsx:5](app/kalkulatori/investiranje/page.tsx:5) `<title>` | `Investicioni kalkulator: **izracunajte** rast ulaganja` |
| [page.tsx:7](app/kalkulatori/investiranje/page.tsx:7) `description` | `…unesite **pocetno** ulaganje, **mesecne** uplate… **slozeni kamatni racun**. Uporedite **orocenu stednju**…` |
| [page.tsx:92](app/kalkulatori/investiranje/page.tsx:92) | `**Ključna** razlika **izmedju** prostog i **slozenog kamatnog racuna**` ← correct and incorrect in one clause |
| [InvesticioniKalkulator.tsx:37-38](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:37) | `Orocena stednja`, `Americki indeks` |
| [InvesticioniKalkulator.tsx:544](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:544) | `Prikazi uticaj inflacije` |
| …vs [:345](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:345), [:372](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:372), [:432](app/kalkulatori/investiranje/InvesticioniKalkulator.tsx:432) | `Početno ulaganje`, `Mesečna uplata`, `Ručni unos` ✓ |

Live confirmation: `/kalkulatori/investiranje` renders `KONACNI BILANS` and `Saznajte vise o kalkulatoru` directly under `GODIŠNJA STOPA PRINOSA`. The un-accented title and description are the strings Google displays.

### M15: Calculators render the Navbar and Footer, contradicting CLAUDE.md

CLAUDE.md: *"Svaki kalkulator je samostalna stranica bez Navbar i Footer komponenti."*

[app/layout.tsx:44-47](app/layout.tsx:44) renders `<Navbar />` and `<Footer />` for every route unconditionally, and there is no route-group split. **Reproduction:** `curl -s http://localhost:3111/kalkulatori/penzija | grep -o "<nav\|<footer"` → both present.

This may well be an intentional product change that CLAUDE.md hasn't caught up with; flagging it because CLAUDE.md is the stated standard for this audit — one of the two needs updating.

### M16: Rent-vs-buy silently nets out an undisclosed mortgage balance; the breakdown table does not reconcile

**File:** [app/kalkulatori/iznajmljivanje-vs-kupovina/IznajmljivanjeVsKupovinaKalkulator.tsx](app/kalkulatori/iznajmljivanje-vs-kupovina/IznajmljivanjeVsKupovinaKalkulator.tsx)

The model itself is sound — I rebuilt it independently and it matches to within €15 (see §6.6). The defect is disclosure: the default loan term is **25 years** while the default comparison horizon is **20 years**, so at the exit point a mortgage balance is still outstanding. That balance is subtracted from net worth but never displayed, and no row in the breakdown accounts for it.

**Reproduction:** load `/kalkulatori/iznajmljivanje-vs-kupovina` with defaults (kirija €550, 1 kirija depozit, cena €120.000, učešće 20 %, 3,5 %, **rok kredita 25 god.**, horizon **20 godina**):

| Breakdown row (KUPOVINA) | Shown |
|---|---|
| Inicijalni troškovi | €28.800 |
| Ukupno plaćeno | €135.183 |
| Vrednost imovine pri izlazu | €318.396 |
| **Neto pozicija** | **€291.977** |

€318.396 − €291.977 = **€26.419**, with no row explaining it. My independent computation: outstanding balance on a €96.000 / 25-year / 3,5 % loan after 240 payments = **€26.434** (payment €480,60). Confirmed by switching `ROK KREDITA` to **20 god.**, where `Neto pozicija` becomes exactly `Vrednost imovine pri izlazu` = **€318.396** with no gap.

Neither the results header (`PREPORUKA ZA 20 GODINA`) nor the breakdown ever states which loan term produced the numbers, and M10 means the selected term isn't exposed to assistive tech either.

### M17: The `agentation` feedback/dev widget ships in the production build

[app/layout.tsx:47](app/layout.tsx:47) renders `<AgentationWidget />` unconditionally; [components/AgentationWidget.tsx](components/AgentationWidget.tsx) is an unguarded `<Agentation />`. Reading the accessibility tree of the production build at `http://localhost:3111/kalkulatori/inflacija` returns, alongside the calculator controls:

```
button "Start feedback mode"
button "Switch to light mode"
button "Indigo" / "Blue" / "Cyan" / "Green" / "Yellow" / "Orange" / "Red"
textbox "Webhook URL"
link "Learn more" href="https://agentation.dev/mcp"
link href="https://agentation.com"
```

Its settings panel is also the top offender in the raw geometry scan on every route. This injects a third-party editing surface, an outbound link and a webhook input into the tab order of every public page. `agentation` is correctly listed under `devDependencies` in `package.json` — the component just isn't gated on `NODE_ENV`.

### M18: `npm run lint` fails with 25 errors

Full output in §1. If lint is (or becomes) part of CI, the repo is red. The two `layout.tsx` warnings both point at the same unnecessary stylesheet (see m4).

### M19: Loan calculator's "POSLEDNJA RATA" is one month late

**File:** [app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:53-58](app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:53), called with `paymentCount` instead of `paymentCount - 1`.

```ts
function lastPaymentLabel(dateStr: string, months: number): string {
  const d = new Date(dateStr)
  d.setMonth(d.getMonth() + months)   // 240, not 239
```

**Reproduction:** defaults, first payment `2026-08-22`, 20-year term.

| | Expected | Actual |
|---|---|---|
| Summary card `POSLEDNJA RATA` | **jul 2046.** | **avgust 2046.** |
| Plan otplate, row 240 of 240 (paged to the end) | `jul 46. €463,97 … €0,00` | `jul 46.` ✓ |

The summary contradicts the schedule on the same page.

### M20: The 404 page is the stock English Next.js page on a `lang="sr"` site

**Reproduction:** `curl http://localhost:3111/nepostojeca-stranica` → `404`, body renders `<title>404: This page could not be found.</title>`, `<h1>404</h1>`, `<h2>This page could not be found.</h2>` — English, inside `<html lang="sr">`. There is no `app/not-found.tsx`.

Since `/blog/:kategorija/:slug` 308-redirects into a category that may not exist (e.g. `/blog/stednja/nesto` → `/investiranje/nesto` → 404), users do land here from old links.

### M21: Loan calculator's "UKUPNO PLAĆENO" excludes the processing fee

**File:** [app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:131](app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:131) — `processingFee` is state but is absent from the `calc` `useMemo` dependency list and body ([:161-207](app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:161)).

**Reproduction:** defaults → **Napredne opcije** → `NAKNADA ZA OBRADU KREDITA = 2000`.

| | Expected | Actual |
|---|---|---|
| `UKUPNO PLAĆENO` | €113.352 | **€111.352 (unchanged)** |
| Any KPI change | some | **none — output byte-identical to fee = 0** |

The fee is echoed back, but only in a note far below the donut chart on the *Procena kredita* tab: *"Naknada za obradu kredita: €2.000 (jednokratno, nije uključena u mesečnu ratu)"* ([:426](app/kalkulatori/stambeni-kredit/StambeniKreditKalkulator.tsx:426)). That wording is true but addresses the wrong omission — the fee is also excluded from the **total**, which is what the label `UKUPNO PLAĆENO` promises. Contrast with the insurance field on the same panel, which is correctly folded into both the instalment and the total (verified: €50/mo → rata €513,97, total €123.352).

---

## 4. Minor / polish

1. **Decimal separator is inconsistent between calculators.** `/kalkulatori/inflacija` renders `32.4% vrednosti`, `+48.0%`, `67.6%` — a full stop as the decimal mark — on the same screen as `67.556 RSD`, where the full stop is the thousands mark. `/kalkulatori/orocena-stednja` gets it right (`2,98%`, `€5.149,00`). Serbian uses a comma.
2. **Grammar: `za 1 godina`.** With the period slider at 1, `/kalkulatori/inflacija` renders `za 1 godina` and `Za 1 godina pri inflaciji od 2%`. Accusative required: `za 1 godinu`.
3. **Zero/empty/negative amounts silently become 1 RSD.** On `/kalkulatori/inflacija`, entering `0`, clearing the field, or entering `-50000` all render `REALNA KUPOVNA MOĆ 1 RSD`, `IZGUBLJENA KUPOVNA MOĆ −0 RSD`, `POTREBNO ZA ISTI STANDARD 1 RSD` (input has `min="1"` and the value is clamped). No message explains the substitution.
4. **`Material Symbols Outlined` stylesheet is loaded on every page and never used.** [app/layout.tsx:54](app/layout.tsx:54). `grep -rn "material-symbols|Material Symbols" app components` → no usages. It renders **twice** in the `<head>` of the production HTML, and is the sole cause of both lint warnings.
5. **Homepage contradicts itself on inflation.** The metric card claims `67.000 RSD` = value of `100.000 RSD iz 2015.` and *"pojela trećinu kupovne moći"* ([app/page.tsx:25-28](app/page.tsx:25)), while the demo on the same page uses `INFLACIJA = 0.053` ([components/InflacijaMiniDemo.tsx:6](components/InflacijaMiniDemo.tsx:6)) and renders *"Gubitak: €403 (40.3% kupovne moći)"* for the same 10-year span. 5,3 % over 10 years leaves 59.700, not 67.000 — a third vs 40 %, side by side.
6. **`PROSECNA_PENZIJA = 42_000`** ([app/kalkulatori/penzija/PenzijaKalkulator.tsx:30](app/kalkulatori/penzija/PenzijaKalkulator.tsx:30)) is drawn as the "Prosek Srbije" baseline on the results chart, while the site's own article states *"Prosečna penzija u Srbiji iznosi oko 52.000 RSD mesečno"* (`Content/1 - Blog/inflacija/kako-se-racuna-penzija-u-srbiji.md:5`) — and *"oko 440 EUR"* ≈ 51.500 in `treci-stub.md`. A 10.000 RSD spread across three surfaces.
7. **Bank data freshness is hardcoded and stale.** `data/banke-ponude.json` has `"lastUpdated": "2026-05-01"`; the on-screen label `Ažurirano: Maj 2026.` is a **string literal** at [OrocenaStedjnjaKalkulator.tsx:286](app/kalkulatori/orocena-stednja/OrocenaStedjnjaKalkulator.tsx:286), not derived from the JSON. As of today the rates are ~4 months old on a page titled *"poređenje svih banaka"*, and the label will not move when the data does.
8. **`/kalkulatori` has a two-word title.** `Kalkulatori | Finansije101` (25 chars) for the primary conversion hub — the thinnest title on the site; every other route has a descriptive one.
9. **Investment calculator compounds annually with annuity-due contributions.** Verified: €5.000 + €100/mo, 20 y, 10 % → €109.240, matching `5000×1,1²⁰ + 1200×((1,1²⁰−1)/0,1)×1,1`. Standard monthly compounding gives **€112.577** — the app understates by €3.337 (3,0 %) over 20 years. This *is* disclosed in the page copy ([page.tsx:104](app/kalkulatori/investiranje/page.tsx:104), [:164](app/kalkulatori/investiranje/page.tsx:164)), so it's a documented simplification rather than a bug.
10. **No upper bound on the investment result's magnitude.** Rate max is 200 % and horizon max 50 y: `999999999 / 999999 / 50 / 200` renders `EUR 730.820.137.830.244.000.000.000.000.000.000` as one unbroken string.
11. **Switching currency discards the entered amount.** `/kalkulatori/inflacija`: 100.000 RSD → click EUR → the field becomes 1.000 (a default, not a conversion; 100.000 RSD ≈ €855).
12. **Duplicate `TooltipIcon`.** [components/TooltipIcon.tsx](components/TooltipIcon.tsx) and [app/investiranje/TooltipIcon.tsx](app/investiranje/TooltipIcon.tsx) are byte-equivalent implementations; only the latter is imported.
13. **`app/hronika/data.ts`** is a fully commented-out `hronika` array that nothing imports — dead file (see M4).
14. **`BlogPostPage` takes two props it never uses** — `hubLabel`, `hubHref` ([components/BlogPostPage.tsx:50](components/BlogPostPage.tsx:50)) — plus an unused `Link` import, and it inlines a copy of the disclaimer markup instead of using the existing `EditorialDisclaimer` component ([:96-110](components/BlogPostPage.tsx:96)).
15. **Duplicate lockfile.** The build picks the parent repo's `package-lock.json` as the workspace root; `turbopack.root` / `outputFileTracingRoot` unset (warning in both build and start output).
16. **Raw `<img>` with `eslint-disable` in three components** — [BlogCard.tsx:34](components/BlogCard.tsx:34), [BlogPostPage.tsx:78](components/BlogPostPage.tsx:78), [EditorialFeaturedCard.tsx:37](components/EditorialFeaturedCard.tsx:37) — so blog hero images get no responsive sizing or format negotiation. `alt` is present on all of them ✓.
17. **`lang="sr"`** ([app/layout.tsx:39](app/layout.tsx:39)) — the content is Latin script; `sr-Latn` is more precise for screen-reader pronunciation and hreflang.
18. **`penali` appears once**, at `Content/1 - Blog/inflacija/kako-zastititi-novac-od-inflacije.md:56` — *"Srpske banke ne naplaćuju penale na prevremeni raskid oročenja."* It's a negation and the same sentence already says *"gubite samo prinos"*, so it satisfies the intent of the rule; flagged only because the banned word is present.
19. **Blog tab links point at robots-disallowed URLs.** `robots.txt` emits `Disallow: /blog?`; the three tab links on `/blog` are `/blog?tab=investiranje|inflacija|nekretnine` ([app/blog/page.tsx:96](app/blog/page.tsx:96)). Canonical correctly self-references `/blog` for all three (verified), so this is intended — noting it because the inflacija/nekretnine listings are then crawlable only via the hub pages.
20. **Validation error is not announced.** The `uzrastError` message on `/kalkulatori/penzija` step 1 ([:287](app/kalkulatori/penzija/PenzijaKalkulator.tsx:287)) renders without `role="alert"` / `aria-live`, so screen-reader users get no notification when the Next button disables. (The guard itself works correctly — verified: age 60 / retirement 55 → button `disabled: true`, message *"Uzrast za penziju mora biti veći od trenutnih godina."*)
21. **Mobile menu button lacks `aria-expanded`.** It has a good `aria-label` that toggles `Otvori meni` / `Zatvori meni` ([components/Navbar.tsx:248](components/Navbar.tsx:248)) but never exposes its expanded state.
22. **`<button>` elements default to `type="submit"`** throughout (verified on the Navbar "Teme" button). Harmless outside a `<form>`, but fragile.
23. **`/` canonical has no trailing slash** (`https://finansije101.rs`) while CLAUDE.md's URL table writes `finansije101.rs/`. Cosmetic; Next resolves both.
24. **7 npm vulnerabilities (1 low, 6 high)** reported at install time — not investigated further, as they are all in the dev/build chain.

---

## 5. Per-route table

`over@375/768/1280` = `documentElement.scrollWidth − clientWidth`, viewport pinned to exactly that width (scrollbar compensated). Canonical shown without the `https://finansije101.rs` prefix. **JSON-LD is `none` on every route** — the column is kept to make that explicit.

| Route | Status | `<title>` | Canonical | JSON-LD | h1 | @375 | @768 | @1280 |
|---|---|---|---|---|---|---|---|---|
| `/` | 200 | Finansije101: finansijska pismenost, kalkulatori i vodiči za Srbiju | (root) | none | 1 | 0 | 0 | 0 |
| `/blog` | 200 | Blog: vodiči o novcu, investiranju i nekretninama \| Finansije101 | `/blog` | none | 1 | 0 | 0 | 0 |
| `/blog?tab=inflacija` | 200 | (same) | `/blog` | none | 1 | 0 | 0 | 0 |
| `/blog?tab=nekretnine` | 200 | (same) | `/blog` | none | 1 | 0 | 0 | 0 |
| `/hronika` | 200 | Finansijska hronika: vesti o kamatama, inflaciji i tržištu \| Finansije101 | `/hronika` | none | **0** ✗ | 0 | 0 | 0 |
| `/inflacija` | 200 | Inflacija i penzija \| Finansije101 | `/inflacija` | none | 1 ⚠ | **66** | 0 | 0 |
| `/investiranje` | 200 | Investiranje \| Finansije101 | `/investiranje` | none | 1 ⚠ | **84** | 0 | 0 |
| `/nekretnine` | 200 | Nekretnine \| Finansije101 | `/nekretnine` | none | 1 ⚠ | **106** | 0 | 0 |
| `/kalkulatori` | 200 | Kalkulatori \| Finansije101 | `/kalkulatori` | none | 1 | 0 | 0 | 0 |
| `/kalkulatori/inflacija` | 200 | Kalkulator inflacije: koliko će tvoj novac vredeti za 10 godina \| … | `/kalkulatori/inflacija` | none | 1 | 0 | 0 | 0 |
| `/kalkulatori/investiranje` | 200 | Investicioni kalkulator: **izracunajte** rast ulaganja \| … | `/kalkulatori/investiranje` | none | 1 | 0 | 0 | 0 |
| `/kalkulatori/iznajmljivanje-vs-kupovina` | 200 | Iznajmljivanje ili kupovina stana: šta se više isplati u Srbiji \| … | `/kalkulatori/iznajmljivanje-vs-kupovina` | none | 1 | **69** | 0 | 0 |
| `/kalkulatori/orocena-stednja` | 200 | Kalkulator oročene štednje: poređenje svih banaka \| … | `/kalkulatori/orocena-stednja` | none | 1 | **201** | 0 | 0 |
| `/kalkulatori/penzija` | 200 | Kalkulator penzije: proceni kolika će biti tvoja penzija \| … | `/kalkulatori/penzija` | none | 1 | 0 | 0 | 0 |
| `/kalkulatori/stambeni-kredit` | 200 | Kalkulator stambenog kredita: mesečna rata, kamata i plan otplate \| … | `/kalkulatori/stambeni-kredit` | none | 1 | **97** | 0 | 0 |
| `/inflacija/kako-se-racuna-penzija-u-srbiji` | 200 | Kako se računa penzija u Srbiji: kompletan vodič \| … | `/inflacija/kako-se-racuna-penzija-u-srbiji` | none | 1 | 0 | 0 | 0 |
| `/inflacija/kako-zastititi-novac-od-inflacije` | 200 | Kako zaštititi novac od inflacije u Srbiji: 6 opcija… \| … | `/inflacija/kako-zastititi-novac-od-inflacije` | none | 1 | **141** | 0 | 0 |
| `/inflacija/koliko-novca-za-penziju` | 200 | Koliko novca vam zaista treba za penziju u Srbiji (2026 vodič) \| … | `/inflacija/koliko-novca-za-penziju` | none | 1 | 0 | 0 | 0 |
| `/inflacija/sta-je-inflacija` | 200 | Šta je inflacija i kako polako uništava vrednost vašeg novca \| … | `/inflacija/sta-je-inflacija` | none | 1 | 0 | 0 | 0 |
| `/inflacija/stvarna-inflacija-srbija` | 200 | Kolika je stvarna inflacija u Srbiji… \| … | `/inflacija/stvarna-inflacija-srbija` | none | 1 | 0 | 0 | 0 |
| `/inflacija/treci-stub` | 200 | Dobrovoljna penzijska štednja u Srbiji… \| … | `/inflacija/treci-stub` | none | 1 | 0 | 0 | 0 |
| `/investiranje/da-li-je-kasno-bitcoin` | 200 | Da li je kasno za ulaganje u Bitcoin (2026 vodič) \| … | `/investiranje/da-li-je-kasno-bitcoin` | none | 1 | 0 | 0 | 0 |
| `/investiranje/kako-kupiti-bitcoin` | 200 | Kako kupiti Bitcoin u Srbiji: vodič korak po korak (2026) \| … | `/investiranje/kako-kupiti-bitcoin` | none | 1 | **84** | 0 | 0 |
| `/investiranje/sta-je-bitcoin` | 200 | Šta je Bitcoin: vodič za početnike (2026) \| … | `/investiranje/sta-je-bitcoin` | none | 1 | **62** | 0 | 0 |
| `/investiranje/domaci-fondovi-vs-ibkr` | 200 | Domaći fondovi vs. IBKR: koliko te košta pogrešan izbor \| … | `/investiranje/domaci-fondovi-vs-ibkr` | none | 1 | **3** | 0 | 0 |
| `/investiranje/sta-je-vwce` | 200 | Šta je VWCE i kako funkcioniše (zašto ga svi pominju) \| … | `/investiranje/sta-je-vwce` | none | 1 | 0 | 0 | 0 |
| `/investiranje/sta-su-investicioni-fondovi` | 200 | Šta su investicioni fondovi i kako početi u Srbiji (2026) \| … | `/investiranje/sta-su-investicioni-fondovi` | none | 1 | **15** | 0 | 0 |
| `/investiranje/stednja-u-banci-vs-investicioni-fondovi` | 200 | Štednja u banci vs. investiranje: šta je bolje u Srbiji (2026) \| … | `/investiranje/stednja-u-banci-vs-investicioni-fondovi` | none | 1 | 0 | 0 | 0 |
| `/investiranje/kako-poceti-investirati` | 200 | Kako početi investirati u Srbiji: vodič za početnike (2026) \| … | `/investiranje/kako-poceti-investirati` | none | 1 | 0 | 0 | 0 |
| `/investiranje/orocena-stednja-srbija-maj-2026` | 200 | Oročena štednja u Srbiji: …u maju 2026. \| … | `/investiranje/orocena-stednja-srbija-maj-2026` | none | 1 | **78** | 0 | 0 |
| `/investiranje/orocena-stednja-srbija-mart-2026` | 200 | Oročena štednja u Srbiji: …u martu 2026. \| … | `/investiranje/orocena-stednja-srbija-mart-2026` | none | 1 | **56** | 0 | 0 |
| `/nekretnine/isplativost-nekretnina` | 200 | Da li se ulaganje u nekretnine zaista isplati u Srbiji (2026 analiza) \| … | `/nekretnine/isplativost-nekretnina` | none | 1 | 0 | 0 | 0 |
| `/nekretnine/nekretnine-vs-etf` | 200 | Nekretnine vs ETF: gde je bolji povrat na ulaganje u Srbiji (2026) \| … | `/nekretnine/nekretnine-vs-etf` | none | 1 | 0 | 0 | 0 |
| `/nekretnine/prinos-izdavanje-stana` | 200 | Koliki je realan prinos od izdavanja stana u Srbiji (2026 analiza) \| … | `/nekretnine/prinos-izdavanje-stana` | none | 1 | 0 | 0 | 0 |
| `/nekretnine/stan-ili-kirija` | 200 | Stan ili kirija: šta je bolja odluka u Srbiji (2026 analiza) \| … | `/nekretnine/stan-ili-kirija` | none | 1 | 0 | 0 | 0 |
| `/nekretnine/stan-na-kredit-investicija` | 200 | Da li se isplati kupiti stan na kredit kao investiciju… \| … | `/nekretnine/stan-na-kredit-investicija` | none | 1 | 0 | 0 | 0 |
| `/robots.txt` | 200 | — | — | — | — | — | — | — |
| `/sitemap.xml` | 200 | — (34 `<url>` entries) | — | — | — | — | — | — |
| `/nepostojeca-…` (404 probe) | **404** | **404: This page could not be found.** (English) | **none** | none | 1 | — | — | — |

⚠ = `<h1>` present but its text content is a run-on string (M5). Every route has a non-empty `<meta name="description">`; all canonicals are absolute and self-referencing (the `?tab=` variants correctly point at `/blog`).

### Redirects (all verified live, all `308 Permanent`)

| From | To | Result |
|---|---|---|
| `/blog/bitcoin/sta-je-bitcoin` | `/investiranje/sta-je-bitcoin` | 200 ✓ |
| `/blog/stednja/:slug` | `/investiranje/:slug` | ✓ (see caveat below) |
| `/blog/penzija/treci-stub` | `/inflacija/treci-stub` | 200 ✓ |
| `/blog/penzije/treci-stub` | `/inflacija/treci-stub` | 200 ✓ |
| `/blog/investiranje/kako-poceti-investirati` | `/investiranje/kako-poceti-investirati` | 200 ✓ |
| `/blog/inflacija/sta-je-inflacija` | `/inflacija/sta-je-inflacija` | 200 ✓ |
| `/blog/nekretnine/stan-ili-kirija` | `/nekretnine/stan-ili-kirija` | 200 ✓ |
| `/blog/ostalo/tednja-u-banci-vs-investicioni-fondovi` | `/investiranje/stednja-u-banci-vs-…` | 200 ✓ |
| `/kalkulatori/nekretnine/iznajmljivanje-vs-kupovina` | `/kalkulatori/iznajmljivanje-vs-kupovina` | 200 ✓ |
| `/ponude` | `/kalkulatori/orocena-stednja` | 200 ✓ |
| `/blog/nesto/random-slug` | `/blog` | 200 ✓ (catch-all works) |

One rough edge: the five named category rules fire before the catch-all, so an unknown slug under a *known* old category chains into a 404 rather than the listing — e.g. `/blog/stednja/nesto` → `/investiranje/nesto` → 404 (English 404, per M20). The catch-all's stated purpose is *"da se ne gubi crawl budget"*, which these paths bypass.

**Internal links do not redirect.** `Navbar.tsx` and `Footer.tsx` declare hrefs with trailing slashes (`/investiranje/`, `/blog/`, …), which *would* 308 — but Next's `<Link>` normalises them and the rendered HTML contains only `/investiranje`, `/blog`, etc. Verified by dumping every `href` on `/` and `/kalkulatori/penzija`: **zero** trailing-slash internal links in the served markup. No finding.

---

## 6. Per-calculator verification

Each model was rebuilt from domain rules before the app's source was opened. "Expected" is my independent number; "App" is what the running production build rendered.

### 6.1 `/kalkulatori/inflacija` — real value `A / (1+r)^n` ✔ correct

| # | Iznos | God. | Stopa | Metric | Expected | App | ✓ |
|---|---|---|---|---|---|---|---|
| 1 | 100.000 | 10 | 4 % | realna / gubitak / kumulativ / potrebno | 67.556 / 32.444 / +48,0 % / 148.024 | 67.556 / −32.444 / +48.0% / 148.024 | ✓ |
| 2 | 500.000 | 25 | 7 % | realna / kumulativ / potrebno | 92.125 / +442,7 % / 2.713.716 | 92.125 / +442.7% / 2.713.716 | ✓ |
| 3 | 1.000.000 | 1 | 2 % | realna / potrebno | 980.392 / 1.020.000 | 980.392 / 1.020.000 | ✓ |
| 4 | 100.000 | 40 | 10 % | realna / kumulativ | 2.209 / +4.425,9 % | 2.209 / +4425.9% | ✓ |
| 5 | 100.000 | 10 | 50 % (max) | realna / kumulativ | 1.734 / +5.666,5 % | 1.734 / +5666.5% | ✓ |
| 6 | 100.000 | 40 | 0,1 % (min) | realna / kumulativ | 96.080 / +4,1 % | 96.081 / +4.1% | ✓ |
| 7 | 999.999.999.999 | 10 | 4 % | realna | 675.564.168.825 | 675.564.168.825 | ✓ |
| 8 | 1.000 (EUR mode) | 10 | 4 % | realna | €676 | €676 | ✓ |
| E1 | **0** | 10 | 4 % | realna | 0 | **1 RSD** | ✗ m3 |
| E2 | **(empty)** | 10 | 4 % | realna | 0 / no result | **1 RSD** | ✗ m3 |
| E3 | **−50.000** | 10 | 4 % | realna | reject / 0 | **1 RSD** (sign stripped) | ✗ m3 |
| E4 | `abc` | — | — | — | rejected by `type=number` | rejected | ✓ |
| E5 | slider extremes 1 & 40 | — | — | — | accepted | accepted | ✓ |

**Math: fully correct.** Issues are presentation (decimal separator, `za 1 godina`) and the silent clamp to 1.

### 6.2 `/kalkulatori/orocena-stednja` — EKS ✗ wrong for terms ≠ 12 months (B4)

€5.000, EUR. Expected = `5000 × ((1 + eks/100)^(period/12) − 1)`.

| Period | Bank | EKS | Expected profit | App profit | Δ | App total | Expected total |
|---|---|---|---|---|---|---|---|
| 3 mes. | Addiko | 2,49 % | **€30,84** | €31,13 | +€0,29 (+0,9 %) | €5.031,13 | €5.030,84 |
| 3 mes. | ProCredit | 2,32 % | **€28,74** | €29,00 | +€0,26 | €5.029,00 | €5.028,74 |
| 6 mes. | Addiko | 3,17 % | **€78,63** | €79,25 | +€0,62 (+0,8 %) | €5.079,25 | €5.078,63 |
| 6 mes. | NLB | 2,98 % | **€73,95** | €74,50 | +€0,55 | €5.074,50 | €5.073,95 |
| 12 mes. | Erste | 2,98 % | €149,00 | €149,00 | 0 | €5.149,00 | €5.149,00 ✓ |
| 12 mes. | Intesa | 1,70 % | €85,00 | €85,00 | 0 | €5.085,00 | €5.085,00 ✓ |
| 25 mes. | 3Bank | 2,93 % | **€310,05** | €305,21 | **−€4,84 (−1,6 %)** | €5.305,21 | €5.310,05 |
| 25 mes. | Adriatic | 2,38 % | **€251,20** | €247,92 | −€3,28 | €5.247,92 | €5.251,20 |
| 12 mes. RSD | ProCredit | 5,22 % | 26.100 | 26.100 | 0 | 526.100 | 526.100 ✓ |
| 25 mes. @ €50.000 | 3Bank | 2,93 % | **€3.100,52** | €3.052,08 | **−€48,43** | — | — |

Edge cases (free-text amount field) — **all handled correctly, no NaN**: `0` → clamps to min; empty → clamps to min; `-100000` → 100.000 (sign stripped); `999999999999` → clamps to max; `abc` → previous value retained; `1e9` → clamps to min; `12,5` → clamps to min. Slider min/max (50.000 / 5.000.000 RSD, €500 / €50.000) both compute correctly.

### 6.3 `/kalkulatori/penzija` — pension formula ✔; replacement rate ✗ (B1); chart ✗ (B2)

Model: `LK = min(bruto / 169.921, 3.5)`; `bodovi = LK × min(staž + godine_do_penzije, 45)`; `penzija = bodovi × 1.674,67`.

| # | Starost→Penzija | Staž | Bruto | Staž pri penziji | Expected penzija | App | ✓ |
|---|---|---|---|---|---|---|---|
| 1 | 35 → 65 | 15 | 100.000 | 45 (capped) | 0,58851 × 45 × 1.674,67 = **44.350** | 44.350 | ✓ |
| 2 | 35 → 65 | 15 | 169.921 | 45 | 1,0 × 45 × 1.674,67 = **75.360** | 75.360 | ✓ |
| 3 | 60 → 65 | 5 | 169.921 | 10 | 1,0 × 10 × 1.674,67 = **16.747** | 16.747 | ✓ |
| 4 | 64 → 65 | 34 | 100.000 | 35 | 0,58851 × 35 × 1.674,67 = **34.495** | 34.495 | ✓ |
| 5 | 35 → 65 | **40** | 100.000 | **45** (correctly capped, not 70) | 44.350 | 44.350 | ✓ |

Derived KPIs (scenario 1, rast 3 %, inflacija 5,3 %):

| Metric | Expected | App | ✓ |
|---|---|---|---|
| NOMINALNA ZA 30G. | 44.350 × 1,03³⁰ = **107.649** | 107.649 | ✓ |
| REALNA VREDNOST DANAS | 107.649 / 1,053³⁰ = **22.866** | 22.864 | ✓ |
| EUR equivalent | 44.350 / 117 = **€379** | €379 | ✓ |
| **ZAMENSKA STOPA** (vs net 72.942) | **60,8 %** | **68 %** | **✗ B1** |
| ZAMENSKA STOPA (vs gross 100.000) | 44,4 % | 68 % | ✗ B1 |

Slider sensitivity (scenario 1 with rast 10 %, inflacija 15 %):

| Metric | Expected | App | ✓ |
|---|---|---|---|
| NOMINALNA ZA 30G. | 44.350 × 1,10³⁰ = **773.883** | 773.883 | ✓ |
| REALNA VREDNOST DANAS | 773.883 / 1,15³⁰ = **11.688** | 11.688 | ✓ |
| Chart series / caption | 10 % & 15 % | **3 % & "inflacije od 5,3%"** | **✗ B2** |

Edge case: starost 60 / penzija 55 → error *"Uzrast za penziju mora biti veći od trenutnih godina."* and the Next button is `disabled: true`. **Correctly guarded** ✓ (an earlier apparent failure here turned out to be leaked wizard state from my own harness, not an app bug).

### 6.4 `/kalkulatori/stambeni-kredit` — annuity ✔; dates & totals ✗

Model: `PMT = P·i / (1 − (1+i)^−n)`, `i = rate/12`.

| # | Cena | Učešće | Stopa | Rok | Expected rata | App | ✓ |
|---|---|---|---|---|---|---|---|
| 1 | 100.000 | 20.000 | 3,5 % | 20 g | **€463,97** | €463,97 | ✓ |
| 2 | 200.000 | 40.000 | **0 %** | 20 g | 160.000/240 = **€666,67** | €666,67 | ✓ |
| 3 | 100.000 | 20.000 | **20 %** (max) | 20 g | **€1.359,06** | €1.359,06 | ✓ |
| 4 | 150.000 | 30.000 | 5,99 % | 20 g | **€859,0** | €859,03 | ✓ |
| 5 | 999.999.999 | 0 | 3,5 % | 20 g | **€5.799.597** | €5.799.597,17 | ✓ |
| 6 | 100.000 | **100.000** | 3,5 % | 20 g | €0,00, kredit €0 | €0,00 / €0 | ✓ |
| 7 | 100.000 | **150.000** (> price) | 3,5 % | 20 g | clamp, €0,00 | €0,00 | ✓ |
| 8 | 0 | 0 | 3,5 % | 20 g | €0,00 | €0,00 | ✓ |

Derived + schedule (scenario 1, first payment 2026-08-22):

| Metric | Expected | App | ✓ |
|---|---|---|---|
| UKUPNO PLAĆENO | 463,97 × 240 = **€111.352** | €111.352 | ✓ |
| UKUPNA KAMATA | **€31.352** | €31.352 | ✓ |
| Kamata udeo | 31.352/111.352 = **28 %** | 28 % | ✓ |
| Rata 1 kamata | 80.000 × 0,00291667 = **€233,33** | €233,33 | ✓ |
| Rata 1 glavnica / ostatak | €230,64 / €79.769,36 | €230,63 / €79.769,37 | ✓ (1 cent) |
| Rata 2 kamata | 79.769,37 × 0,00291667 = **€232,66** | €232,66 | ✓ |
| Rata 96 period | Aug 2026 + 95 m = **jul 34.** | jul 34. | ✓ |
| Rata 240 period (paged to end) | Aug 2026 + 239 m = **jul 46.**, ostatak €0,00 | jul 46., €0,00 | ✓ |
| **POSLEDNJA RATA (summary)** | **jul 2046.** | **avgust 2046.** | **✗ M19** |
| **Godišnje row "2026"** | 5 payments = **€2.319,85**, bal. €78.840,08 | **€5.567,61**, bal. €77.187,56 | **✗ B3** |
| **Godišnje last row** | **2046** | **2045** (2046 missing) | **✗ B3** |
| Osiguranje €50/mo → rata / total | €513,97 / €123.352 | €513,97 / €123.352 | ✓ |
| **Naknada €2.000 → UKUPNO PLAĆENO** | **€113.352** | **€111.352 (unchanged)** | **✗ M21** |

### 6.5 `/kalkulatori/investiranje` — annual annuity-due compounding ✔ (matches its own documented model)

Model the page documents: annual compounding, monthly contributions converted to annual and credited at the **start** of each year.
`FV = P·(1+r)^n + 12·m·((1+r)^n − 1)/r · (1+r)`

| # | Početno | Mesečno | God. | Stopa | Expected | App | ✓ |
|---|---|---|---|---|---|---|---|
| 1 | 5.000 | 100 | 20 | 10 % | **109.240** (uplate 29.000) | 109.240 / 29.000 | ✓ |
| 2 | 0 | 500 | 30 | 7 % | **606.438** (uplate 180.000) | 606.438 / 180.000 | ✓ |
| 3 | 10.000 | 0 | 10 | 3 % | 10.000 × 1,03¹⁰ = **13.439** | 13.439 | ✓ |
| 4 | 1.000 | 50 | 50 | 30 % (BTC preset) | **1.792.542.587** | 1.792.542.603 | ✓ (rounding) |
| E1 | 0 | 0 | 1 | 0 % | 0 | 0 | ✓ |
| E2 | −1.000 | −100 | 20 | 10 % | clamp to 0 | clamped to 0 | ✓ |
| E3 | 999.999.999 | 999.999 | 50 | 200 % | astronomically large | `EUR 730.820.137.830.244.000.000.000.000.000.000` | ⚠ m10 |

Reference point, scenario 1 under **standard monthly compounding**: **€112.577** — the app's annual model understates by €3.337 (3,0 %). Disclosed in the page copy, so recorded as m9 rather than a defect.

### 6.6 `/kalkulatori/iznajmljivanje-vs-kupovina` — net-worth model ✔ correct

Independently rebuilt: buy = property at `(1+g)^n` minus outstanding balance, costs = annuity payments + maintenance on the *appreciating* value; rent = rent growing at `(1+gr)^n`, savings portfolio at the alternative return.

Defaults: kirija €550, depozit 1 kirija, cena €120.000, učešće 20 %, 3,5 %, **rok 25 g.**, horizon 20 g.; rast kirije 3 %, troškovi kupovine 4 %, održavanje 0,5 %, rast nekretnine 5 %, alternativa 7 %.

| Metric | Expected (independent) | App | ✓ |
|---|---|---|---|
| Inicijalni troškovi (kupovina) | 24.000 + 4 % × 120.000 = **€28.800** | €28.800 | ✓ |
| Mesečna rata (96.000 / 25 g / 3,5 %) | **€480,60** | (implied) | ✓ |
| Održavanje 20 g na rastućoj vrednosti | 600 × ((1,05²⁰−1)/0,05) = **€19.840** | (implied) | ✓ |
| Ukupno plaćeno (kupovina) | 115.344 + 19.840 = **€135.183** | €135.183 | ✓ |
| Vrednost imovine (kupovina) | 120.000 × 1,05²⁰ = **€318.396** | €318.396 | ✓ |
| Preostali dug posle 240 rata | **€26.434** | €26.419 (implied) | ✓ (€15) |
| **Neto pozicija (kupovina)** | 318.396 − 26.434 = **€291.962** | €291.977 | ✓ (€15) — but **undisclosed**, M16 |
| Ukupno plaćeno (kirija) | 6.600 × ((1,03²⁰−1)/0,03) = **€177.345** | €177.344 | ✓ |
| Neto pozicija (kirija) | ≈ €114.6xx (portfolio) | €114.644 | ✓ |
| Razlika | **€177.333** u korist kupovine | €177.333 | ✓ |

Control runs:

| Variant | Expected | App | ✓ |
|---|---|---|---|
| **Rok kredita = 20 g.** (= horizon) | no residual debt → Neto = Vrednost = **€318.396**; ukupno plaćeno 133.623 + 19.840 = **€153.463** | €318.396 / €153.462 | ✓ (confirms the €26.419 is the mortgage balance) |
| **Rast nekretnine = 0 %** | property flat 120.000; održavanje 600×20 = 12.000 → ukupno **€127.344**; neto **€93.581**; verdict flips to renting | €127.344 / €93.581 / *"Iznajmljivanje je bolja opcija"* | ✓ |

**Math: fully correct, and it responds sensibly to assumption changes.** The only defect is disclosure of the residual balance (M16).

---

## 7. Content-rule audit (CLAUDE.md)

| Rule | Result |
|---|---|
| No em dash (U+2014) | ✔ **0 occurrences** across `Content/`, `app/`, `components/`, `lib/`, `data/` |
| No gambling terminology (`kockan`, `klađenje`, `lutrija`, `rulet`, `jackpot`, `opklada`, …) | ✔ **0 occurrences** |
| Early withdrawal = "nula kamate", never "penali" | ✔ in the calculator: *"Prevremeni raskid oročenja rezultuje nultom kamatom"*. One `penale` in prose (negated) — m18 |
| Disclaimer only below calculators and at the foot of news, never as a blog intro | ✔ blog posts render it at the very bottom ([BlogPostPage.tsx:96-110](components/BlogPostPage.tsx:96)); `/hronika/[slug]` uses `EditorialDisclaimer` after the article |
| Exact calculator disclaimer string | ✗ **2 of 6** (M13) |
| Bitcoin always shown with a volatility note | ✗ note is hover-only, unreachable by keyboard/touch (M12) |
| Diacritics consistency | ✗ `/blog` and `/kalkulatori/investiranje` (M14) |
| Design tokens; no hardcoded colours/shadows/radii | ⚠ partial — heroes and tooltips hardcode `#ffffff`, `rgba(255,255,255,0.06)`, `#3c3e40`, `#C0622A`, `rgba(108,158,171,0.85)`, `rgba(214,195,170,0.85)`, `rgba(37,39,40,0.08)` instead of variables ([HeroTabs.tsx:65](app/investiranje/HeroTabs.tsx:65), [TooltipIcon.tsx:47](components/TooltipIcon.tsx:47), [PenzijaKalkulator.tsx:190](app/kalkulatori/penzija/PenzijaKalkulator.tsx:190), [blog/page.tsx:61](app/blog/page.tsx:61)) |
| H1/H2/H3 use DM Serif Display automatically | ⚠ several components re-declare `fontFamily: "'DM Serif Display', serif"` inline rather than relying on `globals.css` — and name the family literally instead of `var(--font-display)`, bypassing the `next/font` fallback chain ([app/kalkulatori/inflacija/page.tsx:17](app/kalkulatori/inflacija/page.tsx:17), [HeroTabs.tsx:57](app/investiranje/HeroTabs.tsx:57), and others) |
| Calculators standalone, no Navbar/Footer | ✗ (M15) |
| Shared components in `components/` | ⚠ `TooltipIcon` exists in both `components/` and `app/investiranje/` (m12) |

---

## 8. Explicitly NOT verified

These were in scope but could not be established in this environment. None of them is being silently passed.

1. **Visual rendering / screenshots.** `computer{action:"screenshot"}` failed on every attempt with *"the Browser pane is not displayed, so the page is not compositing frames"*; the pane could not be brought forward in this session. **I never visually looked at any page.** M6, M11 and the design notes were derived from geometry (`getBoundingClientRect`, `scrollWidth`/`clientWidth`) and `getComputedStyle` against the live production build, which catches overflow, contrast and layout-collapse but **cannot** catch: text truncation from `text-overflow`/`line-clamp`, elements overlapping without exceeding the viewport, z-index stacking errors, webfont fallback flashes, icon glyphs failing to render, or subjective spacing/alignment problems. The homepage, `/kalkulatori`, `/blog` and all six calculators still need a human or screenshot-capable visual pass at 375/768/1280 before this item can be closed.
2. **Whether the financial constants are factually right.** The models are internally consistent and I verified the arithmetic, but with no network access to authoritative sources I could not check:
   - `VREDNOST_BODA = 1.674,67` (opšti bod) — [PenzijaKalkulator.tsx:28](app/kalkulatori/penzija/PenzijaKalkulator.tsx:28)
   - `PROSECNA_BRUTO = 169.921` — [:27](app/kalkulatori/penzija/PenzijaKalkulator.tsx:27)
   - `KURS_EUR = 117` (hardcoded, no live rate) — [:31](app/kalkulatori/penzija/PenzijaKalkulator.tsx:31)
   - the 11 banks' EKS values in `data/banke-ponude.json` against actual published offers
   - Serbia's real 2015–2024 average CPI (m5 is reported as an *internal* contradiction, not a claim about the true figure)

   B1 deliberately does **not** depend on any of these — it rests on the arithmetic floor of the net/gross ratio.
3. **Tax treatment of deposit interest.** The term-deposit calculator shows gross profit with no mention of withholding on FX savings. Whether the stored EKS values are gross or net of tax is undocumented in the data file, so I could not determine whether this is an omission.
4. **Chart pixel content.** The Chart.js instances are not reachable from page scope (module-scoped registry), so I could not read the plotted datasets directly. B2 is established from the rendered caption text plus the hardcoded constants at [PenzijaKalkulator.tsx:32-33](app/kalkulatori/penzija/PenzijaKalkulator.tsx:32) and their use at [:148](app/kalkulatori/penzija/PenzijaKalkulator.tsx:148)/[:151](app/kalkulatori/penzija/PenzijaKalkulator.tsx:151) — two independent lines of evidence, but not a reading of the canvas.
5. **Real touch-device behaviour.** Hover-dependence (M9, M12) was established from computed styles and focusability probes on a desktop engine, not on an actual phone.
6. **Screen-reader output.** ARIA/labelling gaps (M3, M8, M10) were found programmatically; no NVDA/VoiceOver/TalkBack pass was run, so the practical severity of each is inferred, not observed.
7. **Real keyboard traversal.** Tab order was probed via `.focus()` and the DOM's focusable set. I did not synthesize actual `Tab` keypresses, so a focus **trap** (as opposed to unreachable content) cannot be fully ruled out — though no `cursor: pointer` element outside the focusable set was found on any calculator, which is the usual cause.
8. **`/api/assets/[filename]`** — the dynamic asset route was not fuzzed for path traversal, nor were its cache headers checked.
9. **Performance.** No Lighthouse/CWV run: no LCP, CLS or TBT numbers. m4 (unused font stylesheet) and m16 (raw `<img>`) are structural observations, not measured regressions.
10. **The `Prikazi uticaj inflacije` toggle** on the investment calculator, and the inflation-adjusted series it reveals, were not exercised.

---

## 9. Suggested order of work

1. **B1** — the pension replacement rate is the one finding that actively misleads users about a life decision, and the fix is a single constant plus a label change.
2. **B4, B3, M19, M21** — four independent arithmetic/date defects, each a few lines.
3. **B2** — wire `CHART_RAST`/`CHART_INFLACIJA` to the sliders and interpolate the caption.
4. **M6** — one `.prose table { display:block; overflow-x:auto }` rule clears 7 of the 13 overflow routes; the hero-card grid clears 3 more.
5. **M7, M8, M10, M9** — the a11y set. M7 is a one-line token change with the largest reach.
6. **M17** — gate the agentation widget on `NODE_ENV !== 'production'` before the next deploy.
7. **M1, M2** — structured data and Open Graph; the highest-leverage SEO work available.
8. **M4** — decide whether `/hronika` ships or is removed from the nav and sitemap.

---

# Part II: Fixes applied (2026-08-22)

Everything above was fixed except where noted in §11. Each fix was re-verified against a **fresh production build** (`npm run build` → `next start`), by re-running the exact reproduction that produced the original finding.

## 10. Verification results

### Build & lint after fixes

| | Before | After |
|---|---|---|
| `npm run build` | exit 0 | **exit 0** |
| `npm run lint` | **exit 1** — 25 errors, 5 warnings | **exit 0** — 0 problems |
| Routes serving 200/404 | 39/39 | 39/39 |

### Blockers

| ID | Reproduction | Before | After |
|---|---|---|---|
| **B1** | Penzija: 64→65, staž 34, plata 100.000 | `53%` + green "pokriva više od polovine sadašnje zarade" | **`47%` + amber "Srednja zona"**, and it now states *"Računato u odnosu na procenjenu neto platu od 72.942 RSD (bruto 100.000 RSD)"*. 72.942 matches the independently computed net exactly. |
| **B1b** | Penzija: 35→65, staž 15, plata 100.000 | `68%` | **`61%`** (independent expectation: 60,8%) |
| **B2** | Penzija: rast 10%, inflacija 15% | caption said *"inflacije od 5,3%"*; chart hardcoded 3%/5,3% | **"Projekcija koristi rast penzija od 10,0% i inflaciju od 15,0%"**; chart series now read the sliders |
| **B3** | Kredit: 20 god., prva rata 2026-08-22, Plan otplate → Godišnje | row "2026" = €5.567,61 (12 rata); table ended 2045; 20 rows | **row "2026" = €2.319,84 (5 rata, avg–dec), ostatak €78.840,08; table ends 2046 with €3.247,77; 21 rows** — matches the independent expectation to 1 cent |
| **B4** | Štednja: €5.000, best offer per term | 3m €31,13 / 6m €79,25 / 25m €305,21 | **3m €30,84 / 6m €78,63 / 12m €149,00 / 25m €310,06** — matches the independently computed compounded values |

### Majors

| ID | Before | After |
|---|---|---|
| **M1** JSON-LD | 0 of 37 pages | **37 of 37**, all valid JSON. Organization + WebSite site-wide; BreadcrumbList on hubs and posts; Article on 21 posts; WebApplication + FAQPage on all 6 calculators |
| **M2** Open Graph | absent | `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale`, `og:image` (1200×630) plus a full `twitter:*` card |
| **M3** `/hronika` h1 | 0 | **1** — "Najnovije vesti iz sveta finansija" |
| **M4** empty hub in sitemap | `/hronika` at priority 0.9 daily | dropped from the sitemap while `getVesti()` is empty; sitemap 34 → **33** URLs. Nav links left alone, see §11 |
| **M5** hub h1 run-ons | `Tvoj novacgubi vrednost.` | **`Tvoj novac gubi vrednost.`**, `Investiranje pametno.`, `Nekretnine isplati se?` |
| **M6** overflow @375px | **13 of 34 routes** (3–201 px) | **0 of 34**. 768 px and 1280 px re-checked, still 0 |
| **M7** focus ring | 1,33:1 | **9,37–11,96:1** across all four surface tokens |
| **M8** input labels | 20 of 20 unlabelled | **0 of 20 unlabelled** across all six calculators |
| **M9** Teme dropdown | `aria-expanded: null`, links unfocusable, click did nothing | opens on click, `aria-expanded` cycles false→true→false, **all 3 links focusable**, Escape closes, outside click/focus closes |
| **M10** toggle state | 28 buttons with no ARIA state | **0**. The only remaining stateless button is the pension "Sledeće →", which is navigation, not a toggle |
| **M11** contrast | 36 failing elements on `/` alone | **0 on `/`**; also 0 on `/blog`, `/kalkulatori/orocena-stednja`, `/kalkulatori/penzija`, `/inflacija/sta-je-inflacija`. `--text-muted` now 4,86–5,43:1 (was 3,30–3,55) |
| **M12** Bitcoin volatility | hover-only tooltip | a persistent warning callout renders whenever the 30% preset is active, **no hover required**; the tooltip trigger is now `tabIndex=0`, `role="tooltip"`, Escape-dismissible |
| **M13** disclaimers | 2 of 6 compliant | **6 of 6** begin with the mandated sentence |
| **M14** diacritics | `/blog` h1 + 52 words on the investment page | `Praktični vodiči i analize`; title now `Investicioni kalkulator: izračunajte rast ulaganja`; no ASCII-ised words left in user-visible copy |
| **M15** CLAUDE.md conflict | rule said calculators render without Navbar/Footer | CLAUDE.md updated to match the implementation, see §11 |
| **M16** hidden mortgage balance | €26.419 unexplained | new row **"Preostali dug po kreditu (rok 25 god.) — €26.419"**; the table reconciles: 318.396 − 26.419 = 291.977 |
| **M17** agentation widget | present in production HTML | **0 occurrences**, gated on `NODE_ENV !== 'production'` |
| **M18** lint | 25 errors | **0** |
| **M19** last payment | `avgust 2046.` | **`jul 2046.`**, matching schedule row 240 of 240 |
| **M20** 404 page | English Next.js default | Serbian `<h1>Ova stranica ne postoji</h1>`, title "Stranica nije pronađena", `noindex`, links to the four main sections |
| **M21** processing fee | €2.000 fee left the total at €111.352 | **€113.352** |

### Minors fixed

1. **Decimal separator** — percentages use the Serbian comma (`32,4%`, `+48,0%`) via a `pct()` helper.
2. **Grammar** — `za 1 godinu` (accusative) replaces `za 1 godina`.
4. **Material Symbols** stylesheet removed from `app/layout.tsx`; both lint warnings went with it.
5. **Homepage inflation contradiction** — metric card `67.000` → **`59.700`**, wording changed to "40% kupovne moći", matching the site's own 5,3% constant.
6. **`PROSECNA_PENZIJA`** 42.000 → **52.000**, matching the site's own article.
7. **`Ažurirano:`** now derived from `banke-ponude.json` `lastUpdated` instead of a hardcoded string, so the label can never drift from the data again.
12. **`TooltipIcon` deduplicated** — one accessible component in `components/`; the `app/investiranje/` copy deleted.
13. **`app/hronika/data.ts`** (dead, fully commented out) deleted.
14. **`BlogPostPage`** unused `hubLabel`/`hubHref` props and unused `Link` import removed, along with their three call sites.
17. **`lang="sr"` → `lang="sr-Latn"`**.
20. **Pension validation error** now has `role="alert"`.
21. **Mobile menu button** exposes `aria-expanded`.
22. **All toggle/disclosure buttons** given an explicit `type="button"`.

### Improvements beyond the original findings

- **Skip link** added (`Preskoči na sadržaj` → `#sadrzaj`) as the first tab stop on every page.
- **Markdown tables** wrapped in a keyboard-scrollable `role="region"` container instead of being switched to `display:block`, so table semantics survive for screen readers.
- **New tokens** `--brand-gold-soft`, `--warning-on-dark`, `--success-on-dark` so decorative gold and the dark hero sections keep their look while text variants meet AA.

## 11. Deliberately not changed

1. **`/hronika` stays in the Navbar and Footer.** Whether the news section ships is a product decision, not a QA one. I removed it from the sitemap, where an empty hub at priority 0.9 daily actively wastes crawl budget, and gave it a proper `<h1>`, but left the navigation intact. If the section is not launching, the nav links should come out too: that is a two-line change.
2. **M15 was resolved in favour of the code, not the rule.** CLAUDE.md said calculators must render without Navbar/Footer. The implementation renders them globally, the Footer links to all six calculators, and a `KalkulatorListItem` component is built around that navigation. That reads as an intentional product change the doc never caught up with, so I updated the doc. If the doc was right and the chrome really should be stripped from calculator pages, that is a route-group change (`app/(chrome)/` vs `app/(bare)/`) and I can do it on request.
3. **Financial constants were not touched.** `VREDNOST_BODA = 1.674,67`, `PROSECNA_BRUTO = 169.921`, `KURS_EUR = 117` and the 11 banks' EKS values in `banke-ponude.json` remain unverifiable here (no network access to NBS/PIO/RZS). B1's fix deliberately does not depend on any of them. These still need checking against source data before release; `KURS_EUR` in particular is a hardcoded exchange rate that will drift.
4. **Deposit-interest tax is still not modelled.** The calculator shows gross profit. Whether the stored EKS figures are gross or net of the 15% withholding on FX savings is undocumented in the data file, so I could not tell whether this is an omission or intentional. Needs a decision.
5. **The investment calculator still compounds annually** (m9). It matches its own documented method and the page copy discloses it; switching to monthly compounding would move every published result by ~3%, which is a product call.
6. **Visual verification was still not possible.** The browser pane could not composite frames in this session either, so fixes were verified through geometry, computed styles, DOM/ARIA probing and rendered text — the same instrumentation as the audit. **No one has visually looked at these pages.** The colour-token changes (gold, success, warning, info, muted, hero text alpha) and the new mobile grid collapses especially deserve a human eyeball before release.
7. **`.skip-link:focus` could not be demonstrated live.** The pane is never the OS-focused window, so `:focus` never matched even though `document.activeElement` was correct. The CSS rule is present and correct (`.skip-link:focus { left: 0 }`), but it is unverified in a real browser.

---

# Part III: Financial constants verified against source data (2026-08-22)

§11.3 of Part II listed the financial constants as unverifiable without network access. They have now been checked against RZS, PIO, NBS and the Serbian tax rules. **Four were wrong, including one introduced by the B1 fix itself.**

## 12. Constant-by-constant verification

| Constant | Was | Verdict | Now |
|---|---|---|---|
| `VREDNOST_BODA` (opšti bod) | 1.674,67 | **Correct** | unchanged |
| `PROSECNA_BRUTO` | 169.921 | **Wrong** — that is December 2025 alone, the year's peak month | **151.093** (2025 annual average) |
| `NEOPOREZIVI_IZNOS` | 28.423 | **Wrong** — 2025 value, raised for 2026 | **34.221** |
| Personal-coefficient cap | 3,5 | **Wrong** — statutory cap is 3,8 | **3,8** |
| `PROSECNA_PENZIJA` | 52.000 | **Wrong** — outdated | **56.848** (PIO, April 2026) |
| `DOPRINOSI_STOPA` | 0,199 | **Correct** — PIO 14% + zdravstvo 5,15% + nezaposlenost 0,75%, unchanged since 2023 | unchanged |
| `POREZ_STOPA` | 0,10 | **Correct** — flat 10% | unchanged |
| Staž cap | 45 | **Correct** | unchanged |
| `KURS_EUR` | 117 | Approximately right | **117,37** (NBS middle rate, 21.08.2026) |
| Average inflation 2015–2024 | 5,3% | **Wrong** — actual RZS series averages 4,4% | **4,4%** |
| Bank EKS data | May 2026 | **Stale** (4 months) — not refreshed, see §13 | staleness now surfaced in the UI |

### The two decisive cross-checks

**1. `VREDNOST_BODA` and the 3,8 cap validate each other.** Serbian law (član 78, Zakon o PIO) caps the personal coefficient at 3,8 and total staž at 45 years, which puts a hard ceiling on any pension. Reported ceiling: **286.368,57 RSD**.

```
3,8 × 45 × 1.674,67 = 286.368,57
```

That reproduces the statutory maximum to the dinar, confirming the point value and the cap simultaneously. The live calculator now returns **286.369 RSD** for a 1.000.000 RSD salary over 45 years — matching the legal ceiling, which the old 3,5 cap could never have produced.

**2. `PROSECNA_BRUTO` was December, not the year.** RZS monthly gross figures for 2025:

| jan | feb | mar | apr | maj | jun | jul | avg | sep | okt | nov | **dec** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 148.440 | 142.908 | 148.652 | 150.777 | 148.930 | 147.947 | 150.646 | 146.026 | 150.947 | 153.153 | 154.772 | **169.921** |

December is inflated by bonuses and is the highest month of the year. The 12-month mean is **151.093**. Using December as "the Serbian average" inflated the denominator of the personal coefficient by 12,5%, which **understated every user's pension by 12,5%**. PIO computes the coefficient against the *annual* average, so the annual mean is also the methodologically correct basis.

### Average inflation was overstated

RZS annual average inflation, 2015–2024: 1,9 / 1,2 / 3,0 / 2,0 / 1,9 / 1,6 / 4,0 / 11,9 / 12,1 / 4,5. That is an arithmetic mean of **4,41%** (geometric 4,34%), not the 5,3% quoted in four places on the site. An independent source puts the ten years to 2024 at 4,2%. Corrected to **4,4%** in the pension calculator default and helper, the investment calculator default, the homepage mini-demo, the `/inflacija` hero, and the oročena-štednja FAQ.

The homepage metric card was recomputed from the **actual cumulative CPI 2015–2025** (factor 1,5875) rather than from an average rate: 100.000 RSD from 2015 is worth about **63.000 RSD** today, a 37% loss. The original 67.000 was closer to the truth than the 59.700 written in the Part II pass, which had been anchored to the wrong 5,3% figure.

### Deposit-interest tax: answered

§11.4 asked whether the stored EKS values are gross or net of tax. Confirmed:

- **RSD savings interest is exempt from tax.**
- **FX (EUR) savings interest is taxed at 15%**, and the EKS that Serbian banks publish is already net of that tax.

So the profit figures the calculator shows are what the saver actually receives, in both currencies. This is now recorded in `data/banke-ponude.json` under `napomenaOPorezu`, so the basis can never become ambiguous again, and stated in the calculator's disclaimer.

## 13. Effect on the numbers

Same reproduction as B1 (64→65, staž 34, plata 100.000):

| | Original audit | After Part II | After Part III |
|---|---|---|---|
| Očekivana penzija | 34.495 RSD | 34.495 RSD | **38.793 RSD** |
| Neto plata used | — (0,65 × bruto = 65.000) | 72.942 RSD | **73.522 RSD** |
| Zamenska stopa | 53% (green, wrong) | 47% (amber) | **53% (green, correct)** |

The rate lands back at 53%, but for a completely different reason: Part II fixed a divisor that was too small, Part III fixed a numerator that was too small. Both were wrong; the earlier agreement was a coincidence of two errors partly cancelling. Every figure now reconciles against published source data, and the verdict thresholds are being applied to correct inputs.

Independent recomputation of the live output:

```
LK      = 100.000 / 151.093            = 0,661844
bodovi  = 0,661844 × 35                = 23,1645
penzija = 23,1645 × 1.674,67           = 38.793 RSD   ✓ app shows 38.793
neto    = 100.000 − 19.900 − 6.577,90  = 73.522 RSD   ✓ app shows 73.522
stopa   = 38.793 / 73.522              = 52,8% → 53%  ✓
EUR     = 38.793 / 117,37              = €331         ✓
```

## 14. Still outstanding

1. **Bank offer data is 4 months stale.** `banke-ponude.json` is dated 2026-05-01. Spot checks show the market has moved (OTP now leads RSD 12m at 5,15% nominal; NLB leads EUR at 3,50% nominal; Intesa advertises 3,60% nominal / 3,06% EKS to 31.08.2026). I did **not** rewrite the dataset: it holds 88 values across 11 banks × 2 currencies × 4 terms, and refreshing it from partial search snippets would risk substituting wrong numbers for merely old ones. Instead the calculator now warns in the UI once the data passes 90 days: *"Ažurirano: maj 2026. (proveriti aktuelne ponude kod banaka)"*. **This needs a proper data refresh from the banks' own price lists.**
2. **`KURS_EUR` is still a hardcoded snapshot** (117,37, NBS middle rate 21.08.2026). It is only used for an "≈ €" convenience figure, but it will drift. Worth pulling from the NBS rate feed at build time if the conversion matters.
3. **Minimum contribution base is not modelled.** For 2026 that is 51.297 RSD; salaries below it pay contributions on the minimum base, so the net calculation is slightly off for very low incomes. Noted as a code comment; it does not affect the realistic input range.
4. **`PROSECNA_BRUTO` and `PROSECNA_PENZIJA` will need annual updates.** Both now carry comments naming the source and period so the next refresh is unambiguous.
5. **Visual verification remains outstanding** — unchanged from §11.6. No screenshots were possible in any session.

Sources: [PIO opšti bod 1.674,67](https://srpskainfo.com/drustvo/nova-odluka-fonda-pio/), [RZS zarade](https://www.stat.gov.rs/sr-latn/oblasti/trziste-rada/zarade), [prosečne bruto zarade 2025 po mesecima](https://www.ipc.rs/statisticki_podaci/2025/prosecne-bruto-zarade-po-zaposlenom-u-2025-godini), [neoporezivi iznos 2026](https://www.cekos.rs/neoporeziv-iznos-zarada-u-2026-godini), [stope doprinosa 2026](https://platica.rs/stope/doprinosi), [ograničenje ličnog koeficijenta 3,8](https://www.politika.rs/sr/clanak/647703/ko-ogranicava-najvisi-iznos-penzije-u-srbiji), [prosečna penzija april 2026](https://www.lokalnenovine.rs/drustvo/prosecna-penzija-u-srbiji-56-848-dinara-velike-razlike-medju-korisnicima/), [NBS kursna lista](https://kursneliste.rs/nbs-kursna-lista), [inflacija po godinama](https://www.cekos.rs/inflacija-u-republici-srbiji-i-zemljama-evropske-unije), [kamate na štednju](https://www.kamatica.com/kamate-na-stednju/eur)
