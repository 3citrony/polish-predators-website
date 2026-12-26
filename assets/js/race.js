// Analiza wyścigu ze screena: wyliczenia i widok. Odczyt liczb jest w race-reader.js.
(function () {
  const root = document.querySelector("[data-race]");
  if (!root) return;
  const $ = i => document.getElementById("ra-" + i), lang = document.documentElement.lang;
  const loc = { pl: "pl-PL", es: "es-MX" }[lang] || "en-GB";
  const f = (n, d = 2) => n.toLocaleString(loc, { maximumFractionDigits: d });
  const half = v => Math.ceil(v * 2 - 1e-9) / 2;
  const mln = m => f(m) + (lang === "pl" ? " mln" : "M");
  const tys = m => m >= .9995 ? mln(m) : f(m * 1000, 0) + (lang === "pl" ? " tys." : "k");
  const k = v => f(v, 1) + (lang === "pl" ? " tys." : "k");

  const T = {
    pl: {
      unit: n => n === 1 || n % 1 ? "gracza" : "graczy", we: "My", leader: "Lider", place: n => `${n}. miejsce`, rival: "rywal", us: "MY",
      badFile: "Tego pliku nie da się otworzyć jako obrazu. Wrzuć zrzut ekranu PNG albo JPG.",
      noRace: "Nie widzę tu ekranu wyścigu. Wrzuć pełny, nieprzycięty zrzut, na którym widać górny pasek z czterema klubami. Poniżej została poprzednia analiza.",
      small: w => `Zrzut jest mały (${w} px szerokości), więc odczyt jest niepewny. Najlepiej wrzuć oryginał z telefonu.`,
      doubt: l => `Część liczb jest niepewna. Sprawdź je w kartach klubów (licząc od lewej na górnym pasku): ${l}.`,
      read: (n, ms) => `Odczytano ${n} liczb w ${ms} ms. Obraz nie opuścił Twojego urządzenia.`,
      sample: "To przykładowy screen. Wrzuć swój, wklej go (Ctrl+V) albo przeciągnij na stronę.",
      finishAt: m => `Meta: ${m}. Liczby u góry toru to checkpointy.`,
      hDone: n => `Jesteśmy na mecie. Nasze miejsce: ${n}.`, hLeadDone: "Lider jest już na mecie.", hLeadDoneUs: p => `Lider jest na mecie. Nam brakuje ${p}.`,
      hLeadUs: p => `Prowadzimy. Do mety brakuje ${p}.`, hLead: (a, b) => `Liderowi brakuje do mety ${a}. Zestrzelenie go kosztuje ${b}.`,
      hFix: "Najpierw popraw odczyt.", sFix: "Liczby z tego zrzutu nie zgadzają się ze sobą, więc wnioski byłyby błędne. Otwórz „Sprawdź odczyt” w kartach klubów.",
      sUs: (a, b, n) => `Nasz pojazd potrzebuje ${a} do mety i ${b}, żeby wyprzedzić ${n}. miejsce.`,
      sTarget: (n, loss, hp) => `Najbardziej opłacalny cel to ${n === 1 ? "lider" : n + ". miejsce"}: zestrzelony straci ${loss} punktów, a atak kosztuje ${hp} punktów.`,
      sNoTarget: "Żaden atak na kluby przed nami nie zwraca się teraz w punktach. Lepiej jechać.",
      sAllDone: "Wszystkie kluby dojechały, więc nikogo nie można już atakować. Możecie dalej strzelać, żeby poprawić swój wynik.",
      sDone: "Atak na kluby, które jeszcze jadą, może tylko opóźnić ich dojazd.",
      sNoOwn: "Nie widzę, który pojazd jest nasz. Wskaż go w karcie klubu, w „Sprawdź odczyt”.", boss: "Decyzję o ataku podejmuje dowódca.",
      laneOwn: "Nasz pojazd", lanePick: "Wybierz jako cel",
      now: "Tak jest teraz", nowTip: "Kliknij pojazd rywala na torze albo przesuń suwak, a zobaczysz skutek ataku.", nobody: "Nie ma kogo atakować",
      back: (n, m) => `${n} wraca na ${m}`, loses: (a, p) => `Traci ${a} punktów, czyli pracę ${p}.`, spare: a => `Zapas ponad wytrzymałość to ${a} punktów.`,
      few: "Za mało na zestrzelenie", fewTip: (a, p) => `Pojazdowi zostanie ${a} wytrzymałości. Brakuje ${p}.`,
      usFinish: "My dojeżdżamy na metę.", usGo: (m, p) => `My dojeżdżamy do ${m}. Do mety zostaje ${p}.`,
      cp: "Do checkpointu", fin: "Do mety", kill: "Do zestrzelenia", none: "brak danych", atFinish: "Na mecie", noAttack: "Nie można go już atakować.",
      usLoss: (a, b) => `Zestrzelony cofnie się o ${a} punktów. Do następnego checkpointu brakuje ${b} punktów.`, loss: (a, ok) => `Zestrzelony straci ${a} punktów. ${ok ? "To się opłaca." : "Szkoda strzałów."}`,
      simulate: "Symuluj zestrzelenie", check: "Sprawdź odczyt", pts: "Punkty (mln)", next: "Następny checkpoint (mln)", hp: "Wytrzymałość (tys.)", ours: "To nasz klub",
      crest: "Herb klubu", name: "Nazwa klubu ze screena", car: "Pojazd klubu", strip: "Wycinek ze screena", shot: "Wczytany screen z wyścigu",
      rTitle: (m, p) => `WYŚCIG, meta ${m} (1 gracz = ${p})`, rFin: p => `do mety ${p}`, rKill: p => `do zestrzelenia ${p}`, rDone: "na mecie",
      copied: "Skopiowano", copyFail: "Zaznacz tekst i skopiuj ręcznie"
    },
    en: {
      unit: n => n === 1 ? "player" : "players", we: "Us", leader: "Leader", place: n => ["1st", "2nd", "3rd", "4th"][n - 1] + " place", rival: "rival", us: "US",
      badFile: "This file can't be opened as an image. Upload a PNG or JPG screenshot.",
      noRace: "I can't see a race screen here. Upload the full, uncropped screenshot with the top bar showing all four clubs. The previous analysis is still below.",
      small: w => `The screenshot is small (${w} px wide), so the reading is uncertain. Upload the original from your phone if you can.`,
      doubt: l => `Some numbers are uncertain. Check them in the club cards (counting from the left on the top bar): ${l}.`,
      read: (n, ms) => `Read ${n} numbers in ${ms} ms. The image never left your device.`,
      sample: "This is a sample screenshot. Upload yours, paste it (Ctrl+V) or drop it on the page.",
      finishAt: m => `Finish: ${m}. The numbers above the track are checkpoints.`,
      hDone: n => `We have finished. Our place: ${n}.`, hLeadDone: "The leader has already finished.", hLeadDoneUs: p => `The leader has finished. We still need ${p}.`,
      hLeadUs: p => `We are in the lead. The finish is ${p} away.`, hLead: (a, b) => `The leader is ${a} from the finish. Shooting them down takes ${b}.`,
      hFix: "Correct the reading first.", sFix: "The numbers from this screenshot don't add up, so any conclusion would be wrong. Open “Check the reading” in the club cards.",
      sUs: (a, b, n) => `Our vehicle needs ${a} to finish and ${b} to overtake ${T.en.place(n)}.`,
      sTarget: (n, loss, hp) => `The best target is ${n === 1 ? "the leader" : T.en.place(n)}: shot down, they lose ${loss} points, and the attack costs ${hp} points.`,
      sNoTarget: "No attack on the clubs ahead of us pays off in points right now. Better to keep racing.",
      sAllDone: "Every club has finished, so nobody can be attacked any more. You can keep shooting to improve your score.",
      sDone: "Attacking clubs that are still racing can only delay their finish.",
      sNoOwn: "I can't tell which vehicle is ours. Pick it in the club card, under “Check the reading”.", boss: "The commander decides on attacks.",
      laneOwn: "Our vehicle", lanePick: "Pick as target",
      now: "This is the situation now", nowTip: "Tap a rival on the track or move a slider to see what an attack would do.", nobody: "Nobody left to attack",
      back: (n, m) => `${n} goes back to ${m}`, loses: (a, p) => `They lose ${a} points, the work of ${p}.`, spare: a => `${a} points more than the durability.`,
      few: "Not enough to shoot them down", fewTip: (a, p) => `The vehicle keeps ${a} durability. You need ${p} more.`,
      usFinish: "We reach the finish.", usGo: (m, p) => `We get to ${m}. The finish is then ${p} away.`,
      cp: "To the checkpoint", fin: "To the finish", kill: "To shoot down", none: "no data", atFinish: "Finished", noAttack: "It can't be attacked any more.",
      usLoss: (a, b) => `Shot down, we fall back by ${a} points. The next checkpoint is ${b} points away.`, loss: (a, ok) => `Shot down, they lose ${a} points. ${ok ? "Worth it." : "A waste of shots."}`,
      simulate: "Simulate an attack", check: "Check the reading", pts: "Points (M)", next: "Next checkpoint (M)", hp: "Durability (k)", ours: "This is our club",
      crest: "Club crest", name: "Club name from the screenshot", car: "Club vehicle", strip: "Part of the screenshot", shot: "Uploaded race screenshot",
      rTitle: (m, p) => `RACE, finish ${m} (1 player = ${p})`, rFin: p => `${p} to finish`, rKill: p => `${p} to shoot down`, rDone: "finished",
      copied: "Copied", copyFail: "Select the text and copy it by hand"
    },
    es: {
      unit: n => n === 1 ? "jugador" : "jugadores", we: "Nosotros", leader: "Líder", place: n => `${n}.º lugar`, rival: "rival", us: "NOSOTROS",
      badFile: "No se puede abrir este archivo como imagen. Sube una captura en PNG o JPG.",
      noRace: "No veo aquí la pantalla de la carrera. Sube la captura completa, sin recortar, con la barra superior de los cuatro clubes. Abajo sigue el análisis anterior.",
      small: w => `La captura es pequeña (${w} px de ancho), así que la lectura es insegura. Mejor sube la original del teléfono.`,
      doubt: l => `Algunos números son dudosos. Revísalos en las tarjetas de los clubes (contando desde la izquierda en la barra superior): ${l}.`,
      read: (n, ms) => `${n} números leídos en ${ms} ms. La imagen no salió de tu dispositivo.`,
      sample: "Esta es una captura de ejemplo. Sube la tuya, pégala (Ctrl+V) o arrástrala a la página.",
      finishAt: m => `Meta: ${m}. Los números sobre la pista son los checkpoints.`,
      hDone: n => `Llegamos a la meta. Nuestro lugar: ${n}.`, hLeadDone: "El líder ya llegó a la meta.", hLeadDoneUs: p => `El líder ya llegó. Nos faltan ${p}.`,
      hLeadUs: p => `Vamos primeros. Para la meta faltan ${p}.`, hLead: (a, b) => `Al líder le faltan ${a} para la meta. Derribarlo cuesta ${b}.`,
      hFix: "Primero corrige la lectura.", sFix: "Los números de esta captura no cuadran, así que las conclusiones serían erróneas. Abre «Revisar la lectura» en las tarjetas de los clubes.",
      sUs: (a, b, n) => `Nuestro vehículo necesita ${a} para la meta y ${b} para superar al ${n}.º lugar.`,
      sTarget: (n, loss, hp) => `El objetivo más rentable es el ${n === 1 ? "líder" : n + ".º lugar"}: derribado pierde ${loss} puntos, y el ataque cuesta ${hp} puntos.`,
      sNoTarget: "Ningún ataque a los clubes de delante compensa ahora en puntos. Mejor avanzar.",
      sAllDone: "Todos los clubes llegaron, así que ya no se puede atacar a nadie. Pueden seguir disparando para mejorar su puntuación.",
      sDone: "Atacar a los clubes que aún corren solo puede retrasar su llegada.",
      sNoOwn: "No veo cuál es nuestro vehículo. Indícalo en la tarjeta del club, en «Revisar la lectura».", boss: "La decisión de atacar es del comandante.",
      laneOwn: "Nuestro vehículo", lanePick: "Elegir como objetivo",
      now: "Así está ahora", nowTip: "Toca un rival en la pista o mueve un control para ver el efecto del ataque.", nobody: "No queda a quién atacar",
      back: (n, m) => `${n} vuelve a ${m}`, loses: (a, p) => `Pierde ${a} puntos, el trabajo de ${p}.`, spare: a => `Sobran ${a} puntos sobre la resistencia.`,
      few: "No alcanza para derribarlo", fewTip: (a, p) => `Al vehículo le quedan ${a} de resistencia. Faltan ${p}.`,
      usFinish: "Nosotros llegamos a la meta.", usGo: (m, p) => `Nosotros llegamos a ${m}. Para la meta quedan ${p}.`,
      cp: "Al checkpoint", fin: "A la meta", kill: "Para derribarlo", none: "sin datos", atFinish: "En la meta", noAttack: "Ya no se puede atacar.",
      usLoss: (a, b) => `Si nos derriban, retrocedemos ${a} puntos. Para el siguiente checkpoint faltan ${b} puntos.`, loss: (a, ok) => `Derribado pierde ${a} puntos. ${ok ? "Vale la pena." : "Son tiros perdidos."}`,
      simulate: "Simular ataque", check: "Revisar la lectura", pts: "Puntos (M)", next: "Siguiente checkpoint (M)", hp: "Resistencia (k)", ours: "Este es nuestro club",
      crest: "Escudo del club", name: "Nombre del club en la captura", car: "Vehículo del club", strip: "Recorte de la captura", shot: "Captura de la carrera",
      rTitle: (m, p) => `CARRERA, meta ${m} (1 jugador = ${p})`, rFin: p => `${p} para la meta`, rKill: p => `${p} para derribarlo`, rDone: "en la meta",
      copied: "Copiado", copyFail: "Selecciona el texto y cópialo a mano"
    }
  };
  const t = T[lang] || T.en;
  const S = { per: 80, atk: 0, rac: 0, tgt: null, own: null, teams: [], F: 0, unsure: false };
  const ppl = v => { const n = half(v); return `${f(n, 1)} ${t.unit(n)}`; };
  const need = m => m * 1000 / S.per;
  const crop = (cv, [x, y, w, h]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(cv, x, y, w, h, 0, 0, w, h); return c.toDataURL("image/jpeg", .9); };

  // ---------- wyliczenia ----------
  function stat(q) { // base = ostatni zdobyty checkpoint, na który wraca zestrzelony pojazd
    const n = Math.min(7, Math.floor(q.cur / S.F * 7 + 2e-3)), base = Math.min(q.cur, S.F * n / 7), loss = q.cur - base;
    return { done: q.cur >= S.F - .005, base, loss, gap: Math.max(0, q.next - q.cur), left: Math.max(0, S.F - q.cur), kill: need(q.hp), pays: loss > q.hp };
  }
  const label = q => q === S.own ? t.we : q.place === 1 ? t.leader : t.place(q.place);
  function rank() { [...S.teams].sort((a, b) => b.cur - a.cur || (a.placeRead || 9) - (b.placeRead || 9)).forEach((q, i) => q.place = i + 1); }
  function bestTarget() {
    const r = S.teams.filter(q => q !== S.own && !stat(q).done && q.hp > 0), ahead = S.own ? r.filter(q => q.place < S.own.place) : r;
    return (ahead.length ? ahead : r).sort((a, b) => stat(b).loss / b.hp - stat(a).loss / a.hp)[0] || null;
  }
  function sim() {
    const m = new Map(S.teams.map(q => [q, q.cur])), g = S.tgt, dmg = S.atk * S.per / 1000, killed = !!g && S.atk > 0 && dmg >= g.hp - 1e-9;
    if (killed) m.set(g, stat(g).base);
    if (S.own) m.set(S.own, Math.max(S.own.cur, Math.min(S.F, S.own.cur + S.rac * S.per / 1000)));
    return { m, killed, dmg, order: [...S.teams].sort((a, b) => m.get(b) - m.get(a) || a.place - b.place) };
  }

  // ---------- widok ----------
  function drawShot(r, url) {
    const H = r.canvas.height, W = r.canvas.width, b = [];
    for (const q of r.teams) for (const n of ["cur", "next", "hp"]) if (q.boxes[n]) b.push([n, q.boxes[n]]);
    $("shot").innerHTML = `<img alt="${t.shot}">` + b.map(([n, q], i) => `<span class="ra-box ra-${n}" style="left:${(q.x - 6) / W * 100}%;top:${(q.y - 6) / H * 100}%;width:${(q.w + 12) / W * 100}%;height:${(q.h + 12) / H * 100}%;animation-delay:${.5 + i * .07}s"></span>`).join("") + '<span class="ra-scan"></span>';
    $("shot").querySelector("img").src = url;
  }
  function drawTrack(first) {
    const s = sim(), p = v => v / S.F * 100;
    if (first) $("track").innerHTML = '<div class="ra-road">' + [1, 2, 3, 4, 5, 6].map(i => `<span class="ra-cp" style="left:${i / 7 * 100}%"><span>${f(S.F * i / 7)}</span></span>`).join("") + '<span class="ra-fin"></span>' +
      S.teams.map((q, i) => `<button class="ra-lane" data-lane="${i}" type="button"><i class="ra-done"></i><i class="ra-risk"></i><i class="ra-gain"></i><span class="ra-lab"></span><span class="ra-car" style="left:0"><img class="v" alt="" src="${q.img.car}"><img class="c" alt="" src="${q.img.crest}"></span></button>`).join("") + "</div>";
    const put = () => $("track").querySelectorAll(".ra-lane").forEach((e, i) => {
      const q = S.teams[i], z = stat(q), v = s.m.get(q), own = q === S.own, [d, r, g] = e.querySelectorAll("i"), lab = e.querySelector(".ra-lab");
      e.className = "ra-lane" + (own ? " own" : "") + (q === S.tgt ? " tgt" : "");
      e.setAttribute("aria-label", `${label(q)}: ${mln(q.cur)}. ${own ? t.laneOwn : t.lanePick}`);
      d.style.width = p(z.base) + "%"; r.style.left = p(z.base) + "%"; r.style.width = p(q.cur - z.base) + "%"; r.style.opacity = q === S.tgt && s.killed ? .45 : 1;
      g.style.left = p(q.cur) + "%"; g.style.width = p(Math.max(0, v - q.cur)) + "%"; e.querySelector(".ra-car").style.left = Math.max(12, p(v)) + "%";
      lab.style.left = p(v) < 40 ? "52%" : "8px"; lab.innerHTML = `${label(q)} <small>${mln(v)}</small>`;
    });
    first ? setTimeout(put, 500) : put();
  }
  function drawText() {
    const o = S.own, L = S.teams.find(q => q.place === 1), g = bestTarget(), ql = stat(L), qo = o && stat(o), all = S.teams.every(q => stat(q).done), s = [];
    let h;
    if (qo && qo.done) h = t.hDone(o.place);
    else if (ql.done) h = o ? t.hLeadDoneUs(ppl(need(qo.left))) : t.hLeadDone;
    else if (o === L) h = t.hLeadUs(ppl(need(ql.left)));
    else h = L.hp > 0 ? t.hLead(ppl(need(ql.left)), ppl(ql.kill)) : t.place(1) + ": " + ppl(need(ql.left));
    if (!o) s.push(t.sNoOwn);
    if (all) s.push(t.sAllDone);
    else if (qo && qo.done) s.push(t.sDone);
    else {
      if (o && o !== L) { const up = S.teams.find(q => q.place === o.place - 1); s.push(t.sUs(ppl(need(qo.left)), ppl(need(up.cur - o.cur) + .001), up.place)); }
      if (g) s.push(stat(g).pays ? t.sTarget(g.place, tys(stat(g).loss), tys(g.hp)) : t.sNoTarget);
      s.push(t.boss);
    }
    $("head").textContent = S.unsure ? t.hFix : h; $("sub").textContent = S.unsure ? t.sFix : s.join(" "); $("meta").textContent = t.finishAt(mln(S.F));
  }
  function drawSim() {
    const s = sim(), g = S.tgt, o = S.own, p = []; let h;
    $("atk").value = S.atk; $("rac").value = S.rac; $("per").value = S.per; $("rac").disabled = !o; $("atk").disabled = !g;
    $("oa").textContent = S.atk; $("or").textContent = S.rac; $("op").textContent = k(S.per);
    $("pick").innerHTML = S.teams.map((q, i) => q === o || stat(q).done || !(q.hp > 0) ? "" : `<button type="button" data-i="${i}" aria-pressed="${q === g}"><img alt="" src="${q.img.crest}">${label(q)}</button>`).join("");
    if (g && s.killed) { const z = stat(g); h = t.back(label(g), mln(z.base)); p.push(t.loses(tys(z.loss), ppl(need(z.loss)))); if (s.dmg - g.hp > .0005) p.push(t.spare(tys(s.dmg - g.hp))); }
    else if (g && S.atk) { h = t.few; p.push(t.fewTip(tys(g.hp - s.dmg), ppl(need(g.hp - s.dmg)))); }
    else if (!g) h = t.nobody;
    else { h = t.now; p.push(t.nowTip); }
    if (o && S.rac && !stat(o).done) { const v = s.m.get(o); p.push(v >= S.F - .005 ? t.usFinish : t.usGo(mln(v), ppl(need(S.F - v)))); }
    $("res").innerHTML = `<h3>${h}</h3>` + p.map(x => `<p>${x}</p>`).join("") + '<div class="ra-order">' + s.order.map((q, i) => `<div class="${q === o ? "own" : ""}">${i + 1}<img alt="${label(q)}" src="${q.img.crest}"></div>`).join("") + "</div>";
  }
  function drawCards() {
    const open = [...$("cards").querySelectorAll("details")].filter(d => d.open).map(d => d.dataset.d);
    $("cards").innerHTML = [...S.teams].sort((a, b) => a.place - b.place).map(q => {
      const z = stat(q), i = S.teams.indexOf(q), o = q === S.own, row = (a, b, c = "") => `<div class="ra-r ${c}"><span>${a}</span><b>${b}</b></div>`;
      return `<article class="ra-t${o ? " own" : ""}"><div class="ra-ph">${q.img.photo ? `<img class="bg" alt="" src="${q.img.photo}"><img class="fg" alt="${t.car}" src="${q.img.photo}">` : ""}<span class="ra-pl">${q.place}.</span></div>
      <div class="ra-nm"><img alt="${t.crest}" src="${q.img.crest}"><img alt="${t.name}" src="${q.img.name}"></div>
      <div class="ra-bd">${z.done ? `<div class="ra-r"><b>${t.atFinish}</b></div><p class="ra-pay">${t.noAttack}</p>` : row(t.cp, ppl(need(z.gap))) + row(t.fin, ppl(need(z.left))) + row(t.kill, q.hp > 0 ? ppl(z.kill) : t.none, "hot") +
        `<p class="ra-pay">${o ? t.usLoss(tys(z.loss), tys(z.gap)) : t.loss(tys(z.loss), z.pays)}</p>` + (o || !(q.hp > 0) ? "" : `<button class="btn btn-attack" type="button" data-hit="${i}">${t.simulate}</button>`)}</div>
      <details data-d="${i}"${open.includes("" + i) ? " open" : ""}><summary>${t.check}</summary><div class="ra-ed">
      <label>${t.pts}<img alt="${t.strip}" src="${q.img.pts}"><input inputmode="decimal" data-e="cur" data-i="${i}" value="${f(q.cur)}"></label>
      <label>${t.next}<input inputmode="decimal" data-e="next" data-i="${i}" value="${f(q.next)}"></label>
      <label>${t.hp}${q.img.hp ? `<img alt="${t.strip}" src="${q.img.hp}">` : ""}<input inputmode="decimal" data-e="hp" data-i="${i}" value="${q.hp > 0 ? String(+(q.hp * 1000).toFixed(2)).replace(".", lang === "pl" ? "," : ".") : ""}"></label>
      ${o ? "" : `<button class="btn btn-metal" type="button" data-own="${i}">${t.ours}</button>`}</div></details></article>`;
    }).join("");
  }
  function report() {
    $("rep").textContent = t.rTitle(mln(S.F), k(S.per)) + "\n" + [...S.teams].sort((a, b) => a.place - b.place).map(q => { const z = stat(q);
      return `${q.place}. ${q === S.own ? t.us : t.rival}: ${f(q.cur)} / ${mln(q.next)}, ` + (z.done ? t.rDone : t.rFin(ppl(need(z.left))) + ", " + t.rKill(q.hp > 0 ? ppl(z.kill) : "?")); }).join("\n") + "\n" + $("head").textContent;
  }
  function live() { drawText(); drawTrack(); drawSim(); report(); }
  function draw(first) {
    rank(); if (!S.tgt || S.tgt === S.own || stat(S.tgt).done || !(S.tgt.hp > 0)) { S.tgt = bestTarget(); S.atk = 0; }
    drawText(); drawTrack(first); drawSim(); drawCards(); report();
  }
  function aim(q) { S.tgt = q; S.atk = Math.min(30, Math.ceil(stat(q).kill - 1e-9)); }
  function say(m) { $("msg").textContent = m; $("msg").hidden = !m; }

  // ---------- wczytywanie ----------
  async function load(url, sample) {
    const img = new Image(); img.src = url;
    try { await img.decode(); } catch (e) { say(t.badFile); return; }
    const t0 = performance.now(), r = analyzeRace(img), ms = Math.round(performance.now() - t0);
    if (!r.ok) { say(t.noRace); return; }
    root.hidden = false;
    const bad = [...new Set(r.warn.map(w => w[0] + 1))];
    say(bad.length ? (img.naturalWidth < 600 ? t.small(img.naturalWidth) + " " : "") + t.doubt(bad.join(", ")) : "");
    S.unsure = bad.length > 1; S.F = r.finish; S.teams = r.teams;
    for (const q of S.teams) { const b = q.boxes, n = b.next, c = q.crop, pad = b => [b.x - 8, b.y - 8, b.w + 16, b.h + 16];
      q.img = { crest: crop(r.canvas, c.crest), car: crop(r.canvas, c.car), name: crop(r.canvas, c.name), photo: c.photo && crop(r.canvas, c.photo), pts: crop(r.canvas, [b.cur.x - 8, b.cur.y - 8, n.x + n.w - b.cur.x + 8, b.cur.h + 16]), hp: b.hp && crop(r.canvas, pad(b.hp)) }; }
    S.own = S.teams.find(q => q.own) || null; S.tgt = null; S.atk = S.rac = 0;
    $("cap").textContent = t.read(r.teams.reduce((a, q) => a + 2 + (q.hp > 0), 0), ms) + (sample ? " " + t.sample : "");
    $("cards").innerHTML = ""; drawShot(r, url); draw(true);
    if (!sample) root.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function take(file) { if (file) load(URL.createObjectURL(file)); }

  $("up").onclick = () => $("file").click();
  $("file").onchange = e => { take(e.target.files[0]); e.target.value = ""; };
  addEventListener("paste", e => { const x = [...e.clipboardData.files].find(q => q.type.startsWith("image/")); if (x) take(x); });
  addEventListener("dragover", e => { e.preventDefault(); document.body.classList.add("ra-drag"); });
  addEventListener("dragleave", e => { if (!e.relatedTarget) document.body.classList.remove("ra-drag"); });
  addEventListener("drop", e => { e.preventDefault(); document.body.classList.remove("ra-drag"); take(e.dataTransfer.files[0]); });
  $("atk").oninput = e => { S.atk = +e.target.value; live(); };
  $("rac").oninput = e => { S.rac = +e.target.value; live(); };
  $("per").oninput = e => { S.per = +e.target.value; try { localStorage.setItem("pp-per", S.per); } catch (x) {} live(); drawCards(); };
  $("pick").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { aim(S.teams[b.dataset.i]); live(); } };
  $("track").onclick = e => { const b = e.target.closest("[data-lane]"), q = b && S.teams[b.dataset.lane]; if (q && q !== S.own && !stat(q).done && q.hp > 0) { aim(q); live(); } };
  $("cards").onclick = e => { const h = e.target.closest("[data-hit]"), o = e.target.closest("[data-own]");
    if (h) { aim(S.teams[h.dataset.hit]); live(); $("track").scrollIntoView({ block: "center", behavior: "smooth" }); }
    if (o) { S.own = S.teams[o.dataset.own]; S.tgt = null; draw(); } };
  $("cards").onchange = e => { const d = e.target.dataset; if (!d.e) return; const v = parseFloat(e.target.value.replace(/\s/g, "").replace(",", ".")); if (!(v >= 0)) return;
    S.unsure = false; S.teams[d.i][d.e] = d.e === "hp" ? v / 1000 : v;
    if (d.e === "next") { const n = v / S.F * 7; if (Math.round(n) < 1 || Math.round(n) > 7 || Math.abs(n - Math.round(n)) > .04) S.F = Math.max(...S.teams.map(q => q.next)); }
    draw(true); };
  $("copy").onclick = async () => { const b = $("copy"), was = b.dataset.label || (b.dataset.label = b.textContent);
    try { await navigator.clipboard.writeText($("rep").textContent); b.textContent = t.copied; } catch (e) { b.textContent = t.copyFail; } setTimeout(() => b.textContent = was, 1800); };

  try { const v = +localStorage.getItem("pp-per"); if (v >= 50 && v <= 110) S.per = v; } catch (e) {}
  load(root.dataset.race, true);
})();
