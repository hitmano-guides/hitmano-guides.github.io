/* LES CALCULETTES : le calcul seulement. Aucun chiffre du jeu ici : ils sont tous dans chiffres-jeu.js.
   Rien n'est envoyé sur Internet, rien n'est gardé : tout se calcule dans la page. */
(function () {
  "use strict";
  var J = window.CHIFFRES_JEU;
  var MAX = 100000;
  function $(id) { return document.getElementById(id); }
  function nb(n) { return Math.round(n).toLocaleString("en-US").replace(/ | /g, " "); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* Accord : au singulier quand il y en a 1 ou 0 (« 1 malt », « 1 paire de chaussures », « 1 pierre brute »).
     On enlève le « s » final de chaque mot jusqu'au premier « de » ou à la première parenthèse. */
  function accord(n, mots) {
    if (n > 1) return mots;
    var fini = false;
    return mots.split(" ").map(function (m) {
      if (fini || m === "of" || m.charAt(0) === "(") { fini = true; return m; }
      if (/ss$/.test(m)) return m;   /* peaux → peau */
      return m.length > 2 && m.slice(-1) === "s" ? m.slice(0, -1) : m;
    }).join(" ");
  }
  function lienGuide(n, titre) { return '<a href="guide-' + (n < 10 ? "0" : "") + n + '.html">guide ' + n + (titre ? " “" + esc(titre) + "”" : "") + "</a>"; }
  function liensGuides(liste) { return "To understand: " + liste.map(function (g) { return lienGuide(g.n, g.titre); }).join(", ") + "."; }
  function ligneSource(src, relu) { return "Game version " + esc(J.version) + " · checked " + esc(relu || J.relu || "—") + " · source: " + esc(src) + "."; }
  /* Arrondi au-dessus, sans être trompé par les petites erreurs de calcul en virgule (129,6000001). */
  function haut(x) { return Math.ceil(Math.round(x * 1e6) / 1e6); }

  /* Lit un champ : un entier de 0 à max, ou { erreur } avec une phrase claire. vide0 = une case vide vaut zéro (cases facultatives). */
  function lire(input, nom, max, vide0) {
    max = max || MAX;
    var t = String(input.value).trim().replace(",", ".");
    if (t === "") return vide0 ? { v: 0 } : { erreur: "Enter a number in “" + nom + "”." };
    var v = Number(t);
    if (!isFinite(v)) return { erreur: "“" + nom + "”: digits only." };
    if (v < 0) return { erreur: "“" + nom + "” can't be negative." };
    if (Math.floor(v) !== v) return { erreur: "“" + nom + "”: enter a whole number (no decimals)." };
    if (v > max) return { erreur: "“" + nom + "”: " + nb(max) + " at most." };
    return { v: v };
  }
  /* Lit une liste de champs [id, nom, max, vide0] ; renvoie { v: {id: valeur}, err: [phrases] }. */
  function lireTout(champs) {
    var v = {}, err = [];
    champs.forEach(function (c) {
      var inp = $(c[0]), r = lire(inp, c[1], c[2], c[3]);
      inp.setAttribute("aria-invalid", r.erreur ? "true" : "false");
      if (r.erreur) err.push(r.erreur); else v[c[0]] = r.v;
    });
    return { v: v, err: err };
  }
  function erreurs(liste) { return '<p class="c-erreur" role="alert">' + liste.map(esc).join("<br>") + "</p>"; }
  /* étiquettes autorisées (D105) : ✔ sûr, selon des joueurs, non publié — jamais de losange ni de « à vérifier en jeu » */
  var MARQUES = { sur: '<span class="m m-ok">✔ confirmed</span>', joueurs: '<span class="m m-j">according to players</span>', "non-publie": '<span class="m m-v">not published</span>', "rapport-non-publie": '<span class="m m-v">ratio not published</span>', "non-confirme": '<span class="m m-v">not confirmed</span>' };
  function marque(e) { return " " + (MARQUES[e] || MARQUES["non-publie"]); }
  function gris(texte, e) { return '<p class="c-alerte c-gris">' + texte + marque(e) + "</p>"; }
  function notes(ul, liste) {
    ul.innerHTML = liste.map(function (n) {
      return '<li class="' + (n.sur ? "c-sur" : "c-pas-sur") + '">' + esc(n.texte) + (n.sur ? "" : marque(n.etiquette)) + "</li>";
    }).join("");
  }
  /* Jauge de l'hiver : la part du stock conseillé que tu as déjà (100 % = assez). */
  function jauge(cle, stock, besoin, nom) {
    var assez = stock >= besoin, pct = assez ? 100 : Math.floor(stock / besoin * 100);
    var dit = assez ? "Enough for winter" : pct + "% of the advised stock";
    return '<div class="c-jauge' + (assez ? " c-assez" : pct < 50 ? " c-bas" : "") + '" role="meter" aria-label="Winter gauge: ' + nom + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct +
      '" aria-valuetext="' + dit + '"><div class="c-jauge-fond"><div class="c-jauge-plein" data-cle="' + cle + '" style="width:' + pct + '%"></div></div>' +
      '<span class="c-jauge-texte">' + (assez ? "✓ " : "") + dit + "</span></div>";
  }
  function sansEnvoi(id) { $(id).addEventListener("submit", function (e) { e.preventDefault(); }); }

  /* ---------- En-tête et pied : version et date de relecture ---------- */
  $("c-version").innerHTML = "Figures for game version <b>" + esc(J.version) + "</b> · " + (J.relu ? "checked " + esc(J.relu) : "being checked") + ".";

  /* ---------- 1. PASSER L'HIVER ---------- */
  var H = J.hiver;
  $("h-depart").innerHTML = J.mois.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === H.moisDepartConseille ? " selected" : "") + ">" + m + "</option>"; }).join("");
  /* Les mois du mois de départ jusqu'à la fin de « moisFin » (mars), en passant par décembre si besoin. */
  function moisDe(depart) {
    var liste = [], m = depart;
    for (var k = 0; k < 12; k++) { liste.push(m); if (m === H.moisFin) break; m = m % 12 + 1; }
    return liste;
  }
  var hChamps = [["h-parcelles", "Number of burgage plots"], ["h-familles", "Number of families"],
    ["h-ateliers", "Workshops that burn fuel", MAX, true], ["h-stock-comb", "Fuel already in stock", 10000000, true],
    ["h-stock-nour", "Food already in stock", 10000000, true], ["h-niv2", "Families at level 2 or higher", MAX, true], ["h-niv3", "Of which level 3", MAX, true]];
  function calculHiver() {
    var r = lireTout(hChamps), out = $("r-hiver");
    if (r.err.length) { out.innerHTML = erreurs(r.err); return; }
    var v = r.v, depart = +$("h-depart").value, liste = moisDe(depart), n = liste.length;
    if (!v["h-parcelles"] && !v["h-familles"] && !v["h-ateliers"]) { out.innerHTML = '<p class="c-grand">Nothing to store: enter your number of plots and families.</p>'; return; }
    var parParcelle = liste.reduce(function (s, m) { return s + H.combustibleParMois[m - 1]; }, 0);
    var combParcelles = haut(v["h-parcelles"] * parParcelle * (1 + H.marge));
    var combAteliers = v["h-ateliers"] * H.combustibleParAtelier * n;
    var comb = combParcelles + combAteliers;
    var nour = haut(v["h-familles"] * H.nourritureParFamille * n * (1 + H.marge));
    var mComb = Math.max(0, comb - v["h-stock-comb"]), mNour = Math.max(0, nour - v["h-stock-nour"]);
    var charbon = $("h-charbon").checked;
    var periode = "from " + J.mois[depart - 1] + " 1 to the end of " + J.mois[H.moisFin - 1] + " (" + n + (n > 1 ? " months)" : " month)");
    var h = '<div class="c-cases">';
    h += '<div class="c-case"><span class="c-etiquette">Fuel to store</span><strong>' + nb(comb) + "</strong><span>" +
      nb(v["h-parcelles"]) + " plot" + (v["h-parcelles"] > 1 ? "s" : "") + " × " + parParcelle + " per plot = " + nb(v["h-parcelles"] * parParcelle) + ", + " + Math.round(H.marge * 100) + "% margin" +
      (combAteliers ? ", + " + nb(combAteliers) + " for workshops" : "") + ".";
    if (charbon) h += "<br>With the charcoal kiln: <b>" + nb(haut(comb / H.charbonsParBois)) + "</b> firewood to cut (1 firewood → " + H.charbonsParBois + " charcoal).";
    if (v["h-stock-comb"]) h += "<br>Already in stock: " + nb(v["h-stock-comb"]) + ". " + (mComb ? "You're short <b>" + nb(mComb) + "</b>." : "<b>You have enough.</b>");
    h += "</span>";
    if (v["h-stock-comb"] && comb) h += jauge("comb", v["h-stock-comb"], comb, "fuel");
    h += "</div>";
    h += '<div class="c-case"><span class="c-etiquette">Food to store</span><strong>' + nb(nour) + "</strong><span>" +
      nb(v["h-familles"]) + " famil" + (v["h-familles"] > 1 ? "ies" : "y") + " × " + n + (n > 1 ? " months = " : " month = ") + nb(v["h-familles"] * H.nourritureParFamille * n) + ", + " + Math.round(H.marge * 100) + "% margin." +
      (nour ? "<br>As bread: <b>" + nb(haut(nour / H.painsParFarineFour)) + "</b> flour at the communal oven, or <b>" + nb(haut(nour / H.painsParFarineBoulangerie)) + "</b> at the bakery." : "");
    if (v["h-stock-nour"]) h += "<br>Already in stock: " + nb(v["h-stock-nour"]) + ". " + (mNour ? "You're short <b>" + nb(mNour) + "</b>." : "<b>You have enough.</b>");
    h += "</span>";
    if (v["h-stock-nour"] && nour) h += jauge("nour", v["h-stock-nour"], nour, "food");
    h += "</div></div>";
    if (!v["h-stock-comb"] && !v["h-stock-nour"]) h += '<p class="c-phrase"><button type="button" class="c-ouvrir" data-champ="h-stock-comb">Enter what you already have in stock</button> to see the winter gauge.</p>';
    h += '<p class="c-phrase">Period: ' + periode + ".</p>";
    /* Vêtements, bière, chaussures (facultatif, selon des joueurs) */
    var lignes = [];
    H.biens.forEach(function (b) {
      var fam = b.niveau === 3 ? v["h-niv3"] : v["h-niv2"];
      if (fam) lignes.push("<b>" + nb(haut(fam * n / b.tousLes)) + "</b> " + b.nom + " (1 every " + b.tousLes + " months, level " + b.niveau + " families and up)");
    });
    if (lignes.length) h += gris("For the same " + n + (n > 1 ? " months: " : " month: ") + lignes.join(", ") + ".", "joueurs");
    if (v["h-niv3"] > v["h-niv2"] && v["h-niv2"] > 0) h += '<p class="c-alerte">Level 3 families are also level 2 or higher: their number can’t exceed the box above.</p>';
    if (charbon && comb > H.plafondCharbon) h += '<p class="c-alerte">Note: charcoal stock is capped at ' + nb(H.plafondCharbon) + marque("non-publie") + ". Beyond that, keep part of it as firewood.</p>";
    if (v["h-familles"] > v["h-parcelles"] && v["h-parcelles"] > 0) h += '<p class="c-phrase">You have more families than plots: that’s normal, a plot houses 1 family, or 2 if you add an extra dwelling' + marque("sur") + ". Fuel is counted per plot, not per family (official wiki “Fuel”)" + marque("sur") + ".</p>";
    if (depart !== H.moisDepartConseille) h += gris("Players advise having everything stocked by " + J.mois[H.moisDepartConseille - 1] + " 1.", "joueurs");
    out.innerHTML = h;
  }
  notes($("n-hiver"), H.notes);
  $("s-hiver").innerHTML = ligneSource(H.source);
  $("g-hiver").innerHTML = liensGuides(H.guides);
  hChamps.forEach(function (c) { $(c[0]).addEventListener("input", calculHiver); });
  /* Le bouton « Écris ce que tu as déjà en stock » ouvre « Plus de détails » et met le curseur dans la case du stock. */
  $("r-hiver").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".c-ouvrir") : null;
    if (!b) return;
    $("d-hiver").open = true;
    $(b.getAttribute("data-champ")).focus();
  });
  $("h-depart").addEventListener("change", calculHiver);
  $("h-charbon").addEventListener("change", calculHiver);
  sansEnvoi("f-hiver");
  calculHiver();

  /* ---------- 2. LE CALENDRIER ---------- */
  var C = J.calendrier;
  function ligneCal(c) {
    return '<li class="' + (c.sur ? "c-sur" : "c-pas-sur") + '"><span class="c-quoi">' + esc(c.quoi) + (c.sur ? "" : marque(c.etiquette)) + "</span>" +
      (c.guide ? '<span class="c-lien">' + lienGuide(c.guide) + "</span>" : "") + "</li>";
  }
  function blocMois(m, titre) {
    return '<div class="c-mois"><h3><span class="c-quand">' + titre + "</span> " + J.mois[m - 1] + "</h3><ol class=\"c-calendrier\">" +
      (C.mois[m] || []).map(ligneCal).join("") + C.chaqueMois.map(ligneCal).join("") + "</ol></div>";
  }
  $("c-mois").innerHTML = J.mois.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (i === 2 ? " selected" : "") + ">" + m + "</option>"; }).join("");
  function calendrier() { var m = +$("c-mois").value; $("l-calendrier").innerHTML = blocMois(m, "This month:") + blocMois(m % 12 + 1, "Next month:"); }
  $("c-mois").addEventListener("change", calendrier);
  sansEnvoi("f-calendrier");
  calendrier();
  $("l-annee").innerHTML = J.mois.map(function (_, i) { return blocMois(i + 1, ""); }).join("");
  $("s-calendrier").innerHTML = ligneSource(C.source);
  $("g-calendrier").innerHTML = liensGuides(C.guides);

  /* ---------- 3. REMONTER UNE CHAÎNE ---------- */
  var sel = $("c-produit");
  sel.innerHTML = J.chaines.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nom) + "</option>"; }).join("");
  function calculChaine() {
    var r = lireTout([["c-nombre", "I want"]]), out = $("r-chaine");
    if (r.err.length) { out.innerHTML = erreurs(r.err); return; }
    var demande = r.v["c-nombre"];
    if (demande === 0) { out.innerHTML = '<p class="c-grand">Zero requested: nothing to produce.</p>'; return; }
    var ch = J.chaines.filter(function (c) { return c.id === sel.value; })[0];
    var besoin = demande, arrondi = false;
    var h = '<ol class="c-etages"><li class="c-haut-chaine"><strong>' + nb(demande) + "</strong> " + esc(accord(demande, ch.unite)) + " per month</li>";
    ch.etages.forEach(function (e) {
      var parts = e.entrees.map(function (en) {
        var exact = besoin * en.qte / e.sortie, q = haut(exact);
        if (q !== exact) arrondi = true;
        return { q: q, de: en.de };
      });
      var recette = e.entrees.map(function (en) { return en.qte + " " + accord(en.qte, en.de); }).join(" + ");
      h += '<li><span class="c-bat">' + esc(e.batiment) + " (" + esc(recette) + " → " + e.sortie + ")" + (e.etiquette ? marque(e.etiquette) : "") + "</span>" +
        parts.map(function (p) { return "<strong>" + nb(p.q) + "</strong> " + esc(accord(p.q, p.de)); }).join(" + ") + " per month</li>";
      besoin = parts[0].q;
    });
    h += '<li class="c-depart">At the start: ' + esc(ch.depart) + "</li></ol>";
    if (arrondi) h += '<p class="c-phrase">Numbers are rounded up: you can’t make half an item.</p>';
    h += '<p class="c-phrase">To understand: ' + lienGuide(ch.guide) + ".</p>";
    out.innerHTML = h;
  }
  $("c-nombre").addEventListener("input", calculChaine);
  sel.addEventListener("change", calculChaine);
  sansEnvoi("f-chaine");
  calculChaine();

  /* L'armée */
  var A = J.armee;
  $("f-armee").innerHTML = A.pieces.map(function (p) {
    return "<label><span>" + esc(p.nom) + " <small>(" + esc(p.atelier) + ", " + p.qte + " " + esc((p.matiere === "lingots" ? "slab" : "plank") + (p.qte > 1 ? "s" : "")) + " → " + p.pieces + ")</small>" + (p.etiquette ? marque(p.etiquette) : "") + "</span>" +
      '<input type="number" id="a-' + esc(p.id) + '" inputmode="numeric" min="0" max="100000" step="1" placeholder="0"></label>';
  }).join("");
  var aChamps = A.pieces.map(function (p) { return ["a-" + p.id, p.nom, MAX, true]; });
  function calculArmee() {
    var r = lireTout(aChamps), out = $("r-armee");
    if (r.err.length) { out.innerHTML = erreurs(r.err); return; }
    var tot = { lingots: 0, planches: 0 }, det = { lingots: [], planches: [] };
    A.pieces.forEach(function (p) {
      var n = r.v["a-" + p.id];
      if (n) { var q = haut(n * p.qte / p.pieces); tot[p.matiere] += q; det[p.matiere].push(nb(n) + " " + esc(p.nom.toLowerCase()) + ": <b>" + nb(q) + "</b>"); }
    });
    if (!tot.lingots && !tot.planches) { out.innerHTML = '<p class="c-phrase">Enter a number of pieces to see the slabs, ore, planks and logs needed.</p>'; return; }
    var h = '<div class="c-cases">';
    if (tot.lingots) h += '<div class="c-case"><span class="c-etiquette">Iron slabs</span><strong>' + nb(tot.lingots) + "</strong><span>" + det.lingots.join("<br>") +
      "<br>That is <b>" + nb(haut(tot.lingots * A.minerai.entree / A.minerai.sortie)) + "</b> iron ore (" + esc(A.minerai.batiment) + ": " + A.minerai.entree + " ore → " + A.minerai.sortie + " slab).</span></div>";
    if (tot.planches) h += '<div class="c-case"><span class="c-etiquette">Planks</span><strong>' + nb(tot.planches) + "</strong><span>" + det.planches.join("<br>") +
      "<br>That is <b>" + nb(haut(tot.planches * A.troncs.entree / A.troncs.sortie)) + "</b> logs (" + esc(A.troncs.batiment) + ": " + A.troncs.entree + " log → " + A.troncs.sortie + " planks)" + (A.troncs.etiquette ? marque(A.troncs.etiquette) : "") + ".</span></div>";
    out.innerHTML = h + "</div>";
  }
  aChamps.forEach(function (c) { $(c[0]).addEventListener("input", calculArmee); });
  sansEnvoi("f-armee");
  calculArmee();

  notes($("n-chaine"), J.notesChaines);
  $("s-chaine").innerHTML = ligneSource(J.sourceChaines, J.reluChaines);
  $("g-chaine").innerHTML = liensGuides(J.guidesChaines);
})();
