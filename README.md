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

`.github/workflows/kody.yml` co 10 minut (GitHub bywa spóźniony) uruchamia `tools/pobierz_kody.py`: bot czyta kanał z kodami i jego wątki i zapisuje same kody z datami do `kody.json` na gałęzi `kody-dane`. Strona `kody.html` czyta ten plik przez `assets/js/kody.js`, więc nowe kody nie wymagają przebudowy strony. Usunięcie wpisu na Discordzie usuwa kod ze strony.

- Kod pochodzi z linku do gry (`deep_link_gift_code=`) albo z tekstu, gdy ktoś wpisał sam kod; link na stronie budujemy wtedy z kodu. Nicki, treść wpisów i inne linki są pomijane. Słowa mylone z kodami dopisz do `NOT_CODES`.
- Sekcje odpowiadają wątkom. Rodzaj (codzienne, cotygodniowe, aktywne) rozpoznajemy po nazwie wątku (`KINDS`) i bierzemy najnowszy wątek danego rodzaju. Inny aktywny wątek z kodami dostaje sekcję pod własną nazwą.
- Ustawienia repozytorium (Settings → Secrets and variables → Actions): sekret `DISCORD_BOT_TOKEN` i zmienna `DISCORD_CHANNEL_ID`. Tokena nigdy nie wpisuj do plików. Bot musi mieć włączone Message Content Intent.
- Test: `python tools/test_kody.py`.

## Język

Polskie strony same przenoszą gościa na wersję hiszpańską lub angielską, jeśli w ustawieniach przeglądarki nie ma polskiego. Wybór z przełącznika PL/EN/ES jest zapamiętywany (localStorage), a link `?lang=pl` zawsze wymusza polski.
