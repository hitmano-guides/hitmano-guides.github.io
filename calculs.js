/* LES CALCULETTES : le calcul seulement. Aucun chiffre du jeu ici : ils sont tous dans chiffres-jeu.js.
   Rien n'est envoyé sur Internet, rien n'est gardé : tout se calcule dans la page. */
(function () {
  "use strict";
  var J = window.CHIFFRES_JEU;
  var MAX = 100000;
  function $(id) { return document.getElementById(id); }
  function nb(n) { return Math.round(n).toLocaleString("fr-BE").replace(/ | /g, " "); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* Accord : au singulier quand il y en a 1 ou 0 (« 1 malt », « 1 paire de chaussures », « 1 pierre brute »).
     On enlève le « s » final de chaque mot jusqu'au premier « de » ou à la première parenthèse. */
  function accord(n, mots) {
    if (n > 1) return mots;
    var fini = false;
    return mots.split(" ").map(function (m) {
      if (fini || m === "de" || m.charAt(0) === "(") { fini = true; return m; }
      if (/eaux$/.test(m)) return m.slice(0, -1);   /* peaux → peau */
      return m.length > 2 && m.slice(-1) === "s" ? m.slice(0, -1) : m;
    }).join(" ");
  }
  function lienGuide(n, titre) { return '<a href="guide-' + (n < 10 ? "0" : "") + n + '.html">guide ' + n + (titre ? " « " + esc(titre) + " »" : "") + "</a>"; }
  function liensGuides(liste) { return "Pour comprendre&nbsp;: " + liste.map(function (g) { return lienGuide(g.n, g.titre); }).join(", ") + "."; }
  function ligneSource(src, relu) { return "Version du jeu " + esc(J.version) + " · relu le " + esc(relu || J.relu || "—") + " · source&nbsp;: " + esc(src) + "."; }
  /* Arrondi au-dessus, sans être trompé par les petites erreurs de calcul en virgule (129,6000001). */
  function haut(x) { return Math.ceil(Math.round(x * 1e6) / 1e6); }

  /* Lit un champ : un entier de 0 à max, ou { erreur } avec une phrase claire. vide0 = une case vide vaut zéro (cases facultatives). */
  function lire(input, nom, max, vide0) {
    max = max || MAX;
    var t = String(input.value).trim().replace(",", ".");
    if (t === "") return vide0 ? { v: 0 } : { erreur: "Écris un nombre dans « " + nom + " »." };
    var v = Number(t);
    if (!isFinite(v)) return { erreur: "« " + nom + " » : écris seulement des chiffres." };
    if (v < 0) return { erreur: "« " + nom + " » ne peut pas être négatif." };
    if (Math.floor(v) !== v) return { erreur: "« " + nom + " » : écris un nombre entier (sans virgule)." };
    if (v > max) return { erreur: "« " + nom + " » : " + nb(max) + " au maximum." };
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
  var MARQUES = { sur: '<span class="m m-ok">✔ sûr</span>', joueurs: '<span class="m m-j">selon des joueurs</span>', "non-publie": '<span class="m m-v">non publié</span>', "rapport-non-publie": '<span class="m m-v">rapport non publié</span>', "non-confirme": '<span class="m m-v">non confirmé</span>' };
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
    var dit = assez ? "Assez pour l’hiver" : pct + " % du stock conseillé";
    return '<div class="c-jauge' + (assez ? " c-assez" : pct < 50 ? " c-bas" : "") + '" role="meter" aria-label="Jauge de l’hiver : ' + nom + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct +
      '" aria-valuetext="' + dit + '"><div class="c-jauge-fond"><div class="c-jauge-plein" data-cle="' + cle + '" style="width:' + pct + '%"></div></div>' +
      '<span class="c-jauge-texte">' + (assez ? "✓ " : "") + dit + "</span></div>";
  }
  function sansEnvoi(id) { $(id).addEventListener("submit", function (e) { e.preventDefault(); }); }

  /* ---------- En-tête et pied : version et date de relecture ---------- */
  $("c-version").innerHTML = "Chiffres pour la version <b>" + esc(J.version) + "</b> du jeu · " + (J.relu ? "relus le " + esc(J.relu) : "en cours de relecture") + ".";

  /* ---------- 1. PASSER L'HIVER ---------- */
  var H = J.hiver;
  $("h-depart").innerHTML = J.mois.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === H.moisDepartConseille ? " selected" : "") + ">" + m + "</option>"; }).join("");
  /* Les mois du mois de départ jusqu'à la fin de « moisFin » (mars), en passant par décembre si besoin. */
  function moisDe(depart) {
    var liste = [], m = depart;
    for (var k = 0; k < 12; k++) { liste.push(m); if (m === H.moisFin) break; m = m % 12 + 1; }
    return liste;
  }
  var hChamps = [["h-parcelles", "Nombre de parcelles"], ["h-familles", "Nombre de familles"],
    ["h-ateliers", "Ateliers qui brûlent", MAX, true], ["h-stock-comb", "Combustible déjà en stock", 10000000, true],
    ["h-stock-nour", "Nourriture déjà en stock", 10000000, true], ["h-niv2", "Familles de niveau 2 ou plus", MAX, true], ["h-niv3", "Dont de niveau 3", MAX, true]];
  function calculHiver() {
    var r = lireTout(hChamps), out = $("r-hiver");
    if (r.err.length) { out.innerHTML = erreurs(r.err); return; }
    var v = r.v, depart = +$("h-depart").value, liste = moisDe(depart), n = liste.length;
    if (!v["h-parcelles"] && !v["h-familles"] && !v["h-ateliers"]) { out.innerHTML = '<p class="c-grand">Rien à stocker&nbsp;: écris ton nombre de parcelles et de familles.</p>'; return; }
    var parParcelle = liste.reduce(function (s, m) { return s + H.combustibleParMois[m - 1]; }, 0);
    var combParcelles = haut(v["h-parcelles"] * parParcelle * (1 + H.marge));
    var combAteliers = v["h-ateliers"] * H.combustibleParAtelier * n;
    var comb = combParcelles + combAteliers;
    var nour = haut(v["h-familles"] * H.nourritureParFamille * n * (1 + H.marge));
    var mComb = Math.max(0, comb - v["h-stock-comb"]), mNour = Math.max(0, nour - v["h-stock-nour"]);
    var charbon = $("h-charbon").checked;
    var periode = "du 1<sup>er</sup> " + J.mois[depart - 1] + " à la fin de " + J.mois[H.moisFin - 1] + " (" + n + " mois)";
    var h = '<div class="c-cases">';
    h += '<div class="c-case"><span class="c-etiquette">Combustible à stocker</span><strong>' + nb(comb) + "</strong><span>" +
      nb(v["h-parcelles"]) + " parcelle" + (v["h-parcelles"] > 1 ? "s" : "") + " × " + parParcelle + " par parcelle = " + nb(v["h-parcelles"] * parParcelle) + ", + " + Math.round(H.marge * 100) + " % de marge" +
      (combAteliers ? ", + " + nb(combAteliers) + " pour les ateliers" : "") + ".";
    if (charbon) h += "<br>Avec la charbonnière&nbsp;: <b>" + nb(haut(comb / H.charbonsParBois)) + "</b> bois de chauffage à couper (1 bois → " + H.charbonsParBois + " charbons).";
    if (v["h-stock-comb"]) h += "<br>Déjà en stock&nbsp;: " + nb(v["h-stock-comb"]) + ". " + (mComb ? "Il te manque <b>" + nb(mComb) + "</b>." : "<b>Tu as assez.</b>");
    h += "</span>";
    if (v["h-stock-comb"] && comb) h += jauge("comb", v["h-stock-comb"], comb, "combustible");
    h += "</div>";
    h += '<div class="c-case"><span class="c-etiquette">Nourriture à stocker</span><strong>' + nb(nour) + "</strong><span>" +
      nb(v["h-familles"]) + " famille" + (v["h-familles"] > 1 ? "s" : "") + " × " + n + " mois = " + nb(v["h-familles"] * H.nourritureParFamille * n) + ", + " + Math.round(H.marge * 100) + " % de marge." +
      (nour ? "<br>En pain&nbsp;: <b>" + nb(haut(nour / H.painsParFarineFour)) + "</b> farines au four communal, ou <b>" + nb(haut(nour / H.painsParFarineBoulangerie)) + "</b> à la boulangerie." : "");
    if (v["h-stock-nour"]) h += "<br>Déjà en stock&nbsp;: " + nb(v["h-stock-nour"]) + ". " + (mNour ? "Il te manque <b>" + nb(mNour) + "</b>." : "<b>Tu as assez.</b>");
    h += "</span>";
    if (v["h-stock-nour"] && nour) h += jauge("nour", v["h-stock-nour"], nour, "nourriture");
    h += "</div></div>";
    if (!v["h-stock-comb"] && !v["h-stock-nour"]) h += '<p class="c-phrase"><button type="button" class="c-ouvrir" data-champ="h-stock-comb">Écris ce que tu as déjà en stock</button> pour voir la jauge de l’hiver.</p>';
    h += '<p class="c-phrase">Période&nbsp;: ' + periode + ".</p>";
    /* Vêtements, bière, chaussures (facultatif, selon des joueurs) */
    var lignes = [];
    H.biens.forEach(function (b) {
      var fam = b.niveau === 3 ? v["h-niv3"] : v["h-niv2"];
      if (fam) lignes.push("<b>" + nb(haut(fam * n / b.tousLes)) + "</b> " + b.nom + " (1 tous les " + b.tousLes + " mois, familles de niveau " + b.niveau + " et plus)");
    });
    if (lignes.length) h += gris("Pour les mêmes " + n + " mois&nbsp;: " + lignes.join(", ") + ".", "joueurs");
    if (v["h-niv3"] > v["h-niv2"] && v["h-niv2"] > 0) h += '<p class="c-alerte">Les familles de niveau 3 sont aussi de niveau 2 ou plus&nbsp;: leur nombre ne peut pas dépasser celui de la case du dessus.</p>';
    if (charbon && comb > H.plafondCharbon) h += '<p class="c-alerte">Attention&nbsp;: le stock de charbon est plafonné à ' + nb(H.plafondCharbon) + marque("non-publie") + ". Au-delà, garde une partie en bois de chauffage.</p>";
    if (v["h-familles"] > v["h-parcelles"] && v["h-parcelles"] > 0) h += '<p class="c-phrase">Tu as plus de familles que de parcelles&nbsp;: c’est normal, une parcelle loge 1 famille, ou 2 si tu ajoutes un logement en plus' + marque("sur") + ". Le combustible se compte par parcelle, pas par famille (wiki officiel «&nbsp;Fuel&nbsp;»)" + marque("sur") + ".</p>";
    if (depart !== H.moisDepartConseille) h += gris("Les joueurs conseillent d’avoir tout en stock au 1<sup>er</sup> " + J.mois[H.moisDepartConseille - 1] + ".", "joueurs");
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
  function calendrier() { var m = +$("c-mois").value; $("l-calendrier").innerHTML = blocMois(m, "Ce mois-ci&nbsp;:") + blocMois(m % 12 + 1, "Le mois suivant&nbsp;:"); }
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
    var r = lireTout([["c-nombre", "Je veux"]]), out = $("r-chaine");
    if (r.err.length) { out.innerHTML = erreurs(r.err); return; }
    var demande = r.v["c-nombre"];
    if (demande === 0) { out.innerHTML = '<p class="c-grand">Zéro demandé&nbsp;: rien à produire.</p>'; return; }
    var ch = J.chaines.filter(function (c) { return c.id === sel.value; })[0];
    var besoin = demande, arrondi = false;
    var h = '<ol class="c-etages"><li class="c-haut-chaine"><strong>' + nb(demande) + "</strong> " + esc(accord(demande, ch.unite)) + " par mois</li>";
    ch.etages.forEach(function (e) {
      var parts = e.entrees.map(function (en) {
        var exact = besoin * en.qte / e.sortie, q = haut(exact);
        if (q !== exact) arrondi = true;
        return { q: q, de: en.de };
      });
      var recette = e.entrees.map(function (en) { return en.qte + " " + accord(en.qte, en.de); }).join(" + ");
      h += '<li><span class="c-bat">' + esc(e.batiment) + " (" + esc(recette) + " → " + e.sortie + ")" + (e.etiquette ? marque(e.etiquette) : "") + "</span>" +
        parts.map(function (p) { return "<strong>" + nb(p.q) + "</strong> " + esc(accord(p.q, p.de)); }).join(" + ") + " par mois</li>";
      besoin = parts[0].q;
    });
    h += '<li class="c-depart">Au départ&nbsp;: ' + esc(ch.depart) + "</li></ol>";
    if (arrondi) h += '<p class="c-phrase">Les nombres sont arrondis au-dessus&nbsp;: on ne fait pas une demi-bière.</p>';
    h += '<p class="c-phrase">Pour comprendre&nbsp;: ' + lienGuide(ch.guide) + ".</p>";
    out.innerHTML = h;
  }
  $("c-nombre").addEventListener("input", calculChaine);
  sel.addEventListener("change", calculChaine);
  sansEnvoi("f-chaine");
  calculChaine();

  /* L'armée */
  var A = J.armee;
  $("f-armee").innerHTML = A.pieces.map(function (p) {
    return "<label><span>" + esc(p.nom) + " <small>(" + esc(p.atelier) + ", " + p.qte + " " + esc(p.qte > 1 ? p.matiere : p.matiere.replace(/s$/, "")) + " → " + p.pieces + ")</small>" + (p.etiquette ? marque(p.etiquette) : "") + "</span>" +
      '<input type="number" id="a-' + esc(p.id) + '" inputmode="numeric" min="0" max="100000" step="1" placeholder="0"></label>';
  }).join("");
  var aChamps = A.pieces.map(function (p) { return ["a-" + p.id, p.nom, MAX, true]; });
  function calculArmee() {
    var r = lireTout(aChamps), out = $("r-armee");
    if (r.err.length) { out.innerHTML = erreurs(r.err); return; }
    var tot = { lingots: 0, planches: 0 }, det = { lingots: [], planches: [] };
    A.pieces.forEach(function (p) {
      var n = r.v["a-" + p.id];
      if (n) { var q = haut(n * p.qte / p.pieces); tot[p.matiere] += q; det[p.matiere].push(nb(n) + " " + esc(p.nom.toLowerCase()) + "&nbsp;: <b>" + nb(q) + "</b>"); }
    });
    if (!tot.lingots && !tot.planches) { out.innerHTML = '<p class="c-phrase">Écris un nombre de pièces pour voir les lingots, le minerai, les planches et les troncs nécessaires.</p>'; return; }
    var h = '<div class="c-cases">';
    if (tot.lingots) h += '<div class="c-case"><span class="c-etiquette">Lingots de fer</span><strong>' + nb(tot.lingots) + "</strong><span>" + det.lingots.join("<br>") +
      "<br>Soit <b>" + nb(haut(tot.lingots * A.minerai.entree / A.minerai.sortie)) + "</b> minerais de fer (" + esc(A.minerai.batiment) + "&nbsp;: " + A.minerai.entree + " minerai → " + A.minerai.sortie + " lingot).</span></div>";
    if (tot.planches) h += '<div class="c-case"><span class="c-etiquette">Planches</span><strong>' + nb(tot.planches) + "</strong><span>" + det.planches.join("<br>") +
      "<br>Soit <b>" + nb(haut(tot.planches * A.troncs.entree / A.troncs.sortie)) + "</b> troncs (" + esc(A.troncs.batiment) + "&nbsp;: " + A.troncs.entree + " tronc → " + A.troncs.sortie + " planches)" + (A.troncs.etiquette ? marque(A.troncs.etiquette) : "") + ".</span></div>";
    out.innerHTML = h + "</div>";
  }
  aChamps.forEach(function (c) { $(c[0]).addEventListener("input", calculArmee); });
  sansEnvoi("f-armee");
  calculArmee();

  notes($("n-chaine"), J.notesChaines);
  $("s-chaine").innerHTML = ligneSource(J.sourceChaines, J.reluChaines);
  $("g-chaine").innerHTML = liensGuides(J.guidesChaines);
})();
