# Finansije101.rs: Product Spec

## Pregled projekta

Finansije101 je srpska edukativna platforma za lične finansije. Cilj je pomoći svakodnevnim korisnicima da razumeju, sačuvaju i uvećaju vrednost svog novca.

Platforma se oslanja na četiri stuba: interaktivne kalkulatore, edukativne blog tekstove, hub stranice koje organizuju sadržaj po temama, i Finansijsku hroniku (kratke vesti iz sveta finansija).

Primarni fokus: investiranje (u širem smislu). Ostale teme (inflacija, penzije, nekretnine, štednja) podržavaju centralnu priču o čuvanju i uvećanju vrednosti novca.

---

## Sitemap i URL struktura

```
finansije101.rs/                                    → Homepage
finansije101.rs/kalkulatori/                        → Kalkulatori index
finansije101.rs/kalkulatori/inflacija/              → Kalkulator inflacije
finansije101.rs/kalkulatori/orocena-stednja/        → Kalkulator oročene štednje
finansije101.rs/kalkulatori/penzija/                → Kalkulator penzije
finansije101.rs/kalkulatori/kada-u-penziju/         → Kada mogu u penziju (datum odlaska)
finansije101.rs/kalkulatori/stambeni-kredit/        → Kalkulator stambenog kredita
finansije101.rs/kalkulatori/iznajmljivanje-vs-kupovina/ → Kalkulator iznajmljivanje vs kupovina
finansije101.rs/kalkulatori/progresivno-oporezivanje/ → Kalkulator progresivnog oporezivanja (simulacija predloga, 4 modula)

finansije101.rs/investiranje/                       → Hub: Investiranje
finansije101.rs/inflacija/                          → Hub: Inflacija i penzije
finansije101.rs/inflacija/cene-nekad-i-sad/         → Cene nekad i sad: igra pogađanja i poređenje sa minimalcem
finansije101.rs/nekretnine/                         → Hub: Nekretnine

finansije101.rs/investiranje/kako-poceti-investirati/
finansije101.rs/investiranje/sta-je-vwce/
finansije101.rs/investiranje/sta-su-investicioni-fondovi/
finansije101.rs/investiranje/domaci-fondovi-vs-ibkr/
finansije101.rs/investiranje/stednja-u-banci-vs-investicioni-fondovi/
finansije101.rs/investiranje/sta-je-bitcoin/
finansije101.rs/investiranje/kako-kupiti-bitcoin/
finansije101.rs/investiranje/da-li-je-kasno-bitcoin/
finansije101.rs/investiranje/sberbank-bitcoin-u-banci/
finansije101.rs/investiranje/orocena-stednja-u-srbiji/

finansije101.rs/inflacija/sta-je-inflacija/
finansije101.rs/inflacija/stvarna-inflacija-srbija/
finansije101.rs/inflacija/kako-zastititi-novac-od-inflacije/
finansije101.rs/inflacija/kako-se-racuna-penzija-u-srbiji/
finansije101.rs/inflacija/koliko-novca-za-penziju/
finansije101.rs/inflacija/treci-stub/

finansije101.rs/nekretnine/isplativost-nekretnina/
finansije101.rs/nekretnine/nekretnine-vs-etf/
finansije101.rs/nekretnine/prinos-izdavanje-stana/
finansije101.rs/nekretnine/stan-ili-kirija/
finansije101.rs/nekretnine/stan-na-kredit-investicija/

finansije101.rs/blog/                               → Blog listing (edukativni tekstovi)
finansije101.rs/hronika/                            → Finansijska hronika (kratke vesti)
finansije101.rs/hronika/[slug]/                     → Pojedinačna vest
```

---

## Navigacija

Struktura: 4 stavke u glavnoj navigaciji.

1. **Kalkulatori** (link ka /kalkulatori/)
2. **Teme** (dropdown)
   - Investiranje → /investiranje/
   - Inflacija → /inflacija/
   - Nekretnine → /nekretnine/
3. **Blog** (link ka /blog/)
4. **Hronika** (link ka /hronika/)

---

## Homepage

URL: `/`

### Sekcija 1: Hero

- Naslov: "Finansijska pismenost za svakoga"
- Podnaslov: "Kalkulatori, vodiči i praktični saveti koji vam pomažu da donosite bolje finansijske odluke."
- CTA primarni: "Isprobajte kalkulatore" → /kalkulatori/
- CTA sekundarni: "Kako početi investirati" → /investiranje/kako-poceti-investirati/
- Ispod CTA-ova: grafikon tržišta levo (oko 2/3 širine) i kolona vesti desno (oko 1/3). Na mobilnom vesti idu ispod grafikona.

**Grafikon tržišta** (`components/TrzisteGrafikon.tsx`): besplatni TradingView Symbol Overview widget, bez API ključa i plaćenog izvora.

- Izbor tržišta: S&P 500, Nasdaq 100, VWCE, Bitcoin, zlato. Sve u dolarima, osim VWCE koji se trguje samo u evrima (Xetra).
- "Uporedi sa": jedno drugo tržište na istom grafikonu, u procentima. Widget ne podržava više od dva simbola.
- Periodi su ugrađeni u widget (1D, 1M, 12M, 60M, sve).
- Ispod grafikona: napomena o volatilnosti kad je prikazan Bitcoin, napomena o CFD-ovima za indekse i link ka TradingView-u (obavezno navođenje izvora).

**Kolona vesti** (`components/HeroVesti.tsx`): 5 najnovijih vesti iz /hronika/ sa linkom "Sve vesti →". Dok Hronika nema nijednu vest, kolona prikazuje blog tekstove ("Iz bloga") koji nisu već u sekciji Blog na dnu strane.

Posebna sekcija "Finansijska hronika" ispod heroa je uklonjena, jer vesti sada stoje u heroju.

### Sekcija 2: Kalkulatori (mini-demo)

- Naslov sekcije: "Koliko zaista vredi vaš novac?"
- Mini-demo: Kalkulator inflacije u pojednostavljenoj formi
  - Jedno polje za iznos (default 1.000 EUR)
  - Klizač za godine (1-30)
  - Animirani rezultat koji pokazuje pad kupovne moći
  - Vizuelni bar koji menja boju (zelen → žut → crven)
  - Koristi srpski prosek inflacije od 5,3%
  - Link: "Otvorite puni kalkulator" → /kalkulatori/inflacija/
- Ispod mini-demo-a: kompaktna lista ostalih 4 kalkulatora (naziv + jedna rečenica), bez kartica

Lista kalkulatora ispod mini-demo-a:
  - Kalkulator oročene štednje: "Uporedite kamatne stope i izračunajte prinos na štednju."
  - Kalkulator penzije: "Saznajte koliku penziju možete da očekujete na osnovu vaših primanja."
  - Kalkulator stambenog kredita: "Izračunajte mesečnu ratu i ukupnu cenu stambenog kredita."
  - Kalkulator iznajmljivanje vs kupovina: "Otkrijte šta se više isplati: kupiti stan ili nastaviti sa kirijom."

### Sekcija 3: "Zašto je ovo važno"

3 metrik kartice:

1. **"100.000 RSD iz 2015. danas vredi samo 67.000 RSD"**
   Inflacija u Srbiji je pojela trećinu kupovne moći za manje od 10 godina.

2. **"Prosečna kamata na štednju: ~3%. Prosečna inflacija: ~5,3%"**
   Čak i sa oročenom štednjom, vaš novac realno gubi vrednost.

3. **"16,2 milijarde EUR"**
   Toliko građani Srbije drže na deviznoj štednji u bankama. Novac im je "na sigurnom", ali inflacija ga tiho jede.

### Sekcija 4: Teme / Hub preview

3 kartice. Investiranje je vizuelno istaknuto (veća kartica, full-width na vrhu). Ostale 2 ispod u redu.

1. **Investiranje** (istaknuta)
   "Kako da uložite novac pametno: od oročene štednje do ETF fondova i bitcoina."
   → /investiranje/

2. **Inflacija i penzije**
   "Šta je inflacija, koliko zaista iznosi u Srbiji i kako da zaštitite svoju kupovnu moć."
   → /inflacija/

3. **Nekretnine**
   "Kupovina, izdavanje, kredit: izračunajte šta se više isplati za vašu situaciju."
   → /nekretnine/

### Sekcija 5: Najnoviji blog tekstovi

4 ručno birana teksta sa tag-om teme, naslovom i kratkim opisom.

1. Tag: Investiranje
   "Kako početi investirati iz Srbije"
   Praktičan vodič za prve korake: od otvaranja brokerskog računa do prvog ulaganja.

2. Tag: Inflacija
   "Šta je inflacija i zašto vas se tiče"
   Sve što treba da znate o inflaciji: kako nastaje, koliko iznosi u Srbiji i kako utiče na vaš novac.

3. Tag: Nekretnine
   "Stan ili kirija: šta se više isplati"
   Detaljan proračun za srpsko tržište: kada je kupovina bolja opcija, a kada iznajmljivanje.

4. Tag: Penzija
   "Kako se računa penzija u Srbiji"
   Razumite formulu, saznajte koliko možete da očekujete i šta možete da uradite danas.

Ispod: link "Svi tekstovi →" → /blog/

### Sekcija 6: Footer

Standardni footer: linkovi ka svim stranicama, disclaimer.

---

## Hub stranice

Svaki hub ima istu strukturu: heading (centriran), kratki opis (1-2 rečenice), relevantni kalkulatori, blog tekstovi.

### Investiranje

URL: `/investiranje/`

- Heading: "Investiranje"
- Opis: "Naučite kako da uložite i sačuvate vrednost svog novca: od oročene štednje do ETF fondova i bitcoina."

Organizovano u 3 kategorije + 1 tekst na nivou hub-a:

**Tekst na nivou hub-a (van kategorija):**
- Kako početi investirati

**Kategorija 1: ETF**
- Opis: "Ulaganje u globalne fondove kojima trgujete na berzi: jednostavan način da diversifikujete svoj novac."
- Kalkulatori: nema za sada
- Blog tekstovi:
  - Šta je VWCE
  - Šta su investicioni fondovi
  - Domaći fondovi vs IBKR
  - Štednja u banci vs investicioni fondovi

**Kategorija 2: Bitcoin**
- Opis: "Digitalna valuta koja je za 15 godina postala globalna investiciona klasa."
- Kalkulatori: nema za sada
- Blog tekstovi:
  - Šta je Bitcoin
  - Kako kupiti Bitcoin
  - Da li je kasno za ulaganje u Bitcoin
  - Sberbank uveo kupovinu Bitcoina: šta se menja kada kripto prodaje banka

**Kategorija 3: Štednja u banci**
- Opis: "Najsigurnija opcija za čuvanje novca: oročeni depoziti, kamatne stope i šta možete da očekujete."
- Kalkulatori: Kalkulator oročene štednje
- Blog tekstovi:
  - Oročena štednja u Srbiji

### Inflacija i penzije

URL: `/inflacija/`

- Heading: "Inflacija"
- Opis: "Razumite kako inflacija utiče na vaš novac danas i na vašu penziju sutra."
- Kalkulatori: Kalkulator inflacije, Kalkulator penzije
- Blog tekstovi:
  - Šta je inflacija
  - Stvarna inflacija u Srbiji
  - Kako zaštititi novac od inflacije
  - Kako se računa penzija u Srbiji
  - Koliko novca za penziju
  - Treći stub

### Nekretnine

URL: `/nekretnine/`

- Heading: "Nekretnine"
- Opis: "Kupovina, izdavanje ili kirija: izračunajte šta se isplati za vašu situaciju."
- Kalkulatori: Kalkulator stambenog kredita, Kalkulator iznajmljivanje vs kupovina
- Blog tekstovi:
  - Isplativost nekretnina
  - Nekretnine vs ETF
  - Prinos od izdavanja stana
  - Stan ili kirija
  - Stan na kredit kao investicija

---

## Blog listing

URL: `/blog/`

Edukativni duži tekstovi. Odvojeno od Finansijske hronike koja pokriva kratke aktuelne vesti.

- Heading: "Blog"
- Opis: "Praktični vodiči i analize koji vam pomažu da donosite bolje finansijske odluke."
- 3 taba: Investiranje | Inflacija i penzije | Nekretnine
- Default aktivan tab: Investiranje
- Svaki tab prikazuje blog tekstove koji pripadaju toj temi

---

## Finansijska hronika

URL: `/hronika/`

Kratke aktuelne vesti iz sveta finansija. Odvojeno od bloga koji sadrži edukativne duže tekstove.

### Listing stranica

- Heading: "Finansijska hronika"
- Opis: "Najnovije vesti iz sveta finansija, berzi i ekonomije."
- Prikaz: hronološki feed vesti, najnovije prve
- Svaka vest prikazuje: tag, naslov, kratki opis, datum

### Pojedinačna vest

URL: `/hronika/[slug]/`

Struktura svake vesti prati `news-template.md`:

```
---
title:
slug:
date:
tags: [vesti]
source:
status:
meta_title:
meta_description:
---

# Naslov

## Ukratko
- (3 bullet-a)

## Šta se desilo
Kratak pregled događaja, 3 do 5 rečenica.

## Detalji
Razrada priče, kontekst, brojke, izjave.

## Zašto je ovo bitno
Posledice i značaj za čitaoca.

## Šira slika
Veza sa trendovima i ranijim događajima.

## Izvori

## Povezano
```

Tagovi na vestima su tematski (npr. Berza, Inflacija, Nekretnine, Bitcoin, Penzije, Ekonomija).

Disclaimer se prikazuje suptilno na dnu svake vesti: "Sadržaj je informativnog karaktera i ne predstavlja finansijski savet."

---

## Kalkulatori index

URL: `/kalkulatori/`

- Heading: "Kalkulatori"
- Opis: "Besplatni finansijski alati koji vam pomažu da donosite bolje odluke o novcu."

5 kartica:

1. **Kalkulator inflacije**
   "Izračunajte koliko vrednosti vaš novac gubi svake godine."
   → /kalkulatori/inflacija/

2. **Kalkulator oročene štednje**
   "Uporedite kamatne stope i izračunajte prinos na štednju."
   → /kalkulatori/orocena-stednja/

3. **Kalkulator penzije**
   "Saznajte koliku penziju možete da očekujete na osnovu vaših primanja."
   → /kalkulatori/penzija/

4. **Kalkulator stambenog kredita**
   "Izračunajte mesečnu ratu i ukupnu cenu stambenog kredita."
   → /kalkulatori/stambeni-kredit/

5. **Kalkulator iznajmljivanje vs kupovina**
   "Otkrijte šta se više isplati: kupiti stan ili nastaviti sa kirijom."
   → /kalkulatori/iznajmljivanje-vs-kupovina/

---

## Kalkulatorske stranice

Svaka kalkulatorska stranica ima istu strukturu:

1. Breadcrumbs (Početna > Kalkulatori > Naziv kalkulatora)
2. H1 naslov + kratak opis
3. Kalkulator (interaktivni alat)
4. SEO tekst ispod kalkulatora (objašnjenje, termini, FAQ)

Navbar se prikazuje na svim stranicama uključujući kalkulatore. Nema CTA blokova.

Disclaimer se prikazuje suptilno ispod kalkulatora: "Rezultati su okvirna procena i ne predstavljaju finansijski savet."

Detaljna specifikacija svakog kalkulatora (inputi, formule, outputi, pretpostavke, ograničenja) nalazi se u zasebnim spec dokumentima:

- `inflacija.md` + `inflacija-seo.md`
- `orocena-stednja.md` + `orocena-stednja-seo.md`
- `penzija.md` + `penzija-seo.md`
- `kalkulator-stambenog-kredita.md` + `kalkulator-stambenog-kredita-seo.md`
- `iznajmljivanje-vs-kupovina.md` + `iznajmljivanje-vs-kupovina-seo.md`

---

## Data: bankarske ponude

Kalkulator oročene štednje koristi `banke-ponude.json` kao izvor podataka.

Struktura: svaka ponuda ima 4 polja (banka, valuta, period, eks). Periodi su standardizovani na 3, 6, 12, 25 meseci. Gde EKS je `null`, banka nema ponudu za taj period i kalkulator to ne prikazuje.

Polje `lastUpdated` na vrhu fajla služi za prikaz datuma poslednjeg ažuriranja korisniku.

Ažuriranje: otvoriti fajl, promeniti EKS vrednosti, ažurirati datum.

---

## Blog tekstovi: raspodela po hubovima

### Investiranje (9 tekstova)

Na nivou hub-a:
- kako-poceti-investirati

ETF:
- sta-je-vwce
- sta-su-investicioni-fondovi
- domaci-fondovi-vs-ibkr
- stednja-u-banci-vs-investicioni-fondovi

Bitcoin:
- sta-je-bitcoin
- kako-kupiti-bitcoin
- da-li-je-kasno-bitcoin
- sberbank-bitcoin-u-banci

Štednja u banci:
- orocena-stednja-u-srbiji

### Inflacija i penzije (6 tekstova)

- sta-je-inflacija
- stvarna-inflacija-srbija
- kako-zastititi-novac-od-inflacije
- kako-se-racuna-penzija-u-srbiji
- koliko-novca-za-penziju
- treci-stub

### Nekretnine (5 tekstova)

- isplativost-nekretnina
- nekretnine-vs-etf
- prinos-izdavanje-stana
- stan-ili-kirija
- stan-na-kredit-investicija

### Porezi i troškovi (3 teksta)

- progresivno-oporezivanje-srbija
- koliko-ostaje-od-plate
- dina-kartica-visa-mastercard

---

## Design system

Status: nije definisan. Biće kreiran kao zasebni `design.md` fajl.

---

## Pravila za sadržaj

- Nikad ne koristiti em dash (—). Koristiti dvotačku (:) ili restruktuirati rečenicu.
- Nikad ne koristiti termine vezane za kockanje ("kockali," "kockanje," "kocka"). Koristiti neutralne termine: "špekulisali," "rizikovali," "pogrešno upravljali novcem."
- Disclaimer "Sadržaj je edukativnog karaktera i ne predstavlja finansijski savet." dodavati suptilno tamo gde je potrebno: ispod kalkulatora i na dnu vesti u Finansijskoj hronici. Ne dodavati kao uvod u blog tekstove.
- Prevremeni raskid oročene štednje u Srbiji rezultuje nulom kamate, ne penalima. Nikad ne koristiti reč "penali" u tom kontekstu.
- Bitcoin i investicione opcije uvek predstavljati neutralno, bez usmeravanja ka bilo kom izboru.
- Valuta za kalkulatore: EUR (osim penzijskog koji je u RSD, i inflacijskog koji podržava oba).
