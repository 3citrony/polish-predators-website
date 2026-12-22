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
      if (h.indexOf("en/") !== 0 && h.indexOf("es/") !== 0 && h.indexOf("../") !== 0) a.setAttribute("href", h + "?lang=pl");
    });
  }
  // galerie zdjęć (tutorial): przyciski i strzałki przewijają o jedno zdjęcie
  function slide(g, d) { var f = g.firstElementChild; if (f) g.scrollBy({ left: d * (f.offsetWidth + 14), behavior: "smooth" }); }
  document.querySelectorAll("[data-g]").forEach(function (b) {
    b.addEventListener("click", function () { var g = document.getElementById(b.getAttribute("data-g")); if (g) slide(g, +b.getAttribute("data-d")); });
  });
  document.querySelectorAll(".tut-gallery").forEach(function (g) {
    g.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); slide(g, e.key === "ArrowRight" ? 1 : -1); }
    });
  });
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
