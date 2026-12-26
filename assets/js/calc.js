// Kalkulator: ilu graczy potrzeba, żeby zestrzelić pojazd.
// Wzór: wytrzymałość pojazdu / punkty jednego gracza, zaokrąglone w górę do połówek.
(function () {
  var form = document.querySelector("[data-calc]");
  if (!form) return;
  var lang = document.documentElement.lang;
  var pl = lang === "pl", es = lang === "es";
  var box = form.parentNode;
  var out = function (k) { return box.querySelector('[data-out="' + k + '"]'); };

  function num(v) {
    var n = parseFloat(String(v).replace(/\s/g, "").replace(",", "."));
    return isFinite(n) ? n : NaN;
  }
  function fmt(n, digits) {
    return n.toLocaleString(pl ? "pl-PL" : es ? "es-MX" : "en-GB", { maximumFractionDigits: digits });
  }
  function halfUp(v) { return Math.ceil(v * 2 - 1e-9) / 2; }
  function word(n) {
    if (es) return n === 1 ? "jugador" : "jugadores";
    if (!pl) return n === 1 ? "player" : "players";
    if (n % 1 !== 0) return "osoby";
    if (n === 1) return "osoba";
    var d = n % 10, h = n % 100;
    return d >= 2 && d <= 4 && (h < 12 || h > 14) ? "osoby" : "osób";
  }

  function update() {
    var cur = num(form.current.value), next = num(form.next.value);
    var hp = num(form.hp.value), per = num(form.per.value);
    var ok = isFinite(hp) && hp > 0;
    out("per").textContent = fmt(per, 1);
    // do zestrzelenia: wytrzymałość / punkty jednego gracza
    var players = halfUp(hp / per);
    out("players").textContent = ok ? fmt(players, 1) : "–";
    out("word").textContent = ok ? word(players) : "";
    out("detail").textContent = !ok
      ? (pl ? "Wpisz wytrzymałość pojazdu, czyli liczbę pod autem." : es ? "Escribe la resistencia del vehículo, el número bajo el auto." : "Enter the vehicle's durability, the number under the car.")
      : pl ? "Tyle trzeba do zestrzelenia: " + fmt(hp, 2) + " tys. wytrzymałości ÷ " + fmt(per, 1) + " tys. na gracza."
      : es ? "Hacen falta para derribarlo: " + fmt(hp, 2) + "k de resistencia ÷ " + fmt(per, 1) + "k por jugador."
      : "Needed to shoot it down: " + fmt(hp, 2) + "k durability ÷ " + fmt(per, 1) + "k per player.";
    // dla porównania: ilu graczy dzieli ten klub od następnego checkpointu
    var gapK = (next - cur) * 1000, n = halfUp(gapK / per);
    out("hp").textContent = !(gapK > 0) ? ""
      : pl ? "Do checkpointu temu klubowi brakuje " + fmt(gapK, 0) + " tys. punktów, czyli " + fmt(n, 1) + " " + word(n) + "."
      : es ? "A ese club le faltan " + fmt(gapK, 0) + "k puntos para el checkpoint, es decir, " + fmt(n, 1) + " " + word(n) + "."
      : "That club is " + fmt(gapK, 0) + "k points short of the checkpoint, which is " + fmt(n, 1) + " " + word(n) + ".";
  }

  // wspólne ustawienie z analizą wyścigu (race.js)
  try { var saved = +localStorage.getItem("pp-per"); if (saved >= 50 && saved <= 110) form.per.value = saved; } catch (e) {}
  form.per.addEventListener("input", function () { try { localStorage.setItem("pp-per", form.per.value); } catch (e) {} });
  form.addEventListener("input", update);
  update();
})();
