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

## Przegląd 14.12
- Zrobione 15.12: cała strona w lokalnym foncie Inter (`fonts/`), usunięte nieużywane fonty i obrazy PNG. Sprawdzone w przeglądarce: 1280, 768, 375 px, bez przewijania poziomego i błędów konsoli.
- Zrobione 15.12: nagłówki mobile, strzałki jako SVG, poprawki tekstów, meta description, Open Graph, favicon, `robots.txt`, `<noscript>`, stopka poza `<main>`. Po wdrożeniu dodać: canonical, og:url, og:image (adresy bezwzględne), sitemap.
- Formularz uproszczony: krok 2 tylko opis (+ pole `purpose`: „do czego komputer” albo „branża/cel strony”), bez cen/budżetów/terminów. Pola: service, purpose, message, name, email. 
- Test 15.12 (320–1920 px, poziomo 844×390): bez przewijania poziomego i ucięć; SEO/HTML: 1×h1, alt, id, kotwice, zasoby bez błędów. Zostaje: hero.webp 299 px rozciągnięte do 350 px, canonical/og:url/sitemap po wdrożeniu. Social w stopce podlinkowane (GitHub, LinkedIn, Facebook) 15.12.
- Git: commity `e9f8d13` (wyjściowy), `b4678e0` (Inter), kolejny z poprawkami.
- Do poprawy: etykiety formularza 769–890px; pole opisu 72px na telefonie; „Współpraca” i typy stron niespójne z ofertą; logo/zdjęcie za małe na retinę; martwe grafiki i zdublowany CSS.

## Następny krok
Decyzja (15.12): hosting GitHub Pages (statyczny), formularz przez Formspree (`FORM_ENDPOINT` w `contact-form.js`, odbiorca rafal_walasek@interia.pl). Wysyłka podpięta i przetestowana z atrapą fetch; prawdziwy test wysyłki zrobiony 15.12 (wiadomość dotarła). Dalej: polityka prywatności (Formspree jako odbiorca danych), adres strony, wdrożenie.

## Potrzebne od Rafała
Hosting, adresy GitHub/LinkedIn/Facebook, e-mail odbiorczy, dane administratora, potwierdzenie cen.

## Zasady
Plan przed zmianami; zmiany tylko za zgodą. Przed pierwszą zmianą: `git init` lub kopia.
