// Oznacz bieżącą stronę w menu i wykryj osadzenie w iframe (np. Google Sites).
(function () {
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });
  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  if (embedded) document.documentElement.classList.add("embedded");
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
