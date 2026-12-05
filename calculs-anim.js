/* LES CALCULETTES : ce qui bouge (boutons + et −, chiffres qui défilent, étages qui s'allument, jauge qui se remplit).
   Aucun calcul ici : tout le calcul reste dans calculs.js. Si le système demande « moins d'animations »
   (réglage « mouvement réduit »), les chiffres et la jauge s'affichent tout de suite et rien ne clignote. */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  var calme = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function sansMouvement() { return calme.matches; }
  function nb(n) { return Math.round(n).toLocaleString("fr-BE").replace(/ | /g, " "); }

  /* ---------- 1. Boutons − et + à côté de chaque case à chiffres ---------- */
  function nomDe(input) {
    var span = input.closest("label") && input.closest("label").querySelector("span");
    var t = span ? span.firstChild && span.firstChild.nodeType === 3 ? span.firstChild.nodeValue : span.textContent : "";
    return t.replace(/\s+/g, " ").trim();
  }
  function changer(input, pas) {
    var max = Number(input.max) || 100000, min = Number(input.min) || 0;
    var t = String(input.value).trim().replace(",", "."), v = t === "" ? 0 : Number(t);
    if (!isFinite(v)) v = 0;
    v = Math.min(max, Math.max(min, Math.round(v) + pas));
    input.value = String(v);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function etatBoutons(input, moins, plus) {
    var t = String(input.value).trim(), v = Number(t.replace(",", "."));
    var max = Number(input.max) || 100000, min = Number(input.min) || 0;
    moins.disabled = t === "" || (isFinite(v) && v <= min);
    plus.disabled = isFinite(v) && t !== "" && v >= max;
  }
  function bouton(signe, texte, nom) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "c-pas-bouton";
    b.textContent = signe;
    b.setAttribute("aria-label", texte + " : " + nom);
    return b;
  }
  /* Garder le doigt (ou la souris) appuyé : le chiffre continue, puis va de 10 en 10. */
  function repeter(b, input, sens) {
    var attente = null, rythme = null, fois = 0;
    function stop() { clearTimeout(attente); clearInterval(rythme); attente = rythme = null; }
    b.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || b.disabled) return;
      e.preventDefault();
      fois = 0;
      changer(input, sens);
      attente = setTimeout(function () {
        rythme = setInterval(function () {
          if (b.disabled) { stop(); return; }
          fois++;
          changer(input, sens * (fois > 15 ? 10 : 1));
        }, 80);
      }, 450);
    });
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(function (ev) { b.addEventListener(ev, stop); });
    /* Clavier (Entrée, Espace) : un pas à chaque appui. La souris passe par « pointerdown » ci-dessus. */
    b.addEventListener("click", function (e) { if (e.detail === 0) changer(input, sens); });
  }
  Array.prototype.forEach.call(document.querySelectorAll(".c-champs input[type=number]"), function (input) {
    var nom = nomDe(input);
    /* Le nom lu par les lecteurs d'écran reste celui de la case, sans les « − » et « + » des boutons. */
    var span = input.closest("label") && input.closest("label").querySelector("span");
    if (span) { if (!span.id) span.id = "nom-" + input.id; input.setAttribute("aria-labelledby", span.id); }
    var boite = document.createElement("span");
    boite.className = "c-pas";
    input.parentNode.insertBefore(boite, input);
    var moins = bouton("−", "Enlever 1", nom), plus = bouton("+", "Ajouter 1", nom);
    boite.appendChild(moins); boite.appendChild(input); boite.appendChild(plus);
    repeter(moins, input, -1); repeter(plus, input, 1);
    input.addEventListener("input", function () { etatBoutons(input, moins, plus); });
    etatBoutons(input, moins, plus);
  });

  /* ---------- 2. Les chiffres défilent jusqu'au nouveau résultat ---------- */
  var avant = {};          /* dernier chiffre affiché, par zone et par place : « r-hiver:0 » → 130 */
  var jaugesAvant = {};    /* dernière largeur de chaque jauge, en % */
  var tour = {};           /* numéro de l'animation en cours dans chaque zone (une nouvelle annule l'ancienne) */
  function valeur(t) { return /^[\d\s  ]+$/.test(t) ? Number(t.replace(/\D/g, "")) : null; }
  function defiler(zone) {
    var id = zone.id, n = (tour[id] = (tour[id] || 0) + 1);
    var chiffres = [];
    Array.prototype.forEach.call(zone.querySelectorAll(".c-case strong, .c-etages li:not(.c-haut-chaine) strong"), function (el, i) {
      var fin = valeur(el.textContent.trim()), cle = id + ":" + i;
      if (fin === null) return;
      var debut = avant[cle];
      avant[cle] = fin;
      if (debut === undefined || debut === fin || sansMouvement()) return;
      chiffres.push({ el: el, debut: debut, fin: fin });
    });
    if (!chiffres.length) return;
    zone.setAttribute("aria-busy", "true");   /* les lecteurs d'écran attendent la fin pour lire le résultat */
    var t0 = null, duree = 450;
    chiffres.forEach(function (c) { c.el.textContent = nb(c.debut); });
    function image(t) {
      if (tour[id] !== n) return;
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / duree), e = 1 - Math.pow(1 - k, 3);
      chiffres.forEach(function (c) { c.el.textContent = nb(c.debut + (c.fin - c.debut) * e); });
      if (k < 1) requestAnimationFrame(image);
      else { chiffres.forEach(function (c) { c.el.textContent = nb(c.fin); }); zone.setAttribute("aria-busy", "false"); }
    }
    requestAnimationFrame(image);
  }

  /* ---------- 3. La jauge de l'hiver se remplit depuis son ancienne hauteur ---------- */
  function remplir(zone) {
    Array.prototype.forEach.call(zone.querySelectorAll(".c-jauge-plein"), function (el) {
      var cle = el.getAttribute("data-cle"), fin = parseFloat(el.style.width) || 0, debut = jaugesAvant[cle];
      jaugesAvant[cle] = fin;
      if (sansMouvement()) return;
      if (debut === undefined) debut = 0;
      if (debut === fin) return;
      el.style.width = debut + "%";
      void el.offsetWidth;            /* le navigateur pose l'ancienne largeur avant de glisser vers la nouvelle */
      el.classList.add("c-glisse");
      el.style.width = fin + "%";
    });
  }
  /* Sans stock écrit, la jauge disparaît : on oublie sa largeur pour qu'elle reparte de zéro. */
  function oublierJauges(zone) {
    ["comb", "nour"].forEach(function (cle) { if (!zone.querySelector('[data-cle="' + cle + '"]')) delete jaugesAvant[cle]; });
  }

  /* ---------- 4. Les étages de la chaîne s'allument l'un après l'autre, du départ jusqu'au produit ---------- */
  var rejouer = true;   /* vrai au début et à chaque changement de produit */
  function allumer(zone) {
    var etages = zone.querySelectorAll(".c-etages li");
    if (!etages.length || sansMouvement()) return;
    Array.prototype.forEach.call(etages, function (li, i) {
      li.style.setProperty("--rang", String(etages.length - 1 - i));
      li.classList.add("c-allume");
    });
  }
  var sel = $("c-produit");
  if (sel) sel.addEventListener("change", function () { rejouer = true; });

  /* ---------- On regarde chaque zone de résultat : à chaque nouveau calcul, on anime ---------- */
  ["r-hiver", "r-chaine", "r-armee"].forEach(function (id) {
    var zone = $(id);
    if (!zone) return;
    defiler(zone); remplir(zone);   /* le premier résultat, déjà affiché : on retient ses chiffres sans les animer */
    new MutationObserver(function () {
      defiler(zone);
      if (id === "r-hiver") { oublierJauges(zone); remplir(zone); }
      if (id === "r-chaine" && rejouer) { rejouer = false; allumer(zone); }
    }).observe(zone, { childList: true });   /* seulement quand calculs.js remplace le résultat, pas pendant le défilement */
  });

  /* La chaîne s'allume la première fois qu'elle arrive à l'écran. */
  var chaine = $("r-chaine");
  if (chaine && "IntersectionObserver" in window) {
    var vu = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { vu.disconnect(); if (rejouer) { rejouer = false; allumer(chaine); } }
    }, { threshold: 0.25 });
    vu.observe(chaine);
  }
})();
