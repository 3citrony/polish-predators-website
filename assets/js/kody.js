// Kody z Discorda w sekcjach jak wątki na kanale. Dane zapisuje .github/workflows/kody.yml na gałęzi kody-dane.
(function () {
  var DATA = "https://raw.githubusercontent.com/3citrony/polish-predators-website/kody-dane/kody.json";
  var GAME = "https://trophyhunter.tensquaregames.com/?deep_link_command_type=GiftCode&deep_link_gift_code=";
  var DAY = 864e5;
  var box = document.getElementById("codes");
  if (!box) return;
  var t = box.dataset;
  var fmt = new Intl.DateTimeFormat(document.documentElement.lang, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function copy(code, node, btn) {
    function done() {
      btn.textContent = t.copied;
      setTimeout(function () { btn.textContent = t.copy; }, 2000);
    }
    // gdy schowek jest zablokowany (np. w ramce), zaznaczamy kod do ręcznego skopiowania
    function fallback() {
      getSelection().selectAllChildren(node);
      try { if (document.execCommand("copy")) done(); } catch (e) {}
    }
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, fallback);
    else fallback();
  }
  function row(entry, kind) {
    var date = new Date(entry.date), age = Date.now() - date;
    var li = el("li", "code-row");
    var info = el("div", "code-info");
    var value = el("code", "code-value", entry.code);
    var meta = el("small", "", fmt.format(date));
    if (age < DAY) meta.prepend(el("span", "tbc code-new", t.new));
    else if (kind === "daily") meta.append(" · " + t.expired);
    info.append(value, meta);
    var actions = el("div", "code-actions");
    var btn = el("button", "btn btn-metal", t.copy);
    btn.type = "button";
    btn.addEventListener("click", function () { copy(entry.code, value, btn); });
    var open = el("a", "btn btn-race", t.open);
    open.href = GAME + encodeURIComponent(entry.code);
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    actions.append(open, btn);
    li.append(info, actions);
    return li;
  }
  function list(entries, kind) {
    var ul = el("ul", "code-list");
    entries.forEach(function (e) { ul.appendChild(row(e, kind)); });
    return ul;
  }
  function section(group) {
    var kind = group.kind;
    var s = el("div", "panel content");
    s.appendChild(el("h2", "", t[kind] || group.name));
    if (t[kind + "Info"]) s.appendChild(el("p", "codes-info", t[kind + "Info"]));
    // w codziennych i cotygodniowych liczy się najnowszy kod, starsze chowamy
    var split = kind === "daily" || kind === "weekly" ? 1 : group.entries.length;
    s.appendChild(list(group.entries.slice(0, split), kind));
    if (group.entries.length > split) {
      var d = el("details", "code-older");
      d.append(el("summary", "", t.older), list(group.entries.slice(split), kind));
      s.appendChild(d);
    }
    return s;
  }
  function message(text) {
    var p = el("div", "panel content");
    p.appendChild(el("p", "", text));
    box.replaceChildren(p);
  }

  fetch(DATA, { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (data) {
    if (data.groups.length) box.replaceChildren.apply(box, data.groups.map(section));
    else message(t.empty);
  }).catch(function () { message(t.error); });
})();
