// Oznacz bieżącą stronę w menu i wykryj osadzenie w iframe (np. Google Sites).
(function () {
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  if (embedded) document.documentElement.classList.add("embedded");
  // zapamiętaj ręczny wybór języka
  document.querySelectorAll(".lang a[data-lang]").forEach(function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem("pp-lang", a.getAttribute("data-lang")); } catch (e) {}
    });
  });
  // gdy pamięć przeglądarki jest zablokowana (np. w ramce), niesiemy wybór polskiego w adresie
  if (/[?&]lang=pl/.test(location.search)) {
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      var h = a.getAttribute("href");
      if (h.indexOf("en/") !== 0 && h.indexOf("../") !== 0) a.setAttribute("href", h + "?lang=pl");
    });
  }
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
