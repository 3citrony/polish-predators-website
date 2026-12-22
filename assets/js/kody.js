// Lista kodów z Discorda. Dane zapisuje .github/workflows/kody.yml na gałęzi kody-dane.
(function () {
  var DATA = "https://raw.githubusercontent.com/3citrony/polish-predators-website/kody-dane/kody.json";
  var ALLOWED = /^https:\/\/([a-z0-9-]+\.)*tensquaregames\.com(\/|\?|#|$)/i;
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
  function select(node) {
    var r = document.createRange();
    r.selectNodeContents(node);
    var s = getSelection();
    s.removeAllRanges();
    s.addRange(r);
  }
  function copy(code, node, btn) {
    function done() {
      btn.textContent = t.copied;
      btn.classList.add("done");
      setTimeout(function () { btn.textContent = t.copy; btn.classList.remove("done"); }, 2000);
    }
    // gdy schowek jest zablokowany (np. w ramce), zaznaczamy kod do ręcznego skopiowania
    function fallback() {
      select(node);
      try { if (document.execCommand("copy")) done(); } catch (e) {}
    }
    if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, fallback);
    else fallback();
  }
  function row(entry) {
    var date = new Date(entry.date);
    var li = el("li", "code-row");
    var info = el("div", "code-info");
    var value = el(entry.code ? "code" : "span", "code-value", entry.code || new URL(entry.link).hostname);
    info.appendChild(value);
    var meta = el("small", "", fmt.format(date));
    if (Date.now() - date < 864e5) meta.prepend(el("span", "tbc code-new", t.new));
    info.appendChild(meta);
    li.appendChild(info);
    var btn;
    if (entry.code) {
      btn = el("button", "btn btn-race", t.copy);
      btn.type = "button";
      btn.setAttribute("aria-description", entry.code);
      btn.addEventListener("click", function () { copy(entry.code, value, btn); });
    } else {
      btn = el("a", "btn btn-attack", t.open);
      btn.href = entry.link;
      btn.target = "_blank";
      btn.rel = "noopener noreferrer";
    }
    li.appendChild(btn);
    return li;
  }

  fetch(DATA, { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (data) {
    var entries = data.entries.filter(function (e) { return e.code || ALLOWED.test(e.link); });
    if (!entries.length) { box.replaceChildren(el("p", "", t.empty)); return; }
    var list = el("ul", "code-list");
    entries.forEach(function (e) { list.appendChild(row(e)); });
    box.replaceChildren(list);
  }).catch(function () { box.replaceChildren(el("p", "", t.error)); });
})();
