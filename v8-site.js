/* La recherche dans les 49 guides, et « J'ai un problème ». Rien n'est envoyé sur internet. */
(function () {
  'use strict';
  var d = document, T = {"un":"1 guide trouvé","des":" guides trouvés","rien":"Aucun titre, résumé ni chapitre ne contient ce mot. Essaie un autre mot, ou regarde ","faq":"la FAQ","no":"n° "};
  var f = d.getElementById('recherche'), mot = d.getElementById('mot'), sortie = d.getElementById('trouves');
  function plat(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').trim(); }
  function lien(u, t) { var a = d.createElement('a'); a.href = u; a.textContent = t; return a; }
  function chercher() {
    var mots = plat(mot.value).split(/\s+/).filter(Boolean); sortie.textContent = ''; sortie.hidden = !mots.length; if (!mots.length) return;
    var ok = window.GUIDES.filter(function (g) { var t = ' ' + plat(g[2]); return mots.every(function (m) { return t.indexOf(' ' + m) !== -1; }); });
    // d'abord les guides qui ont le mot exact : « sel » avant « selon »
    var exact = function (g) { var t = ' ' + plat(g[2]) + ' '; return mots.every(function (m) { return t.indexOf(' ' + m + ' ') !== -1; }) ? 0 : 1; };
    ok = ok.map(function (g, i) { return [exact(g), i, g]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
    var p = d.createElement('p');
    if (ok.length) p.textContent = ok.length === 1 ? T.un : ok.length + T.des;
    else { p.append(T.rien, lien('faq.html', T.faq), '.'); }
    sortie.appendChild(p); if (!ok.length) return;
    var ul = d.createElement('ul'); ok.forEach(function (g) { var li = d.createElement('li'), n = ('0' + g[0]).slice(-2); li.appendChild(lien('guide-' + n + '.html', T.no + g[0] + ' · ' + g[1])); ul.appendChild(li); }); sortie.appendChild(ul);
  }
  if (!f) return;
  mot.addEventListener('input', chercher);
  f.addEventListener('submit', function (e) { e.preventDefault(); chercher(); });
  mot.addEventListener('keydown', function (e) { if (e.key === 'Escape') { mot.value = ''; chercher(); } });
  d.addEventListener('mousedown', function (e) { if (!f.contains(e.target)) sortie.hidden = true; });
  mot.addEventListener('focus', chercher);

  var zone = d.getElementById('reponses'); if (!zone) return;
  var bs = [].slice.call(d.querySelectorAll('.cas button')), attend = zone.querySelector('.attend');
  function montrer(b) { bs.forEach(function (x) { var oui = x === b; x.setAttribute('aria-expanded', oui); d.getElementById(x.getAttribute('aria-controls')).hidden = !oui; }); attend.hidden = !!b; d.getElementById('duo').classList.toggle('ouvert', !!b); if (b) zone.querySelector('.reponse:not([hidden]) .fermer').focus({ preventScroll: true }); }
  // une adresse comme index.html#pb-faim ouvre la bonne réponse
  function parAdresse() { var b = bs.filter(function (x) { return '#' + x.getAttribute('aria-controls') === location.hash; })[0]; if (b) { montrer(b); d.getElementById('probleme').scrollIntoView(); } }
  addEventListener('hashchange', parAdresse); parAdresse();
  bs.forEach(function (b) { b.addEventListener('click', function () { montrer(b.getAttribute('aria-expanded') === 'true' ? null : b); }); });
  zone.addEventListener('click', function (e) { if (e.target.className !== 'fermer') return; var b = d.querySelector('.cas [aria-expanded="true"]'); montrer(null); if (b) b.focus(); });
})();
/* « Nous contacter », au pied de l'accueil, change seulement l'adresse : ouvrir la fenêtre. */
(function () {
  var fen = document.getElementById('contact'); if (!fen || !fen.showModal) return;
  addEventListener('hashchange', function () { if (location.hash === '#contact' && !fen.open) { fen.showModal(); history.replaceState(null, '', location.pathname + location.search); } });
})();
/* Page de guide : les colonnes de côté suivent la lecture, sans cacher leur bas quand elles dépassent l'écran. */
(function () {
  'use strict';
  var cs = document.querySelectorAll('.guide .gauche, .guide .droite');
  // un bloc « plus » disparaît, en partant du bas, si sa colonne dépasse le texte du milieu
  function ajuster() {
    var centre = document.querySelector('.guide .centre'), droite = document.querySelector('.guide .droite'); if (!centre) return;
    var plus = function (c) { return [].slice.call(c.querySelectorAll('.plus')); };
    var libre = function (c) { return innerWidth < 800 || (innerWidth < 1200 && c === droite); };
    // tout retirer avant de mesurer : la grille étire le milieu à la hauteur des côtés
    cs.forEach(function (c) { plus(c).forEach(function (x) { x.hidden = !libre(c); }); });
    var max = centre.offsetHeight + (innerWidth < 1200 && droite ? droite.offsetHeight + 14 : 0);
    cs.forEach(function (c) {
      if (libre(c)) return;
      // la colonne de la recherche tient aussi dans la fenêtre : sinon, en descendant, la case de recherche sortait en haut de l'écran
      // en bas de page, le pied prend aussi de la place
      var grille = c.parentElement.getBoundingClientRect().bottom + scrollY, sous = Math.max(0, document.documentElement.scrollHeight - grille);
      var haut = c === droite && !c.querySelector('.piste') ? Math.min(max, innerHeight - 24 - sous) : max;
      plus(c).every(function (x) { x.hidden = false; if (c.offsetHeight > haut) x.hidden = true; return !x.hidden; });
    });
  }
  function caler() { ajuster(); cs.forEach(function (c) { if (c.querySelector('.piste')) return; c.style.top = Math.min(12, innerHeight - c.offsetHeight - 12) + 'px'; }); }
  if (cs.length) { caler(); addEventListener('resize', caler); addEventListener('load', caler); }
})();
/* Le journal de l'accueil : « Voir tout » déplie les nouvelles plus anciennes, sur place. */
(function () {
  'use strict';
  var b = document.querySelector('.voir-tout button'); if (!b) return;
  b.addEventListener('click', function () {
    var r = [].slice.call(document.querySelectorAll('.journal .reste')); if (!r.length) return;
    r.forEach(function (x) { x.hidden = false; }); b.setAttribute('aria-expanded', 'true');
    r[0].tabIndex = -1; r[0].focus({ preventScroll: true }); b.parentNode.hidden = true; // la lecture continue à la sixième nouvelle
  });
})();
