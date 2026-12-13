#!/usr/bin/env node
// Upravljanje tajnim kodovima za profile članova.
//
//   npm run clan -- novi "Ime Prezime"      dodaj člana i generiraj mu kod
//   npm run clan -- novi-kod "Ime Prezime"  novi kod (stari link prestaje raditi)
//   npm run clan -- makni "Ime Prezime"     makni profil
//   npm run clan -- popis                   ispiši sve linkove za slanje članovima
//
// Ime mora biti napisano točno kao u trackeru lige (kartica Players).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomInt } from 'node:crypto';

// Stvarni članovi su u podaci/clanovi.csv. Za izmišljene primjere: PRIMJER=1 npm run clan -- ...
const DATOTEKA = process.env.PRIMJER ? 'podaci/primjer/clanovi.csv' : 'podaci/clanovi.csv';
const ADRESA = 'https://crokinole.hr/clan/';
// Bez znakova koji se lako pobrkaju (0/o, 1/l). 32^12 ≈ 10^18 mogućih kodova.
const ZNAKOVI = 'abcdefghijkmnpqrstuvwxyz23456789';

const noviKod = () => Array.from({ length: 12 }, () => ZNAKOVI[randomInt(ZNAKOVI.length)]).join('');

function ucitaj() {
  if (!existsSync(DATOTEKA)) return [];
  return readFileSync(DATOTEKA, 'utf8').trim().split(/\r?\n/).slice(1).filter(Boolean).map((red) => {
    const i = red.lastIndexOf(',');
    return { ime: red.slice(0, i).replace(/^"|"$/g, ''), kod: red.slice(i + 1).trim() };
  });
}
function spremi(clanovi) {
  clanovi.sort((a, b) => a.ime.localeCompare(b.ime, 'hr'));
  writeFileSync(DATOTEKA, 'ime,kod\n' + clanovi.map((c) => `"${c.ime}",${c.kod}`).join('\n') + '\n');
}

const [naredba, ime] = process.argv.slice(2);
const clanovi = ucitaj();
const nadji = () => {
  const c = clanovi.find((x) => x.ime === ime);
  if (!c) { console.error(`Nema člana "${ime}" u ${DATOTEKA}.`); process.exit(1); }
  return c;
};

switch (naredba) {
  case 'novi': {
    if (!ime) { console.error('Upiši ime: npm run clan -- novi "Ime Prezime"'); process.exit(1); }
    if (clanovi.some((x) => x.ime === ime)) { console.error(`"${ime}" već postoji.`); process.exit(1); }
    const c = { ime, kod: noviKod() };
    spremi([...clanovi, c]);
    console.log(`${c.ime}: ${ADRESA}${c.kod}/`);
    break;
  }
  case 'novi-kod': {
    const c = nadji(); c.kod = noviKod(); spremi(clanovi);
    console.log(`${c.ime}: ${ADRESA}${c.kod}/  (stari link više ne radi)`);
    break;
  }
  case 'makni': {
    nadji(); spremi(clanovi.filter((x) => x.ime !== ime));
    console.log(`Profil za "${ime}" je maknut.`);
    break;
  }
  case 'popis':
    for (const c of clanovi) console.log(`${c.ime}: ${ADRESA}${c.kod}/`);
    break;
  default:
    console.log(readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 9).join('\n').replace(/^\/\/ ?/gm, ''));
}
