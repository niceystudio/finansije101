## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Blog asset workflow

Blog images live in `Content/assets`. That folder is the source of truth and is committed to Git.

Build and dev automatically sync `Content/assets` into `public/assets`, which is the runtime copy served by the app.

When adding a new blog image:

1. Add the file to `Content/assets`.
2. Reference it from the markdown article.
3. Run `git status` and confirm the image appears as a tracked change.
4. Run `npm run build` before pushing.

The `validate:assets` step runs before build/dev/start and fails fast if any blog post references an `/assets/...` image that does not exist in `Content/assets`.

## Analitika (Umami)

Sajt koristi dva alata paralelno: postojeći Google Analytics 4 tag i **Umami**, open source
alternativu (MIT licenca). Umami ne koristi kolačiće i ne čuva lične podatke, pa nije potreban
banner za pristanak, a tracker skripta je oko 2 KB.

### Podešavanje

Analitika se aktivira isključivo preko dve env varijable. Ako bilo koja nedostaje, tracker se
uopšte ne renderuje: lokalni razvoj i preview build-ovi zato ne zagađuju statistiku.

```
NEXT_PUBLIC_UMAMI_SRC=https://analitika.finansije101.rs/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=<ID iz Umami panela>
```

Pogledati `.env.example`. U produkciji se varijable postavljaju u podešavanjima hostinga
(na Vercel-u: Project Settings → Environment Variables).

### Postavljanje Umami instance

1. Fork-ovati [umami-software/umami](https://github.com/umami-software/umami) i deploy-ovati na Vercel.
2. Napraviti besplatnu Postgres bazu (Neon ili Supabase) i njen connection string uneti kao
   `DATABASE_URL` u Vercel projektu Umami-ja.
3. Prijaviti se na Umami panel (podrazumevano `admin` / `umami`) i **odmah promeniti lozinku**.
4. Dodati sajt pod Settings → Websites, prekopirati Website ID.
5. Uneti `NEXT_PUBLIC_UMAMI_SRC` i `NEXT_PUBLIC_UMAMI_WEBSITE_ID` u ovaj projekat i redeploy-ovati.

Alternativa bez hostinga je Umami Cloud, koji ima besplatan nivo: tada je `NEXT_PUBLIC_UMAMI_SRC`
`https://cloud.umami.is/script.js`.

### Šta se prati

Posete i referale Umami beleži automatski. Pored toga, kalkulatori šalju custom događaje.
Kalkulatori nemaju dugme "Izračunaj" (rezultat se osvežava na svaku promenu unosa), pa se
korišćenje meri preko tri događaja iz `components/calculators/useCalculatorTracking.ts`:

| Događaj | Kada se šalje | Čemu služi |
| --- | --- | --- |
| `kalkulator_start` | jednom, na prvu izmenu bilo kog unosa | koliki deo posetilaca zaista koristi kalkulator, a ne samo otvori stranicu |
| `kalkulator_rezultat` | 2,5 s pošto se unosi umire, najviše 8 puta po otvaranju | tipične vrednosti koje korisnici unose i rezultat koji dobijaju |
| `kalkulator_akcija` | na pojedinačne klikove (napredne opcije, promena horizonta, plan otplate) | koje dodatne opcije se stvarno koriste |

Svaki događaj nosi polje `kalkulator` sa identifikatorom (`penzija`, `stambeni-kredit`,
`inflacija`, `investiranje`, `orocena-stednja`, `iznajmljivanje-vs-kupovina`), pa se u Umami-ju
mogu filtrirati po kalkulatoru.

Za nove custom događaje koristiti `track()` iz `lib/analytics.ts`. Funkcija je bezbedna i tiha:
ako Umami nije učitan (blokator reklama, env varijable nisu podešene), poziv se ignoriše.
