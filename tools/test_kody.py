"""python tools/test_kody.py"""
import datetime as dt
import unittest

from pobierz_kody import build_groups, find_codes, find_typed_codes, parse_channel_id, pick_threads

NOW = dt.datetime(2026, 12, 22, 15, tzinfo=dt.timezone.utc)
LINK = "https://trophyhunter.tensquaregames.com/?deep_link_command_type=GiftCode&deep_link_gift_code="


def msg(content="", day=22, **extra):
    return {"type": 0, "timestamp": f"2026-12-{day:02}T12:00:00.000000+00:00", "content": content,
            "author": {"username": "TajnyNick99"}, **extra}


def thread(id, name, archived=False):
    return {"id": str(id), "name": name, "thread_metadata": {"archived": archived}}


class Codes(unittest.TestCase):
    def test_codes(self):
        self.assertEqual(find_codes(f"Mid-week hunt! 🎒\n\n🔗 {LINK}21bry6dj10\n\n⏳ 24h only."), ["21bry6dj10"])
        self.assertEqual(find_codes(f"<{LINK}skulls> i [klik]({LINK}wallet)."), ["skulls", "wallet"])
        self.assertEqual(find_codes("https://trophyhunter.onelink.me/stAY/dailysocial?deep_link_command_type=GiftCode"
                                    "&deep_link_gift_code=throne"), ["throne"])

    def test_not_codes(self):
        q = "?deep_link_gift_code=abc123"
        for text in ("dzięki Krzys1987", "THRONE", "https://evil.example/" + q, "https://[bad" + q,
                     "https://trophyhunter.tensquaregames.com.evil.io/" + q,
                     "https://trophyhunter.tensquaregames.com@evil.io/" + q,
                     LINK + "%3Cscript%3E", LINK, "https://www.mrguider.org/codes/trophy-hunter-codes/"):
            self.assertEqual(find_codes(text), [], text)

    def test_typed(self):
        for text, want in {"THRONE": ["THRONE"], "`w6c32hw2y3`": ["w6c32hw2y3"], "**CHOPPER2**!": ["CHOPPER2"],
                           "dzisiaj w6c32hw2y3 łapcie": ["w6c32hw2y3"], "Kod: Reward": ["Reward"],
                           "nowe:\nCOSMIC\nOUTLAW": ["COSMIC", "OUTLAW"], "sparkle": []}.items():
            self.assertEqual(find_typed_codes(text, False), want, text)
        self.assertEqual(find_typed_codes("sparkle", True), ["sparkle"])
        for text in ("dzięki", "Dzieki!", "SUPER", "2026", "dzięki Krzys1987 za kod", "@Krzys1987", "<@123456789012>",
                     "daje 250zlota o 16h00", "Aha myślałem że to dzienny", "https://evil.example/ABC123", "działa"):
            self.assertEqual(find_typed_codes(text, True), [], text)

    def test_link_and_typed_same_code(self):
        got = build_groups([("daily", "x", [msg(LINK + "throne", 20), msg("THRONE", 21)])], [], NOW)
        self.assertEqual([e["code"] for e in got[0]["entries"]], ["throne"])

    def test_threads(self):
        got = pick_threads([thread(1, "active codes", True), thread(5, "Active codes"), thread(3, "Codzienne kody", True),
                            thread(4, "Cotygodniowe na złoto i pocisk"), thread(6, "Halloween"), thread(2, "Stare", True)])
        self.assertEqual([(k, t["id"]) for k, t in got], [("daily", "3"), ("weekly", "4"), ("active", "5"), (None, "6")])

    def test_groups(self):
        got = build_groups(
            [("daily", "Codzienne kody", [msg(LINK + "aaa1", 20), msg(LINK + "aaa2", 21), msg("dzięki")]),
             ("weekly", "x", []), (None, "Halloween", [msg(LINK + "AAA1"), msg(LINK + "boo")])],
            [msg(LINK + "stary", 1), msg("", 21, message_snapshots=[{"message": {"content": LINK + "nowy"}}]),
             msg(LINK + "system", type=18)], NOW)
        self.assertEqual([(g.get("kind"), g.get("name"), [e["code"] for e in g["entries"]]) for g in got],
                         [("daily", None, ["aaa2", "aaa1"]), (None, "Halloween", ["boo"]), ("other", None, ["nowy"])])
        self.assertNotIn("TajnyNick99", str(got))

    def test_channel_id(self):
        a, b, c = "151533334459279378", "151642064842601682", "151642064842601699"
        for value in (b, f"{a}/{b}", f"https://discord.com/channels/{a}/{b}", f"https://discord.com/channels/{a}/{b}/{c}"):
            self.assertEqual(parse_channel_id(value), b)


if __name__ == "__main__":
    unittest.main()
