# Finansije101 — Design System

> Referentni dokument za vizuelni identitet i UI standarde sajta. Sve buduće stranice, komponente i kalkulatori grade se na osnovu ovih pravila. Izvor istine je `investicioni-kalkulator.html`.

---

## 1. Tipografija

### Fontovi

| Uloga | Font | Google Fonts import |
|---|---|---|
| Display / naslovi | DM Serif Display | `DM+Serif+Display:ital@0;1` |
| Body / UI | DM Sans | `DM+Sans:wght@300;400;500;600` |

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
```

### Kada koristiti koji font

**DM Serif Display** ide na:
- H1 naslovi stranica i sekcija
- Ključne brojke (konačni bilans, metrik kartice na homepageu)
- Pull quotes i istaknuti citati
- Hero tagline tekst

**DM Sans** ide na:
- Sve ostalo: labele, body tekst, navigacija, dugmad, inputi, tabele, tooltipovi, breadcrumbi, footer

### Skala veličina

| Upotreba | Veličina | Težina | Font |
|---|---|---|---|
| H1 stranice | `clamp(28px, 4vw, 40px)` | 400 | DM Serif Display |
| H2 sekcije | `26px` | 400 | DM Serif Display |
| H3 podsekcije | `20px` | 400 | DM Serif Display |
| Konačni bilans (hero broj) | `clamp(32px, 5vw, 48px)` | 400 | DM Serif Display |
| Stat kartica vrednost | `20px` | 600 | DM Sans |
| Body tekst | `15–16px` | 400 | DM Sans |
| Label (UI) | `13px` | 500 | DM Sans |
| Micro label (uppercase) | `12–13px` | 600 | DM Sans |
| Helper / note tekst | `12px` | 400 | DM Sans |
| Tooltip tekst | `12px` | 400/600 | DM Sans |

### Micro label standard

Svi uppercase labeli (nazivi sekcija, panel headeri, oznake kategorija) prate isti obrazac:

```css
font-size: 12–13px;
font-weight: 600;
letter-spacing: 0.08em;
text-transform: uppercase;
color: var(--text-muted);
```

---

## 2. Paleta boja

### Primarne boje

```css
:root {
  --grey-dark:    #252728;   /* Primarni tekst, najvažniji brojevi */
  --blue-primary: #6C9EAB;   /* Brand akcenat, focus stanje, hover border */
  --blue-dark:    #4A7A89;   /* Linkovi, sekundarne plave vrednosti */
  --beige:        #D6C3AA;   /* Hover stanje na beige površinama, grafikon: uplate */
  --beige-light:  #E8DCCF;   /* Toggle pozadina, highlight blokovi */
  --bg-light:     #F3F3F3;   /* Pozadina stranice, input pozadina */
  --white:        #FFFFFF;   /* Kartice, paneli, header */
}
```

### Semantičke boje

```css
:root {
  --green:        #3A7D5C;   /* Pozitivno: prinos, zarada, rast */
  --green-light:  #EBF5EF;   /* Pozadina za zelene stat kartice */
  --orange:       #C0622A;   /* Upozorenje: rizik, inflacija, bitcoin */
  --orange-light: #FDF0E8;   /* Pozadina za narandžaste elemente */
  --red:          #B03A2E;   /* Greška, gubitak, negativan prinos */
}
```

### Tekstualne boje

```css
:root {
  --text-primary:   #252728;              /* Naslovi, važan sadržaj */
  --text-secondary: rgba(37,39,40,0.7);  /* Body tekst, opisi */
  --text-muted:     rgba(37,39,40,0.6);  /* Labele, helper tekst, placeholderi */
}
```

### Pravila upotrebe boja

| Kontekst | Boja |
|---|---|
| Najvažnija cifra na stranici (konačni bilans, hero metrika) | `--grey-dark` |
| Zarada od prinosa, pozitivne vrednosti | `--green` |
| Realni prinos, inflacija, rizik, bitcoin | `--orange` |
| Gubitak, negativan prinos | `--red` |
| Uplate / contributions u grafikonu | `--beige` |
| Prinos / gains u grafikonu | `--blue-primary` |
| Linkovi u tekstu i breadcrumbu | `--blue-dark` |
| Toggle i interaktivni UI elementi | `--beige-light` pozadina, `--blue-primary` aktivan |
| Hover border na kartici | `--blue-primary` |

---

## 3. Senke

```css
--shadow-sm: 0 1px 3px rgba(37,39,40,0.08);   /* Kartice, paneli (default) */
--shadow-md: 0 4px 16px rgba(37,39,40,0.10);  /* Elevated elementi */
--shadow-lg: 0 8px 32px rgba(37,39,40,0.12);  /* Tooltipovi, modali */
```

Kartice i paneli koriste `--shadow-sm` kao default. `--shadow-md` se koristi za elemente koji "lebde" iznad sadržaja. `--shadow-lg` isključivo za tooltip i overlay elemente.

---

## 4. Border radius

```css
--radius:    12px;   /* Kartice, paneli, modali */
--radius-sm:  8px;   /* Inputi, dugmad, preset kartice, stat kartice, tooltipovi */
```

Divider linije nemaju radius. Inline highlight blokovi (`seo-highlight`) koriste `--radius-sm` samo na desnoj strani (`border-radius: 0 8px 8px 0`).

---

## 5. Spacing sistem

Spacing se bazira na 8px rešetki.

| Token | Vrednost | Upotreba |
|---|---|---|
| `4px` | 0.5× | Micro razmaci (između ikonice i teksta) |
| `8px` | 1× | Gap između preset kartica, gap u legendama |
| `12px` | 1.5× | Padding u tooltip-u, gap u stat karticama |
| `16px` | 2× | Padding u info blokovima, gap u kartice redu |
| `20px` | 2.5× | Padding u panelima, razmak između polja |
| `24px` | 3× | Glavni padding panela, gap u gridu |
| `32px` | 4× | Padding vrha main sekcije |
| `40px` | 5× | Header padding vrh |
| `48px` | 6× | Razmak između SEO sekcija |
| `64px` | 8× | Bottom padding main wrap-a |

Maksimalna širina sadržaja: **1100px**, centrirano sa `margin: 0 auto`.

---

## 6. Komponente

### 6.1 Panel / Kartica

Osnovna površina za grupisanje sadržaja.

```css
background: var(--white);
border-radius: var(--radius);       /* 12px */
box-shadow: var(--shadow-sm);
overflow: hidden;
```

Unutrašnji padding: `24px` sa svih strana.

---

### 6.2 Input polje

```css
/* Osnovno stanje */
padding: 11px 14px;
border: 1.5px solid rgba(37,39,40,0.15);
border-radius: var(--radius-sm);   /* 8px */
background: var(--bg-light);
font-family: 'DM Sans', sans-serif;
font-size: 15px;
color: var(--text-primary);
transition: border-color 0.2s, box-shadow 0.2s;

/* Focus stanje */
border-color: var(--blue-primary);
box-shadow: 0 0 0 3px rgba(108,158,171,0.15);
background: var(--white);
outline: none;
```

Prefix (€) i suffix (%, god.) su apsolutno pozicionirani unutar `.input-wrap`, `font-size: 14px`, `color: var(--text-muted)`.

Label iznad polja: `font-size: 13px`, `font-weight: 500`, `color: var(--text-secondary)`, `margin-bottom: 7px`.

Helper tekst ispod polja: `font-size: 12px`, `color: var(--text-muted)`, `margin-top: 8px`, `line-height: 1.5`.

---

### 6.3 Dugme (primary)

```css
/* Stil koji se primenjuje na primarne CTA dugmadi */
background: var(--blue-primary);
color: var(--white);
border: none;
border-radius: var(--radius-sm);
padding: 12px 24px;
font-family: 'DM Sans', sans-serif;
font-size: 14px;
font-weight: 600;
cursor: pointer;
transition: background 0.2s, transform 0.15s;

/* Hover */
background: var(--blue-dark);
transform: translateY(-1px);
```

---

### 6.4 Preset / Reference kartica

Kartica koja se može kliknuti da postavi vrednost u input. Koristi se u kalkulatorima za referentne scenarije.

```css
/* Default */
border: 1.5px solid rgba(37,39,40,0.12);
border-radius: var(--radius-sm);
padding: 11px 14px;
background: var(--white);
display: flex;
justify-content: space-between;
align-items: center;
cursor: pointer;
transition: border-color 0.2s, background 0.2s, transform 0.15s;

/* Hover */
border-color: var(--blue-primary);
background: rgba(108,158,171,0.05);
transform: translateX(2px);

/* Aktivan (selektovan) */
border-color: var(--blue-primary);
background: rgba(108,158,171,0.08);
```

Naziv: `13px / 500 / --text-primary`. Meta opis: `11px / --text-muted`. Vrednost desno: `16px / 600 / --grey-dark`. Za rizične vrednosti (bitcoin): vrednost u `--orange`.

---

### 6.5 Stat kartica

Mala kartica koja prikazuje jednu ključnu vrednost uz label.

```css
background: var(--bg-light);
border-radius: var(--radius-sm);
padding: 16px;
```

Label: `11px / 600 / uppercase / letter-spacing: 0.06em / --text-muted`.
Vrednost: `20px / 600 / DM Sans`.

Varijante boje vrednosti po kontekstu:
- Neutralna: `--text-primary`
- Pozitivna (prinos): `--green`
- Upozorenje (inflacija, rizik): `--orange`
- Info (uplate): `--blue-dark`

---

### 6.6 Toggle switch

Koristi se za binarne opcije (npr. uključi/isključi inflaciju).

```css
/* Track */
width: 44px; height: 24px;
border-radius: 24px;
background: rgba(37,39,40,0.2);   /* isključen */
background: var(--blue-primary);  /* uključen */
transition: background 0.25s;

/* Thumb */
width: 18px; height: 18px;
border-radius: 50%;
background: white;
box-shadow: 0 1px 4px rgba(0,0,0,0.2);
transition: transform 0.25s;
transform: translateX(20px);  /* uključen */
```

Toggle red ima pozadinu `--beige-light`, hover prelazi na `--beige`. Padding: `14px 16px`. Border radius: `--radius-sm`.

---

### 6.7 Divider

```css
height: 1px;
background: rgba(37,39,40,0.08);
margin: 20px 0;
```

---

### 6.8 Breadcrumb

```css
background: var(--white);
border-bottom: 1px solid rgba(37,39,40,0.08);
padding: 12px 24px;
font-size: 13px;
color: var(--text-muted);
```

Linkovi: `--blue-dark`, bez dekoracije. Separator `›` sa marginom `0 6px`.

---

### 6.9 Blog kartica

Kartica za prikaz blog teksta u listingu i hub stranicama.

```css
background: var(--white);
border-radius: var(--radius);
box-shadow: var(--shadow-sm);
overflow: hidden;
transition: box-shadow 0.2s, transform 0.2s;

/* Hover */
box-shadow: var(--shadow-md);
transform: translateY(-2px);
```

Struktura: slika (gore, 16:9) → tag badge → naslov (DM Serif Display, 18px) → kratki opis (DM Sans, 14px, --text-secondary) → meta (datum, vreme čitanja, 12px, --text-muted).

---

### 6.10 Tag / Badge

Oznaka kategorije teksta ili teme.

```css
display: inline-block;
padding: 3px 10px;
border-radius: 4px;
font-size: 11px;
font-weight: 600;
letter-spacing: 0.05em;
text-transform: uppercase;
```

Varijante po temi:
- Investiranje: `background: rgba(108,158,171,0.15)`, `color: var(--blue-dark)`
- Inflacija: `background: var(--orange-light)`, `color: var(--orange)`
- Nekretnine: `background: var(--beige-light)`, `color: #7A5C3A`
- Penzija: `background: var(--green-light)`, `color: var(--green)`

---

### 6.11 Highlight blok (info box)

Istaknuti blok unutar SEO sadržaja, za ključne napomene.

```css
background: var(--beige-light);
border-left: 3px solid var(--beige);
padding: 16px 20px;
border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
font-size: 14px;
color: var(--text-secondary);
line-height: 1.7;
margin: 20px 0;
```

---

### 6.12 Formula / code blok

Za prikaz formula i tehničkih objašnjenja u SEO sekcijama.

```css
background: var(--grey-dark);
color: var(--beige-light);
padding: 16px 20px;
border-radius: var(--radius-sm);
font-family: 'Courier New', monospace;
font-size: 13px;
line-height: 1.8;
overflow-x: auto;
margin: 16px 0;
```

---

### 6.13 FAQ Accordion

```css
/* Item */
border-bottom: 1px solid rgba(37,39,40,0.10);
padding: 18px 0;

/* Pitanje */
font-size: 15px;
font-weight: 500;
color: var(--text-primary);
cursor: pointer;
display: flex;
justify-content: space-between;
align-items: flex-start;
gap: 12px;

/* Ikonica + / × */
font-size: 18px;
color: var(--blue-primary);
transition: transform 0.25s;
/* Otvoreno stanje: transform: rotate(45deg) */

/* Odgovor */
font-size: 14px;
color: var(--text-secondary);
line-height: 1.7;
max-height: 0; overflow: hidden;
transition: max-height 0.3s ease;
/* Otvoreno: max-height: 400px; padding-top: 10px */
```

---

### 6.14 Tooltip

Za grafikon i interaktivne elemente.

```css
background: var(--grey-dark);
color: white;
padding: 12px 16px;
border-radius: var(--radius-sm);
font-size: 12px;
min-width: 180px;
box-shadow: var(--shadow-lg);
pointer-events: none;
```

Naslov (godina): `13px / 600 / color: var(--beige-light)`. Labele: `rgba(255,255,255,0.65)`. Vrednosti: `600`. Pozitivne vrednosti: `#7EC8A0`. Narandžaste vrednosti: `#F0A876`.

---

### 6.15 Komparativna tabela (ponude banaka)

```css
/* Tabela */
width: 100%;
border-collapse: collapse;
font-size: 14px;

/* Header red */
background: var(--bg-light);
font-size: 11px;
font-weight: 600;
text-transform: uppercase;
letter-spacing: 0.06em;
color: var(--text-muted);
padding: 10px 16px;
text-align: left;

/* Data red */
border-bottom: 1px solid rgba(37,39,40,0.07);
padding: 14px 16px;
color: var(--text-primary);

/* Hover red */
background: rgba(108,158,171,0.04);

/* Istaknuta vrednost (najveća kamatna stopa) */
font-weight: 600;
color: var(--green);
```

---

## 7. Grafikon (Chart.js)

### Stacked bar grafikon (investicioni kalkulator)

```js
// Uplate segment
backgroundColor: 'rgba(214,195,170,0.85)'   // --beige sa opacity

// Prinos segment
backgroundColor: 'rgba(108,158,171,0.85)'   // --blue-primary sa opacity

// Bar border radius
borderRadius: { topLeft: 3, topRight: 3 }
```

### Linija realnog prinosa (inflacija)

```js
borderColor: '#C0622A'        // --orange
borderWidth: 2
borderDash: [5, 3]            // isprekidana linija
pointRadius: 0
pointHoverRadius: 4
```

### Ose

```js
// X osa
grid: { display: false }
border: { display: false }
ticks: { color: 'rgba(37,39,40,0.45)', font: { family: 'DM Sans', size: 11 } }

// Y osa
grid: { color: 'rgba(37,39,40,0.06)' }
border: { display: false }
ticks: { color: 'rgba(37,39,40,0.45)', font: { family: 'DM Sans', size: 11 } }
```

### Animacija

```js
animation: { duration: 400, easing: 'easeOutQuart' }
```

---

## 8. Animacije i tranzicije

### Principi

Animacije su funkcionalne, ne dekorativne. Svaka animacija ima konkretnu svrhu: potvrda interakcije, otkrivanje sadržaja, focus state.

### Standardne tranzicije

| Tip | Vrednost |
|---|---|
| Boja, pozadina, border | `0.2s ease` |
| Transform (hover pomak) | `0.15s ease` |
| Toggle switch | `0.25s ease` |
| FAQ accordion | `0.3s ease` |
| Grafikon | `400ms easeOutQuart` |
| Tooltip opacity | `0.15s ease` |

### Hover pomaci

- Preset kartica hover: `translateX(2px)` (horizontalni pomak udesno)
- Blog kartica hover: `translateY(-2px)` (vertikalni lift)
- Primarno dugme hover: `translateY(-1px)`

### slideDown animacija (reveal)

Koristi se kada se element prikazuje po korisničkoj akciji (npr. polje za stopu inflacije).

```css
@keyframes slideDown {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}
animation: slideDown 0.2s ease;
```

---

## 9. Layout

### Kalkulator stranica

```
[Breadcrumb]
[Page header: H1 + opis]
[Main wrap: max-width 1100px]
  [Calculator grid: 340px | 1fr]
    [Levo: inputs panel]
    [Desno: results panel]
      [Summary bar]
      [Chart panel]
[SEO sekcija: max-width 760px]
```

### Blog listing

```
[Navbar]
[Hero: H1 + filter tabovi po temi]
[Grid: 3 kolone desktop, 2 tablet, 1 mobile]
[Newsletter blok]
[Footer]
```

### Hub stranica

```
[Navbar]
[Hero sekcija: H1 + opis + CTA]
[Kalkulatori sekcija]
[Blog tekstovi po kategorijama]
[Newsletter blok]
[Footer]
```

### Breakpointi

| Breakpoint | Promena |
|---|---|
| `≤ 860px` | Calculator grid prelazi na 1 kolonu; stat kartice 2 kolone; grafikon 220px visina |
| `≤ 500px` | Paddinzi se smanjuju; stat kartice 1 kolona; font-size konačnog bilansa 32px |

---

## 10. Ikonografija

Standard: **Google Material Symbols** (Outlined varijanta).

```html
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined" rel="stylesheet">
```

Veličina ikonica u UI: `20px` (inline), `24px` (standalone akcije), `18px` (uz tekst labelu).
Boja: `var(--text-muted)` za neutralne, `var(--blue-primary)` za interaktivne, `var(--green)` za pozitivne akcije.

Izuzetak: FontAwesome 6.5.1 se koristi tamo gde Material Symbols nema WCAG-kompatibilnu varijantu (nasledjeno iz DCA kalkulatora).

---

## 11. Navigacija

### Struktura

```
[Logo]  [Kalkulatori ↓]  [Teme ↓]  [Blog]  [O nama]
```

### Mega dropdown

Kalkulatori i Teme otvaraju dropdown sa kategorijama. Svaka kategorija ima naslov (micro label stil) i listu linkova. Hover na stavci: `--blue-primary` border levo (`3px solid`), blago pomak.

### Stil

Navbar pozadina: `--white`. Border bottom: `1px solid rgba(37,39,40,0.08)`. Visina navbar-a: `60px`. Linkovi: `14px / 500 / --text-primary`. Hover boja: `--blue-dark`.

---

## 12. Footer

Struktura: 4 kolone (Logo + tagline | Kalkulatori | Teme | O sajtu) + donji red sa copyright i disclaimerom.

Pozadina: `--grey-dark`. Tekst: `rgba(255,255,255,0.65)`. Naslovi kolona: micro label stil u `rgba(255,255,255,0.4)`. Linkovi: `rgba(255,255,255,0.65)`, hover `white`. Font size: `14px`.

---

## 13. Newsletter blok

Pozadina: `--beige-light`. Padding: `48px 24px`. Tekst je centriran. H2 u DM Serif Display, `26px`. Opis u DM Sans, `15px`, `--text-secondary`. Input i dugme su u inline redu na desktopu, u koloni na mobilnom. Sitni tekst ispod dugmeta: `12px / --text-muted`.

---

## 14. Pravila sadržaja koja utiču na dizajn

- Nikad ne koristiti em dash (—). Koristiti dvotačku (:) ili restruktuirati rečenicu.
- Ključne cifre uvek u DM Serif Display, boja `--grey-dark`.
- Pozitivne finansijske vrednosti: `--green`. Upozorenja i rizik: `--orange`. Gubici: `--red`.
- Procenat inflacije se uvek navodi kao `5,3%` (srpski format sa zarezom, ne tačkom).
- Valuta: EUR (€) za sve kalkulatore osim penzijskog (RSD) i inflacijskog (oba).
- Bitcoin uvek prikazan uz napomenu o volatilnosti. Nikad bez konteksta rizika.

---

*Poslednje ažuriranje: April 2026. Osnova: `investicioni-kalkulator.html`.*
