# Buxheti Im – udhëzime për ndryshime

- Aplikacioni është një faqe e vetme: `index.html` (HTML + CSS + JS), plus `sw.js`, `manifest.webmanifest`, ikonat.
- Publikohet me GitHub Pages nga dega `main`: https://albdr00.github.io/Buxheti-im/
- **Në çdo ndryshim të `index.html`:** vendos të njëjtën vlerë të re (YYYYMMDDHHMM) te `version.txt` dhe te `const APP_VER` në `index.html`. Aplikacioni e krahason këtë dhe rifreskohet vetë te përdoruesit.
- Të dhënat e përdoruesve ruhen në `localStorage` me çelësin `kumbara`. Mos e ndrysho çelësin; për ndryshime të strukturës shto migrim te `migrate()`.
- Gjuha e aplikacionit: shqip. Përdoruesit e rinj fillojnë nga zero (pa të dhëna shembull).

## Versioni i provës (beta) dhe klientët me veçori të veta
- `beta/` = versioni i provës (https://albdr00.github.io/Buxheti-im/beta/), me të njëjtat të dhëna (e njëjta origjinë).
- Ndryshimet e reja shkojnë **së pari te beta**: puno në skedarët e rrënjës, pastaj `tools/beta.sh` dhe kthe rrënjën si ishte (git checkout) – ose puno drejt e te `beta/`. Rrit `version.txt` dhe `APP_VER` edhe te `beta/`.
- Kur Albani e miraton: `tools/promote.sh` (kopjon beta → rrënjë dhe rrit versionin te të dyja).
- Gabimet urgjente që prekin të gjithë mund të shkojnë drejt e në rrënjë (dhe te beta).
- Veçoritë për klient të caktuar: `CUSTOM` në `index.html` (çelësi NUI) + `feat("emri")` në kod; kod krejt i veçantë: `custom/<çelësi>.js`.
