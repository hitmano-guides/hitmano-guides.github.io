/* NOUVEL ACCUEIL v6 (10/12/2026) : la recherche dans les 49 guides, et la fenêtre « Nous contacter ».
   Rien n'est envoyé sur Internet : la recherche lit seulement le tableau des guides de cette page. */
(function () {
  "use strict";
  /* 1. Chercher un mot dans les guides */
  var f = document.getElementById("a6-rech"), champ = document.getElementById("a6-mot"), sortie = document.getElementById("a6-trouve");
  var tab = document.querySelector(".a6-tab"), liens = tab ? Array.prototype.slice.call(tab.querySelectorAll("a[data-texte]")) : [];
  function plat(t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").trim(); }
  function chercher() {
    var mots = plat(champ.value).split(/\s+/).filter(Boolean);
    liens.forEach(function (a) { a.classList.remove("a6-oui"); });
    if (!mots.length) { sortie.hidden = true; tab.classList.remove("a6-filtre"); return; }
    var trouves = liens.filter(function (a) { var t = a.getAttribute("data-texte"); return mots.every(function (m) { return (" " + plat(t)).indexOf(" " + m) !== -1; }); });
    trouves.forEach(function (a) { a.classList.add("a6-oui"); });
    tab.classList.add("a6-filtre");
    sortie.hidden = false;
    sortie.innerHTML = "";
    var p = document.createElement("p");
    p.textContent = trouves.length ? (trouves.length === 1 ? "1 guide trouvé :" : trouves.length + " guides trouvés :") : "Aucun titre, résumé ni chapitre ne contient ce mot. Essaie un autre mot, ou regarde la FAQ.";
    sortie.appendChild(p);
    if (trouves.length) {
      var ul = document.createElement("ul");
      trouves.forEach(function (a) { var li = document.createElement("li"), l = a.cloneNode(true); l.removeAttribute("data-texte"); l.className = ""; li.appendChild(l); ul.appendChild(li); });
      sortie.appendChild(ul);
    }
  }
  if (f && champ && tab) {
    champ.addEventListener("input", chercher);
    f.addEventListener("submit", function (e) { e.preventDefault(); chercher(); });
  }

  /* 2. J'ai un problème : la carte choisie reste marquée */
  function marquer() {
    document.querySelectorAll(".a6-pb a").forEach(function (a) {
      if (a.getAttribute("href") === location.hash) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("hashchange", marquer); marquer();

  /* 3. Nous contacter : la fenêtre (comme sur l'ancien accueil) */
  var fen = document.getElementById("contact");
  if (fen && fen.showModal) {
    document.querySelectorAll("[data-contact]").forEach(function (b) { b.addEventListener("click", function () { fen.showModal(); }); });
    fen.querySelectorAll("[data-contact-fermer]").forEach(function (a) { a.addEventListener("click", function () { fen.close(); }); });
    if (location.hash === "#contact") { fen.showModal(); if (history.replaceState) history.replaceState(null, "", location.pathname + location.search); }
  } else {
    document.querySelectorAll("[data-contact]").forEach(function (b) { b.addEventListener("click", function () { location.hash = "#idees"; }); });
  }
})();
