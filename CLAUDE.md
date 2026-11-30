# Buxheti Im – udhëzime për ndryshime

- Aplikacioni është një faqe e vetme: `index.html` (HTML + CSS + JS), plus `sw.js`, `manifest.webmanifest`, ikonat.
- Publikohet me GitHub Pages nga dega `main`: https://albdr00.github.io/Buxheti-im/
- **Në çdo ndryshim të `index.html`:** vendos të njëjtën vlerë të re (YYYYMMDDHHMM) te `version.txt` dhe te `const APP_VER` në `index.html`. Aplikacioni e krahason këtë dhe rifreskohet vetë te përdoruesit.
- Të dhënat e përdoruesve ruhen në `localStorage` me çelësin `kumbara`. Mos e ndrysho çelësin; për ndryshime të strukturës shto migrim te `migrate()`.
- Gjuha e aplikacionit: shqip. Përdoruesit e rinj fillojnë nga zero (pa të dhëna shembull).
