# Polish Predators – strona klubu

Strona klubu **Polish Predators** z gry Trophy Hunter, po polsku, angielsku i hiszpańsku. Czysty HTML, CSS i JS ze ścieżkami względnymi, więc działa na GitHub Pages i w osadzeniu (iframe) w Google Sites.

## Struktura

- `_src/pl/*.html`, `_src/en/*.html` i `_src/es/*.html` – treść stron (to edytujesz).
- `build.py` – składa strony we wspólny układ: nagłówek, menu, przełącznik PL/EN/ES, stopka z Discordem.
- `*.html` (polski), `en/*.html` (angielski) i `es/*.html` (hiszpański) – gotowe strony, generowane przez `build.py`. Nie edytuj ich ręcznie.
- `assets/` – style, skrypt, logo i zrzut ekranu wyścigu.

## Edycja

1. Zmień treść w `_src/pl/<strona>.html` i odpowiedniki w `_src/en/` i `_src/es/`.
2. Uruchom `python build.py`.

W treści `{{DISCORD}}` zamienia się w link zaproszenia na Discorda (ustawiony w `build.py`), a `{{ROOT}}` w ścieżkę do katalogu głównego.
Fragmenty oznaczone na stronie jako **do potwierdzenia** / **to confirm** są wywnioskowane i trzeba je sprawdzić.

### Co nowego

Po każdej zmianie zasad dopisz na górze `_src/<język>/zmiany.html` panel z datą i listą zmian. Data „Ostatnia zmiana” na stronie głównej i w zasadach klubu bierze się z pierwszego nagłówka tego pliku.

### Kody z Discorda

`.github/workflows/kody.yml` co 15 minut uruchamia `tools/pobierz_kody.py`: bot czyta kanał z kodami i zapisuje same kody (bez nicków i treści wpisów) do `kody.json` na gałęzi `kody-dane`. Strona `kody.html` czyta ten plik przez `assets/js/kody.js`, więc nowe kody nie wymagają przebudowy strony. Usunięcie wpisu na Discordzie usuwa kod ze strony.

Ustawienia repozytorium (Settings → Secrets and variables → Actions): sekret `DISCORD_BOT_TOKEN` i zmienna `DISCORD_CHANNEL_ID`. Dopóki nie ma zmiennej, zadanie się nie uruchamia. Tokena nigdy nie wpisuj do plików.

Dozwolone domeny linków są w `ALLOWED_DOMAINS` w `tools/pobierz_kody.py` i w `assets/js/kody.js`. Test: `python tools/test_kody.py`.

## Język

Polskie strony same przenoszą gościa na wersję hiszpańską lub angielską, jeśli w ustawieniach przeglądarki nie ma polskiego. Wybór z przełącznika PL/EN/ES jest zapamiętywany (localStorage), a link `?lang=pl` zawsze wymusza polski.
