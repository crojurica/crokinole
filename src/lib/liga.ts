// Čitanje podataka lige za profile članova.
//
// Izvor su CSV izvozi iz Google Sheeta „Liga 2027 – tracker“:
//   podaci/liga-2027/player-stats.csv   (kartica Player stats)
//   podaci/liga-2027/night-results.csv  (kartica Night results)
// i popis članova s tajnim kodovima: podaci/clanovi.csv.
// Dok stvarnih podataka nema, koriste se izmišljeni primjeri iz podaci/primjer/.
import { readFileSync, existsSync } from 'node:fs';

const STVARNO = existsSync('podaci/clanovi.csv');
const MAPA_LIGE = STVARNO ? 'podaci/liga-2027' : 'podaci/primjer';
const CLANOVI = STVARNO ? 'podaci/clanovi.csv' : 'podaci/primjer/clanovi.csv';
export const primjerPodaci = !STVARNO;

function parseCsv(tekst: string): Record<string, string>[] {
  const redovi: string[][] = [];
  let red: string[] = [], polje = '', uNavodnicima = false;
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst[i];
    if (uNavodnicima) {
      if (c === '"' && tekst[i + 1] === '"') { polje += '"'; i++; }
      else if (c === '"') uNavodnicima = false;
      else polje += c;
    } else if (c === '"') uNavodnicima = true;
    else if (c === ',') { red.push(polje); polje = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && tekst[i + 1] === '\n') i++;
      red.push(polje); redovi.push(red); red = []; polje = '';
    } else polje += c;
  }
  if (polje || red.length) { red.push(polje); redovi.push(red); }
  const [zaglavlje, ...podaci] = redovi;
  return podaci
    .filter((r) => r.some((v) => v.trim() !== ''))
    .map((r) => Object.fromEntries(zaglavlje.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const ucitaj = (put: string) => (existsSync(put) ? parseCsv(readFileSync(put, 'utf8')) : []);

// Brojevi iz Google Sheetsa mogu doći kao "3.50", "3,50" ili "25%".
const broj = (v: string | undefined) => {
  if (!v) return 0;
  const n = parseFloat(v.replace('%', '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
// Datum "06.11.2026" ili "2026-11-06" -> "2026-11-06"
const isoDatum = (v: string) => {
  const m = v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : v.slice(0, 10);
};

export type Vecer = {
  broj: number; datum: string; tip: string; format: string;
  mjesto: number; bodoviLige: number; igre: number; pobjede: number; nerijeseno: number; porazi: number;
  bodovi: number; dvadesetice: number; uNajboljih18: boolean;
};

export type Profil = {
  kod: string; ime: string;
  poredak: number | null; brojIgraca: number;
  bodoviLige18: number; bodoviLigeSve: number;
  veceri: number; pobjedeVeceri: number; postolja: number; najboljeMjesto: number | null; prosjecnoMjesto: number | null;
  igre: number; pobjede: number; nerijeseno: number; porazi: number; postotakPobjeda: number;
  bodoviPoIgri: number; dvadesetice: number; dvadeseticePoIgri: number;
  mastersUvjet: boolean; mastersPrag: number;
  paroviVeceri: number; paroviPobjede: number; paroviBodovi: number;
  povijest: Vecer[];
};

export const MASTERS_PRAG = 12;
export const NAJBOLJIH = 18;

export function ucitajProfile(): Profil[] {
  const clanovi = ucitaj(CLANOVI);
  const stats = ucitaj(`${MAPA_LIGE}/player-stats.csv`).filter((r) => r['Player']);
  const rezultati = ucitaj(`${MAPA_LIGE}/night-results.csv`).filter((r) => r['Player'] && r['Night #']);
  const rangirani = stats.filter((r) => broj(r['Nights']) > 0);

  return clanovi
    .filter((c) => /^[a-z0-9]{10,}$/.test(c['kod'] ?? ''))
    .map((c) => {
      const ime = c['ime'];
      const s = stats.find((r) => r['Player'] === ime) ?? {};
      const moje = rezultati
        .filter((r) => r['Player'] === ime)
        .map<Vecer>((r) => ({
          broj: broj(r['Night #']), datum: isoDatum(r['Date']), tip: r['Type'] || 'Singles', format: r['Format'] || '',
          mjesto: broj(r['Place']), bodoviLige: broj(r['League points']), igre: broj(r['Games']),
          pobjede: broj(r['won']), nerijeseno: broj(r['tied']), porazi: broj(r['lost']),
          bodovi: broj(r['Points']), dvadesetice: broj(r['20s']), uNajboljih18: false,
        }))
        .sort((a, b) => a.datum.localeCompare(b.datum));
      // Označi večeri koje ulaze u zbroj 18 najboljih (pojedinačne večeri).
      [...moje.filter((v) => v.tip === 'Singles')]
        .sort((a, b) => b.bodoviLige - a.bodoviLige || a.datum.localeCompare(b.datum))
        .slice(0, NAJBOLJIH)
        .forEach((v) => (v.uNajboljih18 = true));

      const rank = s['rank'] ? broj(s['rank']) : null;
      return {
        kod: c['kod'], ime,
        poredak: rank && broj(s['Nights']) > 0 ? rank : null,
        brojIgraca: rangirani.length,
        bodoviLige18: broj(s['LP (best 18)']), bodoviLigeSve: broj(s['LP (all nights)']),
        veceri: broj(s['Nights']), pobjedeVeceri: broj(s['Night wins']), postolja: broj(s['Podiums']),
        najboljeMjesto: s['Best place'] ? broj(s['Best place']) : null,
        prosjecnoMjesto: s['Avg. place'] ? broj(s['Avg. place']) : null,
        igre: broj(s['Games']), pobjede: broj(s['Won']), nerijeseno: broj(s['Tied']), porazi: broj(s['Lost']),
        postotakPobjeda: broj(s['Win %']),
        bodoviPoIgri: broj(s['Points per game']), dvadesetice: broj(s['20s']), dvadeseticePoIgri: broj(s['20s per game']),
        mastersUvjet: (s['Masters eligible'] ?? '').toLowerCase().startsWith('y'),
        mastersPrag: MASTERS_PRAG,
        paroviVeceri: broj(s['Doubles nights']), paroviPobjede: broj(s['Doubles wins']), paroviBodovi: broj(s['Doubles LP']),
        povijest: moje,
      };
    });
}
