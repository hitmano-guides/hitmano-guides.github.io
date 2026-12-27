/* PAGE « TOUS LES GUIDES » (10/12/2026) : chercher un mot dans les 49 guides.
   Rien n'est envoyé sur Internet : la recherche lit seulement les fiches de cette page.
   guides.html?mot=hiver ouvre la page avec le mot déjà cherché. */
(function () {
  "use strict";
  var champ = document.getElementById("v6-g-mot");
  if (!champ) return;
  var cartes = Array.prototype.slice.call(document.querySelectorAll(".v6-gcarte"));
  var familles = Array.prototype.slice.call(document.querySelectorAll(".v6-gfam"));
  var compte = document.getElementById("v6-g-compte"), rien = document.getElementById("v6-g-rien");
  function plat(t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").trim(); }
  function remonter() { var f = champ.closest(".v6-filtres"), d = compte.getBoundingClientRect().top - f.getBoundingClientRect().bottom;
    if (getComputedStyle(f).position === "sticky" && d < 0) window.scrollTo({ top: window.pageYOffset + d - 6, behavior: "instant" }); }
  function chercher() {
    var mots = plat(champ.value).split(/\s+/).filter(Boolean), n = 0;
    cartes.forEach(function (c) {
      var t = c.getAttribute("data-texte");
      var oui = mots.every(function (m) { return (" " + plat(t)).indexOf(" " + m) !== -1; });
      c.hidden = !oui; if (oui) n++;
    });
    familles.forEach(function (s) { s.hidden = !s.querySelector(".v6-gcarte:not([hidden])"); });
    compte.textContent = n === 1 ? "1 guide" : n + " guides";
    rien.hidden = n > 0; remonter();
  }
  champ.addEventListener("input", chercher);
  var q = window.URLSearchParams ? new URLSearchParams(location.search).get("mot") : null;
  if (q) { champ.value = q; chercher(); }
})();
