"""Składa strony z fragmentów w _src/<język>/ we wspólny układ (nagłówek, menu, przełącznik języka, stopka).

Uruchom po każdej zmianie w _src/:   python build.py
Polski trafia do katalogu głównego, angielski do en/.
W treści można używać {{ROOT}} (ścieżka do katalogu głównego) i {{DISCORD}} (link zaproszenia).
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
DISCORD = "https://discord.gg/uZEfC5mZMQ"
DISCORD_TH = "https://discord.gg/qnKT7fbnw"      # oficjalny Discord Trophy Hunter
DISCORD_CODES = "https://discord.gg/jFYhMrJUd"   # kanał daily codes (kody na dzienną skrzynkę)
PAGES = ["index.html", "zasady-klubu.html", "zasady-wyscigu.html", "wyscig-faq.html", "tutorial.html"]

LANGS = {
    "pl": {
        "out": ROOT,
        "root": "",
        "other": "en",
        "other_prefix": "en/",
        "nav": ["Start", "Zasady klubu", "Zasady wyścigu", "Wyścig FAQ", "Tutorial"],
        "menu": "Menu",
        "switch_label": "Język",
        "suffix": " – Polish Predators",
        "desc": "Polish Predators – polski klub w grze Trophy Hunter. Dołącz do watahy!",
        "footer": "Klub fanów gry Trophy Hunter. Strona nie jest powiązana z Ten Square Games.",
        "discord": "Discord klubu",
        "th": "Oficjalny Discord Trophy Hunter",
        "codes": "Kody na dzienną skrzynkę",
    },
    "en": {
        "out": ROOT / "en",
        "root": "../",
        "other": "pl",
        "other_prefix": "../",
        "nav": ["Home", "Club rules", "Race rules", "Race FAQ", "Tutorial"],
        "menu": "Menu",
        "switch_label": "Language",
        "suffix": " – Polish Predators",
        "desc": "Polish Predators – a Polish club in Trophy Hunter. Join the pack!",
        "footer": "A fan club of the game Trophy Hunter. This site is not affiliated with Ten Square Games.",
        "discord": "Club Discord",
        "th": "Official Trophy Hunter Discord",
        "codes": "Daily chest codes",
    },
}

# Tylko na polskich stronach: jeśli gość nie wybrał języka ręcznie i w jego przeglądarce
# nie ma polskiego, przenosimy go na wersję angielską. Wybór z przełącznika jest zapamiętywany.
AUTOLANG = """<script>
(function () {
  var pref = null;
  try { pref = localStorage.getItem("pp-lang"); } catch (e) {}
  if (/[?&]lang=pl/.test(location.search)) return;
  if (!pref) {
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    pref = langs.some(function (l) { return /^pl/i.test(l); }) ? "pl" : "en";
  }
  if (pref === "en") location.replace("en/" + (location.pathname.split("/").pop() || "index.html") + location.hash);
})();
</script>
"""

LAYOUT = """<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="alternate" hreflang="{lang}" href="{page}">
<link rel="alternate" hreflang="{other}" href="{other_href}">
<link rel="icon" href="{root}assets/img/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;700&family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}assets/css/style.css">
{autolang}</head>
<body>
<header class="topbar">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="{root}assets/img/logo.png" alt=""><span>Polish Predators</span></a>
    <nav class="nav" aria-label="{menu}">
{nav}
    </nav>
    <div class="lang" role="group" aria-label="{switch_label}">
      {switch}
    </div>
  </div>
</header>

<main class="wrap">
{content}
</main>

<footer>
  <div class="wrap">
    <p class="footer-links"><a href="{discord_url}" target="_blank" rel="noopener">{discord}</a> · <a href="{th_url}" target="_blank" rel="noopener">{th}</a> · <a href="{codes_url}" target="_blank" rel="noopener">{codes}</a></p>
    <p>© <span id="year">2026</span> Polish Predators · {footer}</p>
  </div>
</footer>
<script src="{root}assets/js/main.js"></script>
</body>
</html>
"""


def build():
    for code, cfg in LANGS.items():
        src_dir = ROOT / "_src" / code
        cfg["out"].mkdir(exist_ok=True)
        for page in PAGES:
            src = src_dir / page
            if not src.exists():
                print(f"brak {src}, pomijam")
                continue
            text = src.read_text(encoding="utf-8")
            m = re.match(r"\s*<!--\s*title:\s*(.*?)\s*-->\s*\n?", text)
            title = m.group(1) if m else "Polish Predators"
            content = text[m.end():] if m else text
            if page != "index.html":
                title += cfg["suffix"]
            content = (content.replace("{{ROOT}}", cfg["root"]).replace("{{DISCORD_TH}}", DISCORD_TH)
                       .replace("{{DISCORD_CODES}}", DISCORD_CODES).replace("{{DISCORD}}", DISCORD).rstrip())
            nav = "\n".join(
                f'      <a href="{p}">{label}</a>' for p, label in zip(PAGES, cfg["nav"])
            )
            other_href = cfg["other_prefix"] + page
            if code == "pl":
                switch = f'<span class="on" aria-current="true">PL</span><a href="{other_href}" hreflang="en" lang="en" data-lang="en">EN</a>'
            else:
                switch = f'<a href="{other_href}?lang=pl" hreflang="pl" lang="pl" data-lang="pl">PL</a><span class="on" aria-current="true">EN</span>'
            html = LAYOUT.format(
                autolang=AUTOLANG if code == "pl" else "",
                lang=code, title=title, desc=cfg["desc"], page=page, other=cfg["other"],
                other_href=other_href, root=cfg["root"], menu=cfg["menu"], nav=nav,
                switch_label=cfg["switch_label"], switch=switch, content=content,
                discord_url=DISCORD, discord=cfg["discord"], th_url=DISCORD_TH, th=cfg["th"],
                codes_url=DISCORD_CODES, codes=cfg["codes"], footer=cfg["footer"],
            )
            out = cfg["out"] / page
            out.write_text(html, encoding="utf-8", newline="\n")
            print(f"zbudowano {out.relative_to(ROOT)}")


if __name__ == "__main__":
    build()
