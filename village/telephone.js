'use strict';
(() => { if (!document.documentElement.classList.contains('tel')) return;
Object.assign(TX, TX_DOIGT, { // trois consignes qui nommaient un bouton du PC
  retirerRond: ['Retirer le rond', 'Remove dot'], formePat: ['Pour choisir sa forme : « Outils », puis « Pâturage ».', 'To choose its shape: “Tools”, then “Pasture”.'], sr3: ['Parcelles : « Aimanter » (dans « Outils ») colle la façade à la courbe.', 'Plots: “Snap” (in “Tools”) fits the front to the curve.'], murPuis: ['Quand le mur est fini, touche-le : « + Porte » est dans « Réglages ».', 'Once the wall is finished, tap it: “+ Gate” is in “Settings”.'] }); PAS_DOIGT.forEach((l, i) => { TUTO.PAS[i].l = l; }); TUTO.FICHES[8].splice(0, 2, 'Autres outils', 'Other tools'); TUTO.FICHES[10].splice(0, 2, 'Les gestes', 'Gestures'); for (const k in FICHES_DOIGT) { const [f, n] = k.split('.'); TUTO.FICHES[f][2][n] = FICHES_DOIGT[k]; }
const M = { menu: ['Menu', 'Menu'], outils: ['Outils', 'Tools'], conseils: ['Conseils', 'Tips'], plus: ['Plus', 'More'], poser: ['Poser', 'Place'], arreter: ['Arrêter', 'Stop'], finirO: ['Finir', 'Done'], terminer: ['Terminer', 'Finish'], dernier: ['Dernier point', 'Last point'], plans: ['Choisir un plan', 'Choose a plan'],
  mur: ['Mur et porte', 'Wall and gate'], mesures: ['Mesures : ', 'Measures: '], site: ['Menu du site', 'Site menu'], fermer: ['Fermer', 'Close'], retirer: ['Retirer le point doré', 'Remove the gold dot'], retour: ['Retour', 'Back'], fleches: ['Pousser', 'Nudge'],
  ici: ['Ce village reste sur ce téléphone. Un village fait sur ton ordinateur n’apparaît pas ici, et l’inverse.', 'This village stays on this phone. A village made on your computer won’t show up here, and vice versa.'],
  partager: ['Partager', 'Share'], telecharger: ['Télécharger', 'Download'], imgNote: ['Image de tout ton village. Sur un terrain très étalé, elle est réduite.', 'A picture of your whole village. On a very spread-out map, it is scaled down.'], attente: ['Préparation de l’image…', 'Preparing the picture…'], rate: ['L’image n’a pas pu être préparée.', 'The picture could not be prepared.'],
  gauche: ['À gauche', 'Left'], haut: ['En haut', 'Up'], bas: ['En bas', 'Down'], droite: ['À droite', 'Right'],
  tb: ['Bâtiment à poser', 'Building to place'], tpn: ['Nouvelle parcelle', 'New plot'], tp: ['Parcelle choisie', 'Selected plot'], tc: ['Champ', 'Field'] };

// page ouverte dans une application (Facebook, Instagram…) : ni partage, ni téléchargement sûr, et un village à part
const DANS_APPLI = /; wv\)|FBAN|FBAV|FB_IAB|Instagram|Messenger/.test(navigator.userAgent);
M.appli = ['Pour garder l’image, fais une capture d’écran. Ton village reste dans cette application.', 'To keep the picture, take a screenshot. Your village stays inside this app.'];
M.quitter = ['Encore « Retour » pour quitter. Ton village est gardé.', 'Go back once more to leave. Your village is kept.'];
if (DANS_APPLI) M.ici = [M.ici[0] + ' Il reste aussi dans cette application : ton navigateur ne le voit pas.', M.ici[1] + ' It also stays inside this app: your browser cannot see it.'];
// iPhone et iPad : tous leurs navigateurs sont faits comme Safari
const IOS = !!(window.CSS && CSS.supports && CSS.supports('-webkit-touch-callout', 'none'));
if (IOS) { M.ici = [M.ici[0] + ' Après 7 jours sans visite, l’iPhone peut l’effacer : enregistre son image.', M.ici[1] + ' After 7 days without a visit, the iPhone may erase it: save its picture.'];
  TUTO.PAS[7].l = TUTO.PAS[7].l.map((l, i) => i === 1 ? ['Ton village reste là quand tu fermes la page. Après 7 jours sans visite, l’iPhone peut l’effacer.', 'Your village stays when you close the page. After 7 days without a visit, the iPhone may erase it.'] : l);
  TX.imageOk = ['Si l’iPhone le demande, touche « Télécharger » : l’image va dans Fichiers.', 'If the iPhone asks, tap “Download”: the picture goes to Files.']; }

window.PTV_TELEPHONE = A => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], en = () => A.reg.lang === 'en', m = k => A.tx(M[k]), t = A.t, e_ = A.ech, sur = A.sur;
const cree = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
const signe = s => IOS ? s.replace(/[⚙✔]/g, '$&\uFE0E') : s, B = (attr, txt, cl = '', plus = '') => `<button type="button" ${attr} class="tb ${cl}"${plus}>${signe(txt)}</button>`, non = v => v ? ' disabled' : '';

// ---------- les pièces : la barre du haut, celle du bas, le panneau qui monte
const haut = cree(`<div id="tl-haut">${B('data-f="site"', '☰', 'g', ` aria-label="${m('site')}"`)}${B('data-f="plans"', '', 'p')}</div>`), titre = haut.lastElementChild;
const pied = cree('<div id="tl-pied"></div>'), fiche = cree(`<section id="tl-fiche" role="dialog" tabindex="-1" hidden><header><i></i><h2></h2>${B('data-f="fermer"', '✕', 'g', ` aria-label="${m('fermer')}"`)}</header><div id="tl-corps"><div id="tl-poser"></div><div id="tl-html"></div></div></section>`);
const image = cree(`<dialog id="tl-image"><h2></h2><p class="att"></p><img alt=""><p class="note"></p><div>${B('data-f="imageX"', '✕', 'g', ` aria-label="${m('fermer')}"`)}${B('data-f="telecharger"', '')}${B('data-f="partager"', '', 'or')}</div></dialog>`);
document.body.append(haut, pied, fiche, image); haut.append($('#b-annuler'), $('#b-retablir')); $('#b-annuler').setAttribute('aria-label', t('annuler'));
const corps = fiche.querySelector('#tl-corps'), html = corps.querySelector('#tl-html'); corps.querySelector('#tl-poser').append($('.cherche'), $('#liste')); corps.append($('#panneau'), $('#mini')); document.body.append($('#tuto'));
$('#cherche').setAttribute('enterkeyhint', 'search'); $('#cherche').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

// ---------- le panneau
let ouverte = '', piedH = '', htmlH = '', fleches = false, relier = 0;
const choix = l => '<div class="gr">' + l.join('') + '</div>', bascule = (k, n) => B(`data-a="bascule:${k}"`, e_(n + t(A.reg[k] ? 'on' : 'off')), '', ` aria-pressed="${A.reg[k]}"`), aff = (k, n) => bascule(k, n || t(({ aimant: 'aimanter', fertile: 'fertilite' })[k] || k));
const plans = tous => ['plan1', 'plan2', 'plan3', 'vide'].filter(k => tous || k !== A.plan.fond || k === 'vide').map(k => B('data-a="plan:' + k + '"', e_(t(k)), tous && k === A.plan.fond ? 'or' : ''));
const retourPlan = () => A.plan.fond !== 'vide' && A.plan.mod ? [B('data-a="plan:' + A.plan.fond + '"', e_(t('retourPlan')))] : [];
const PAGES = {
  outils: () => choix([['outil:parcelle', t('parcelle')], ['outil:route', t('route')], ['outil:champ', t('champ')], ['outil:pature', t('pature')], ['outil:effacer', t('gomme')], ['mur', m('mur')], ['zone', t('zone')], ['falaise', t('falaise')]].map(([a, n]) => B(`data-a="${a}"`, e_(n)))) + choix([aff('aimant'), aff('noms'), aff('zones'), aff('fertile'), aff('mesures', m('mesures'))]),
  plans: () => choix([...plans(true), ...retourPlan()]),
  plus: () => choix([...plans(false), ...retourPlan(), B('data-f="image"', e_(t('image'))), B('data-a="toutEffacer"', e_(t('toutEffacer'))), B('data-f="tuto"', e_(A.tx(TUTO.bouton))), B('data-f="carte"', e_(t('petiteCarte'))), B('data-f="langue"', 'Français / English'), B('data-f="site"', e_(m('site'))), ...(A.SITE ? [`<a class="tb" href="mon-village.html">${e_(t('calculer'))}</a>`] : [])]) + `<p class="note">${e_(m('ici'))}</p>`,
  site: () => { const l = [...$$('#menu-site a'), ...$$('.barre .contact-bouton')].map(a => `<a class="tb" href="${e_(a.getAttribute('href'))}"${a.getAttribute('aria-current') ? ' aria-current="page"' : ''}>${e_(a.textContent.trim())}</a>`), v = $('footer .lien-prive'); return choix([...l, ...(v ? [`<a class="tb" href="${e_(v.getAttribute('href'))}">${e_(v.textContent)}</a>`] : [])]) + `<p class="note"><b>${e_(t('titre'))} · ${e_(t('beta'))}</b><br>${e_(t('credit'))}</p>`; },
  tuto: () => '<div class="gr deux">' + B('data-f="onglet:0"', e_(A.tx(TUTO.onglets[0]))) + B('data-f="onglet:1"', e_(A.tx(TUTO.onglets[1])), 'or') + '</div>' + TUTO.FICHES.map(([f, a, l], i) => { const o = A.tuto.fiche === i; return `<button type="button" class="fam" data-f="page:${i}" aria-expanded="${o}"><span>${o ? '▾' : '▸'} ${e_(A.tx([f, a]))}</span></button>` + (o ? '<ul>' + l.map(x => `<li>${e_(A.tx(x))}</li>`).join('') + '</ul>' : ''); }).join('') };
function titreDe(k) { const o = A.choisi(), b = A.br, u = A.outil; if (k !== 'reglages') return { poser: t('aPoser'), conseils: m('conseils'), outils: m('outils'), plus: m('plus'), plans: m('plans'), site: m('site'), carte: t('petiteCarte'), tuto: A.tx(TUTO.titre) }[k];
  if (b) return b.t === 'p' ? m(b.remplace ? 'tp' : 'tpn') : t({ m: 'murNouv', r: 'routeNouv', c: 'champ', e: 'pature', z: 'zone' }[b.t]); if (u && u.k === 'b') return A.nomIt(A.IMG[u.n].it);
  if (o) return o.t === 'b' ? A.nomIt(A.IMG[o.n].it) : o.t === 'p' ? m('tp') : t({ r: 'routeChoisie', m: 'murChoisi', c: 'champ', e: 'pature', z: 'zone', f: 'foret' }[o.t] || (o.k === 'riv' ? 'eau' : o.k)); if (u) return t({ route: 'routeNouv', mur: 'murNouv', parcelle: 'parcelle', champ: 'champ', pature: 'pature', zone: 'zone' }[u.k] || u.k); return t('reglages'); }
function remplir() { if (!ouverte) return; const ti = titreDe(ouverte), h2 = fiche.querySelector('h2'); if (h2.textContent !== ti) { h2.textContent = ti; fiche.setAttribute('aria-label', ti); } const h = PAGES[ouverte] ? PAGES[ouverte]() : ''; if (h !== htmlH) { const f = document.activeElement, q = f && html.contains(f) ? f.dataset.a ? `[data-a="${f.dataset.a}"]` : `[data-f="${f.dataset.f}"]` : ''; html.innerHTML = htmlH = h; if (q) { const n = html.querySelector(q); if (n) n.focus({ preventScroll: true }); } } }
const famille = () => { const f = $('#liste .fam[aria-expanded=true]'); if (f) corps.scrollTop += f.getBoundingClientRect().top - $('.cherche').getBoundingClientRect().bottom; }; // la famille ouverte juste sous la recherche
$('#liste').addEventListener('click', e => { if (e.target.closest('.fam')) setTimeout(famille, 0); }); $('#cherche').addEventListener('input', () => { corps.scrollTop = 0; });
function ouvrir(k) { if (ouverte === k) return fermer(); ouverte = k; fiche.dataset.k = k; fiche.style.transform = ''; fiche.hidden = false; document.documentElement.classList.add('tl-monte'); remplir(); corps.scrollTop = 0; if (k === 'poser') famille(); fiche.focus({ preventScroll: true }); A.petite(); vise(); }
function fermer() { if (!ouverte) return; if (fiche.contains(document.activeElement)) document.activeElement.blur(); ouverte = ''; fiche.hidden = true; document.documentElement.classList.remove('tl-monte'); fiche.dataset.k = ''; A.petite(); vise(); }
{ const h = fiche.querySelector('header'); let y0 = null, y = 0; // glisser vers le bas ferme
  h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; y = 0; h.setPointerCapture(e.pointerId); }); h.addEventListener('pointermove', e => { if (y0 === null) return; y = Math.max(0, e.clientY - y0); fiche.style.transform = y ? `translateY(${y}px)` : ''; });
  const fin = e => { if (y0 === null) return; y0 = null; fiche.style.transform = ''; if (e.type === 'pointerup' && y > 60) fermer(); }; h.addEventListener('pointerup', fin); h.addEventListener('pointercancel', fin); }
const vv = window.visualViewport; if (vv) { const f = () => { document.documentElement.style.setProperty('--clavier', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px'); document.documentElement.style.setProperty('--vu', Math.round(vv.height) + 'px'); }; vv.addEventListener('resize', f); vv.addEventListener('scroll', f); f(); }

// ---------- la barre du bas : elle suit ce qu'on fait
const couche = () => matchMedia('(orientation:landscape)').matches, L = (...l) => '<div class="l">' + l.filter(Boolean).join('') + '</div>', regl = () => B('data-f="reglages"', '⚙ ' + e_(t('reglages'))), arret = n => B('data-a="laisser"', '✕ ' + e_(n));
const retirable = o => o && A.selPt >= 0 && o.pts && o.pts.length > (A.ouvert(o) ? 2 : 3);
function barre() { const b = A.br, u = A.outil, k = u && u.k, o = A.choisi(), txt = $('#aide').textContent; let a = txt, l;
  if (b) { l = b.pret ? [L(arret(t('laisser')), regl(), B('data-a="valider"', '✔ ' + e_(t('valider')), 'or'))] : [L(arret(t('laisser')), B('data-f="dernier"', '↶ ' + e_(m('dernier'))), b.t === 'p' ? '' : B('data-a="valider"', '✔ ' + e_(m('terminer')), 'or', non(b.q.length < A.minB())))]; }
  else if (k === 'b') { const v = !u.porte && A.IMG[u.n].it[4].length > 1; l = [L(B('data-f="finir"', '✕ ' + e_(m('arreter'))), u.porte ? '' : B('data-a="tourner"', '↻ ' + e_(t('tourner'))), v ? regl() : '', B('data-f="poser"', '✔ ' + e_(m('poser')), 'or', non(!A.souris)))]; }
  else if (A.PINC[k]) { a = t(k) + ' · ' + txt; const T = [[25, 'petit'], [45, 'moyen'], [75, 'grand']].map(([r, n]) => B('data-a="ray:' + r + '"', e_(t(n)), A.reg.r === r ? 'or' : '', ` aria-pressed="${A.reg.r === r}"`)), f = B('data-f="finir"', '✔ ' + e_(m('finirO')), couche() ? '' : 'or'); l = couche() ? [L(...T, f)] : [L(...T), L(f)]; }
  else if (k === 'effacer') l = [L(B('data-a="annuler"', '↶ ' + e_(t('annuler')), '', non($('#b-annuler').disabled)), B('data-f="finir"', '✔ ' + e_(m('finirO')), 'or'))];
  else if (k === 'porter') l = [L(B('data-f="lacher"', '✕ ' + e_(m('arreter'))))];
  else if (k) { if (k === 'route' && A.depart) a = t('depart'); l = [L(k === 'parcelle' && !o ? '' : regl(), B('data-f="finir"', '✔ ' + e_(m('finirO')), 'or'))]; }
  else if (o) { const F = [['-1,0', '←', 'gauche'], ['0,-1', '↑', 'haut'], ['0,1', '↓', 'bas'], ['1,0', '→', 'droite']].map(([d, s, n]) => B(`data-d="${d}"`, s, 'fl', ` aria-label="${m(n)}"`)), ret = retirable(o) ? B('data-a="moinsPt"', '✕ ' + e_(m('retirer'))) : '';
    const dep = B('data-a="porter"', '✥ ' + e_(t('deplacer'))), tou = A.tournable(o) ? B('data-a="tourner"', '↻ ' + e_(t('tourner'))) : '', cop = B('data-a="copier"', '⧉ ' + e_(t('copier'))), eff = B('data-a="suppr"', '✕ ' + e_(t('effacer'))), fin = B('data-f="finir"', '✔ ' + e_(m('finirO')), 'or'); // sans « Finir », un village serré ne laisse aucun coin vide où toucher pour lâcher l'objet
    if (couche()) l = fleches ? [L(...F, B('data-f="fleches"', '✕', 'g', ` aria-label="${m('retour')}"`))] : [L(ret), L(dep, tou, cop, eff, regl(), fin, B('data-f="fleches"', '←↑↓→', '', ` aria-label="${m('fleches')}"`))]; else l = [L(...F), L(ret), L(dep, tou, cop), L(eff, regl(), fin)]; }
  else { const n = A.conflits().rouge.size; a = ''; l = [L(B('data-f="ouvre:poser"', e_(t('aPoser'))), B('data-f="ouvre:outils"', e_(m('outils'))), B('data-f="ouvre:conseils"', e_(m('conseils')) + (n ? `<i class="pastille" aria-label="${e_(t(n > 1 ? 'chevauche2' : 'chevauche'))}">${n}</i>` : '')), B('data-f="ouvre:plus"', e_(m('plus'))))]; }
  if (!o || k || b) fleches = false;
  const h = (a ? `<p class="aide">${e_(a)}</p>` : '') + l.filter(x => x !== L()).join(''); if (h === piedH) return false; const f = document.activeElement, q = f && pied.contains(f) ? (f.dataset.a ? `[data-a="${f.dataset.a}"]` : f.dataset.f ? `[data-f="${f.dataset.f}"]` : `[data-d="${f.dataset.d}"]`) : ''; pied.innerHTML = piedH = h; if (q) { const n = pied.querySelector(q); if (n) n.focus({ preventScroll: true }); }
  document.documentElement.style.setProperty('--pied', pied.offsetHeight + 'px'); return true; }
let selVu = null; // l'objet qu'on vient de choisir ne reste pas caché sous la barre du bas
function degager(change) { const o = A.choisi(); if (!o) { selVu = null; return; } if (A.geste || o.id === selVu && !change) return; selVu = o.id; const q = A.D.boite(A.contour(o).map(A.ec)), bas = A.H - pied.offsetHeight - 14, ha = 66, c = (q[1]+q[3])/2; let d = 0; if (q[3] - q[1] < bas - ha) { if (q[3] > bas) d = q[3] - bas; else if (q[1] < ha) d = q[1] - ha; } else if (c > bas) d = c - bas + 40; if (d) { A.ajuste = ''; A.vue.y += d/A.vue.s; A.borner(); A.bouge(); } }
function maj() { const T = t(A.plan.fond) + (A.plan.mod ? ' · ' + t('modifie') : ''); if (titre.dataset.n !== T) { titre.dataset.n = T; titre.innerHTML = `<span>${e_(T)}</span> ▾`; } if (ouverte === 'outils' && A.outil) fermer(); if (ouverte === 'reglages' && !A.outil && !A.br && !A.choisi()) fermer(); const c = barre(); remplir(); vise(); degager(c); }

// ---------- vue
const G = 52, P = 62;
function borner() { const v = A.vue, C = A.CARTE; v.s = Math.max(A.sMin(), Math.min(1.7, v.s)); const s = v.s, w = A.W/s, h = A.H/s, hu = h - (G+P)/s, bo = (x, a, b) => Math.max(a, Math.min(b, x)); v.x = w >= C.w ? C.x0 - (w-C.w)/2 : bo(v.x, C.x0 - 60/s, C.x1 - w + 60/s); v.y = hu >= C.h - .5 ? C.y0 - G/s - (hu-C.h)/2 : bo(v.y, C.y0 - 60/s, C.y1 - h + (couche() ? 74 : 215)/s); }
function village() { const v = A.vue, N = A.ANCIEN, b = A.boiteVillage(), o = A.plan.o.filter(o => o.t === 'b' || o.t === 'p').map(o => o.t === 'b' ? [o.x, o.y] : A.D.centre(o.q)); let c = [(N.x0+N.x1)/2, (N.y0+N.y1)/2]; v.s = A.sVil()*1.82;
  if (b && (A.plan.mod || A.plan.fond === 'vide')) { c = [(b.x0+b.x1)/2, (b.y0+b.y1)/2]; const f = Math.min((A.W-20)/b.w, (A.H-G-P)/b.h); if (f < v.s && o.length) { const g = [0, 1].map(i => o.reduce((s, p) => s + p[i], 0)/o.length); c = o.reduce((a, p) => Math.hypot(p[0]-g[0], p[1]-g[1]) < Math.hypot(a[0]-g[0], a[1]-g[1]) ? p : a); } } // trop étalé pour tenir : au plus près du milieu des maisons
  A.ajuste = 'village'; v.x = c[0] - A.W/2/v.s; v.y = c[1] - (A.H + G - P)/2/v.s; borner(); A.loupe(); A.sale(true); }
const enVue = p => [Math.max(20, Math.min(A.W-20, p[0])), Math.max(74, Math.min(A.H - pied.offsetHeight - 20, p[1]))];

// ---------- les doigts. Glisser ne pose jamais rien ; un second doigt annule tout.
const doigts = new Map(); let g = null, dernier = null; // g : ce que font les doigts en ce moment
const D = A.D, loinDe = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
const surFantome = E => { if (!A.outil || A.outil.k !== 'b' || !A.souris) return false; const f = A.fantome(A.souris), q = D.dessin(f) || D.cadre(f, 1); return loinDe(A.ec([f.x, f.y]), E) < 34 || loinDe(A.ec(A.souris), E) < 34 || D.dans(A.mo(E), q); };
function prise(E, r = 22) { // ce que ce doigt attrape, sinon rien : la carte bouge
  const p = A.mo(E), k = A.outil && A.outil.k, b = A.br; if (A.PINC[k]) return { k: 'peint' };
  if (b) { if (!b.pret || b.t !== 'p') return null; let i = -1, d = r + 6; b.q.forEach((c, j) => { const x = loinDe(A.ec(c), E); if (x < d) { d = x; i = j; } }); return i < 0 ? null : { k: 'coin', i, c: A.ec(b.q[i]) }; }
  if (k === 'b') return surFantome(E) ? { k: 'fantome' } : null; if (k === 'effacer' || k === 'porter') return null;
  const o = A.choisi(); if (!o) return null; let m_ = null; const mieux = (d, x) => { if (d <= r && (!m_ || d < m_.d)) m_ = { ...x, d }; };
  if (A.tournable(o)) mieux(loinDe(A.poignee(o), E), { k: 'tour', c: null });
  if (!/^[bsf]$/.test(o.t)) { (o.t === 'p' ? o.q : o.pts).forEach((c, i) => mieux(loinDe(A.ec(c), E), { k: 'pt', i, c: A.ec(c) })); if (o.t !== 'p') A.milieux(o).forEach((c, j) => { const d = loinDe(A.ec(c), E); mieux(d + 5 > r ? d : d + 5, { k: 'plus', j, c: A.ec(c) }); }); }
  const l = A.contour(o), dedans = !A.ouvert(o) && o.t !== 's' && (D.dans(p, l) || D.dans(p, A.autour(o))), mi = A.ec(o.t === 'b' ? [o.x, o.y] : D.centre(l)), dm = loinDe(mi, E);
  if (o.t === 'p') { const h = A.ec(D.bi(o.q, ...D.posMaison(o))), q = D.boite(o.q.map(A.ec)); if (Math.min(q[2]-q[0], q[3]-q[1]) > 70 && loinDe(h, E) < Math.max(18, 14*A.vue.s) && (!m_ || loinDe(h, E) < m_.d)) return { k: 'maison' }; }
  if (m_ && !(dedans && dm < m_.d) && !(dm < 12 && !A.ouvert(o) && o.t !== 's')) return m_;
  if (dedans || (!A.ouvert(o) && !/^[sf]$/.test(o.t) && dm < 22) || A.sousDe(p, false, 5, 9) === o || (A.ouvert(o) && D.proche(D.ligne(o), p).d*A.vue.s < 16) || (/^[sf]$/.test(o.t) && A.sousDe(p, true, 5, 9) === o)) return { k: 'glisse' };
  return null; }
const faux = (e, x = 0, y = 0) => ({ clientX: e.clientX - x, clientY: e.clientY - y, shiftKey: false, timeStamp: e.timeStamp });
function commencer(e) { // le doigt a bougé de plus de 10 points
  const q = g.prise, E = g.E, p = A.mo(E); if (!q) { g.fait = 'carte'; return; } A.finPousse(); g.fait = q.k; g.dx = g.dy = 0;
  if (q.k === 'fantome') { g.s0 = A.souris.slice(); return; }
  A.bas = { e: E, p, v: { ...A.vue }, id: e.pointerId, loin: true }; const o = A.choisi(), avant = JSON.stringify(A.plan); if (q.c) { g.dx = E[0] - q.c[0]; g.dy = E[1] - q.c[1]; }
  if (q.k === 'peint') A.geste = { k: 'peint', pts: [A.dansCarte(p).map(A.r1)] };
  if (q.k === 'coin') { g.br0 = JSON.stringify([A.br.q, A.br.sn]); A.geste = { k: 'coin', i: q.i }; A.selPt = q.i; }
  if (q.k === 'tour') A.geste = { k: 'tour', id: o.id, avant, o0: A.copie(o), c: o.t === 'b' ? [o.x, o.y] : D.centre(A.contour(o)) };
  if (q.k === 'pt') { A.selPt = q.i; A.geste = { k: 'pt', id: o.id, avant }; }
  if (q.k === 'plus') { A.ajouterPt(o, q.j, A.milieux(o)[q.j]); A.change(); A.geste = { k: 'pt', id: o.id, avant, neuf: 1 }; }
  if (q.k === 'maison') A.geste = { k: 'maison', id: o.id, avant };
  if (q.k === 'glisse') A.geste = { k: 'glisse', id: o.id, avant, p0: p, o0: A.copie(o) }; }
function interrompre() { if (A.geste && A.geste.k === 'peint' && A.geste.pts.length > 6) finGeste(g.e); else if (A.geste || A.bas) A.lacher(true); if (!A.outil || A.outil.k !== 'b') A.souris = null; if (g && g.fait === 'fantome') A.souris = g.s0; if (g && g.br0 && A.br) { [A.br.q, A.br.sn] = JSON.parse(g.br0); A.sale(); A.maj(); } }
function finGeste(e) { A.relache(faux(e, g.dx, g.dy)); A.souris = null; A.sale(); }
const ecartDoigts = () => { const [a, b] = [...doigts.values()]; return { d: Math.max(20, loinDe(a, b)), m: [(a[0]+b[0])/2, (a[1]+b[1])/2] }; };
function pincer() { const c = ecartDoigts(); g = { fait: 'pince', d: c.d, s: A.vue.s, a: A.mo(c.m) }; }
for (const z of [sur, fiche.querySelector('header'), $('#mini-vue')]) for (const k of ['touchstart', 'touchmove', 'touchend']) z.addEventListener(k, e => { if (e.cancelable && !e.target.closest('button')) e.preventDefault(); }, { passive: false }); // sans cela, le navigateur croit à un défilement lancé et avale le toucher suivant
const oublier = () => { doigts.clear(); if (g) { interrompre(); g = null; } }; // un doigt levé sans prévenir (appel, retour à l'accueil) ne doit pas rester compté
sur.addEventListener('pointerdown', e => { if (e.isPrimary && doigts.size) oublier(); if (!A.pret || e.button > 0 || doigts.size > 1) return; e.preventDefault(); if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur(); try { sur.setPointerCapture(e.pointerId); } catch {}
  const E = A.ici(e); doigts.set(e.pointerId, E); if (doigts.size === 2) { interrompre(); return pincer(); } g = { E, e, t: e.timeStamp, v: { ...A.vue }, prise: prise(E), fait: '' }; });
sur.addEventListener('pointermove', e => { if (!doigts.has(e.pointerId) || !g) return; const E = A.ici(e); doigts.set(e.pointerId, E); const v = A.vue;
  if (g.fait === 'pince') { if (doigts.size < 2) return; const c = ecartDoigts(); v.s = g.s*c.d/g.d; borner(); v.x = g.a[0] - c.m[0]/v.s; v.y = g.a[1] - c.m[1]/v.s; borner(); A.ajuste = v.s <= A.sMin()*1.001 ? 'tout' : ''; return A.bouge(); }
  if (!g.fait) { if (loinDe(E, g.E) <= (g.prise && g.prise.k === 'peint' ? 6 : 10)) return; commencer(e); } g.e = e;
  if (g.fait === 'carte') { A.ajuste = ''; v.x = g.v.x - (E[0]-g.E[0])/v.s; v.y = g.v.y - (E[1]-g.E[1])/v.s; borner(); A.bouge(); const n = A.nette; if (n && (Math.abs(n.x-v.x)*v.s > A.W*.3 || Math.abs(n.y-v.y)*v.s > A.H*.3)) A.sale(true); return; } // on refait l'image avant que le bord vide ne se voie trop
  if (g.fait === 'fantome') { A.souris = A.dansCarte([g.s0[0] + (E[0]-g.E[0])/v.s, g.s0[1] + (E[1]-g.E[1])/v.s]); return A.sale(); }
  if (!A.geste) return; A.mouvement(faux(e, g.dx, g.dy)); if (A.geste && A.geste.k !== 'peint') A.souris = null; });
sur.addEventListener('pointerup', e => { if (!doigts.delete(e.pointerId) || !g) return; if (g.fait === 'pince') { if (doigts.size === 1) { const E = [...doigts.values()][0]; g = { E, e, v: { ...A.vue }, fait: 'carte' }; } else g = null; return; }
  const E = A.ici(e), h = g; if (h.fait) { if (h.fait === 'fantome') { const f = A.fantome(A.souris); A.souris = [f.x, f.y]; A.sale(); A.maj(); } else if (h.fait !== 'carte') finGeste(e); g = null; return; } g = null; if (loinDe(E, h.E) <= 10 && e.timeStamp - h.t < 700) toucher(h.E, h, e); });
const coupe = e => { if (!doigts.delete(e.pointerId)) return; if (g && g.fait !== 'pince') interrompre(); g = null; if (!doigts.size) A.sale(true); };
sur.addEventListener('pointercancel', coupe); addEventListener('blur', oublier); document.addEventListener('visibilitychange', () => { if (document.hidden) oublier(); });
for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault(), { passive: false }); // Safari : deux doigts agrandissent la carte, jamais la page
document.addEventListener('focusout', () => setTimeout(() => { const f = document.activeElement; if (scrollY && !(f && f.matches('input'))) scrollTo(0, 0); }, 120)); // Safari remonte la page pour montrer le champ : on la remet en place

function toucher(E, h, e) { const k = A.outil && A.outil.k, p = A.mo(E), T = { timeStamp: e.timeStamp }; premier(); if (ouverte) return fermer(); taire(); A.finPousse();
  const deux = dernier && e.timeStamp - dernier.t < 350 && loinDe(dernier.E, E) < 14; dernier = { t: e.timeStamp, E };
  if (h.prise && h.prise.k === 'peint') { g = h; commencer(e); finGeste(e); g = null; return; }
  if (k === 'b') { const f = A.fantome(A.dansCarte(p)); A.souris = [f.x, f.y]; A.sale(); if (A.outil.porte && !f.mur) { A.souris = null; dire(t('aidePorte'), 1); } return A.maj(); }
  if (k === 'porter') { A.mouvement({ clientX: e.clientX, clientY: e.clientY }); A.poserPorte(false); A.souris = null; return; }
  if (A.br && A.br.pret) { if (h.prise) { A.selPt = h.prise.i; A.sale(); A.maj(); } return; } // rien ne se valide en touchant la carte
  if (deux && (A.br || k)) return;
  if (!A.br && k !== 'effacer' && A.choisi()) { const o = A.choisi(), q = prise(E, 18), s = A.sousDe(p, false, 0, 0); if (q && !(s && s !== o && q.d > 8)) { if (q.k === 'tour') return A.acte(() => A.tourner(o, 15)); if (q.k === 'pt') { A.selPt = A.selPt === q.i ? -1 : q.i; A.sale(); return A.maj(); } if (q.k === 'plus') return A.acte(() => A.ajouterPt(o, q.j, A.milieux(o)[q.j])); } }
  if (k === 'route' && !A.br && relier) { const r = A.obj(relier), s = A.sousDe(p, false, 22, 9); if (r && s && s.t === 'r' && s.id !== r.id) { A.sel = r.id; A.depart = D.proche(D.ligne(r), p).p.map(A.r1); } } relier = 0;
  A.oublierClic(); A.clic(p, E, T); A.oublierClic(); A.souris = null; A.sale(); }

// ---------- messages, tutoriel
const taire = () => { const i = $('#info'); if (i.className === 'defait') { i.textContent = ''; i.className = ''; } }; // on fait autre chose : le bouton « Annuler » du message ne reste pas sous le doigt
document.addEventListener('click', e => { if (e.target.closest('#tl-fiche [data-a]')) taire(); }, true);
let mInfo = 0; function dire(s, r) { const i = $('#info'), defait = s && (s.startsWith(t('efface1')) || s === t('toutParti')); i.innerHTML = s ? `<span>${e_(s)}</span>` + (defait ? B('data-a="annuler"', '↶ ' + e_(t('annuler')), 'or') : '') : ''; i.className = r ? 'rouge' : defait ? 'defait' : ''; clearTimeout(mInfo); if (s) mInfo = setTimeout(() => { i.textContent = ''; }, 6000); }
const VISE = [['[data-f="ouvre:poser"]', '[data-f="ouvre:outils"]'], ['[data-f="plans"]'], ['[data-f="ouvre:outils"]', '#tl-html [data-a="outil:route"]'], ['[data-f="ouvre:outils"]', '#tl-html [data-a="outil:parcelle"]'], ['[data-f="ouvre:poser"]'], ['[data-f="ouvre:outils"]', '#tl-html [data-a="outil:champ"]', '#tl-html [data-a="outil:pature"]'], ['#b-annuler', '[data-f="ouvre:outils"]', '#tl-html [data-a="outil:effacer"]'], ['[data-f="ouvre:plus"]', '#tl-html [data-f="image"]']];
function vise() { const l = A.tuto.ouvert && !A.tuto.onglet ? VISE[A.tuto.pas].flatMap($$) : []; $$('.t-vise').forEach(x => l.includes(x) || x.classList.remove('t-vise')); l.forEach(x => x.classList.add('t-vise')); }
let tutoH = ''; function tuto() { const u = A.tuto, el = $('#tuto'), T = TUTO, s = T.PAS[u.pas], fin = u.pas === T.PAS.length - 1, C = document.documentElement.classList; if (u.onglet) u.onglet = 0; el.hidden = !u.ouvert; C.toggle('tl-tuto', u.ouvert && !u.reduit); C.toggle('tl-ligne', u.ouvert && u.reduit); vise(); if (!u.ouvert) return;
  const b = (a, x, c = '', p = '') => `<button type="button" data-tu="${a}" class="tb ${c}"${p}>${x}</button>`, ti = A.tx(T.etape).replace('{n}', u.pas + 1).replace('8', T.PAS.length) + ' · ' + A.tx(s.t), re = A.tx(u.reduit ? T.rouvrir : T.reduire);
  const h = `<header><h3>${e_(ti)}</h3>${b('reduire', u.reduit ? '+' : '—', 'g', ` aria-label="${e_(re)}"`)}${b('fermer', '✕', 'g', ` aria-label="${m('fermer')}"`)}</header>` + (u.reduit ? '' : s.l.map(x => `<p>${e_(A.tx(x))}</p>`).join('') + '<div class="l">' + b('pas:-1', e_(A.tx(T.prec)), '', non(!u.pas)) + (!u.pas || fin ? B('data-f="toutes"', e_(A.tx(T.onglets[1]))) : '') + b('pas:1', e_(A.tx(fin ? T.fin : T.suiv)), 'or s') + '</div>');
  if (h !== tutoH) { const f = document.activeElement, a = f && el.contains(f) ? f.dataset.tu : ''; el.innerHTML = tutoH = h; if (a) { const n = el.querySelector(`[data-tu="${a}"]`); if (n) n.focus({ preventScroll: true }); } } }
let bulle = null; const premier = () => { if (bulle) { bulle.remove(); bulle = null; } }; if (A.premiere) { bulle = cree(B('data-f="tuto" id="tl-premiere"', '? ' + e_(A.tx(TUTO.premiere)))); document.body.append(bulle); }

// ---------- enregistrer l'image
let fichier = null, adresse = ''; const nomImage = () => en() ? 'my-village.png' : 'mon-village.png';
async function faireImage() { fermer(); if (A.outil && A.outil.k === 'porter') A.prendre(null); const q = s => image.querySelector(s); q('h2').textContent = t('image'); q('.att').textContent = m('attente'); q('.note').textContent = m('imgNote'); delete image.dataset.appli; q('[data-f=telecharger]').textContent = m('telecharger'); q('[data-f=partager]').textContent = m('partager'); image.className = 'att'; fichier = null; image.showModal();
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); try { const c = A.peindreImage(8e6), b = await new Promise(r => c.toBlob(r, 'image/png')); c.width = c.height = 1; if (!b) throw 0; if (!image.open) return; fichier = new File([b], nomImage(), { type: 'image/png' }); if (adresse) URL.revokeObjectURL(adresse); adresse = URL.createObjectURL(b); q('img').src = adresse; q('img').alt = t('image');
    let p = false; try { p = !!(navigator.canShare && navigator.canShare({ files: [fichier] })); } catch {} q('[data-f=partager]').hidden = !p; if (DANS_APPLI && !p) { image.dataset.appli = '1'; q('.note').textContent = m('appli'); } q('[data-f=telecharger]').hidden = DANS_APPLI && !p; q('[data-f=telecharger]').classList.toggle('or', !p); image.className = ''; } catch { q('.att').textContent = m('rate'); } }
function telecharger() { if (!fichier) return; const a = document.createElement('a'); a.href = adresse; a.download = nomImage(); a.click(); image.close(); dire(t('imageOk')); }
async function partager() { if (!fichier) return; try { await navigator.share({ files: [fichier] }); image.close(); } catch (e) { if (e && e.name !== 'AbortError') telecharger(); } } // partage refusé par le téléphone : on télécharge

// ---------- les boutons
let repete = 0; const arreter = () => { clearTimeout(repete); repete = 0; };
let auDoigt = false; pied.addEventListener('pointerdown', e => { const b = e.target.closest('[data-d]'); auDoigt = !!b; if (!b) return; const [x, y] = b.dataset.d.split(',').map(Number), n = () => { const c = Math.max(2, 3/A.vue.s); A.pousser(x*c, y*c); }; n(); arreter(); repete = setTimeout(function f() { n(); repete = setTimeout(f, 90); }, 450); }); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, arreter);
pied.addEventListener('click', e => { const b = e.target.closest('[data-d]'), deja = auDoigt; auDoigt = false; if (b && !e.detail && !deja) { const [x, y] = b.dataset.d.split(',').map(Number); A.pousser(x*4, y*4); } }); // au clavier
for (const z of [$('#tl-haut'), pied]) { let d0 = null; z.addEventListener('touchstart', e => { const c = e.touches[0]; d0 = [c.clientX, c.clientY]; }, { passive: true }); z.addEventListener('touchmove', e => { const c = e.touches[0]; if (e.cancelable && (!d0 || Math.hypot(c.clientX-d0[0], c.clientY-d0[1]) > 10)) e.preventDefault(); }, { passive: false }); } // sous 10 points, on ne bloque rien : Safari perdrait le toucher d'un doigt qui tremble. Au-delà : // un doigt qui file depuis un bouton : le toucher suivant n'est plus avalé
document.addEventListener('contextmenu', e => { if (e.target.closest('#tl-pied,#tl-haut,#zone')) e.preventDefault(); });
fiche.addEventListener('click', e => { const b = e.target.closest('#tl-html [data-a]'); if (!b) return; if (!b.dataset.a.startsWith('bascule:')) { if (b.dataset.a === 'outil:route') { const o = A.choisi(); relier = o && o.t === 'r' ? o.id : 0; } fermer(); } });
document.addEventListener('pointerdown', e => { if (e.target !== sur) dernier = null; }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b || b.disabled) return; const [a, v] = b.dataset.f.split(':');
  if (a !== 'tuto' || !b.id) premier();
  switch (a) { case 'fermer': fermer(); break; case 'ouvre': ouvrir(v); break; case 'site': case 'plans': case 'carte': ouvrir(a); break; case 'reglages': ouvrir('reglages'); break;
    case 'poser': if (A.souris) { const n = A.outil && A.nomIt(A.IMG[A.outil.n].it), i = A.plan.id; A.poserBat(A.souris); A.souris = null; if (A.plan.id > i && A.outil) dire(t('posees') + n); A.maj(); } break; case 'dernier': A.reculer(); break; case 'finir': A.prendre(null); A.sel = null; A.maj(); break; /* on retrouve la barre de départ */ case 'lacher': A.poserPorte(true); break; case 'fleches': fleches = !fleches; A.maj(); break;
    case 'tuto': premier(); fermer(); Object.assign(A.tuto, { ouvert: true, reduit: false }); tuto(); break; case 'toutes': ouvrir('tuto'); break; case 'onglet': if (+v === 0) { fermer(); Object.assign(A.tuto, { ouvert: true, reduit: false }); tuto(); } break; case 'page': A.tuto.fiche = A.tuto.fiche === +v ? -1 : +v; remplir(); break;
    case 'langue': { const l = $('.langue a'); if (l) l.click(); else { fermer(); A.agir('lang:' + (en() ? 'fr' : 'en')); } break; }
    case 'image': faireImage(); break; case 'imageX': image.close(); break; case 'telecharger': telecharger(); break; case 'partager': partager(); break; } });
// ---------- « Retour » du téléphone (bouton, ou doigt venu du bord de l'écran) : il ferme ce qui est ouvert, range l'outil, puis prévient avant de quitter
const cran = () => history.state && history.state.ptv;
document.addEventListener('pointerup', e => { if (cran() || !A.pret || e.target.closest && e.target.closest('a')) return; try { history.pushState({ ptv: 1 }, ''); } catch {} }, true); // après un vrai toucher seulement
document.addEventListener('pointerdown', () => { if ($('#info').textContent === m('quitter')) dire(''); }, true); // on reste : l’avertissement s’en va
addEventListener('popstate', () => { if (cran()) return; const q = $('#question'), remettre = () => { try { history.pushState({ ptv: 1 }, ''); } catch {} };
  if (image.open) { remettre(); return image.close(); } if (q.open) { remettre(); q.dispatchEvent(new Event('cancel', { cancelable: true })); return; } if (ouverte) { remettre(); return fermer(); } // la garde se remet : on ne quitte jamais sans avoir été prévenu
  if (A.br || A.outil || A.choisi()) { remettre(); A.prendre(null); A.sel = null; return A.maj(); } // un tracé assez long est gardé, comme avec « Finir »
  if (A.tuto.ouvert) { const x = $('#tuto [data-tu=fermer]'); remettre(); if (x) x.click(); return; } dire(m('quitter')); });
addEventListener('keydown', e => { if (e.key === 'Escape' && ouverte) { e.stopImmediatePropagation(); fermer(); } }, true);
const taille = () => { if (g) { interrompre(); g = null; doigts.clear(); } piedH = ''; if (A.pret) A.maj(); }; addEventListener('resize', taille); { const o = matchMedia('(orientation:landscape)'); if (o.addEventListener) o.addEventListener('change', taille); }
return { borner, village, enVue, maj, dire, tuto, fermer, ouvrir, prise, ouverte: () => ouverte, carte: () => ouverte === 'carte', pince: () => doigts.size > 1 };
};
})();
