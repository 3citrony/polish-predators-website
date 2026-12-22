"""python tools/test_kody.py"""
import datetime as dt
import unittest

from pobierz_kody import extract, find_codes, find_links

NOW = dt.datetime(2026, 12, 22, 15, tzinfo=dt.timezone.utc)


def msg(content="", day=22, **extra):
    return {"type": 0, "timestamp": f"2026-12-{day:02}T12:00:00.000000+00:00", "content": content,
            "author": {"username": "TajnyNick99"}, **extra}


class Codes(unittest.TestCase):
    def test_codes(self):
        for text, want in {
            "WORKERS": ["WORKERS"],
            "Nowy kod: w6c32hw2y3 łapcie": ["w6c32hw2y3"],
            "dzisiejszy kod to CHOPPER2, działa": ["CHOPPER2"],
            "kod: Reward": ["Reward"],
            "`cosmic`": ["cosmic"],
            "**OUTLAW**\nTROPHY": ["OUTLAW", "TROPHY"],
        }.items():
            self.assertEqual(find_codes(text), want, text)

    def test_not_codes(self):
        for text in ("dzięki, u mnie działa", "DZIĘKI WIELKIE KOLEGO", "NOWY KOD", "dzięki Krzys1987 za kod",
                     "<@123456789012> super :gift1:", "daje 250zlota o 16h00", "2026", "https://evil.example/FREE99",
                     "@Myśliwy77 hej", "SKRZYNKĘ"):
            self.assertEqual(find_codes(text), [], text)

    def test_links(self):
        self.assertEqual(find_links("https://store.tensquaregames.com/x?code=A1."),
                         ["https://store.tensquaregames.com/x?code=A1"])
        for bad in ("http://store.tensquaregames.com", "https://tensquaregames.com.evil.io", "https://eviltensquaregames.com",
                    "https://tensquaregames.com@evil.io", "https://discord.gg/abc", "https://[bad", "javascript:alert(1)"):
            self.assertEqual(find_links(bad), [], bad)

    def test_extract(self):
        got = extract([
            msg("WORKERS"), msg("WORKERS", day=21), msg("STAREKODY1", day=1), msg("WITAJ", type=7),
            msg(message_snapshots=[{"message": {"content": "COSMIC"}}], day=20),
        ], NOW)
        self.assertEqual([e["code"] for e in got], ["WORKERS", "COSMIC"])
        self.assertIn("12-21", got[0]["date"])
        self.assertNotIn("TajnyNick99", str(got))


if __name__ == "__main__":
    unittest.main()
