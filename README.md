# WalasTech
Strona-portfolio i wizytówka (strony WWW, składanie PC). Cel: wdrożenie w styczniu 2027.

**Stack:** HTML, CSS (`css/`), JS (`js/`), bez frameworka i builda. Brak Gita.
**Wiedza o firmie:** `C:\Users\magic\.claude\second-brain\INDEX.md`

## Stan (14.12.2026)
Zrobione: układ strony, formularz 3-krokowy z walidacją; analiza i plan. Kod po analizie bez zmian.

## Plan
1. Wysyłka formularza (`js/contact-form/contact-form.js`, `handleSubmit`): teraz tylko alert.
2. Polityka prywatności (`documents/`): szkic „nie do publikacji”.
3. Linki social w stopce (`index.html`).
4. SEO: description, Open Graph, favicon, robots.txt, sitemap.xml.
5. Dostępność: stopka poza `<main>`, `<noscript>` z e-mailem.
6. Testy: przeglądarki, telefon.
7. Wdrożenie: domena, HTTPS; bez nieużywanych grafik i README.

## Przegląd 14.12 (kod bez zmian)
- Fonty: akapity, listy, pola w Arial (body); nagłówki i przyciski JetBrains Mono; podtytuły Comic Neue. Do decyzji.
- Mobile: „Kontakt” większy niż „Moja oferta” (`responsive.css`).
- Do poprawy: strzałki ← → ↗ spoza subsetu fontu; etykiety formularza 769–890px; pole opisu 72px na telefonie; „Współpraca” i typy stron niespójne z ofertą; logo/zdjęcie za małe na retinę; martwe grafiki i zdublowany CSS.

## Następny krok
Decyzja (15.12): hosting GitHub Pages (statyczny, bez PHP), więc formularz przez zewnętrzną usługę. Teraz: wybór i konfiguracja usługi, potem poprawki z przeglądu.

## Potrzebne od Rafała
Hosting, adresy GitHub/LinkedIn/Facebook, e-mail odbiorczy, dane administratora, potwierdzenie cen.

## Zasady
Plan przed zmianami; zmiany tylko za zgodą. Przed pierwszą zmianą: `git init` lub kopia.
