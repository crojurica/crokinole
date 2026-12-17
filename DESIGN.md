# DESIGN.md: crokinole.hr

Sustav dizajna weba. Izrađen 17. 12. 2026. po pravilima [Impeccable](https://impeccable.style)
(registar: brand / marketing stranica kluba). Logotip je jedini element preuzet iz knjige znaka i ne mijenja se.
Sve vrijednosti žive kao CSS varijable u `src/styles/global.css`. Ništa izvan ovog dokumenta.

## Ideja

Stranica se ponaša kao **list lige na oglasnoj ploči kluba**: krupni uski naslovi kao na sportskom plakatu,
mirna bijela podloga, tamna tinta i jedna crvena za ono što je važno (sljedeće kolo, pobjednik, gumb).
Jedina slika je **sama ploča**, nacrtana odozgo, a drvo ploče je jedino mjesto gdje se pojavljuju boje drva.

## Boje (OKLCH)

Neutralne su blago zatonirane prema toplom tonu drva (chroma 0,003 do 0,012), nikad čista bijela ni crna.
Omjer: 60 % podloga, 30 % tinta i linije, 10 % naglasak.

| Token | Vrijednost | Uloga |
|---|---|---|
| `--paper` | `oklch(0.985 0.003 75)` | podloga stranice |
| `--surface` | `oklch(0.958 0.005 75)` | tablice, istaknuti blokovi |
| `--rule` | `oklch(0.87 0.006 75)` | linije i razdjelnici (nikad tekst) |
| `--ink` | `oklch(0.23 0.012 50)` | tekst i naslovi |
| `--ink-2` | `oklch(0.46 0.012 50)` | sporedni tekst (≥ 6:1 na podlozi) |
| `--accent` | `oklch(0.53 0.17 28)` | crvena šahovnice: gumb, sljedeće, pobjednik, aktivna stranica |
| `--accent-strong` | `oklch(0.46 0.16 28)` | hover naglaska |
| `--night` | `oklch(0.21 0.012 50)` | podnožje |
| `--on-night` / `--on-night-2` | `oklch(0.95 0.004 75)` / `oklch(0.76 0.01 75)` | tekst na podnožju |
| `--wood`, `--wood-line`, `--wood-rim`, `--wood-ditch` | drvo ploče | samo u crtežima ploče |

## Tipografija

- **Naslovi:** Big Shoulders Display 800 (uski, sportski, za plakate i ljestvice). Nikad za tekst.
- **Tekst:** Atkinson Hyperlegible Next 400/700 (čitljivost na mobitelu, jasne brojke).
- Oba fonta su samohostana s `latin` + `latin-ext` (č, ć, đ, š, ž), licenca OFL.
- Ljestvica (omjer ≈ 1,33): `--step-0` 17 px tekst · `--step--1` 14 px sitno · `--step-1` 22 px uvod · `--step-2` 32 px h2 · `--step-3` clamp(44–76 px) h1 · `--step-4` clamp(56–112 px) naslovnica.
- Tekst najviše 68 znakova u retku, prored 1,55. Naslovi prored 0,95–1,05, bez stisnutog razmaka slova.
- Bez nadnaslova (eyebrow), bez teksta velikim slovima s razmakom, bez kurziva u naslovima.

## Razmaci

4-točkasta ljestvica: `--space-3xs` 4 · `2xs` 8 · `xs` 12 · `sm` 16 · `md` 24 · `lg` 32 · `xl` 48 · `2xl` 64 · `3xl` 96.
Odjeljci se odvajaju razmakom i tankom linijom, ne karticama. Ritam je namjerno neujednačen: veliki razmak prije novog odjeljka, mali unutar njega.

## Oblici

- Radijus: `--radius` 4 px (gumbi, polja), `--radius-lg` 8 px (video). Bez sjena.
- Bez kartica u mrežama, bez ugniježđenih kartica, bez bočnih traka u boji, bez numeriranih oznaka odjeljaka.
- Gumb: jedan primarni po ekranu (puna tinta), ostalo su tekstualne poveznice sa strelicom.

## Pokret

- Jedan trenutak: na naslovnici disk klizne prema središtu ploče pri učitavanju. Na pravilima animacija pogotka objašnjava pravilo.
- Samo `transform` i `opacity`, ease-out (`cubic-bezier(0.25, 1, 0.5, 1)`), bez odbijanja. Sve isključeno uz `prefers-reduced-motion`.

## Tekstovi

- Na „ti“, kratko, bez marketinških fraza. Bez crtica umjesto rečenica.
- Terminologija: **kolo** (tjedna liga večer), **krug** (unutar kola), **runda** (unutar igre).
