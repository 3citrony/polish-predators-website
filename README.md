# Polish Predators – strona klubu

Strona klubu **Polish Predators** z gry Trophy Hunter, po polsku i po angielsku. Czysty HTML, CSS i JS ze ścieżkami względnymi, więc działa na GitHub Pages i w osadzeniu (iframe) w Google Sites.

## Struktura

- `_src/pl/*.html` i `_src/en/*.html` – treść stron (to edytujesz).
- `build.py` – składa strony we wspólny układ: nagłówek, menu, przełącznik PL/EN, stopka z Discordem.
- `*.html` (polski) i `en/*.html` (angielski) – gotowe strony, generowane przez `build.py`. Nie edytuj ich ręcznie.
- `assets/` – style, skrypt, logo i zrzut ekranu wyścigu.

## Edycja

1. Zmień treść w `_src/pl/<strona>.html` i odpowiednik w `_src/en/`.
2. Uruchom `python build.py`.

W treści `{{DISCORD}}` zamienia się w link zaproszenia na Discorda (ustawiony w `build.py`), a `{{ROOT}}` w ścieżkę do katalogu głównego.
Fragmenty oznaczone na stronie jako **do potwierdzenia** / **to confirm** są wywnioskowane i trzeba je sprawdzić.

## Język

Polskie strony same przenoszą gościa na wersję angielską, jeśli w ustawieniach przeglądarki nie ma polskiego. Wybór z przełącznika PL/EN jest zapamiętywany (localStorage), a link `?lang=pl` zawsze wymusza polski.
