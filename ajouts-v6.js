/* AJOUTS DE LA VERSION 6 (09/12/2026) : mode clair/sombre, sommaire qui suit la lecture, flèches du clavier, bouton Imprimer.
   Rien n'est envoyé sur Internet. Le choix clair/sombre est gardé dans le navigateur (localStorage), pas dans un cookie. */
(function () {
  "use strict";
  var H = document.documentElement, CLE = "hitmano-theme";
  // idée 13 : clair / sombre
  function majBoutons() {
    var clair = H.classList.contains("clair");
    document.querySelectorAll("[data-theme]").forEach(function (b) {
      b.setAttribute("aria-pressed", clair ? "true" : "false");
      var t = clair ? "Mode sombre" : "Mode clair";
      b.setAttribute("aria-label", t); b.title = t;
      b.firstElementChild.textContent = clair ? "☾" : "☀";
    });
  }
  document.querySelectorAll("[data-theme]").forEach(function (b) {
    b.addEventListener("click", function () {
      var clair = H.classList.toggle("clair");
      try { localStorage.setItem(CLE, clair ? "clair" : "sombre"); } catch (e) {}
      majBoutons();
    });
  });
  majBoutons();

  // idée 4 : flèches ← → du clavier vers le guide voisin (pas quand on écrit dans un champ)
  var prec = document.querySelector('.lv-voisins a[rel="prev"]'), suiv = document.querySelector('.lv-voisins a[rel="next"]');
  if (prec || suiv) document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    var c = e.target; if (c && (c.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(c.tagName))) return;
    if (e.key === "ArrowLeft" && prec) location.href = prec.href;
    if (e.key === "ArrowRight" && suiv) location.href = suiv.href;
  });

  // idée 4 : le sommaire collant souligne la partie qu'on lit
  var liens = document.querySelectorAll(".v6-som a");
  if (liens.length && "IntersectionObserver" in window) {
    var parId = {}; liens.forEach(function (a) { parId[a.getAttribute("href").slice(1)] = a; });
    var vues = {};
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vues[e.target.id] = e.isIntersecting; });
      var actif = null; Object.keys(parId).forEach(function (id) { if (vues[id] && !actif) actif = id; });
      if (actif) liens.forEach(function (a) { a.classList.toggle("on", a === parId[actif]); });
    }, { rootMargin: "-60px 0px -55% 0px" });
    Object.keys(parId).forEach(function (id) { var el = document.getElementById(id); if (el) obs.observe(el); });
  }

  // idée 5 : bouton Imprimer
  document.querySelectorAll("[data-imprimer]").forEach(function (b) { b.addEventListener("click", function () { window.print(); }); });

  // images : dès qu'un fichier existe dans images\, il remplace la case vide (rien n'est dessiné en code)
  document.querySelectorAll("figure[data-image]").forEach(function (f) {
    var nom = f.getAttribute("data-image"); if (!nom) return;
    var src = "images/" + nom + (/\.(jpg|png)$/.test(nom) ? "" : ".png");
    var img = new Image(); img.alt = ""; img.decoding = "async";
    img.onload = function () { f.textContent = ""; f.appendChild(img); f.classList.add("vraie"); };
    img.src = src;
  });
})();

/* idée 3 : chercher et filtrer les bâtiments (tout est dans la page, rien n'est envoyé) */
(function () {
  "use strict";
  var champ = document.getElementById("v6-bat-mot"); if (!champ) return;
  var cartes = [].slice.call(document.querySelectorAll(".v6-bat")), boutons = [].slice.call(document.querySelectorAll(".v6-fam"));
  var compte = document.getElementById("v6-bat-compte"), rien = document.getElementById("v6-bat-rien"), fam = "";
  var sansAccent = function (t) { return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  function remonter() { var f = champ.closest(".v6-filtres"), d = compte.getBoundingClientRect().top - f.getBoundingClientRect().bottom;
    if (getComputedStyle(f).position === "sticky" && d < 0) window.scrollTo({ top: window.pageYOffset + d - 6, behavior: "instant" }); }
  function filtrer() {
    var mot = sansAccent(champ.value.trim()), n = 0;
    cartes.forEach(function (c) { var ok = (!fam || c.getAttribute("data-famille") === fam) && (!mot || sansAccent(c.getAttribute("data-texte")).indexOf(mot) >= 0); c.hidden = !ok; if (ok) n++; });
    compte.textContent = n + " " + (compte.getAttribute("data-mots") || "bâtiment|bâtiments").split("|")[n > 1 ? 1 : 0]; rien.hidden = n > 0; remonter();
  }
  boutons.forEach(function (b) { b.addEventListener("click", function () {
    fam = b.getAttribute("data-fam"); boutons.forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); }); filtrer(); }); });
  champ.addEventListener("input", filtrer);
})();

/* lot 3 : « Remonter une chaîne » et « Mon village ». Tout se calcule dans la page : rien n'est envoyé ni gardé. */
(function () {
  "use strict";
  var bloc = document.getElementById("v6-chaines"); if (!bloc) return;
  var D = JSON.parse(bloc.textContent), C = D.chaines, NB = " ";
  var MARQUE = { sur: '<span class="m m-ok">✔ sûr</span>', joueurs: '<span class="m m-j">selon des joueurs</span>', np: '<span class="m m-v">non publié</span>', nc: '<span class="m m-v">non confirmé</span>' };
  function nombre(v) { var r = Math.round(v * 10) / 10; return String(r).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, NB); }
  function liste(vs) { return vs.map(nombre).join(" ou "); }
  function uniques(vs) { var o = []; vs.forEach(function (v) { v = Math.round(v * 1000) / 1000; if (o.indexOf(v) < 0) o.push(v); }); return o.sort(function (a, b) { return a - b; }); }
  function rapports(e) { return !e.r ? [] : typeof e.r[0] === "number" ? [e.r] : e.r; }
  function un(n, mot) { return n > 1 || /^bois/.test(mot) ? mot : mot.replace(/^(pierre|grand)s (brute|taillée|bouclier)s$/, "$1 $2").replace(/^(\S+?)[sx]\b/, "$1"); }
  function texteRapport(e) { return !e.r ? e.entree + (e.autres ? " + " + e.autres : "") + " → " + e.sortie : rapports(e).map(function (r) { return r[0] + " " + un(r[0], e.entree) + (e.autres ? " + " + r[0] + " " + un(r[0], e.autres) : "") + " → " + r[1] + " " + un(r[1], e.sortie); }).join(" ou "); }
  function combien(vs, mot) { return vs.length ? liste(vs) + " " + mot + " / mois" : "quantité non confirmée"; }
  // remonte la chaîne : pour chaque étape, ce qu'elle doit sortir et ce qui doit y entrer (plusieurs valeurs si les sources ne sont pas d'accord)
  function calculer(cle, q) {
    var c = C[cle], vals = [q], etapes = [];
    c.etapes.forEach(function (e) {
      var entre = [];
      vals.forEach(function (v) { rapports(e).forEach(function (r) { entre.push(v * r[0] / r[1]); }); });
      entre = uniques(entre); etapes.push({ e: e, sort: vals, entre: entre }); vals = entre;
    });
    return { c: c, etapes: etapes, source: vals };
  }
  function guides(c) { return c.guides.map(function (n) { return D.guides[n]; }).join(" "); }

  // ---------- REMONTER UNE CHAÎNE ----------
  var champQ = document.getElementById("v6-q"), choix = document.getElementById("v6-produit");
  if (champQ && choix) {
    var noeuds = document.getElementById("v6-noeuds"), detail = document.getElementById("v6-detail"), entrees = document.getElementById("v6-entrees"),
      formule = document.getElementById("v6-formule"), mesures = document.getElementById("v6-mesures"), R = null, mes = {};
    var h = location.hash.slice(1).split("&").reduce(function (o, kv) { var p = kv.split("="); o[p[0]] = decodeURIComponent(p[1] || ""); return o; }, {});
    var versAffiche = location.hash === "#affiche";
    if (C[h.p]) choix.value = h.p; if (+h.q > 0) champQ.value = Math.min(9999, Math.round(+h.q));
    function noeud(i, titre, sous, qte, marque, classe) {
      return '<button type="button" class="v6-noeud ' + (classe || "") + '" data-i="' + i + '"><b>' + titre + "</b><span>" + sous + "</span><em>" + qte + "</em>" + (marque || "") + "</button>";
    }
    function dessiner() {
      var q = Math.max(1, Math.min(9999, Math.round(+champQ.value) || 1)), cle = choix.value; R = calculer(cle, q);
      var c = R.c, n = R.etapes.length, html = [];
      html.push(noeud("s", c.source.nom, "→ " + c.source.sortie, combien(R.source, c.source.sortie), MARQUE.np, "source"));
      for (var i = n - 1; i >= 0; i--) { var t = R.etapes[i]; html.push('<span class="v6-fleche" aria-hidden="true">→</span>');
        html.push(noeud(i, t.e.atelier, "→ " + t.e.sortie, combien(t.sort, t.e.sortie), MARQUE[t.e.m])); }
      html.push('<span class="v6-fleche" aria-hidden="true">→</span>');
      html.push('<div class="v6-noeud produit" data-i="p"><b>' + nombre(q) + " " + c.unite + "</b><span>par mois</span></div>");
      noeuds.innerHTML = html.join(""); detail.hidden = true;
      // ce qu'il faut par mois
      var tu = [];
      R.etapes.forEach(function (t) { var q0 = t.entre.length ? liste(t.entre) : "?", s0 = t.entre.length ? "" : ", non confirmé"; tu.push('<div class="v6-tuile-res"><b>' + q0 + "</b><span>" + t.e.entree + " / mois</span><small>pour " + t.e.atelier.toLowerCase() + s0 + "</small></div>");
        if (t.e.autres) tu.push('<div class="v6-tuile-res"><b>' + q0 + "</b><span>" + t.e.autres + " / mois</span><small>pour " + t.e.atelier.toLowerCase() + s0 + "</small></div>"); });
      entrees.innerHTML = tu.join("");
      // la formule, étape par étape
      formule.innerHTML = "<b>Formule&nbsp;:</b> " + R.etapes.map(function (t) {
        if (!t.entre.length) return t.e.atelier.toLowerCase() + "&nbsp;: " + texteRapport(t.e) + (t.e.r ? "" : ", quantités non confirmées");
        return liste(t.sort) + " " + t.e.sortie + " × " + rapports(t.e).map(function (r) { return r[0] + "/" + r[1]; }).join(" ou ") + " (" + t.e.atelier.toLowerCase() + "&nbsp;: " + texteRapport(t.e) + ") = " + liste(t.entre) + " " + t.e.entree;
      }).join(" · ") + ". Les guides&nbsp;: " + guides(c);
      // ta mesure → nombre de bâtiments (estimation)
      mes = {};
      var lignes = R.etapes.map(function (t, i) { return { i: i, nom: t.e.atelier, sortie: t.e.sortie, besoin: t.sort }; });
      lignes.push({ i: "s", nom: c.source.nom, sortie: c.source.sortie, besoin: R.source });
      lignes = lignes.filter(function (l) { return l.besoin.length; }); // sans quantité confirmée, rien à compter
      mesures.innerHTML = lignes.map(function (l) {
        return '<div class="v6-mesure"><span class="v6-mesure-nom"><b>' + l.nom + "</b>&nbsp;: il faut " + liste(l.besoin) + " " + l.sortie + " par mois.</span>" +
          '<label>Un des miens en fait <input type="number" min="0.1" step="0.1" data-m="' + l.i + '" inputmode="decimal"> ' + l.sortie + " par mois</label>" +
          '<output data-o="' + l.i + '">Note ta mesure&nbsp;: le jeu ne publie pas ce chiffre.</output></div>';
      }).join("");
      [].forEach.call(mesures.querySelectorAll("input[data-m]"), function (inp) { inp.addEventListener("input", function () {
        var i = inp.getAttribute("data-m"), l = lignes.filter(function (x) { return String(x.i) === i; })[0], v = parseFloat(String(inp.value).replace(",", "."));
        var o = mesures.querySelector('output[data-o="' + i + '"]');
        o.innerHTML = v > 0 ? "Il t’en faut environ <b>" + uniques(l.besoin.map(function (b) { return Math.ceil(b / v); })).join(" ou ") + "</b> (estimation, arrondi au-dessus)." : "Note ta mesure&nbsp;: le jeu ne publie pas ce chiffre.";
      }); });
      if (history.replaceState && !versAffiche) history.replaceState(null, "", "#p=" + cle + "&q=" + q); versAffiche = false;
    }
    noeuds.addEventListener("click", function (ev) {
      var b = ev.target.closest(".v6-noeud"); if (!b || !R) return; var i = b.getAttribute("data-i");
      var deja = b.classList.contains("on");
      [].forEach.call(noeuds.querySelectorAll(".v6-noeud"), function (x) { x.classList.toggle("on", !deja && x === b); x.classList.toggle("estompe", !deja && x !== b); });
      if (deja || i === "p") { detail.hidden = true; return; }
      var c = R.c, html;
      if (i === "s") html = "<h3>" + c.source.nom + "</h3><p>" + c.source.note + " " + MARQUE.np + "</p>" + (R.source.length ? "<p>Il doit fournir <b>" + liste(R.source) + " " + c.source.sortie + "</b> par mois.</p>" : "<p>La quantité à fournir n’est pas confirmée.</p>");
      else { var t = R.etapes[+i], e = t.e;
        html = "<h3>" + e.atelier + "</h3><p><b>Rapport&nbsp;:</b> " + texteRapport(e) + " " + MARQUE[e.m] + "</p>" +
          (e.fam ? "<p><b>Familles&nbsp;:</b> " + e.fam + "</p>" : "") + (e.plus ? "<p><b>Il demande aussi&nbsp;:</b> " + e.plus + "</p>" : "") + (e.note ? "<p>" + e.note.charAt(0).toUpperCase() + e.note.slice(1) + ".</p>" : "") +
          (!t.entre.length ? "<p>La quantité qu’il lui faut n’est pas confirmée&nbsp;: nous ne la calculons pas.</p>" : "<p>Il reçoit <b>" + liste(t.entre) + " " + e.entree + "</b>" + (e.autres ? " et autant de " + e.autres : "") + " par mois et sort <b>" + liste(t.sort) + " " + e.sortie + "</b>.</p>"); }
      detail.innerHTML = html + "<p>Les guides&nbsp;: " + guides(c) + "</p>"; detail.hidden = false;
    });
    champQ.addEventListener("input", dessiner); choix.addEventListener("change", dessiner); dessiner();
  }

  // ---------- MON VILLAGE ----------
  var corps = document.getElementById("v6-besoins");
  if (corps) {
    var ids = ["v6-n1", "v6-n2", "v6-n3", "v6-p"], champs = ids.map(function (id) { return document.getElementById(id); });
    function val(i) { return Math.max(0, Math.min(999, Math.round(+champs[i].value) || 0)); }
    function lien(cle, v) { var q = Math.ceil(v); return q > 0 ? '<a href="remonter-une-chaine.html#p=' + cle + "&q=" + q + '">' + C[cle].nom + " →</a>" : "—"; }
    function compter() {
      var n1 = val(0), n2 = val(1), n3 = val(2), p = val(3), N = n1 + n2 + n3, N23 = n2 + n3;
      var L = [
        ["Nourriture", nombre(N), N + " familles × 1", MARQUE.sur, lien("pain-boulangerie", N) + " <small>(si tout en pain)</small>"],
        ["Boisson", nombre(N23 / 3), N23 + " familles de niveau 2 et 3 ÷ 3", MARQUE.sur, lien("biere", N23 / 3)],
        ["Vêtements", nombre(N23 / 6), N23 + " familles de niveau 2 et 3 ÷ 6", MARQUE.joueurs, (N23 > 0 ? lien("vetement-laine", N23 / 6) + " " + lien("vetement-lin", N23 / 6) : "—")],
        ["Chaussures", nombre(n3 / 12), n3 + " familles de niveau 3 ÷ 12", MARQUE.joueurs, lien("chaussures", n3 / 12)],
        ["Combustible (mars à novembre)", nombre(p), p + " parcelles × 1", MARQUE.sur, lien("charbon", p) + " <small>(en charbon)</small>"],
        ["Combustible (décembre à février)", nombre(p * 2), p + " parcelles × 2", MARQUE.sur, lien("charbon", p * 2) + " <small>(en charbon)</small>"],
        ["Combustible d’octobre à mars", nombre(p * 9) + " en tout", p + " parcelles × 9 (+ 20" + NB + "% de marge conseillés)", MARQUE.sur, "—"]
      ];
      corps.innerHTML = L.map(function (r) { return "<tr><th scope=\"row\">" + r[0] + "</th><td><b>" + r[1] + "</b></td><td>" + r[2] + "</td><td>" + r[3] + "</td><td>" + r[4] + "</td></tr>"; }).join("");
    }
    champs.forEach(function (c) { c.addEventListener("input", compter); });
    [].forEach.call(document.querySelectorAll("[data-depart]"), function (b) { b.addEventListener("click", function () {
      b.getAttribute("data-depart").split(",").forEach(function (v, i) { champs[i].value = v; });
      [].forEach.call(document.querySelectorAll("[data-depart]"), function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      compter(); }); });
    compter();
  }
})();
