"""Pobiera kody z kanału na Discordzie i jego wątków i zapisuje je do pliku JSON.

Uruchamia go .github/workflows/kody.yml. Potrzebuje zmiennych środowiskowych
DISCORD_BOT_TOKEN i DISCORD_CHANNEL_ID (sam identyfikator, "serwer/kanał" albo link do kanału).
    python tools/pobierz_kody.py kody.json

Kod bierzemy z linku do gry (deep_link_gift_code=) albo z tekstu, jeśli ktoś wpisał sam kod.
Strona jest publiczna, więc z wpisu zostaje wyłącznie kod i data. Nicki, treść i inne linki
nie trafiają do pliku.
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

GAME_HOSTS = ("trophyhunter.tensquaregames.com", "trophyhunter.onelink.me")
# Rodzaj wątku rozpoznajemy po nazwie; kolejność to kolejność sekcji na stronie.
KINDS = (("daily", r"codzien|dzienn|daily"), ("weekly", r"tygod|weekly"), ("active", r"aktywn|active"))
MAX_PER_GROUP = 10
CHANNEL_MAX_AGE = dt.timedelta(days=7)  # wpisy poza wątkami
POSTS = (0, 19)  # zwykłe wiadomości i odpowiedzi

URL = re.compile(r"https://[^\s<>()\[\]\"'`|*]+", re.I)
CODE = re.compile(r"[A-Za-z0-9_-]{3,32}")
LABELLED = re.compile(r"\b(?:kod|code|c[oó]digo)\s*[:=]\s*([A-Za-z0-9]{4,32})(?!\w)", re.I)
# Jednowyrazowe odpowiedzi, które nie są kodami (bez polskich znaków, bo słowa z nimi i tak odpadają).
NOT_CODES = set("""kod kody nowy nowe super dzieki dziekuje dziekuja dzis dzisiaj jutro wczoraj dziala dzialaja niedziala
spoko okej okay brawo ekstra swietnie hejka czesc witam siema wygasl nieaktualne nieaktualny dobre dobra fajnie
code codes thanks thank thankyou works working expired nice cool great hello today daily weekly active
gracias codigo bueno genial hola funciona everyone here test""".split())


def find_typed_codes(text, any_word):
    """Kody wpisane bez linku: sam kod w linii, "kod: XYZ" albo losowy ciąg typu w6c32hw2y3.
    any_word: przyjmij też zwykłe słowo małymi literami (w wątkach z kodami bywa np. "sparkle")."""
    text = re.sub(r"https?://\S+", " ", text)
    text = re.sub(r"<[^>\n]*>|:\w+:|@\S+", " ", text)  # wzmianki, emoji
    text = re.sub(r"[*`|~]", "", text)  # formatowanie
    codes = []
    for line in text.splitlines():
        words = line.split()
        if len(words) == 1 and re.fullmatch(r"[A-Za-z0-9]{4,32}[.!]?", words[0]):
            word = words[0].rstrip(".!")
            if not word.isdigit() and (any_word or word.isupper() or any(c.isdigit() for c in word)):
                codes.append(word)
            continue
        codes += LABELLED.findall(line)
        codes += [w for w in re.findall(r"(?<!\w)[a-z0-9]{8,32}(?!\w)", line)
                  if len(re.findall(r"\d+", w)) > 1 and re.search(r"[a-z]", w)]
    return [c for c in codes if c.lower() not in NOT_CODES and not c.isdigit()]


def find_codes(text):
    codes = []
    for url in URL.findall(text):
        try:
            parts = urllib.parse.urlsplit(url)
            host = parts.hostname
        except ValueError:
            continue
        if host in GAME_HOSTS:
            for value in urllib.parse.parse_qs(parts.query).get("deep_link_gift_code", []):
                value = value.rstrip(".,;:!?")
                if CODE.fullmatch(value):
                    codes.append(value)
    return codes


def entries_from(messages, seen, any_word=False):
    """Kody od najnowszego. Powtórzony kod zostaje z datą pierwszego wpisu i w pierwszej sekcji."""
    entries = []
    for msg in sorted(messages, key=lambda m: m["timestamp"]):
        if msg.get("type", 0) not in POSTS:
            continue
        texts = [msg.get("content")] + [s.get("message", {}).get("content") for s in msg.get("message_snapshots", [])]
        text = "\n".join(t or "" for t in texts)
        for code in find_codes(text) + find_typed_codes(text, any_word):
            if code.lower() not in seen:
                seen.add(code.lower())
                entries.append({"code": code, "date": msg["timestamp"]})
    return entries[::-1][:MAX_PER_GROUP]


def pick_threads(threads):
    """Najnowszy wątek każdego rodzaju, także zarchiwizowany (Discord sam archiwizuje ciche wątki),
    a po nich pozostałe aktywne wątki."""
    chosen, rest = {}, []
    for t in sorted(threads, key=lambda t: int(t["id"]), reverse=True):
        kind = next((k for k, pattern in KINDS if re.search(pattern, t["name"], re.I)), None)
        if kind:
            chosen.setdefault(kind, t)
        elif not t.get("thread_metadata", {}).get("archived"):
            rest.append((None, t))
    return [(k, chosen[k]) for k, _ in KINDS if k in chosen] + rest


def build_groups(threads, channel_messages, now):
    """threads: lista (rodzaj, nazwa, wiadomości)."""
    seen, groups = set(), []
    recent = [m for m in channel_messages if now - dt.datetime.fromisoformat(m["timestamp"]) <= CHANNEL_MAX_AGE]
    for kind, name, messages in [*threads, ("other", "", recent)]:
        entries = entries_from(messages, seen, any_word=kind in dict(KINDS))
        if entries:
            groups.append({"kind": kind, "entries": entries} if kind else {"name": name, "entries": entries})
    return groups


def parse_channel_id(value):
    ids = re.findall(r"\d{15,}", value)
    if not ids:
        sys.exit("DISCORD_CHANNEL_ID nie zawiera identyfikatora kanału.")
    return ids[1] if len(ids) > 1 else ids[0]


def get(path):
    req = urllib.request.Request("https://discord.com/api/v10" + path, headers={
        "Authorization": "Bot " + os.environ["DISCORD_BOT_TOKEN"].strip(),
        "User-Agent": "DiscordBot (https://github.com, 1.0)",
    })
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        hint = {401: "zły token bota", 403: "bot nie ma dostępu do kanału", 404: "nie ma takiego kanału"}.get(e.code, "")
        sys.exit(f"Discord odpowiedział {e.code} {hint}")


def main():
    channel = parse_channel_id(os.environ["DISCORD_CHANNEL_ID"])
    guild = get(f"/channels/{channel}")["guild_id"]
    threads = [t for t in get(f"/guilds/{guild}/threads/active")["threads"] if t.get("parent_id") == channel]
    threads += get(f"/channels/{channel}/threads/archived/public?limit=100")["threads"]
    channel_messages = get(f"/channels/{channel}/messages?limit=100")
    loaded = [(kind, t["name"], get(f"/channels/{t['id']}/messages?limit=100")) for kind, t in pick_threads(threads)]

    posts = [m for ms in (channel_messages, *(ms for _, _, ms in loaded)) for m in ms if m.get("type", 0) in POSTS]
    if posts and not any(m.get("content") for m in posts):
        sys.exit("Wpisy przychodzą puste: włącz Message Content Intent w ustawieniach bota.")

    groups = build_groups(loaded, channel_messages, dt.datetime.now(dt.timezone.utc))
    pathlib.Path(sys.argv[1]).write_text(
        json.dumps({"groups": groups}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"sekcji: {len(groups)}, kodów: {sum(len(g['entries']) for g in groups)}")


if __name__ == "__main__":
    main()
