// Test odczytu screenów: node tools/test_race.mjs  (wymaga pakietu playwright)
import { createRequire } from "module";
import { readFileSync } from "fs";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright");
const dir = new URL("./race-screens/", import.meta.url), reader = readFileSync(new URL("../assets/js/race-reader.js", import.meta.url), "utf8");
// kolejność od lewej na górnym pasku: punkty, następny checkpoint, wytrzymałość, miejsce, * = nasz pojazd; na końcu meta
const EXPECTED = {
  "swieta-1": "3.85 4.49 269.74 4|4.2 4.49 277.74 2|3.95 4.49 349.56 3*|5.16 5.24 155.09 1|5.24",
  "swieta-2": "3.85 4.49 269.74 4|4.28 4.49 203.44 2|3.95 4.49 349.56 3*|5.16 5.24 95.03 1|5.24",
  "meta": "8.16 8.16 537.23 4|8.16 8.16 489.79 2*|8.16 8.16 25.42 1|8.16 8.16 537.01 3|8.16",
  "../../assets/img/race-sample": "3.19 3.61 227.68 1|2.51 2.71 300.19 2|2.28 2.71 351.49 3*|2.27 2.71 271.98 4|6.32",
  "jesien": "3.19 3.61 227.68 1|2.51 2.71 300.19 2|2.28 2.71 351.49 3*|2.27 2.71 271.98 4|6.32",
};
const browser = await chromium.launch(), page = await browser.newPage();
await page.addScriptTag({ content: reader });
let bad = 0;
for (const [name, want] of Object.entries(EXPECTED)) for (const width of name.includes("sample") ? [0] : [0, 1080, 540, 480]) {
  const src = "data:image/jpeg;base64," + readFileSync(new URL(name + ".jpg", dir)).toString("base64");
  const got = await page.evaluate(async ([src, width]) => {
    const img = new Image(); img.src = src; await img.decode(); let x = img;
    if (width) { x = document.createElement("canvas"); x.width = width; x.height = Math.round(img.height * width / img.width); const c = x.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(img, 0, 0, x.width, x.height); }
    const r = analyzeRace(x); if (!r.ok) return r.error;
    return r.teams.map(t => `${t.cur} ${t.next} ${+(t.hp * 1000).toFixed(2)} ${t.placeRead}${t.own ? "*" : ""}`).join("|") + "|" + +r.finish.toFixed(2) + (r.warn.length ? " WARN " + JSON.stringify(r.warn) : "");
  }, [src, width]);
  const ok = got === want || (width && width < 600 && got.includes(" WARN ")); // na małych zrzutach wystarczy, że strona zgłosi wątpliwość
  if (!ok) bad++;
  console.log(ok ? "OK  " : "BŁĄD", name, width || "oryginał", got === want ? "" : ok ? "(z ostrzeżeniem)" : `\n  jest:  ${got}\n  ma być: ${want}`);
}
await browser.close();
process.exit(bad ? 1 : 0);
