/**
 * Modul 1: porez na zaradu, trenutni i hipotetički scenario.
 *
 * Trenutni scenario prati važeći zakon: 10% na (bruto 1 minus neoporezivi
 * iznos) mesečno, plus godišnji porez na dohodak za visoke prihode.
 * Hipotetički scenario: neoporezivi deo = 35% prosečne zarade (iz programa),
 * progresivni razredi na mesečnu osnovicu (podesivi, ilustrativni) i bez
 * godišnjeg poreza (iz programa).
 *
 * Doprinosi (PIO, zdravstvo, nezaposlenost) se računaju samo da bi se dobio
 * neto i dohodak za godišnji porez. Nisu deo poređenja poreza.
 */
import { primeniBp, progresivniPorez, uBp, uPare, type Pare, type Razred, type RazredObracun } from './aritmetika.ts'
import { VAZECE } from './parametri.ts'

export interface UlazZarada {
  /** Mesečna bruto 1 zarada, RSD. */
  bruto: number
  /** Prosečna mesečna bruto zarada u Srbiji, RSD. */
  prosecnaBruto: number
  /** Broj mesečnih isplata godišnje (obično 12). */
  brojIsplata: number
  /** Dodatni godišnji prihodi od rada, posle poreza i doprinosa (npr. ugovori), RSD. */
  dodatniGodisnji: number
  /** Bruto zarada drugog zaposlenog člana domaćinstva (0 = nema). */
  drugiClanBruto: number
  /** Neoporezivi iznos u trenutnom scenariju, RSD mesečno. */
  neoporeziviDanas: number
  /** Neoporezivi deo u hipotetičkom scenariju, % prosečne zarade. */
  neoporeziviPredlogPct: number
  /** Hipotetički razredi (na mesečnu poresku osnovicu). */
  razredi: Razred[]
  /** Za godišnji porez: da li je obveznik mlađi od 40 godina. */
  mladjiOd40: boolean
  /** Za godišnji porez: broj izdržavanih članova porodice. */
  izdrzavani: number
}

export interface GodisnjiPorezObracun {
  dohodak: Pare
  prag: Pare
  umanjenjeMladi: Pare
  licniOdbici: Pare
  oporezivo: Pare
  porez: Pare
}

export interface ObracunOsobe {
  bruto: Pare
  doprinosi: Pare
  danas: {
    neoporezivi: Pare
    osnovica: Pare
    porezMesecno: Pare
    netoMesecno: Pare
    godisnji: GodisnjiPorezObracun
    porezGodisnje: Pare
  }
  predlog: {
    neoporezivi: Pare
    osnovica: Pare
    porezMesecno: Pare
    poRazredima: RazredObracun[]
    netoMesecno: Pare
    porezGodisnje: Pare
  }
}

export interface ObracunZarada {
  osobe: ObracunOsobe[]
  /** Zbir za domaćinstvo. */
  porezMesecnoDanas: Pare
  porezMesecnoPredlog: Pare
  razlikaMesecno: Pare
  godisnjiPorezDanas: Pare
  porezGodisnjeDanas: Pare
  porezGodisnjePredlog: Pare
  razlikaGodisnje: Pare
  brutoGodisnje: Pare
}

function doprinosiZa(bruto: Pare, prosecna: Pare): Pare {
  const najvisa = prosecna * VAZECE.najvisaOsnovicaDoprinosaPuta
  return primeniBp(Math.min(bruto, najvisa), uBp(VAZECE.doprinosiZaposleni))
}

/**
 * Godišnji porez na dohodak građana (pojednostavljeno, samo prihodi od rada).
 * Dohodak = godišnja zarada umanjena za porez i doprinose + dodatni neto prihodi.
 */
export function godisnjiPorez({
  dohodak,
  prosecnaMesecna,
  mladjiOd40,
  izdrzavani,
}: {
  dohodak: Pare
  prosecnaMesecna: Pare
  mladjiOd40: boolean
  izdrzavani: number
}): GodisnjiPorezObracun {
  const g = VAZECE.godisnji
  const prosekGod = prosecnaMesecna * 12
  const prag = prosekGod * g.pragPuta
  const prazno = { dohodak, prag, umanjenjeMladi: 0, licniOdbici: 0, oporezivo: 0, porez: 0 }
  if (dohodak <= prag) return prazno
  let osnova = dohodak - prag
  const umanjenjeMladi = mladjiOd40 ? Math.min(osnova, prag) : 0
  osnova -= umanjenjeMladi
  const odbiciPuni =
    primeniBp(prosekGod, uBp(g.licniOdbitakObveznik)) +
    primeniBp(prosekGod, uBp(g.licniOdbitakIzdrzavani)) * Math.max(0, Math.round(izdrzavani))
  const licniOdbici = Math.min(odbiciPuni, primeniBp(osnova, uBp(g.odbiciNajvisePct)))
  const oporezivo = Math.max(0, osnova - licniOdbici)
  const granica = prosekGod * g.granicaNizeStopePuta
  const porez =
    primeniBp(Math.min(oporezivo, granica), uBp(g.nizaStopa)) +
    primeniBp(Math.max(0, oporezivo - granica), uBp(g.visaStopa))
  return { dohodak, prag, umanjenjeMladi, licniOdbici, oporezivo, porez }
}

function obracunOsobe(
  brutoRsd: number,
  ulaz: UlazZarada,
  dodatniRsd: number,
  izdrzavani: number,
): ObracunOsobe {
  const bruto = uPare(brutoRsd)
  const prosecna = uPare(ulaz.prosecnaBruto)
  const isplate = Math.max(0, Math.round(ulaz.brojIsplata))
  const doprinosi = doprinosiZa(bruto, prosecna)

  // Trenutni scenario
  const neoDanas = uPare(ulaz.neoporeziviDanas)
  const osnovicaDanas = Math.max(0, bruto - neoDanas)
  const porezDanas = primeniBp(osnovicaDanas, uBp(VAZECE.porezNaZaradeStopa))
  const netoDanas = bruto - doprinosi - porezDanas
  const dohodak = netoDanas * isplate + uPare(dodatniRsd)
  const godisnji = godisnjiPorez({
    dohodak,
    prosecnaMesecna: prosecna,
    mladjiOd40: ulaz.mladjiOd40,
    izdrzavani,
  })

  // Hipotetički scenario
  const neoPredlog = primeniBp(prosecna, uBp(ulaz.neoporeziviPredlogPct))
  const osnovicaPredlog = Math.max(0, bruto - neoPredlog)
  const prog = progresivniPorez(osnovicaPredlog, ulaz.razredi)

  return {
    bruto,
    doprinosi,
    danas: {
      neoporezivi: neoDanas,
      osnovica: osnovicaDanas,
      porezMesecno: porezDanas,
      netoMesecno: netoDanas,
      godisnji,
      porezGodisnje: porezDanas * isplate + godisnji.porez,
    },
    predlog: {
      neoporezivi: neoPredlog,
      osnovica: osnovicaPredlog,
      porezMesecno: prog.ukupno,
      poRazredima: prog.poRazredima,
      netoMesecno: bruto - doprinosi - prog.ukupno,
      porezGodisnje: prog.ukupno * isplate,
    },
  }
}

export function obracunZarade(ulaz: UlazZarada): ObracunZarada {
  const osobe = [obracunOsobe(ulaz.bruto, ulaz, ulaz.dodatniGodisnji, ulaz.izdrzavani)]
  if (ulaz.drugiClanBruto > 0) {
    // Drugi član: bez dodatnih prihoda i izdržavanih (odbitak koristi jedan roditelj).
    osobe.push(obracunOsobe(ulaz.drugiClanBruto, ulaz, 0, 0))
  }
  const isplate = Math.max(0, Math.round(ulaz.brojIsplata))
  const zbir = (f: (o: ObracunOsobe) => Pare) => osobe.reduce((s, o) => s + f(o), 0)
  const porezMesecnoDanas = zbir((o) => o.danas.porezMesecno)
  const porezMesecnoPredlog = zbir((o) => o.predlog.porezMesecno)
  const porezGodisnjeDanas = zbir((o) => o.danas.porezGodisnje)
  const porezGodisnjePredlog = zbir((o) => o.predlog.porezGodisnje)
  return {
    osobe,
    porezMesecnoDanas,
    porezMesecnoPredlog,
    razlikaMesecno: porezMesecnoPredlog - porezMesecnoDanas,
    godisnjiPorezDanas: zbir((o) => o.danas.godisnji.porez),
    porezGodisnjeDanas,
    porezGodisnjePredlog,
    razlikaGodisnje: porezGodisnjePredlog - porezGodisnjeDanas,
    brutoGodisnje: zbir((o) => o.bruto) * isplate,
  }
}

/** Mesečni porez za dati bruto u oba scenarija (za grafikon krive poreza). */
export function krivaPoreza(ulaz: UlazZarada, brutoVrednosti: number[]) {
  return brutoVrednosti.map((b) => {
    const o = obracunOsobe(b, ulaz, 0, 0)
    return { bruto: b, danas: o.danas.porezMesecno, predlog: o.predlog.porezMesecno }
  })
}

export function proveriZaradu(ulaz: UlazZarada): string[] {
  const p: string[] = []
  if (!(ulaz.bruto > 0)) p.push('Unesite mesečnu bruto zaradu veću od nule.')
  if (!(ulaz.prosecnaBruto > 0)) p.push('Unesite prosečnu bruto zaradu u Srbiji.')
  if (!(ulaz.brojIsplata >= 1 && ulaz.brojIsplata <= 14)) p.push('Broj isplata godišnje mora biti od 1 do 14.')
  return p
}
