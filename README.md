# crokinole.hr

Web stranica udruge **Crokinole Hrvatska**. Izrađena u [Astru](https://astro.build) kao statična stranica: nema baze ni administracije na serveru, samo HTML, CSS i slike.

## Pokretanje na računalu

Potreban je Node.js 22 ili noviji.

```bash
npm install      # jednom, instalira alate
npm run dev      # lokalni pregled na http://localhost:4321
npm run build    # gotova stranica u mapi dist/
```

## Gdje je što

| Što | Gdje |
|---|---|
| Vijesti | `src/content/vijesti/` — svaka vijest je jedna `.md` datoteka |
| Kalendar događanja | `src/data/kalendar.ts` |
| Podaci o udruzi (e-mail, OIB, adresa) i izbornik | `src/data/site.ts` |
| Stranice | `src/pages/` |
| Zajednički izgled (zaglavlje, podnožje) | `src/layouts/Base.astro` |
| Boje, fontovi, razmaci (vidi DESIGN.md) | `src/styles/global.css` |
| Logotipi, šahovnica, fontovi | `public/img/`, `public/fonts/` |

## Kako dodati vijest

U `src/content/vijesti/` napravi novu datoteku, npr. `2027-01-12-prvo-kolo.md`:

```markdown
---
naslov: Prvo kolo je iza nas
datum: 2027-01-12
sazetak: Jedna rečenica koja se prikazuje na naslovnici i u popisu vijesti.
---

Tekst vijesti. **Podebljano**, [poveznica](/liga/), popisi s crticom...
```

Dok vijest nije spremna, dodaj `skica: true` i neće se objaviti.

## Izgled

Sustav dizajna weba (boje, fontovi, razmaci, pravila) opisan je u [DESIGN.md](DESIGN.md) i izrađen po pravilima [Impeccable](https://impeccable.style).
Web namjerno ne slijedi tiskani identitet (Inter, krem podloga); zajednički je samo logotip, koji se ne mijenja: uvijek koristi gotove datoteke iz `public/img/`.

## Objava

Objava na Hetzner bit će dodana kad se zakupi domena crokinole.hr.

## Profili članova

Svaki član ima profil s imenom i statistikom lige na adresi `crokinole.hr/clan/<tajni-kod>/`.
Profil nije povezan nigdje na stranici, nije u popisima ni u karti stranice, a tražilicama je zabranjeno indeksiranje
(`noindex`) i adresa se ne šalje drugim stranicama (`no-referrer`). Vidi ga samo onaj tko ima link.

> **Važno:** stvarni podaci članova (`podaci/clanovi.csv`, `podaci/liga-2027/`) smiju se dodati u repozitorij
> tek kad je repozitorij **privatan**. U javnom repozitoriju svatko bi mogao pročitati sve kodove.

**Podaci**

| Datoteka | Odakle |
|---|---|
| `podaci/clanovi.csv` | popis članova i njihovih kodova (vodi ga skripta ispod) |
| `podaci/liga-2027/player-stats.csv` | tracker lige → kartica *Player stats* → Datoteka → Preuzmi → CSV |
| `podaci/liga-2027/night-results.csv` | tracker lige → kartica *Night results* → Datoteka → Preuzmi → CSV |

Dok tih datoteka nema, stranica koristi izmišljene primjere iz `podaci/primjer/`.

**Kodovi**

```bash
npm run clan -- novi "Ime Prezime"      # novi član + kod (ime točno kao u trackeru)
npm run clan -- novi-kod "Ime Prezime"  # ako je link procurio: novi kod, stari prestaje raditi
npm run clan -- makni "Ime Prezime"     # brisanje profila
npm run clan -- popis                   # svi linkovi za slanje članovima
```

Kod objave na server treba uključiti i zaglavlje `X-Robots-Tag: noindex` za `/clan/` i isključiti popis direktorija.
