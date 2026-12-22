// Kalkulator: ilu graczy potrzeba, żeby zestrzelić pojazd.
// Wzór: (następny checkpoint − punkty klubu) / punkty jednego gracza, zaokrąglone w górę do połówek.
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
    out("per").textContent = per;
    var gapK = (next - cur) * 1000; // w tysiącach
    if (!isFinite(gapK) || gapK <= 0) {
      out("players").textContent = "–";
      out("word").textContent = "";
      out("detail").textContent = pl
        ? "Wpisz punkty klubu mniejsze od punktów następnego checkpointu."
        : es ? "Escribe unos puntos del club menores que los del siguiente checkpoint."
        : "Enter club points lower than the next checkpoint points.";
      out("hp").textContent = "";
      return;
    }
    var players = halfUp(gapK / per);
    out("players").textContent = fmt(players, 1);
    out("word").textContent = word(players);
    out("detail").textContent = pl
      ? "Do checkpointu brakuje " + fmt(gapK / 1000, 2) + " mln punktów: " + fmt(gapK, 0) + " tys. ÷ " + per + " tys. na gracza."
      : es ? "Faltan " + fmt(gapK / 1000, 2) + "M de puntos para el checkpoint: " + fmt(gapK, 0) + "k ÷ " + per + "k por jugador."
      : fmt(gapK / 1000, 2) + "M points short of the checkpoint: " + fmt(gapK, 0) + "k ÷ " + per + "k per player.";
    if (isFinite(hp) && hp > 0) {
      var hpPlayers = halfUp(hp / per);
      out("hp").textContent = pl
        ? "Dla porównania, sama wytrzymałość (" + fmt(hp, 2) + " tys.) to ok. " + fmt(hpPlayers, 1) + " " + word(hpPlayers) + "."
        : es ? "Para comparar, solo la resistencia (" + fmt(hp, 2) + "k) equivale a unos " + fmt(hpPlayers, 1) + " " + word(hpPlayers) + "."
        : "For comparison, the durability alone (" + fmt(hp, 2) + "k) is about " + fmt(hpPlayers, 1) + " " + word(hpPlayers) + ".";
    } else {
      out("hp").textContent = "";
    }
  }

  form.addEventListener("input", update);
  update();
})();
