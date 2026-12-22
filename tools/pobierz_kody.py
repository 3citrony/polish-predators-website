"""Pobiera ostatnie wpisy z kanału z kodami na Discordzie i zapisuje same kody do pliku JSON.

Uruchamia go .github/workflows/kody.yml. Potrzebuje zmiennych środowiskowych
DISCORD_BOT_TOKEN i DISCORD_CHANNEL_ID.   python tools/pobierz_kody.py kody.json

Strona jest publiczna, więc zapisujemy tylko kod, dozwolony link i datę wpisu.
Nicki, treść wiadomości i linki spoza ALLOWED_DOMAINS nigdy nie trafiają do pliku.
"""
import datetime as dt
import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

ALLOWED_DOMAINS = ("tensquaregames.com",)  # razem z subdomenami
MAX_AGE = dt.timedelta(days=14)

# Słowa pisane wielkimi literami, które nie są kodami.
NOT_CODES = set("""KOD KODY KODU KODZIK NOWY NOWE NOWA DZISIAJ DZIS WCZORAJ JUTRO SKRZYNKA SKRZYNIA SKRZYNKE DARMOWY
DARMOWA DARMOWE DZIALA UWAGA DZIEKI DZIEKUJE SUPER BRAWO WAZNE WAZNY ZLOTO CODE CODES DAILY TODAY FREE CHEST GIFT REDEEM
HUNTER THANKS EXPIRED WORKS CODIGO CODIGOS GRACIAS NUEVO GRATIS COFRE RACE ATTACK EVERYONE HTTPS POLISH PREDATORS DISCORD
""".split())

URL = re.compile(r"https?://[^\s<>()\[\]\"'`|*]+", re.I)
CODE = re.compile(r"[A-Za-z0-9]{4,24}")
LABELLED = re.compile(r"\b(?:kod|code|c[oó]digo)\s*[:=]\s*[*_`|]*([A-Za-z0-9]{4,24})\b", re.I)


def allowed_link(url):
    try:
        parts = urllib.parse.urlsplit(url)
        host, port = (parts.hostname or "").lower(), parts.port
    except ValueError:
        return False
    return (parts.scheme.lower() == "https" and not parts.username and port in (None, 443)
            and any(host == d or host.endswith("." + d) for d in ALLOWED_DOMAINS))


def find_links(text):
    urls = (u.rstrip(".,;:!?") for u in URL.findall(text))
    return list(dict.fromkeys(u for u in urls if allowed_link(u)))


def find_codes(text):
    text = URL.sub(" ", text)
    text = re.sub(r"<[^>\n]*>|:\w+:|@\S+", " ", text)  # wzmianki, emoji
    found = []
    for line in text.splitlines():
        found += [t for t in re.findall(r"`+\s*([^`\s]+)\s*`+", line) if CODE.fullmatch(t)]
        found += LABELLED.findall(line)
        words = [w for w in re.split(r"[\W_]+", line) if w]
        shouted = []
        for w in words:
            if not CODE.fullmatch(w) or len(w) < 5 or w.isdigit() or w.upper() in NOT_CODES:
                continue
            if any(c.isdigit() for c in w):
                # REWARD2 albo w6c32hw2y3, ale nie "250zlota" ani nick w środku zdania
                if re.fullmatch(r"\d+([A-Za-z]+|[a-z]\d+)", w):
                    continue
                if w.isupper() or len(words) == 1 or (w.islower() and len(re.findall(r"\d+", w)) > 1):
                    found.append(w)
            elif w.isupper():
                shouted.append(w)
        if len(shouted) == 1:  # kilka takich słów w linii to raczej krzyk niż kod
            found += shouted
    return [c for c in dict.fromkeys(found) if c.upper() not in NOT_CODES and not c.isdigit()]


def message_texts(msg):
    """Treść wpisu, jego osadzeń i wiadomości przekazanej dalej (forward)."""
    parts = [msg] + [s.get("message", {}) for s in msg.get("message_snapshots", [])]
    for part in parts:
        yield part.get("content") or ""
        for embed in part.get("embeds", []):
            if embed.get("type", "rich") == "rich":  # bez podglądów linków
                yield embed.get("title") or ""
                yield embed.get("description") or ""
                for field in embed.get("fields", []):
                    yield f"{field.get('name', '')}: {field.get('value', '')}"


def extract(messages, now):
    """Lista wpisów od najnowszego; powtórzony kod zostaje z datą pierwszego wpisu."""
    entries, seen = [], set()
    for msg in sorted(messages, key=lambda m: m["timestamp"]):
        if msg.get("type", 0) not in (0, 19):  # zwykłe wiadomości i odpowiedzi
            continue
        if now - dt.datetime.fromisoformat(msg["timestamp"]) > MAX_AGE:
            continue
        text = "\n".join(message_texts(msg))
        for kind, values in (("code", find_codes(text)), ("link", find_links(text))):
            for value in values:
                if value not in seen:
                    seen.add(value)
                    entries.append({kind: value, "date": msg["timestamp"]})
    return entries[::-1]


def fetch(token, channel):
    req = urllib.request.Request(
        f"https://discord.com/api/v10/channels/{int(channel)}/messages?limit=100",
        headers={"Authorization": f"Bot {token}", "User-Agent": "DiscordBot (https://github.com, 1.0)"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        hint = {401: "zły token bota", 403: "bot nie widzi kanału", 404: "zły identyfikator kanału"}.get(e.code, "")
        sys.exit(f"Discord odpowiedział {e.code} {hint}")


def main():
    messages = fetch(os.environ["DISCORD_BOT_TOKEN"].strip(), os.environ["DISCORD_CHANNEL_ID"].strip())
    normal = [m for m in messages if m.get("type", 0) in (0, 19)]
    if normal and not any(m.get(k) for m in normal for k in
                          ("content", "embeds", "attachments", "message_snapshots", "sticker_items", "poll")):
        sys.exit("Wpisy przychodzą puste: włącz Message Content Intent w ustawieniach bota.")
    if not messages:
        print("Brak wpisów. Jeśli kanał nie jest pusty, bot nie ma prawa Read Message History.")
    entries = extract(messages, dt.datetime.now(dt.timezone.utc))
    pathlib.Path(sys.argv[1]).write_text(
        json.dumps({"entries": entries}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wpisów: {len(messages)}, kodów i linków: {len(entries)}")


if __name__ == "__main__":
    main()
