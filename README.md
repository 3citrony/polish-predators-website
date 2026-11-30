# Polish Predators – strona klubu

Strona klubu **Polish Predators** z gry Trophy Hunter. Czysty HTML, CSS i JS ze ścieżkami względnymi, więc działa na GitHub Pages i w osadzeniu (iframe) w Google Sites.

## Struktura

- `index.html` – strona główna z zaproszeniem. Zawiera wspólny nagłówek i stopkę.
- `_src/*.html` – treść podstron (Zasady klubu, Zasady wyścigu, Wyścig FAQ, Tutorial).
- `zasady-klubu.html`, `zasady-wyscigu.html`, `wyscig-faq.html`, `tutorial.html` – gotowe podstrony, generowane przez `build.sh`.
- `assets/` – style, skrypt, logo i zrzut ekranu wyścigu.

## Edycja

1. Zmień treść w `_src/<strona>.html` (albo nagłówek i stopkę w `index.html`).
2. Uruchom `bash build.sh`, żeby przebudować podstrony.

Fragmenty oznaczone na stronie jako **do potwierdzenia** / **do uzupełnienia** są wywnioskowane i trzeba je sprawdzić.
Link do Discorda jest w `index.html` (szukaj `TODO`).
