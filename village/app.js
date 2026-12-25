'use strict';
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const PLANS = window.PTV_PLANS, { FAM, IT } = window.PTV_NOMS, CLE = 'ptv2d-plan', CLER = 'ptv2d-reglages';
const base = $('#carte'), sur = $('#dessus'), bx = base.getContext('2d'), sx = sur.getContext('2d');
const tel = document.documentElement.classList.contains('tel') && !!window.PTV_TELEPHONE; let TEL = null; // version téléphone (telephone.js) ; sur PC : jamais, rien ne change
const doigt = (u, n) => tel ? Math.max(u, n/vue.s) : u; // au doigt, on accroche d'un peu plus loin
const r1 = v => Math.round(v*10)/10, copie = o => JSON.parse(JSON.stringify(o)), ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reg = { lang: 'fr', aimant: true, noms: true, zones: true, fertile: false, mesures: false, r: 45, cour: 'potager', niv: 1, fam: 1, l: 1, c: 1, cu: 'ble', w: '101', petite: true, bande: true };
const SITE = document.documentElement.dataset.site === '1', CLEP = 'ptv2d-passage'; // sur le site : une page par langue
const t = k => (TX[k] || ['?' + k, '?' + k])[reg.lang === 'en' ? 1 : 0];
const IMG = {}; IT.forEach(i => i[4].forEach(v => { IMG[v[0]] = { it: i, v }; }));
const nomIt = i => reg.lang === 'en' ? i[2] : i[1], nomV = v => (reg.lang === 'en' ? v[2] : v[1]) || '';

// ---------- plan, annulation, sauvegarde
let plan, pile = [], refaire = [], sel = null, selPt = -1, outil = null, br = null, geste = null, souris = null, ajout = 0, depart = null, cible = null;
const vide = () => ({ v: 2, fond: 'vide', mod: false, id: 0, o: [], coupes: [] });
const planDe = k => k === 'vide' ? vide() : { v: 2, fond: k, mod: false, id: PLANS[k].id, o: copie(PLANS[k].o), coupes: [] };
const num = v => typeof v === 'number' && isFinite(v), pts = (l, n = 1) => Array.isArray(l) && l.length >= n && l.every(p => Array.isArray(p) && num(p[0]) && num(p[1]));
const bon = o => o && num(o.id) && ({
  b: () => IMG[o.n] && (o.n[0] === 'x' || o.n === '38' || D.SPR[o.n]) && num(o.x) && num(o.y), p: () => pts(o.q, 4) && o.q.length === 4 && ['potager','verger','poulailler','atelier','vide'].includes(o.cour), r: () => pts(o.pts, 2) && num(o.l) && !!D.LARG[o.l], m: () => pts(o.pts, o.f ? 3 : 2) && /^10[12]$/.test(o.w),
  c: () => pts(o.pts, 3) && CULT.includes(o.cu), e: () => pts(o.pts, 3), z: () => pts(o.pts, 3) && ['travail','couper','reserve'].includes(o.k), s: () => pts(o.pts) && num(o.r) && ['riv','eau','foret','falaise','fertile'].includes(o.k), f: () => pts(o.pts, 3) && Array.isArray(o.arb) }[o.t] || (() => false))();
const planBon = p => p && (p.fond === 'vide' || PLANS[p.fond]) && Array.isArray(p.o) && Array.isArray(p.coupes) && num(p.id) && p.o.every(bon);
// un village gardé sur l'ancien terrain (sans « v ») : rien ne bouge ; sa rivière et ses bois d'origine vont jusqu'aux nouveaux bords, ses routes s'arrêtent où il les a laissées
function agrandi(p) { if (p.v === 2) return p; if (p.fond !== 'vide' && !p.mod) return planDe(p.fond); const S = p.fond !== 'vide' && PLANS[p.fond].suite || {}; for (const o of p.o) { const s = S[o.id]; if (s && (o.t === 'f' || o.t === 's') && JSON.stringify(o.pts) === JSON.stringify(s.avant)) { o.pts = copie(s.pts); if (o.t === 'f') o.arb = o.arb.concat(copie(s.arb)); } } p.v = 2; return p; }
let garde = true;
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(plan)); } catch { if (garde) dire(t('sansGarde')); garde = false; } };
const garderReg = () => { try { localStorage.setItem(CLER, JSON.stringify(reg)); } catch {} };
const obj = id => plan.o.find(o => o.id === id), choisi = () => sel === null ? null : obj(sel) || null;
let version = 0;
function change() { version++; saleB = true; saleS = true; }
function valide(avant) { // fin d'une action : ce qui a changé devient annulable
  tenirTous(); const b = JSON.stringify(plan); if (b === avant) return false; plan.mod = true; pile.push(avant); if (pile.length > 120) pile.shift(); refaire = []; garder(); change(); maj(); return true; }
const acte = f => { finPousse(); const a = JSON.stringify(plan); f(); return valide(a); };
function saut(de, vers) { finPousse(); if (geste) return lacher(true); if (br) return reculer(); if (outil && outil.k === 'porter') return poserPorte(true); if (!de.length) return; vers.push(JSON.stringify(plan)); plan = JSON.parse(de.pop()); if (!choisi()) sel = null; selPt = -1; depart = null; cible = null; garder(); change(); dire(''); maj(); }
const annuler = () => saut(pile, refaire), retablir = () => saut(refaire, pile);
function reculer() { if (br.pret) { br.pret = false; } if (br.remplace) br = null; else { br.q.pop(); if (br.sn) br.sn.pop(); if (!br.q.length) br = null; } saleS = true; saleB = true; maj(); }

// ---------- arbres semés
const semisVide = (() => { const h = D.hasard(4242), l = []; for (let i = 0; i < 330; i++) l.push([r1(h()*1664-90), r1(h()*1071), h() < .75 ? 0 : 1, Math.round(h()*360), Math.round((.45 + h()*.7)*100)/100]); for (let i = 0; i < 990; ) { const a = [Math.round(CARTE.x0 + h()*CARTE.w), Math.round(CARTE.y0 + h()*CARTE.h), h() < .75 ? 0 : 1, Math.round(h()*360), Math.round((.45 + h()*.7)*100)/100]; if (a[0] > ANCIEN.x0 && a[0] < ANCIEN.x1 && a[1] > ANCIEN.y0 && a[1] < ANCIEN.y1) continue; l.push(a); i++; } return l; })(); // les 330 premiers ne bougent pas : un village gardé retient leur numéro
const fondArbres = () => plan.fond === 'vide' ? semisVide : PLANS[plan.fond].arb;

// ---------- emprises et chevauchements
const LEGER = /^(T|6[0-3]$|11[4-7]$|baies$|3$|xT)/, COUR = /^(7[789]|86|9[78]|x8\d|x9\d)$/, MUR = /^10[1-9]$/, ETAL = /^(39|4[01])$/;
const CULT = ['ble','seigle','orge','lin','avoine','labour','jachere'], FUME = /^(9|x10|69|70|71|73|21)$/;
const emprise = o => o.t === 'b' ? (o.n === '38' ? D.cadre(o, .8) : o.n === '65' ? D.cadre(o, .36) : D.emprise(o, o.n === '36' ? .5 : .72)) : o.t === 'p' ? o.q : o.pts;
const autour = o => o.t === 'b' && D.dessin(o) || contour(o); // ce qu'on voit : cadre de sélection et clic
const contour = o => o.t === 'b' ? (o.n === '38' || LEGER.test(o.n) ? D.cadre(o, 1) : D.emprise(o, 1.06)) : o.t === 'p' ? o.q : o.pts;
const reduit = (q, f) => { const g = D.centre(q); return q.map(p => [g[0] + (p[0]-g[0])*f, g[1] + (p[1]-g[1])*f]); };
const solide = o => (o.t === 'b' && !LEGER.test(o.n)) || o.t === 'p' || o.t === 'c' || o.t === 'e';
const permis = (a, b) => { const n = [a, b].map(o => o.t === 'b' ? o.n : o.t), un = (x, y) => (x(n[0]) && y(n[1])) || (x(n[1]) && y(n[0]));
  return (ETAL.test(n[0]) && ETAL.test(n[1])) || un(x => x === '38', y => ETAL.test(y) || y === '36' || y === 'x37') || un(x => x === '58' || x === 'e', y => y === '59') || un(x => x === 'p', y => COUR.test(y)) || (MUR.test(n[0]) && MUR.test(n[1])) || un(x => MUR.test(x), y => y === '99' || y === 'x100' || y === '110'); };
const emprisesPts = q => { const l = [D.centre(q)]; q.forEach((p, i) => { const n = q[(i+1) % q.length]; for (let k = 0; k < 4; k++) l.push([p[0]+(n[0]-p[0])*k/4, p[1]+(n[1]-p[1])*k/4]); }); return l; };
const nomC = o => o.t === 'b' ? nomIt(IMG[o.n].it) : t({ m: 'murN', p: 'parcelle', c: 'champ', e: 'pature' }[o.t]);
const passe = (l, q, b) => { for (let i = 0; i < l.length; i++) { const p = l[i], n = l[i+1]; if (D.dans(p, q)) return true; if (!n || Math.min(p[0], n[0]) > b[2] || Math.max(p[0], n[0]) < b[0] || Math.min(p[1], n[1]) > b[3] || Math.max(p[1], n[1]) < b[1]) continue; for (let j = 0; j < q.length; j++) if (D.coupe(p, n, q[j], q[(j+1) % q.length])) return true; } return false; };
const jalons = (l, pas, T) => { const P = []; let i = 1, t = 0; const L = l.slice(1).map((p, k) => Math.hypot(p[0]-l[k][0], p[1]-l[k][1])); for (let s = 0; s <= T; s += pas) { while (i < l.length-1 && (!L[i-1] || t + L[i-1] < s)) t += L[i++ - 1]; const d = L[i-1], u = d ? Math.min(1, Math.max(0, (s-t)/d)) : 0; P.push([l[i-1][0]+(l[i][0]-l[i-1][0])*u, l[i-1][1]+(l[i][1]-l[i-1][1])*u]); } return P; }; // des points le long d'un trait, en une seule lecture
function calcul(O = plan.o) { // tout ce qui se touche ; rien n'est jamais bloqué
  const S = O.filter(solide), R = O.filter(o => o.t === 'r'), E = O.filter(o => o.t === 's' && o.k !== 'fertile' && o.k !== 'foret'), rouge = new Set(), fume = new Set(), qui = new Set();
  const Q = S.map(o => reduit(emprise(o), o.t === 'b' ? 1 : .95)), B = Q.map(D.boite);
  for (let i = 0; i < S.length; i++) for (let j = i+1; j < S.length; j++) { const a = B[i], b = B[j];
    if (a[0]-40 > b[2] || b[0]-40 > a[2] || a[1]-40 > b[3] || b[1]-40 > a[3]) continue;
    const fu = S[i].t === 'p' && S[j].t === 'b' && FUME.test(S[j].n) ? j : S[j].t === 'p' && S[i].t === 'b' && FUME.test(S[i].n) ? i : -1;
    if (fu >= 0) { const m = i + j - fu, q = Q[m].concat([Q[m][0]]), w = Q[fu].concat([Q[fu][0]]); if (Q[fu].some(p => D.proche(q, p).d < 40) || Q[m].some(p => D.proche(w, p).d < 40) || D.touche(Q[i], Q[j])) fume.add(S[fu].id); }
    if (!permis(S[i], S[j]) && D.touche(Q[i], Q[j])) { rouge.add(S[i].id); rouge.add(S[j].id); qui.add(nomC(S[i]) + ' + ' + nomC(S[j])); } }
  S.forEach((o, i) => { const q = o.t === 'b' ? reduit(Q[i], o.n === '38' ? .5 : .62) : reduit(Q[i], .97), b = D.boite(q), qr = o.t === 'b' && o.n !== '38' ? (o.n === '65' ? D.cadre(o, .5) : reduit(Q[i], .9)) : q, br_ = D.boite(qr);
    if (o.n !== '38' && !MUR.test(o.n || '')) for (const r of R) { const l = D.ligne(r), a = D.boite(l); if (a[0] > br_[2] || br_[0] > a[2] || a[1] > br_[3] || br_[1] > a[3]) continue; if (o.t === 'b' && [l[0], l[l.length-1]].some(p => D.dans(p, reduit(Q[i], 1.5)))) continue; /* un chemin qui mène à la porte */ if (passe(l, qr, br_)) { rouge.add(o.id); qui.add(nomC(o) + ' + ' + t('route')); } }
    const P = emprisesPts(q); for (const e of E) { if (o.n === '15' && e.k !== 'falaise') continue; const f = e.k === 'falaise' ? e.r*.75 : e.r - 7; if (P.some(p => D.distCoup(e, p) < f) || e.pts.some(p => D.dans(p, q))) { rouge.add(o.id); qui.add(nomC(o) + ' + ' + t(e.k === 'falaise' ? 'falaise' : 'eau')); } } });
  for (const m of O) if (m.t === 'm') { const l = D.ligne(m), T = D.long(l), mal = n => { rouge.add(m.id); qui.add(n + ' + ' + t('murN')); };
    S.forEach((o, i) => { if (o.t === 'b' && (MUR.test(o.n) || /^(99|x100|110)$/.test(o.n))) return; if (passe(l, Q[i], B[i])) { rouge.add(o.id); mal(nomC(o)); } });
    for (const e of E) { const f = e.k === 'falaise' ? e.r*.75 : e.r - 7; for (let s = 0; s <= T + 9; s += 10) if (D.distCoup(e, D.en(l, Math.min(s, T)).p) < f) { mal(t(e.k === 'falaise' ? 'falaise' : 'eau')); break; } } }
  // la chaussée entre d'au moins 2 sur un toit, ou le milieu de la route traverse une clôture (jamais la façade, jamais un bout de route) : prévenir, sans rien compter ni bloquer
  const orange = new Set(), mots = new Set(), toits = O.filter(o => o.t === 'b' && !LEGER.test(o.n) && !MUR.test(o.n) && !ETAL.test(o.n) && o.n !== '38' && o.n !== '65' && !rouge.has(o.id)), clos = O.filter(o => (o.t === 'p' || o.t === 'e') && !rouge.has(o.id));
  for (const r of R) { const l = D.ligne(r), w = D.LARG[r.l]/2, b = D.boite(l), T = D.long(l), J = jalons(l, 3, T), loin = q => { const a = D.boite(q); return a[0] > b[2]+w || b[0] > a[2]+w || a[1] > b[3]+w || b[1] > a[3]+w; };
    for (const o of toits) { const q = D.emprise(o, .72); if (loin(q) || [l[0], l[l.length-1]].some(p => D.dans(p, reduit(q, 1.5)))) continue; const f = q.concat([q[0]]), z = D.boite(q); for (const p of J) { if (p[0] < z[0]-w || p[0] > z[2]+w || p[1] < z[1]-w || p[1] > z[3]+w) continue; if (D.dans(p, q) || D.proche(f, p).d < w-2) { orange.add(o.id); mots.add('froleT'); break; } } }
    for (const o of clos) { const q = contour(o); if (loin(q)) continue; let t = 0; for (let i = 1; i < l.length; i++) { const L = Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); for (let j = o.t === 'p' ? 1 : 0; j < q.length; j++) if (D.coupe(l[i-1], l[i], q[j], q[(j+1) % q.length]) && t + L > 24 && t < T-24) { orange.add(o.id); mots.add('froleC'); } t += L; } } }
  return { rouge, fume, qui: [...qui], orange, frole: [...mots].sort().reverse() };
}
let etatV = '', etat = { rouge: new Set(), fume: new Set(), qui: [], orange: new Set(), frole: [] };
const neuves = () => br && br.t === 'p' && br.pret && D.aire(br.q) >= 300 ? parts(br).map((p, i) => ({ ...p, id: -1-i })) : []; // pas encore validées : le rouge prévient déjà
const conflits = () => { const b = neuves(), v = version + reg.lang + (b.length ? JSON.stringify([br.q, br.n, br.sn]) : ''); if (etatV !== v) { etat = calcul(b.length ? plan.o.filter(o => o.id !== br.remplace).concat(b) : plan.o); etatV = v; } return etat; };
function arbresVus(sauf) { // un arbre disparaît sous ce qu'on pose, et revient si on l'enlève
  const S = plan.o.filter(o => solide(o) || (o.t === 'b' && o.n === 'baies')).map(o => { const q = o.t === 'b' && /^10[45]$/.test(o.n) ? D.cadre(o, 1) : o.t === 'b' && MUR.test(o.n) ? D.cadre(o, 1, .4) : o.n === '38' ? D.cadre(o, .95) : o.t === 'b' ? D.cadre(o, .8) : emprise(o); return { q, b: D.boite(q) }; }), R = plan.o.filter(o => o.t === 'r' || o.t === 'm').map(o => { const l = D.ligne(o); return { l, b: D.boite(l), w: D.larg(o)/2 }; }), E = plan.o.filter(o => o.t === 's' && (o.k === 'riv' || o.k === 'eau' || o.k === 'falaise')).map(e => ({ e, b: D.boite(e.pts) }));
  const libre = a => { const r = 13*a[4]; for (const { q, b } of S) if (a[0] > b[0]-r && a[0] < b[2]+r && a[1] > b[1]-r && a[1] < b[3]+r && (D.dans(a, q) || D.proche(q.concat([q[0]]), a).d < r)) return false;
    for (const { l, b, w } of R) { const m = w + r*(plan.fond === 'vide' ? 1.15 : .75); if (a[0] > b[0]-m && a[0] < b[2]+m && a[1] > b[1]-m && a[1] < b[3]+m && D.proche(l, a).d < m) return false; }
    for (const { e, b } of E) { const m = e.r + r*.4; if (a[0] > b[0]-m && a[0] < b[2]+m && a[1] > b[1]-m && a[1] < b[3]+m && D.distCoup(e, a) < m) return false; } return true; };
  const l = []; fondArbres().forEach((a, i) => { if (!plan.coupes.includes(i) && libre(a)) l.push(Object.assign(a.slice(), { i })); });
  plan.o.forEach(o => { if (sauf.has(o.id)) return; if (o.t === 'f') o.arb.forEach((a, j) => { if (libre(a)) l.push(Object.assign(a.slice(), { f: o.id, j })); }); if (o.t === 's' && o.k === 'foret') D.semis(o).forEach(a => { if (libre(a)) l.push(a); }); }); return l; }
let vus = [];

// ---------- vue
let W = 100, H = 100, dpr = 1, vue = { s: .5, x: -90, y: 0 }, ajuste = 'village', /* 'village' (à l'ouverture), 'tout' (tout le terrain) ou '' (le visiteur a bougé) : se refait quand la fenêtre change */ saleB = true, saleS = true, nette = null, minuterie = 0, pret = false;
const tampon = D.cv(4, 4), tx_ = tampon.getContext('2d');
const sMin = () => Math.min(W / CARTE.w, (tel ? H - 114 : H) / CARTE.h), sVil = () => Math.min(W / ANCIEN.w, H / ANCIEN.h), sMax = () => tel ? 1.7 : sVil()*3.2, deLoin = () => vue.s < sVil()*.7, /* de loin : les noms se cachent */ ec = p => [(p[0]-vue.x)*vue.s, (p[1]-vue.y)*vue.s], mo = p => [vue.x + p[0]/vue.s, vue.y + p[1]/vue.s];
function borner() { vue.s = Math.max(sMin(), Math.min(sMax(), vue.s)); if (TEL) return TEL.borner(); const w = W/vue.s, h = H/vue.s; vue.x = w >= CARTE.w ? CARTE.x0 - (w-CARTE.w)/2 : Math.max(CARTE.x0, Math.min(CARTE.x1-w, vue.x)); vue.y = h >= CARTE.h ? CARTE.y0 - (h-CARTE.h)/2 : Math.max(CARTE.y0 - (ajuste ? 0 : 128/vue.s), Math.min(CARTE.y1-h, vue.y)); } // la carte descend assez pour dégager les coins cachés par la petite carte et « + − »
// un objet du plan d'origine qui file jusqu'au bord ne compte que par les points que le visiteur a changés
const compte = o => { if (plan.fond === 'vide' || o.id > PLANS[plan.fond].id || !/^[rsf]$/.test(o.t)) return o; const z = PLANS[plan.fond].o.find(x => x.id === o.id), s = PLANS[plan.fond].suite[o.id]; if (!z || !z.pts || o.t !== 'f' && !z.pts.some(q => q[0] <= CARTE.x0 || q[1] <= CARTE.y0 || q[0] >= CARTE.x1 || q[1] >= CARTE.y1)) return o; const connus = new Set(z.pts.concat(s ? s.avant : []).map(q => q.join())), pts = o.pts.filter(q => !connus.has(q.join())); return pts.length ? { ...o, t: 'pts', pts } : null; };
function boiteVillage() { // tout ce qui est posé, avec une marge ; pas les routes, rivières et bois du plan d'origine qui filent jusqu'aux bords
  const l = plan.o.map(compte).filter(Boolean), b = [1/0, 1/0, -1/0, -1/0]; for (const o of l) { const q = D.boite(o.t === 'b' ? D.dessin(o) || D.cadre(o, 1) : o.t === 'p' ? o.q : o.t === 's' ? D.eauLigne(o) : o.t === 'r' ? D.ligne(o) : o.pts), r = o.t === 's' ? o.r : 0; b[0] = Math.min(b[0], q[0]-r); b[1] = Math.min(b[1], q[1]-r); b[2] = Math.max(b[2], q[2]+r); b[3] = Math.max(b[3], q[3]+r); }
  if (!l.length) return null; const m = 70, c = (b[0]+b[2])/2, d = (b[1]+b[3])/2, w = Math.max(832, b[2]-b[0]+2*m), h = Math.max(536, b[3]-b[1]+2*m); let x = Math.round(c-w/2), y = Math.round(d-h/2); const lw = Math.min(CARTE.w, Math.ceil(w)), lh = Math.min(CARTE.h, Math.ceil(h)); x = Math.max(CARTE.x0, Math.min(CARTE.x1-lw, x)); y = Math.max(CARTE.y0, Math.min(CARTE.y1-lh, y)); return { x0: x, y0: y, x1: x+lw, y1: y+lh, w: lw, h: lh }; }
function voirVillage() { if (TEL) return TEL.village(); const b = boiteVillage(), d = b && (b.x0 < ANCIEN.x0-100 || b.y0 < ANCIEN.y0-100 || b.x1 > ANCIEN.x1+100 || b.y1 > ANCIEN.y1+100) ? b : ANCIEN; ajuste = 'village'; vue.s = Math.min(sVil(), W/d.w, H/d.h); vue.x = (d.x0+d.x1)/2 - W/2/vue.s; vue.y = (d.y0+d.y1)/2 - H/2/vue.s; borner(); loupe(); saleB = saleS = true; }
function toutVoir() { vue.s = sMin(); ajuste = 'tout'; borner(); loupe(); saleB = saleS = true; }
const recadrer = () => ajuste === 'tout' ? toutVoir() : voirVillage();
function bougee() { if (reg.bande) { reg.bande = false; garderReg(); } }
addEventListener('scroll', () => mesurer(), { passive: true, capture: true }); // fenêtre très basse : la page défile, les tiroirs suivent
function mesurer() { document.documentElement.style.setProperty('--bas', Math.max(44, Math.round(innerHeight - $('.bas').getBoundingClientRect().top + 8)) + 'px'); /* les tiroirs s'arrêtent au-dessus des boutons : le bouton qui ouvre peut aussi refermer */ const r = $('#zone').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (Math.abs(r.width-W) < .5 && Math.abs(r.height-H) < .5 && d === dpr) return; const c = mo([W/2, H/2]); W = r.width; H = r.height; dpr = d; for (const k of [base, sur, tampon]) { k.width = Math.round(W*d); k.height = Math.round(H*d); } if (ajuste) recadrer(); else { vue.x = c[0] - W/2/vue.s; vue.y = c[1] - H/2/vue.s; borner(); } saleB = saleS = true; }
function zoomer(f, p) { const a = mo(p); vue.s *= f; borner(); vue.x = a[0]-p[0]/vue.s; vue.y = a[1]-p[1]/vue.s; borner(); ajuste = vue.s <= sMin()*1.001 ? 'tout' : ''; bouge(); }
function loupe() { const f = document.activeElement; const loin = vue.s <= sMin()*1.001, v = $('#b-voir'), a = loin ? 'monVillage' : 'toutVoir'; if (v.dataset.a !== a || v.dataset.l !== reg.lang) { v.dataset.a = a; v.dataset.l = reg.lang; v.textContent = (loin ? '◎ ' : '⛶ ') + t(a); } $('#b-moins').disabled = loin; $('#b-plus').disabled = vue.s >= sMax()*.999; v.hidden = !tel && !!br; /* pendant un tracé, un coin peut tomber là */ $('#bande').hidden = tel || !reg.bande || H < 230 || loin || !!outil || !!br || tuto.ouvert && etroit.matches; petite(); if (f && f.closest('#loupe') && (f.disabled || f.hidden)) sur.focus({ preventScroll: true }); }
function bouge() { bougee(); saleS = true; loupe(); flou(); clearTimeout(minuterie); minuterie = setTimeout(function net() { if (TEL && TEL.pince()) minuterie = setTimeout(net, 70); else saleB = true; }, 70); } // pendant le geste : l'image déjà prête ; juste après : l'image nette
function flou() { if (!nette) return; bx.setTransform(1,0,0,1,0,0); bx.fillStyle = '#3f5220'; bx.fillRect(0, 0, base.width, base.height); const k = vue.s/nette.s; bx.setTransform(k, 0, 0, k, (nette.x-vue.x)*vue.s*dpr, (nette.y-vue.y)*vue.s*dpr); bx.drawImage(tampon, 0, 0); bx.setTransform(1,0,0,1,0,0); }
const portes = () => { const s = new Set(); if (geste && geste.bouge && geste.id) s.add(geste.id); if (outil && outil.k === 'porter') s.add(outil.id); if (br && br.remplace) s.add(br.remplace); for (const b of plan.o) if (b.mur && s.has(b.mur.id)) s.add(b.id); return s; };
let duree = 0;
// au-delà du bord, le terrain continue, assombri : le reflet de la nature proche (ni bâtiment, ni champ), jamais de noir
function autourDuTerrain(a, z, sauf) { const w = tampon.width, h = tampon.height, B = [CARTE.x0, CARTE.y0, CARTE.x1, CARTE.y1].map((v, i) => Math.round((v - (i % 2 ? vue.y : vue.x))*vue.s*dpr)), E = [Math.max(0, B[0]), Math.max(0, B[1]), Math.min(w, B[2]), Math.min(h, B[3])]; if ((E[0] < 1 && E[1] < 1 && E[2] >= w && E[3] >= h) || E[2]-E[0] < 2 || E[3]-E[1] < 2) return;
  D.scene(tx_, { ...plan, o: plan.o.filter(o => o.t === 'f' || o.t === 's' || o.t === 'r') }, { sauf, arbres: vus.filter(v => v[0] > a[0]-40 && v[1] > a[1]-40 && v[0] < z[0]+40 && v[1] < z[1]+40) });
  tx_.save(); tx_.setTransform(1,0,0,1,0,0); let [g, H_, d, b] = E; const T = E.slice();
  const pli = (sx_, sy, sw, sh, x, y, fx, fy) => { tx_.setTransform(fx, 0, 0, fy, fx < 0 ? 2*x + sw : 0, fy < 0 ? 2*y + sh : 0); tx_.drawImage(tampon, sx_, sy, sw, sh, x, y, sw, sh); tx_.setTransform(1,0,0,1,0,0); };
  while (g > 0) { const n = Math.min(g, d-g); pli(g, H_, n, b-H_, g-n, H_, -1, 1); g -= n; } while (d < w) { const n = Math.min(w-d, d-g); pli(d-n, H_, n, b-H_, d, H_, -1, 1); d += n; }
  while (H_ > 0) { const n = Math.min(H_, b-H_); pli(g, H_, d-g, n, g, H_-n, 1, -1); H_ -= n; } while (b < h) { const n = Math.min(h-b, b-H_); pli(g, b-n, d-g, n, g, b, 1, -1); b += n; }
  tx_.fillStyle = 'rgba(9,10,4,.58)'; tx_.beginPath(); tx_.rect(0, 0, w, h); tx_.rect(T[0], T[1], T[2]-T[0], T[3]-T[1]); tx_.fill('evenodd'); tx_.restore(); }
function dessinerBase() { const d0 = performance.now(), sauf = portes(); vus = arbresVus(sauf); tx_.setTransform(1,0,0,1,0,0); tx_.fillStyle = '#0b0806'; tx_.fillRect(0, 0, tampon.width, tampon.height); tx_.setTransform(vue.s*dpr, 0, 0, vue.s*dpr, -vue.x*vue.s*dpr, -vue.y*vue.s*dpr); const a = mo([0, 0]), z = mo([W, H]); autourDuTerrain(a, z, sauf); D.scene(tx_, plan, { sauf, arbres: vus.filter(v => v[0] > a[0]-40 && v[1] > a[1]-40 && v[0] < z[0]+40 && v[1] < z[1]+40), fertile: reg.fertile }); nette = { ...vue }; bx.setTransform(1,0,0,1,0,0); bx.drawImage(tampon, 0, 0); duree = performance.now() - d0; }
function boucle() { if (pret) { if (saleB) { saleB = false; clearTimeout(minuterie); dessinerBase(); saleS = true; } if (saleS) { saleS = false; dessinerDessus(); } } requestAnimationFrame(boucle); }

// ---------- étiquettes, sélection
const ZC = { travail: '#ffd66b', reserve: '#9fd0ff', couper: '#ff8f7a' };
const motZ = o => o.mot || (o.mk ? t(o.mk) : t('z' + o.k[0].toUpperCase() + o.k.slice(1)));
function nomDe(o) { if (o.t === 'c') return o.nom === 'champs' ? t('champs') : o.nom === 0 ? '' : t(o.cu); if (o.t === 'e') return t('pature'); if (o.t !== 'b' || o.nom === 0) return ''; const i = IMG[o.n].it; if (o.n === '44') return t('eglB'); if (o.n === '46' || o.n === 'x45') return t('eglP'); if (!i[5] || ETAL.test(o.n) || o.n === '59' || /^10[123]$/.test(o.n)) return ''; return reg.lang === 'en' ? i[6] || i[2] : i[5]; }
// ---------- petite carte : le cadre doré est ce qu'on regarde ; un clic dedans y va
let mini = -1, minM = 0; const LM = tel ? 288 : 132;
const petitOk = () => H >= 230 && W >= 430 && !(tuto.ouvert && etroit.matches);
function petite() { const e = $('#mini'), o = tel ? !!TEL && TEL.carte() : petitOk(); e.hidden = !o || !reg.petite && !tel; $('#b-mini').hidden = tel || !o || reg.petite; if (e.hidden) return; const k = LM/CARTE.w, a = mo([0, 0]), z = mo([W, H]), c = $('#mini-cadre').style, x0 = Math.max(CARTE.x0, a[0]), y0 = Math.max(CARTE.y0, a[1]), x1 = Math.min(CARTE.x1, z[0]), y1 = Math.min(CARTE.y1, z[1]); c.left = (x0-CARTE.x0)*k + 'px'; c.top = (y0-CARTE.y0)*k + 'px'; c.width = Math.max(4, (x1-x0)*k) + 'px'; c.height = Math.max(4, (y1-y0)*k) + 'px';
  if (mini !== version && !minM) minM = setTimeout(() => { minM = 0; if (geste) return petite(); mini = version; const m = $('#mini-carte'), x = m.getContext('2d'); m.width = 2*LM; m.height = Math.round(2*LM*CARTE.h/CARTE.w); x.setTransform(2*LM/CARTE.w, 0, 0, 2*LM/CARTE.w, -CARTE.x0*2*LM/CARTE.w, -CARTE.y0*2*LM/CARTE.w); D.scene(x, plan, { arbres: vus.length ? arbresVus(new Set()).filter((_, i) => i % 2) : [], fertile: reg.fertile }); }, 350); }
function allerMini(e) { const r = $('#mini-carte').getBoundingClientRect(), k = CARTE.w/r.width; if (vue.s <= sMin()*1.001) vue.s = sVil()*(tel ? 1.82 : 1); ajuste = ''; vue.x = CARTE.x0 + (e.clientX-r.left)*k - W/2/vue.s; vue.y = CARTE.y0 + (e.clientY-r.top)*k - H/2/vue.s; borner(); bouge(); }
$('#mini-vue').addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); allerMini(e); }); $('#mini-vue').addEventListener('pointermove', e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) allerMini(e); });

let place = null; // petite fenêtre : un nom qui en couvrirait un autre attend qu'on agrandisse
let cadreI = null, vers = null, ecrits = []; // un nom au bord de la carte est poussé vers l'intérieur : jamais coupé
const borne = (a, d, m, M) => M - m < 2*d ? (m+M)/2 : Math.min(M-d, Math.max(m+d, a));
function etiq(x, X, Y, s, f, o = {}) { const T = 12*f*(o.g || 1); x.font = (o.leger ? '400 ' : '600 ') + T + "px 'EB Garamond',serif"; const w = x.measureText(s).width + 10*f, h = T*1.27, K = vers && cadreI || CARTE, hg = (vers || ec)([K.x0, K.y0]), bd = (vers || ec)([K.x1, K.y1]); if (sx === x && X >= 0 && X <= W && Y >= 0 && Y <= H) { hg[0] = Math.max(hg[0], 0); hg[1] = Math.max(hg[1], 0); bd[0] = Math.min(bd[0], W); bd[1] = Math.min(bd[1], H); } /* un nom au bord de la fenêtre reste entier */ X = borne(X, w/2 + 2*f, hg[0], bd[0]); const sous_ = o.nc ? 15*f : 0; Y = borne(Y, h/2 + 2*f, hg[1], bd[1] - sous_); if (place) { if (!o.force && place.some(b => { const i = Math.min(X+w/2, b[2]) - Math.max(X-w/2, b[0]), j = Math.min(Y+h/2+sous_, b[3]) - Math.max(Y-h/2, b[1]); return i > 0 && j > 0 && i*j > .06*w*h; })) return; place.push([X-w/2, Y-h/2, X+w/2, Y+h/2, s]); } x.globalAlpha = 1; x.fillStyle = 'rgba(20,14,10,.84)'; x.beginPath(); x.roundRect(X-w/2, Y-h/2, w, h, 4*f); x.fill(); if (o.bord) { x.strokeStyle = o.bord; x.lineWidth = f; x.stroke(); } x.fillStyle = o.coul || '#f3e7cf'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y + T*.05); if (o.nc) etiq(x, X, Y + sous_, t('ncp'), f, { g: .85, bord: '#e0884a', coul: '#ffd9bd', force: 1 }); /* le nom et « Non confirmé » vont ensemble */ return true; }
function ecritures(x, v, f, entre) { // noms, niveaux et zones : mêmes à l'écran et dans l'image enregistrée
  vers = v; place = f === 1 ? [] : null; const Z = reg.zones ? plan.o.filter(o => o.t === 'z') : []; Z.forEach(o => zone(x, o, v, f)); if (entre) entre(); Z.forEach(o => { const p = v(lieuZ(o)), e = dy => etiq(x, p[0], p[1] + dy, motZ(o), f, { leger: 1, bord: ZC[o.k] }); if (!entre || o.id !== sel) e(0); else p[1] > 34 && e(-20) || e(20) || e(0); });
  if (f === 1 && deLoin()) { ecrits = place; place = vers = null; return; }
  if (reg.noms) for (const o of plan.o) { if (portes().has(o.id)) continue; const n = nomDe(o); if (!n) continue; const g = o.t === 'b' ? [o.x, o.y] : D.centre(o.pts), bas = o.t === 'b' ? D.boite(D.dessin(o) || D.cadre(o, .92))[3] : g[1]; const p = v(o.ld ? [g[0]+o.ld[0], g[1]+o.ld[1]] : [g[0], bas]); etiq(x, p[0], p[1] + (o.ld ? 0 : o.t === 'b' ? 8*f : 0), n, f, o.n && flou_(o.n) ? { nc: 1 } : {}); }
  const dit = []; for (const o of plan.o) if (o.t === 'p' && o.niv > 1 && !portes().has(o.id)) { const p = D.bi(o.q, ...D.posMaison(o)); if (o.id !== sel && dit.some(d => d[2] === o.niv && Math.hypot(d[0]-p[0], d[1]-p[1]) < 230)) continue; dit.push([...p, o.niv]); const e = v(p); etiq(x, e[0], e[1], t('niv' + o.niv), f, o.niv === 2 ? { g: .84, bord: '#e0884a', coul: '#ffd9bd' } : { g: .84, bord: '#f1c66b', coul: '#f1c66b' }); }
  if (place) ecrits = place; place = vers = null;
}
function poly(x, l, v) { x.beginPath(); l.forEach((p, i) => { const e = v(p); x[i ? 'lineTo' : 'moveTo'](e[0], e[1]); }); }
const lieuZ = o => { if (o.ld) return o.ld; const b = D.boite(o.pts); return [(b[0]+b[2])/2, b[1]]; };
function zone(x, o, v, f) { poly(x, o.pts, v); x.closePath(); x.fillStyle = ZC[o.k] + '22'; x.fill(); x.strokeStyle = ZC[o.k]; x.lineWidth = 2*f; x.setLineDash([7*f, 5*f]); x.stroke(); x.setLineDash([]); }
const rond = (p, r = 6, f = '#fff', s = '#8a6420') => { if (tel) r *= 1.4; sx.beginPath(); sx.arc(p[0], p[1], r, 0, 7); sx.fillStyle = f; sx.fill(); sx.strokeStyle = s; sx.lineWidth = 2; sx.stroke(); };
const plus = p => { rond(p, 7, '#2c7a3c', '#fff'); sx.beginPath(); sx.moveTo(p[0]-3.5, p[1]); sx.lineTo(p[0]+3.5, p[1]); sx.moveTo(p[0], p[1]-3.5); sx.lineTo(p[0], p[1]+3.5); sx.strokeStyle = '#fff'; sx.stroke(); };
const surligne = (l, c, w, ferme, fond) => { poly(sx, l, ec); if (ferme) sx.closePath(); if (fond) { sx.fillStyle = fond; sx.fill(); } sx.strokeStyle = 'rgba(0,0,0,.5)'; sx.lineWidth = w + 2; sx.lineJoin = 'round'; sx.stroke(); sx.strokeStyle = c; sx.lineWidth = w; sx.stroke(); };
const poignee = o => { if (o.t === 'b') { const [, h] = D.taille(o), a = (o.a||0)*Math.PI/180, d = h/2 + (tel ? 38 : 24)/vue.s, p = ec([o.x + Math.sin(a)*d, o.y - Math.cos(a)*d]); if (TEL) return TEL.enVue(p); return [Math.max(12, Math.min(W-12, p[0])), Math.max(12, Math.min(H-12, p[1]))]; } const l = contour(o), g = D.centre(l), b = D.boite(l), p = ec([g[0], b[1]]); if (TEL) return TEL.enVue([p[0], p[1]-38]); return [Math.max(12, Math.min(W-12, p[0])), Math.max(12, p[1]-26)]; };
const tournable = o => o && (o.t === 'b' || o.t === 'p' || o.t === 'c' || o.t === 'e');
const ouvert = o => o.t === 'r' || (o.t === 'm' && !o.f);
const milieux = o => { if (o.t === 'm') { const l = D.ligne(o); const T = tenus(o); return l.slice(1).map((p, i) => { const q = u => [l[i][0] + (p[0]-l[i][0])*u, l[i][1] + (p[1]-l[i][1])*u], u = [.5, .25, .75, .12].find(u => T.every(b => Math.hypot(b.x-q(u)[0], b.y-q(u)[1]) > 40)); return q(u || .5); }); } if (o.t === 'r') { const l = D.ligne(o), n = o.c ? 25 : 1; return o.pts.slice(1).map((p, i) => o.c ? l[i*n + 12] : [(p[0]+o.pts[i][0])/2, (p[1]+o.pts[i][1])/2]); } if (o.pts.length >= 12) return []; return o.pts.map((p, i) => { const q = o.pts[(i+1) % o.pts.length]; return [(p[0]+q[0])/2, (p[1]+q[1])/2]; }); };
const env = d => t('environ').replace('{n}', Math.max(1, Math.round(d/MU)));
function mesure(l, ferme) { if (!reg.mesures) return; for (let i = ferme ? 0 : 1; i < l.length; i++) { const a = l[(i || l.length) - 1], b = l[i]; const d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (d < 12) continue; const p = ec([(a[0]+b[0])/2, (a[1]+b[1])/2]); etiq(sx, p[0], p[1], env(d), 1, { g: .95, bord: '#e0884a', coul: '#ffd9bd' }); } }
const versCarte = f => { sx.save(); sx.setTransform(vue.s*dpr, 0, 0, vue.s*dpr, -vue.x*vue.s*dpr, -vue.y*vue.s*dpr); f(); sx.restore(); };

function traitGomme() { const k = outil && souris && outil.k; if (k === 'effacer' && cible) { const c = '#ff5a48'; if (cible.arbre) { const e = ec(cible.arbre); sx.beginPath(); sx.arc(e[0], e[1], 15*vue.s + 5, 0, 7); sx.strokeStyle = c; sx.lineWidth = 3; sx.fillStyle = 'rgba(255,70,50,.3)'; sx.fill(); sx.stroke(); } else { const q = obj(cible.id); if (q) { if (q.t === 'r') { const l = troncon(q, cible.i); poly(sx, l, ec); sx.lineCap = 'round'; sx.strokeStyle = 'rgba(255,80,60,.8)'; sx.lineWidth = D.LARG[q.l]*vue.s + 6; sx.stroke(); } else if (q.t === 's') { poly(sx, D.eauLigne(q), ec); sx.lineCap = sx.lineJoin = 'round'; sx.strokeStyle = 'rgba(255,80,60,.4)'; sx.lineWidth = q.r*2*vue.s; if (q.pts.length > 1) sx.stroke(); else { const e = ec(q.pts[0]); sx.beginPath(); sx.arc(e[0], e[1], q.r*vue.s, 0, 7); sx.fillStyle = 'rgba(255,80,60,.4)'; sx.fill(); } } else if (q.t === 'm') { surligne(D.ligne(q), 'rgba(255,80,60,.75)', D.larg(q)*vue.s + 5); plan.o.forEach(b => { if (b.mur && b.mur.id === q.id) surligne(contour(b), c, 3, 1, 'rgba(255,70,50,.3)'); }); } else surligne(autour(q), c, 3, 1, 'rgba(255,70,50,.3)'); } } } }
function dessinerDessus() {
  sx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.clearRect(0, 0, W, H); sx.save(); const [a, b] = [ec([CARTE.x0, CARTE.y0]), ec([CARTE.x1, CARTE.y1])]; sx.beginPath(); sx.rect(a[0], a[1], b[0]-a[0], b[1]-a[1]); sx.clip();
  const o = choisi(), sauf = portes(); sx.imageSmoothingQuality = 'high';
  versCarte(() => { for (const id of sauf) { if (br && br.remplace === id) continue; const p = obj(id); if (!p) continue; if (p.t === 'r') { D.objet(sx, p); D.ponts([p], plan.o.filter(e => e.t === 's' && (e.k === 'riv' || e.k === 'eau'))).forEach(q => D.pont(sx, q)); } else D.objet(sx, p, plan.o); } if (br && br.t === 'p' && br.q.length === 4) parts(br).forEach(p => D.parcelle(sx, p)); });
  const K = conflits(); for (const p of plan.o.concat(neuves())) if (K.rouge.has(p.id)) p.t === 'm' ? surligne(D.ligne(p), '#ff4a38', D.larg(p)*vue.s*.5 + 2.2) : surligne(p.t === 'b' ? (p.n === '38' ? D.cadre(p, .96) : D.emprise(p, 1.04)) : contour(p), '#ff4a38', 2.2, 1, 'rgba(255,60,40,.10)');
  for (const p of plan.o) if (K.orange.has(p.id)) surligne(p.t === 'b' ? D.emprise(p, 1.04) : contour(p), '#f0a040', 1.4, 1);
  const net = o && !(br && br.remplace === o.id), traitChoix = () => { if (o.t === 'r' || o.t === 'm') { poly(sx, D.ligne(o), ec); sx.lineCap = sx.lineJoin = 'round'; sx.strokeStyle = o.t === 'm' ? 'rgba(241,198,107,.35)' : 'rgba(241,198,107,.55)'; sx.lineWidth = D.larg(o)*vue.s + (o.t === 'm' ? 7 : 4); sx.stroke(); sx.strokeStyle = '#fff3cf'; sx.lineWidth = 2; sx.stroke(); } else if (o.t !== 's') surligne(autour(o), '#f1c66b', 2.4, 1, 'rgba(241,198,107,.06)'); }; // les noms passent par-dessus ces traits
  if (net && o.t !== 'z') traitChoix(); const surZone = cible && !cible.arbre && (obj(cible.id) || {}).t === 'z'; if (!surZone) traitGomme();
  ecritures(sx, ec, 1, () => { if (net && o.t === 'z') traitChoix(); if (surZone) traitGomme(); });
  if (o && !(br && br.remplace === o.id)) {
    if (o.t === 'r' || o.t === 'm') { const l = D.ligne(o); sx.lineCap = sx.lineJoin = 'round'; sx.lineWidth = 2;
      if (geste && geste.k === 'pt' && geste.bouge) { const v = JSON.parse(geste.avant).o.find(p => p.id === o.id); poly(sx, D.ligne(v), ec); sx.setLineDash([6, 5]); sx.strokeStyle = '#fff'; sx.stroke(); sx.setLineDash([]); if (v.pts[selPt]) { const p = ec(v.pts[selPt]); rond(p, 6, 'rgba(0,0,0,.2)', '#fff'); etiq(sx, p[0], p[1]+18, t('avant'), 1); } }
      else { const m = milieux(o).map(ec); m.forEach(plus); }
      const E = o.pts.map(ec); E.forEach((p, i) => rond(p, i === selPt ? 9 : 6.5, i === selPt ? '#f1c66b' : '#fff')); if (!geste && ajout < 3 && E.length > 2) { const T = o.t === 'm' ? tenus(o).map(b => ec([b.x, b.y])) : [], loin = q => Math.min(...T.map(b => Math.hypot(b[0]-q[0], b[1]-q[1]))), p = T.length ? E.reduce((a, q) => loin(q) > loin(a) ? q : a) : E[E.length >> 1]; etiq(sx, p[0], p[1]-24, t(o.t === 'm' ? 'tireMur2' : 'tireRond2'), 1, { g: 1.08, bord: '#f1c66b' }); }
      if (reg.mesures) { const p = ec(D.en(l, D.long(l)/2).p); etiq(sx, p[0], p[1]+16, env(D.long(l)), 1, { bord: '#e0884a', coul: '#ffd9bd' }); }
    } else if (o.t === 's') { poly(sx, D.eauLigne(o), ec); sx.lineCap = sx.lineJoin = 'round'; sx.strokeStyle = 'rgba(241,198,107,.35)'; sx.lineWidth = o.r*2*vue.s; if (o.pts.length < 2) { const p = ec(o.pts[0]); sx.beginPath(); sx.arc(p[0], p[1], o.r*vue.s, 0, 7); sx.fillStyle = 'rgba(241,198,107,.35)'; sx.fill(); } else sx.stroke(); }
    else { const l = contour(o); if (o.t !== 'b' && o.t !== 'f') { if (o.t !== 'p' && !geste) milieux(o).map(ec).forEach(plus); l.map(ec).forEach((p, i) => rond(p, i === selPt ? 9 : 6.5, i === selPt ? '#f1c66b' : '#fff')); mesure(l, 1); } else if (o.t === 'b') mesure(l.slice(0, 3)); }
    if (tournable(o) && !(geste && geste.bouge && geste.k !== 'tour')) { const p = poignee(o); rond(p, 10, '#1a120e', '#f1c66b'); sx.fillStyle = '#f1c66b'; sx.font = '700 15px serif'; sx.textAlign = 'center'; sx.textBaseline = 'middle'; sx.fillText('↻', p[0], p[1]+1); }
  }
  if (br) brouillon();
  if (outil && souris) { const p = souris, k = outil.k;
    if (k === 'b' && !bas) { const g = fantome(p); versCarte(() => { sx.globalAlpha = .5; D.objet(sx, g); }); poly(sx, D.dessin(g) || D.cadre(g, .96), ec); sx.closePath(); sx.setLineDash([6, 5]); sx.strokeStyle = '#fff3cf'; sx.lineWidth = 1.8; sx.stroke(); sx.setLineDash([]); }
    if (PINC[k]) { const e = ec(p); sx.beginPath(); sx.arc(e[0], e[1], reg.r*vue.s, 0, 7); sx.strokeStyle = '#fff'; sx.lineWidth = 1.6; sx.stroke(); if (geste && geste.k === 'peint') { poly(sx, geste.pts, ec); sx.lineCap = sx.lineJoin = 'round'; sx.strokeStyle = { foret: 'rgba(35,80,25,.6)', eau: 'rgba(70,130,170,.6)', falaise: 'rgba(170,165,150,.6)', fertile: 'rgba(226,192,46,.5)' }[k]; sx.lineWidth = reg.r*2*vue.s; if (geste.pts.length > 1) sx.stroke(); } }
    if (k === 'route' && depart && !br) { const a = ec(depart), b = ec(p); sx.beginPath(); sx.moveTo(...a); sx.lineTo(...b); sx.setLineDash([6, 5]); sx.strokeStyle = '#fff'; sx.lineWidth = 2; sx.stroke(); sx.setLineDash([]); }
  }
  if (clav && souris) { const e = ec(souris); for (const [c, l] of [['#1a120e', 5], ['#fff', 2]]) { sx.strokeStyle = c; sx.lineWidth = l; sx.beginPath(); sx.moveTo(e[0]-15, e[1]); sx.lineTo(e[0]+15, e[1]); sx.moveTo(e[0], e[1]-15); sx.lineTo(e[0], e[1]+15); sx.stroke(); } }
  sx.restore();
}
const troncon = (r, i) => { const l = D.ligne(r); return r.c ? l.slice(i*25, i*25 + 26) : l.slice(i, i+2); };
function brouillon() {
  if (br.t === 'p') { if (br.q.length === 4) { parts(br).forEach(p => surligne(p.q, '#f1c66b', 2, 1)); br.q.map(ec).forEach((p, i) => rond(p, i === selPt ? 8 : 6.5)); mesure(br.q, 1); return; } }
  const l = br.q.slice(); if (souris && !br.pret) l.push(br.t === 'p' ? coinP(souris, br.q.length).p : br.t === 'r' ? accroche(souris) : souris);
  if (br.t === 'r') { const r = { pts: l, c: reg.c, l: reg.l, id: 0 }; if (l.length > 1) { poly(sx, D.ligne(r), ec); sx.lineCap = sx.lineJoin = 'round'; sx.strokeStyle = 'rgba(214,190,145,.85)'; sx.lineWidth = D.LARG[reg.l]*vue.s; sx.stroke(); sx.strokeStyle = '#fff3cf'; sx.lineWidth = 2; sx.stroke(); } }
  else if (br.t === 'm') { const m = { t: 'm', pts: l, w: reg.w, id: 0 }, clos = br.q.length > 2 && souris && pres(ec(br.q[0]), ec(souris)); if (clos) { l.pop(); m.f = 1; } if (l.length > 1) { versCarte(() => { sx.globalAlpha = .85; D.mur(sx, m, []); }); poly(sx, D.ligne(m), ec); sx.strokeStyle = '#fff3cf'; sx.lineWidth = 2; sx.stroke(); } if (br.q.length > 2) rond(ec(br.q[0]), clos ? 13 : 10, clos ? '#f1c66b' : 'rgba(241,198,107,.5)'); mesure(l, m.f); }
  else { if (br.t === 'p' && br.sn[0] && br.sn[1] && br.q.length === 2) poly(sx, frontal(br), ec); else poly(sx, l, ec); if (l.length > 2) { sx.closePath(); sx.fillStyle = 'rgba(241,198,107,.14)'; sx.fill(); } sx.strokeStyle = '#f1c66b'; sx.lineWidth = 2.4; sx.stroke(); }
  br.q.map(ec).forEach(p => rond(p)); if (br.t !== 'm') mesure(l, l.length > 2 && br.t !== 'r');
}

// ---------- accroche et parcelles
const dansCarte = p => [Math.max(CARTE.x0, Math.min(CARTE.x1, p[0])), Math.max(CARTE.y0, Math.min(CARTE.y1, p[1]))];
const routeProche = (p, max) => { let m = null; for (const r of plan.o) if (r.t === 'r') { const l = D.ligne(r), e = D.proche(l, p); if (e.d < max && (!m || e.d < m.d)) m = { ...e, r, l }; } return m; };
function accroche(p, sauf) { p = dansCarte(p); if (!reg.aimant) return p; let m = null; for (const r of plan.o) if (r.t === 'r' && r.id !== sauf) { for (const q of [r.pts[0], r.pts[r.pts.length-1]]) if (Math.hypot(q[0]-p[0], q[1]-p[1]) < doigt(20, 18)) return q.slice(); const e = D.proche(D.ligne(r), p); if (e.d < doigt(18, 16) && (!m || e.d < m.d)) m = e; } return m ? m.p.map(r1) : p; }
function coinP(p, i, q = br ? br.q : [], sn = br ? br.sn : []) { // les deux premiers coins se collent au bord de la route
  p = dansCarte(p); if (!reg.aimant) return { p, s: null };
  if (i < 2) { const autre = sn[1-i], m = autre ? (() => { const r = obj(autre.r); if (!r) return null; const l = D.ligne(r), e = D.proche(l, p); return e.d < doigt(60, 30) ? { ...e, r, l } : null; })() : routeProche(p, doigt(48, 24));
    if (m) { const e = D.en(m.l, m.s), c = autre ? autre.c : ((p[0]-e.p[0])*e.n[0] + (p[1]-e.p[1])*e.n[1] >= 0 ? 1 : -1), off = D.LARG[m.r.l]/2 + 10; return { p: [e.p[0]+e.n[0]*c*off, e.p[1]+e.n[1]*c*off], s: { r: m.r.id, s: m.s, c, off } }; } }
  for (const o of plan.o) if (o.t === 'p' && !(br && br.remplace === o.id)) for (const c of o.q) if (Math.hypot(c[0]-p[0], c[1]-p[1]) < doigt(11, 14)) return { p: c.slice(), s: null };
  return { p, s: null };
}
const bordRoute = (d, u) => { const [a, b] = d.sn, r = obj(a.r), e = D.en(D.ligne(r), a.s + (b.s-a.s)*u); return [e.p[0]+e.n[0]*a.c*a.off, e.p[1]+e.n[1]*a.c*a.off]; };
const suit = d => d.sn && d.sn[0] && d.sn[1] && d.sn[0].r === d.sn[1].r && d.sn[0].c === d.sn[1].c && obj(d.sn[0].r);
const frontal = d => suit(d) ? Array.from({ length: 13 }, (_, i) => bordRoute(d, i/12)) : d.q.slice(0, 2);
function parts(d) { const [a, b, c, e] = d.q, n = d.n, li = (p, q, u) => [p[0]+(q[0]-p[0])*u, p[1]+(q[1]-p[1])*u], F = u => suit(d) ? bordRoute(d, u) : li(a, b, u), L = Math.hypot(a[0]-b[0], a[1]-b[1])/n, j = n > 1 ? Math.min(.04, 1.5/Math.max(10, L)) : 0;
  return Array.from({ length: n }, (_, i) => { const u = (i+j)/n, v = (i+1-j)/n; return { t: 'p', q: [F(u), F(v), li(e, c, v), li(e, c, u)].map(p => p.map(r1)), cour: d.cour, niv: d.niv, fam: d.fam, i: d.i0 + i, hr: [.86,.78,.9,.82][(d.i0+i) % 4], ...(d.m ? { m: d.m } : {}) }; }); }
function bonCote() { // la façade se colle du côté des deux autres coins, même si le premier clic est tombé de l'autre côté
  if (br.q.length < 3 || !suit(br)) return; const g = D.centre(br.q.slice(2)), l = D.ligne(obj(br.sn[0].r)), e = D.en(l, D.proche(l, g).s), c = (g[0]-e.p[0])*e.n[0] + (g[1]-e.p[1])*e.n[1] >= 0 ? 1 : -1;
  if (c === br.sn[0].c) return; br.sn = [{ ...br.sn[0], c }, { ...br.sn[1], c }, ...br.sn.slice(2)]; br.q[0] = bordRoute(br, 0); br.q[1] = bordRoute(br, 1); }
function finParcelle() { // 4 coins : on remet dans l'ordre, puis la façade va vers la route la plus proche
  bonCote(); let q = br.q; if (D.coupe(q[1], q[2], q[3], q[0])) { [q[2], q[3]] = [q[3], q[2]]; }
  if (!suit(br)) { if (D.coupe(q[0], q[1], q[2], q[3])) [q[1], q[2]] = [q[2], q[1]]; let m = [70, 0]; for (let i = 0; i < 4; i++) { const p = [(q[i][0]+q[(i+1)%4][0])/2, (q[i][1]+q[(i+1)%4][1])/2], e = routeProche(p, m[0]); if (e) m = [e.d, i]; } br.q = [0,1,2,3].map(i => q[(i+m[1]) % 4]); br.sn = [null, null]; }
  br.pret = true; selPt = -1; }
function validerBr() { if (!br) return; fermerTiroirs(); const d = br; br = null; selPt = -1;
  if (d.t === 'p') { if (!d.pret || D.aire(d.q) < 300) { saleS = saleB = true; return maj(); } const l = parts(d); acte(() => { if (d.remplace) plan.o = plan.o.filter(o => o.id !== d.remplace); l.forEach(p => plan.o.push({ id: ++plan.id, ...p })); sel = plan.id; }); if (!d.remplace || l.length > 1) dire(t('posees') + nbP(l.length, 'p')); finiA = performance.now(); }
  else if (d.t === 'r') { if (d.q.length > 1) acte(() => { plan.o.push({ id: ++plan.id, t: 'r', pts: d.q.map(p => p.map(r1)), c: reg.c, l: reg.l }); sel = plan.id; }); }
  else if (d.t === 'm') { if (d.q.length > (d.f ? 2 : 1) && D.long(d.q) > 6) acte(() => { plan.o.push({ id: ++plan.id, t: 'm', pts: d.q.map(p => p.map(r1)), w: reg.w, ...(d.f ? { f: 1 } : {}) }); sel = plan.id; }); }
  else if (d.q.length > 2 && D.aire(d.q) > 200) acte(() => { const o = { id: ++plan.id, t: d.t, pts: d.q.map(p => p.map(r1)) }; if (d.t === 'c') { o.cu = reg.cu; } if (d.t === 'z') { o.k = outil && outil.z || 'travail'; if (outil && outil.mot) o.mot = outil.mot; } plan.o.push(o); sel = plan.id; });
  depart = null; saleS = saleB = true; maj(); }
const enBrouillon = (o, n) => { br = { t: 'p', q: copie(o.q), sn: [null, null], pret: true, n, cour: o.cour, niv: o.niv, fam: o.fam || 1, i0: o.i || 0, remplace: o.id, ...(o.m ? { m: o.m } : {}) }; saleB = saleS = true; maj(); };

// ---------- outils
const minB = () => br.t === 'r' || br.t === 'm' ? 2 : 3; // points qu'il faut pour finir le tracé
const PINC = { foret: 1, eau: 1, falaise: 1, fertile: 1 };
const recliquer = o => prendre(sel || br || (outil && outil.dernier) ? o : null); // outil déjà pris : s'il a servi, on recommence ; sinon on le repose
function prendre(o) { finPousse(); dernierClic = null; if (geste) lacher(true); if (outil && outil.k === 'porter') poserPorte(true); if (br) { if (br.pret || (br.t !== 'p' && br.q.length >= minB())) validerBr(); else br = null; } outil = o; if (tel) souris = null; selPt = -1; depart = null; cible = null; if (o && o.k !== 'porter') sel = null; if (o && o.k === 'fertile' && !reg.fertile) { reg.fertile = true; garderReg(); } fermerMenu(); saleS = saleB = true; maj(); }
const fantome = p => { const o = { t: 'b', n: outil.n, x: p[0], y: p[1], a: outil.a || 0, k: 1, id: 0 }; if (o.n === '38') { o.rx = 74; o.ry = 48; } if (o.n === '60' || o.n === '61') o.k = 1.5; if (o.n === '36') o.k = 1.8; if (o.n === '66') o.k = 1.55;
  const d = dansCarte(p); o.x = d[0]; o.y = d[1]; if (outil.porte) accrocher(o, doigt(90, 40), outil.porte); else aimanter(o); if (o.mur && !outil.choisi && /^10[6-9]$/.test(o.n)) { const p = +o.n & ~1, n = String(obj(o.mur.id).w === '102' ? p + 1 : p); o.mur.d += sens(n) - sens(o.n); o.n = n; } return o; }; // une tour prend la matière de son mur, sauf si on a choisi son modèle
// une porte ou une tour tient au mur : côté i, place u sur ce côté, angle d par rapport au mur ; elle le suit quand il bouge
const TIENT = /^10[3-9]$/, sens = n => n === '104' ? 90 : 0;
function tenir(o) { const m = o.mur && obj(o.mur.id); if (!m || m.t !== 'm') { delete o.mur; return; } const l = D.ligne(m), g = o.mur; if (g.i > l.length-2) return replacer(o, m);
  const a = l[g.i], b = l[g.i+1], L = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, e = D.PORTE[o.n] || 0, s = e ? (L < 2*e ? L/2 : Math.max(e, Math.min(L-e, g.u*L))) : g.u*L; o.x = r1(a[0]+(b[0]-a[0])*s/L); o.y = r1(a[1]+(b[1]-a[1])*s/L); o.a = ((Math.round(Math.atan2(b[1]-a[1], b[0]-a[0])*180/Math.PI + g.d)) % 360 + 360) % 360; if (o.n === '105') { const r = o.a*Math.PI/180; o.x = r1(o.x - Math.sin(r)*4.7); o.y = r1(o.y + Math.cos(r)*4.7); } } // le mur dessiné dans la porte de pierre n'est pas au milieu de l'image
function replacer(o, m) { const l = D.ligne(m), e = D.proche(l, [o.x, o.y]), a = l[e.i], b = l[e.i+1]; o.mur = { ...o.mur, i: e.i, u: Math.hypot(e.p[0]-a[0], e.p[1]-a[1]) / (Math.hypot(b[0]-a[0], b[1]-a[1]) || 1) }; tenir(o); }
const tenus = m => plan.o.filter(o => o.mur && o.mur.id === m.id), tenirTous = () => { for (const o of plan.o) if (o.mur) tenir(o); };
function accrocher(o, max, seul) { let g = null; for (const m of plan.o) if (m.t === 'm' && (!seul || m.id === seul)) { const l = D.ligne(m), e = D.proche(l, [o.x, o.y]); if (e.d < max && (!g || e.d < g.d)) g = { d: e.d, m, l, e }; } if (!g) { delete o.mur; return false; }
  const { l, e, m } = g, d = o.mur ? o.mur.d : sens(o.n) + (outil && outil.k === 'b' ? outil.a || 0 : 0); let i = e.i, u = Math.hypot(e.p[0]-l[i][0], e.p[1]-l[i][1]) / (Math.hypot(l[i+1][0]-l[i][0], l[i+1][1]-l[i][1]) || 1);
  if (/^10[6-9]$/.test(o.n)) for (const k of [0, 1]) if (Math.hypot(e.p[0]-l[i+k][0], e.p[1]-l[i+k][1]) < 18) { u = k; break; } // une tour va volontiers à l'angle
  o.mur = { id: m.id, i, u: Math.round(u*1e4)/1e4, d }; tenir(o); return true; }
function aimanter(o) { if (!reg.aimant) { delete o.mur; return; } if (TIENT.test(o.n) && accrocher(o, doigt(28, 22))) return; if (/^10[123]$/.test(o.n)) collerMur(o); }
function collerMur(o) { const bout = (m, s) => { const [w] = D.taille(m), a = (m.a||0)*Math.PI/180, L = w*.44*s; return [m.x + Math.cos(a)*L, m.y + Math.sin(a)*L]; }; let g = null; for (const m of plan.o) if (m.t === 'b' && MUR.test(m.n)) for (const s of [-1, 1]) { const b = bout(m, s); for (const z of [-1, 1]) { const c = bout(o, z), d = Math.hypot(b[0]-c[0], b[1]-c[1]); if (d < 24 && (!g || d < g.d)) g = { d, dx: b[0]-c[0], dy: b[1]-c[1] }; } } if (g) { o.x += g.dx; o.y += g.dy; } }
function poserBat(p) { const g = fantome(p), mu = outil.porte; if (mu && !g.mur) return dire(t('aidePorte'), 1); delete g.id; g.x = r1(g.x); g.y = r1(g.y); acte(() => { plan.o.push({ id: ++plan.id, ...g }); }); if (mu) { dire(''); outil = null; sel = mu; clav = false; change(); return maj(); } outil.dernier = plan.id; if (!clav) souris = null; }
let porteAvant = null;
function poserPorte(retour) { const id = outil.id; outil = null; if (retour) { plan = JSON.parse(porteAvant); change(); } else valide(porteAvant); sel = id; change(); maj(); }
function decaler(o, dx, dy) { const l = o.t === 'b' ? [[o.x, o.y]] : contour(o), g = o.t === 'b' ? l[0] : D.centre(l), c = dansCarte([g[0]+dx, g[1]+dy]); dx = c[0]-g[0]; dy = c[1]-g[1]; const m = p => { p[0] = r1(p[0]+dx); p[1] = r1(p[1]+dy); };
  if (o.t === 'b') { o.x = r1(o.x+dx); o.y = r1(o.y+dy); } else (o.t === 'p' ? o.q : o.pts).forEach(m); if (o.arb) o.arb.forEach(m); if (o.a0) m(o.a0); if (o.z0) m(o.z0); if (o.t === 'z' && o.ld) m(o.ld); }
function tourner(o, d) { if (o.mur) { o.mur.d = Math.round(o.mur.d + d) % 360; return tenir(o); } if (o.t === 'b') { o.a = ((Math.round((o.a||0) + d)) % 360 + 360) % 360; return; } const l = o.t === 'p' ? o.q : o.pts, g = D.centre(l), a = d*Math.PI/180, c = Math.cos(a), s = Math.sin(a), f = p => { const X = p[0]-g[0], Y = p[1]-g[1]; p[0] = r1(g[0]+X*c-Y*s); p[1] = r1(g[1]+X*s+Y*c); }; l.forEach(f); if (o.arb) o.arb.forEach(f); if (o.a0) f(o.a0); if (o.z0) f(o.z0); if (o.ld && o.t === 'z') f(o.ld); }
const copier = () => { const o = choisi(); if (!o) return; acte(() => { const n = copie(o), T = o.t === 'm' ? tenus(o) : []; n.id = ++plan.id; delete n.ld; if (n.nom === 0 || n.nom === 'champs') delete n.nom; decaler(n, 34, 34); plan.o.push(n); T.forEach(b => { const c = copie(b); c.id = ++plan.id; c.mur.id = n.id; plan.o.push(c); }); if (n.mur) accrocher(n, 60); sel = n.id; }); };
function effacerChoix() { if (outil && outil.k === 'porter') poserPorte(true); /* porté puis effacé : il reprend d'abord sa place */ const o = choisi(); if (!o) return; if (selPt >= 0 && ((ouvert(o) && o.pts.length > 2) || (/^[cezm]$/.test(o.t) && o.pts.length > 3))) return retirerPt(); const suite = avecMur(o); acte(() => { plan.o = plan.o.filter(p => p !== o && !(p.mur && p.mur.id === o.id)); sel = null; }); dire(t('efface1') + appel(o) + suite); }
function retirerPt() { const o = choisi(); if (!o || selPt < 0) return; const min = ouvert(o) ? 2 : 3; if (o.pts.length <= min) return; acte(() => { o.pts.splice(selPt, 1); selPt = -1; tenus(o).forEach(b => replacer(b, o)); }); }
function ajouterPt(o, i, p) { o.pts.splice(i+1, 0, p.map(r1)); selPt = i+1; ajout++; if (o.t === 'm') tenus(o).forEach(b => replacer(b, o)); }
let pousse = null; const finPousse = () => { if (pousse) { clearTimeout(pousse.m); const a = pousse.a; pousse = null; valide(a); } };
function pousser(dx, dy) { const o = choisi(); if (!o) return; if (!pousse) pousse = { a: JSON.stringify(plan) }; clearTimeout(pousse.m); if (selPt >= 0 && o.pts) { o.pts[selPt] = dansCarte([o.pts[selPt][0]+dx, o.pts[selPt][1]+dy]).map(r1); } else { decaler(o, dx, dy); if (o.mur) aimanter(o); } tenirTous(); change(); pousse.m = setTimeout(finPousse, 500); }

// ---------- ce qui est sous la souris
const dp = () => reg.lang === 'en' ? ':' : '\u00a0:';
const sous = (p, tout) => tel ? sousDe(p, false, 5, 9) || sousDe(p, false, 16, 22) || (tout ? sousDe(p, tout, 16, 22) : null) : sousDe(p, tout, 5, 9); // au doigt : d'abord ce qui est juste dessous, puis ce qui est tout près
function sousDe(p, tout, large, bord) { const tol = large/vue.s, l = plan.o, ord = ['b', 'm', 'p', 'e', 'c'];
  if (outil && outil.k === 'route') { const v = routeProche(p, Math.max(16/vue.s, 14)); if (v && v.d < Math.max(16/vue.s, D.LARG[v.r.l]/2 + tol)) return v.r; } // outil Route : 16 px de chaque côté, avant les parcelles du bord
  for (const k of ord) for (let i = l.length-1; i >= 0; i--) { const o = l[i]; if (o.t !== k) continue; if (k === 'm') { if (D.proche(D.ligne(o), p).d < D.larg(o)/2 + 2 + tol) return o; continue; } if (o.t === 'b' && (o.n === '38' || o.n === '58')) continue; const q = o.t === 'b' ? D.dessin(o) || D.cadre(o, LEGER.test(o.n) ? 1.25 : .92) : contour(o); if (D.dans(p, q)) return o; if (k === 'b' && Math.hypot(o.x-p[0], o.y-p[1]) < bord/vue.s) return o; }
  for (let i = l.length-1; i >= 0; i--) { const o = l[i]; if (o.t === 'b' && (o.n === '38' || o.n === '58') && D.dans(p, D.cadre(o, .92))) return o; }
  const r = routeProche(p, 14 + tol); if (r && r.d < D.LARG[r.r.l]/2 + tol) return r.r;
  if (reg.zones) for (let i = l.length-1; i >= 0; i--) { const o = l[i]; if (o.t !== 'z') continue; const e = ec(lieuZ(o)), s = ec(p); if (D.proche(o.pts.concat([o.pts[0]]), p).d < tol*1.4 || (Math.abs(e[0]-s[0]) < motZ(o).length*3.2 && Math.abs(e[1]-s[1]) < 10)) return o; }
  if (tout) for (let i = l.length-1; i >= 0; i--) { const o = l[i]; if (o.t === 'f' && D.dans(p, o.pts)) return o; if (o.t === 's' && (o.k !== 'fertile' || reg.fertile) && D.distCoup(o, p) < o.r) return o; }
  return null; }
function viser(p) { const o = sous(p); if (o) return o.t === 'r' ? { id: o.id, i: Math.min(o.pts.length-2, Math.floor(D.proche(D.ligne(o), p).i / (o.c ? 25 : 1))) } : { id: o.id }; for (let i = vus.length-1; i >= 0; i--) { const a = vus[i]; if ((a.i !== undefined || a.f) && Math.hypot(a[0]-p[0], a[1]-p[1]) < doigt(15*a[4], 14)) return { arbre: a }; } const g = sous(p, 1); return g ? { id: g.id } : null; }
const avecMur = o => o.t === 'm' && tenus(o).length ? t('effTenus') : '';
const appel = o => { if (o.t !== 'b') return t({ m: 'murN', p: 'parcelle', c: 'champ', e: 'pature', z: 'zone', f: 'foret', r: 'route' }[o.t] || (o.k === 'riv' ? 'eau' : o.k)); const i = IMG[o.n].it, v = i[4].find(v => v[0] === o.n), n = v && i[4].length > 1 ? nomV(v) : ''; return nomIt(i) + (n ? ' · ' + n : ''); };
function effacerCible() { const c = cible; if (!c) return; cible = null; acte(() => { if (c.arbre) { if (c.arbre.f) { const f = obj(c.arbre.f); f.arb.splice(c.arbre.j, 1); } else plan.coupes.push(c.arbre.i); return; } const o = obj(c.id); if (!o) return; if (o.t !== 'r') { dire(t('efface1') + appel(o) + avecMur(o)); plan.o = plan.o.filter(x => x !== o && !(x.mur && x.mur.id === o.id)); return; } dire(t('efface1') + t('route'));
    const A = o.pts.slice(0, c.i+1), Z = o.pts.slice(c.i+1), i = plan.o.indexOf(o), n = []; if (A.length > 1) n.push({ ...o, pts: A, z0: Z[0].slice() }); if (Z.length > 1) { const z = { ...o, pts: Z, a0: A[A.length-1].slice() }; if (n.length) z.id = ++plan.id; n.push(z); } n.forEach((r, j) => { if (n.length > 1 && j === 1) return; }); plan.o.splice(i, 1, ...n); }); }

// ---------- souris
const ici = e => { const r = sur.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
const pres = (a, b, d = tel ? 22 : 11) => Math.hypot(a[0]-b[0], a[1]-b[1]) <= d;
let bas = null, dernierClic = null, finiA = -1e4;
function appui(e) {
  if (!pret || bas) return; if (e.button === 1 || e.button === 2) { e.preventDefault(); bas = { e: ici(e), fond: true, v: { ...vue } }; try { sur.setPointerCapture(e.pointerId); } catch {} return; } if (e.button !== 0) return;
  finPousse(); sur.focus({ preventScroll: true }); try { sur.setPointerCapture(e.pointerId); } catch {}
  const E = ici(e), p = mo(E); souris = p; bas = { e: E, p, v: { ...vue }, id: e.pointerId }; const k = outil && outil.k;
  if (br && br.t === 'p' && br.pret) { const i = br.q.findIndex(c => pres(ec(c), E)); if (i >= 0) { geste = { k: 'coin', i }; bas.geste = 1; selPt = i; return; } return; }
  if (PINC[k]) { const a = dansCarte(p).map(r1); geste = { k: 'peint', pts: [a] }; saleS = true; return; }
  if (br || k === 'b' || k === 'effacer' || k === 'porter') return; // glisser déplace la vue
  const o = choisi();
  if (o) { // poignées de l'objet choisi
    if (tournable(o) && pres(poignee(o), E, 13)) { geste = { k: 'tour', id: o.id, avant: JSON.stringify(plan), o0: copie(o), c: o.t === 'b' ? [o.x, o.y] : D.centre(contour(o)) }; return; }
    if (o.t !== 'b' && o.t !== 's' && o.t !== 'f') { const l = o.t === 'p' ? o.q : o.pts; let i = -1, m = 12; l.forEach((c, j) => { const d = Math.hypot(ec(c)[0]-E[0], ec(c)[1]-E[1]); if (d < m) { m = d; i = j; } }); if (i >= 0) { selPt = i; geste = { k: 'pt', id: o.id, avant: JSON.stringify(plan) }; maj(); saleS = true; return; }
      if (o.t !== 'p') { const j = milieux(o).findIndex(c => pres(ec(c), E, 10)); if (j >= 0) { const avant = JSON.stringify(plan); ajouterPt(o, j, milieux(o)[j]); change(); geste = { k: 'pt', id: o.id, avant, neuf: 1 }; maj(); return; } }
      else { const h = D.bi(o.q, ...D.posMaison(o)), a = D.mesuresP(o); if (Math.hypot(h[0]-p[0], h[1]-p[1]) < Math.max(12, Math.min(a.larg*.4, 20))) { geste = { k: 'maison', id: o.id, avant: JSON.stringify(plan) }; return; } } } }
  if (surChoisi(p)) geste = { k: 'glisse', id: o.id, avant: JSON.stringify(plan), p0: p, o0: copie(o) }; // seulement l'objet déjà choisi : partout ailleurs, glisser déplace la vue
}
const surChoisi = p => { const o = choisi(); return !!o && (sous(p) === o || ((o.t === 's' || o.t === 'f') && sous(p, 1) === o)); };
const memeSorte = (k, o) => (k === 'mur' && o.t === 'm') || (k === 'route' && o.t === 'r') || (k === 'parcelle' && o.t === 'p') || (k === 'champ' && o.t === 'c') || (k === 'pature' && o.t === 'e') || (k === 'zone' && o.t === 'z');
const remettre = (o, v) => { for (const k of Object.keys(o)) delete o[k]; Object.assign(o, copie(v)); };
function mouvement(e) {
  if (clav) { clav = false; setTimeout(maj, 0); }
  const E = ici(e), p = mo(E); souris = p; saleS = true;
  if (!bas) { if (outil && outil.k === 'porter') { const o = obj(outil.id), g = o.t === 'b' ? [o.x, o.y] : D.centre(contour(o)); decaler(o, p[0]-g[0], p[1]-g[1]); if (TIENT.test(o.n || '')) aimanter(o); tenirTous(); version++; } if (outil && outil.k === 'effacer') cible = viser(p); curseur(p, E); return; }
  const loin = bas.loin || Math.hypot(E[0]-bas.e[0], E[1]-bas.e[1]) > 5; if (!loin) return; bas.loin = true;
  if (bas.fond || !geste) { ajuste = ''; cible = null; vue.x = bas.v.x - (E[0]-bas.e[0])/vue.s; vue.y = bas.v.y - (E[1]-bas.e[1])/vue.s; borner(); pointeur('main-fermee'); bouge(); return; }
  const g = geste; if (g.k === 'peint') { const a = dansCarte(p).map(r1), z = g.pts[g.pts.length-1]; if (Math.hypot(a[0]-z[0], a[1]-z[1]) > reg.r*.3) g.pts.push(a); return; }
  if (g.k === 'coin') { const c = coinP(p, g.i); br.q[g.i] = c.p; if (g.i < 2) { br.sn[g.i] = c.s; if (!suit(br)) br.sn = [br.sn[0], br.sn[1]]; } return; }
  const o = obj(g.id); if (!o) return; if (!g.bouge) { g.bouge = true; pointeur(g.k === 'pt' ? 'point' : g.k === 'tour' ? 'tourner' : 'main-fermee'); sel = o.id; saleB = true; }
  if (g.k === 'glisse') { remettre(o, g.o0); decaler(o, p[0]-g.p0[0], p[1]-g.p0[1]); if (o.t === 'b' && MUR.test(o.n)) { const m = plan.o; plan.o = m.filter(x => x !== o); aimanter(o); plan.o = m; o.x = r1(o.x); o.y = r1(o.y); } }
  else if (g.k === 'tour') { remettre(o, g.o0); const c = ec(g.c), a0 = Math.atan2(bas.e[1]-c[1], bas.e[0]-c[0]), a = Math.atan2(E[1]-c[1], E[0]-c[0]); let d = (a-a0)*180/Math.PI; if (e.shiftKey) d = Math.round(d/15)*15; tourner(o, d); }
  else if (g.k === 'maison') { const q = o.q, h = p; let u = .5, v = .3; for (let i = 0; i < 12; i++) { const b = D.bi(q, u, v), du = D.bi(q, u+.01, v), dv = D.bi(q, u, v+.01), A = (du[0]-b[0])*100, B = (dv[0]-b[0])*100, C = (du[1]-b[1])*100, F = (dv[1]-b[1])*100, det = A*F-B*C; if (Math.abs(det) < 1) break; const X = h[0]-b[0], Y = h[1]-b[1]; u += (X*F-B*Y)/det; v += (A*Y-C*X)/det; } o.m = [Math.max(.14, Math.min(.86, u)), Math.max(.12, Math.min(.88, v))].map(x => Math.round(x*1000)/1000); }
  else if (g.k === 'pt') { const l = o.t === 'p' ? o.q : o.pts, bout = o.t === 'r' && (selPt === 0 || selPt === l.length-1); l[selPt] = (bout ? accroche(p, o.id) : dansCarte(p)).map(r1); if (bout) { if (!selPt) delete o.a0; else delete o.z0; } }
  tenirTous(); version++;
}
function relache(e) {
  if (!bas) return; const b = bas, E = ici(e); bas = null; if (b.fond) { sur.style.cursor = ''; return; } const p = mo(E), g = geste; souris = p;
  if (g) { geste = null;
    if (g.k === 'peint') { const k = outil.k; acte(() => { plan.o.push({ id: ++plan.id, t: 's', k, pts: g.pts, r: reg.r }); }); return; }
    if (g.k === 'coin') { if (!suit(br)) finParcelle(); else bonCote(); saleS = true; maj(); return; }
    if (g.bouge || g.neuf) { if (g.k === 'pt') { ajout += 3; const m = obj(g.id), l = m && m.pts; if (m && m.t === 'm' && !m.f && l.length > 3 && Math.hypot(l[0][0]-l[l.length-1][0], l[0][1]-l[l.length-1][1]) < 12/vue.s) { l.splice(selPt ? l.length-1 : 0, 1); m.f = 1; selPt = -1; tenus(m).forEach(b => replacer(b, m)); } } if (outil && outil.k === 'b') { souris = null; sel = null; } if (!valide(g.avant)) { change(); maj(); } return; } }
  if (b.loin) { sur.style.cursor = ''; if (outil && outil.k === 'b') souris = null; saleS = true; return; }
  if (g && g.k === 'tour') { const o = obj(g.id); if (o) acte(() => tourner(o, 15)); return; } // simple clic sur ↻ : comme le bouton « Tourner »
  clic(p, E, e);
}
function clic(p, E, e) {
  const k = outil && outil.k, double = dernierClic && e.timeStamp - dernierClic.t < 380 && pres(dernierClic.e, E, 7); dernierClic = { t: e.timeStamp, e: E };
  if (k === 'b') { if (!double) poserBat(p); return; } if (k === 'porter') return poserPorte(false); if (k === 'effacer') { cible = viser(p); effacerCible(); cible = null; return; }
  if (br) { if (br.pret) return validerBr(); if (double) { if (br.t !== 'p') { const min = minB(); if (br.q.length >= min) validerBr(); } return; }
    if (br.t !== 'r' && br.t !== 'p' && br.q.length > 2 && pres(ec(br.q[0]), E)) { if (br.t === 'm') br.f = 1; return validerBr(); }
    if (br.t === 'p') { const c = coinP(p, br.q.length); br.q.push(c.p); br.sn.push(c.s); if (br.q.length === 4) finParcelle(); else bonCote(); } else if (br.t === 'r' || br.t === 'm' || br.q.length < 12) br.q.push(br.t === 'r' ? accroche(p) : dansCarte(p)); saleS = true; return maj(); }
  if (double && k && k !== 'route') return;
  const s = sous(p), relie = k === 'route' && depart && s && s.t === 'r' && s.id !== sel; // d'une route choisie à une autre : on les relie
  if (k && (relie || !(s && memeSorte(k, s)))) { sel = null; selPt = -1;
    if (k === 'route') { if (double) return maj(); br = { t: 'r', q: depart ? [depart, accroche(p)] : [accroche(p)] }; depart = null; }
    if (k === 'parcelle') { br = { t: 'p', q: [], sn: [], pret: false, n: 1, cour: reg.cour, niv: reg.niv, fam: reg.fam, i0: plan.id % 97 }; const c = coinP(p, 0); br.q.push(c.p); br.sn.push(c.s); }
    if (k === 'champ' || k === 'pature' || k === 'zone' || k === 'mur') br = { t: { mur: 'm', champ: 'c', pature: 'e', zone: 'z' }[k], q: [dansCarte(p)] };
    saleS = true; return maj(); }
  const o = s || sous(p, 1), avant = sel; sel = o ? o.id : null; if (avant !== sel) selPt = -1; depart = k === 'route' && o && o.t === 'r' ? D.proche(D.ligne(o), p).p.map(r1) : null; saleS = true; maj(); if (o) dire('');
}
const BASE = (document.currentScript || {}).src || location.href, CUR = { selection: [2,2,'default'], main: [16,16,'grab'], 'main-fermee': [16,16,'grabbing'], point: [16,16,'move'], 'point-plus': [2,2,'copy'], tourner: [16,16,'grab'], 'loupe-plus': [13,13,'zoom-in'], 'loupe-moins': [13,13,'zoom-out'], impossible: [2,2,'not-allowed'] };
const pointeur = n => { if (tel) return; const [x, y, s] = CUR[n] || [2, 2, 'crosshair'], v = `url("${new URL('curseurs/' + n + '.svg', BASE).href}") ${x} ${y}, ${s}`; if (sur.dataset.c !== n || !sur.style.cursor) { sur.style.cursor = v; sur.dataset.c = n; } };
const OUTC = { b: 'marteau', parcelle: 'parcelle', route: 'route', champ: 'champ', pature: 'paturage', mur: 'mur', zone: 'zone', foret: 'foret', eau: 'eau', falaise: 'falaise', fertile: 'fertile', effacer: 'gomme', porter: 'main-fermee' };
function curseur(p, E) { const k = outil && outil.k, o = choisi(), pts = o && !/^[bsf]$/.test(o.t) ? (o.t === 'p' ? o.q : o.pts) : [];
  if (br && br.pret) return pointeur(br.q.some(q => pres(ec(q), E)) ? 'point' : 'selection');
  if (o && !br && k !== 'porter') { if (tournable(o) && pres(poignee(o), E, 13)) return pointeur('tourner'); if (pts.some(q => pres(ec(q), E))) return pointeur('point'); if (pts.length && o.t !== 'p' && milieux(o).some(q => pres(ec(q), E, 10))) return pointeur('point-plus'); if (surChoisi(p)) return pointeur('main'); }
  if (k === 'b' && ((outil.n + '').match(/^10[45]$/) || outil.porte)) { const g = fantome(p); if (outil.porte && !g.mur) return pointeur('impossible'); return pointeur('mur'); }
  if (k) return pointeur(k === 'b' && /^10[1-9]$/.test(outil.n) ? 'mur' : OUTC[k]); pointeur(sous(p) ? 'selection' : 'main'); }
function lacher(retour) { // geste interrompu : on revient au plan d'avant
  const g = geste; geste = null; bas = null; if (g && g.avant) { plan = JSON.parse(g.avant); selPt = -1; } if (g && g.k === 'coin' && br) br.pret = true; sur.style.cursor = ''; change(); maj(); }
if (!tel) { sur.addEventListener('pointerdown', appui); sur.addEventListener('pointermove', mouvement); sur.addEventListener('pointerup', relache); sur.addEventListener('pointercancel', () => { if (bas || geste) lacher(true); });
sur.addEventListener('lostpointercapture', () => { if (bas && !bas.fond) { if (geste) lacher(true); bas = null; } }); 
sur.addEventListener('pointerleave', () => { if (!bas) { souris = null; cible = null; saleS = true; } }); }
sur.addEventListener('contextmenu', e => e.preventDefault());
$('#zone').addEventListener('wheel', e => { if (e.target.closest('#menu,#tuto')) return; e.preventDefault(); if (!pret || bas || e.target.closest('#mini')) return; if (e.deltaY) { pointeur(e.deltaY < 0 ? 'loupe-plus' : 'loupe-moins'); clearTimeout(minL); minL = setTimeout(() => { if (souris && !bas) curseur(souris, ec(souris)); else if (!bas) sur.style.cursor = ''; }, 450); } zoomer(Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * .0021), ici(e)); }, { passive: false });
addEventListener('blur', () => { if (bas || geste) lacher(true); });
let minL = 0;
// depuis la liste : on peut aussi tirer la vignette jusqu'à la carte
let tire = null;
$('#liste').addEventListener('pointerdown', e => { if (tel) return; const b = e.target.closest('.tuile'); if (b && e.button === 0) { tire = { x: e.clientX, y: e.clientY, a: b.dataset.a }; } });
addEventListener('pointermove', e => { if (!tire) return; if (!tire.va && Math.hypot(e.clientX-tire.x, e.clientY-tire.y) > 8) { tire.va = true; agir(tire.a, null, true); } if (tire.va && outil && outil.k === 'b') { const E = ici(e); souris = E[0] >= 0 && E[1] >= 0 && E[0] <= W && E[1] <= H && !e.target.closest('#mini,#b-mini,#loupe,#bande,#menu,#tuto') ? mo(E) : null; saleS = true; } });
addEventListener('pointerup', () => { const d = tire; tire = null; if (d && d.va) { if (outil && outil.k === 'b' && souris) { poserBat(souris); const id = outil.dernier; prendre(null); sel = id; maj(); } mangeClic = true; setTimeout(() => { mangeClic = false; }, 50); } }); addEventListener('pointercancel', () => { tire = null; });
let mangeClic = false;

// ---------- clavier
let clav = false, clavPt = ''; // viser aux flèches, poser avec Entrée (ou Espace), Entrée deux fois au même endroit : finir
function croix(dx, dy) { sur.focus({ preventScroll: true }); if (!souris) souris = mo([W/2, H/2]); clav = true; souris = dansCarte([souris[0]+dx, souris[1]+dy]); const E = ec(souris), m = 24; if (E[0] < m || E[1] < m || E[0] > W-m || E[1] > H-m) { vue.x += (E[0] < m ? E[0]-m : E[0] > W-m ? E[0]-W+m : 0)/vue.s; vue.y += (E[1] < m ? E[1]-m : E[1] > H-m ? E[1]-H+m : 0)/vue.s; ajuste = ''; borner(); bouge(); } if (outil && outil.k === 'effacer') cible = viser(souris); saleS = true; maj(); }
function promener(dx, dy) { sur.focus({ preventScroll: true }); clav = true; const c = souris && ajuste !== 'tout' ? mo([W/2, H/2]) : souris || mo([W/2, H/2]); souris = dansCarte([c[0]+dx, c[1]+dy]); if (vue.s > sMin()*1.001) { ajuste = ''; vue.x = souris[0] - W/2/vue.s; vue.y = souris[1] - H/2/vue.s; borner(); bouge(); } saleS = true; maj(); } // sans outil : la vue avance, la visée reste au milieu ; Entrée choisit ce qui est dessous
function viserPose() { const p = souris.slice(), ici = p.join(), k = outil && outil.k; if (br && br.t !== 'p' && clavPt === ici) { if (br.q.length >= minB()) validerBr(); return; } clavPt = ici;
  if (PINC[k]) return acte(() => { plan.o.push({ id: ++plan.id, t: 's', k, pts: [p.map(r1)], r: reg.r }); }); dernierClic = null; clic(p, ec(p), { timeStamp: performance.now() }); dernierClic = null; }
let parTab = false; addEventListener('pointerdown', () => { parTab = false; }, true); // dernier geste : Tab ou souris
let menuSite = false; addEventListener('keydown', e => { if (e.key === 'Tab') parTab = true; menuSite = !!document.querySelector('.barre.menu-ouvert, .barre .plus[open]'); }, true); // Échap ferme d'abord le menu du site, sans jeter le tracé
addEventListener('keydown', e => {
  if (e.key === 'Escape' && menuSite) return;
  if ($('#question').open) return; const ecrit = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName), c = e.ctrlKey || e.metaKey, k = e.key;
  if (c && !ecrit && k.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); return annuler(); } if (c && !ecrit && (k.toLowerCase() === 'y' || (k.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); return retablir(); }
  if (k === 'Escape') { if (!$('#menu').hidden) return fermerMenu(true); if ($('#gauche').classList.contains('ouvert') || $('#droite').classList.contains('ouvert')) return fermerTiroirs(); if (geste || bas) return lacher(true); if (br && ecrit && document.activeElement.value) { if (document.activeElement.type !== 'search') sur.focus({ preventScroll: true }); return; } /* un champ rempli : Échap le quitte d'abord, le tracé reste */ if (br) { br = null; selPt = -1; depart = null; saleS = saleB = true; return maj(); } if (depart) { depart = null; saleS = true; return maj(); } if (outil) { if (outil.k === 'porter') return poserPorte(true); const d = outil.dernier; prendre(null); if (d && obj(d)) sel = d; saleS = true; return maj(); } if (tuto.ouvert && !choisi()) return fermerTuto(); sel = null; selPt = -1; clav = false; saleS = true; return maj(); }
  if (ecrit || c || e.altKey) return; const bt = document.activeElement.closest && document.activeElement.closest('button, a');
  if ((k === 'Enter' || k === ' ') && clav && !geste && document.activeElement === sur && !(br && br.pret)) { e.preventDefault(); if (!e.repeat) viserPose(); return; }
  if (k === 'Enter' && br && (!bt || bt.dataset.a === 'valider' || !bt.getClientRects().length || !parTab)) { e.preventDefault(); if (br.pret || br.q.length >= minB() && br.t !== 'p') { validerBr(); sur.focus({ preventScroll: true }); } return; } // pendant un tracé, Entrée appuie sur un bouton ou un lien seulement si on l'a atteint avec Tab ; sinon elle finit le tracé
  if (k === 'Delete' || k === 'Backspace') { if (choisi() && !br && !geste) { e.preventDefault(); effacerChoix(); } return; }
  const d = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[k]; if (d && !geste && !(br && br.pret) && (outil ? outil.k !== 'porter' && (clav || br || !choisi()) : !choisi() && !(bt || document.activeElement.closest('#tuto,#menu')))) { e.preventDefault(); const f = e.shiftKey ? 40 : 4; return outil || br ? croix(d[0]*f, d[1]*f) : promener(d[0]*f*6, d[1]*f*6); }
  if (/^[-+0]$/.test(k) && !geste && !bas) { e.preventDefault(); if (k === '0') toutVoir(); else zoomer(k === '+' ? 1.35 : 1/1.35, clav && souris ? ec(souris) : [W/2, H/2]); return maj(); }
  if (d && choisi() && !br && !geste) { e.preventDefault(); const f = e.shiftKey ? 12 : 2; pousser(d[0]*f, d[1]*f); }
});

// ---------- panneaux
const bts = (a, l, v) => '<span class="ch">' + l.map(([k, n]) => `<button type="button" data-a="${a}:${k}" aria-pressed="${String(k) === String(v)}"${/\?$/.test(n) ? ` title="${ech(t('ncp'))}"` : ''}>${ech(n)}</button>`).join('') + '</span>';
const bt = (a, n, cl = '', dis) => `<button type="button" data-a="${a}" class="${cl}"${dis ? ' disabled' : ''}>${ech(n)}</button>`;
const boite = (h, cl = '') => `<div class="boite ${cl}">${h}</div>`, h4 = s => `<h4>${ech(s)}</h4>`, P = s => `<p>${ech(s)}</p>`;
const interro = h => / \?<\/button>/.test(h) ? h.replace(/<\/div>$/, () => P(t('interro')) + '</div>') : h;
const actions = o => '<div class="ac">' + bt('porter', '✥ ' + t('deplacer')) + bt('tourner', '↻ ' + t('tourner')) + bt('copier', '⧉ ' + t('copier')) + bt('suppr', '✕ ' + t('effacer')) + '</div>' + P(t('fleches'));
const nbP = (n, k) => reg.lang === 'en' ? n + (k === 'p' ? (n === 1 ? ' plot' : ' plots') : (n === 1 ? ' well' : ' wells')) : n + (k === 'p' ? (n > 1 ? ' parcelles' : ' parcelle') : ' puits');
const champsP = (d, neuf) => `<p>${ech(t('nbParc'))}${dp()} <span class="ch" style="display:inline-flex">${bt('n:-1', '−', '', d.n <= 1)}<b class="nb">${d.n}</b>${bt('n:1', '+', '', d.n >= 12)}</span></p><p>${ech(t('familles'))}${dp()}</p>${bts('fam', [[1,'1'],[2,'2']], d.fam || 1)}<p>${ech(t('cour'))} (${ech(t(D.mesuresP(d).prof >= 105 ? 'grande' : 'petite'))})${dp()}</p>${bts('cour', [['potager',t('potager')],['verger',t('verger')],['poulailler',t('poulailler')],['atelier',t('atelier')],['vide',t('vider')]], d.cour)}<p>${ech(t('niveau'))}${dp()}</p>${bts('niv', [[1,'1'],[2,'2 ?'],[3,'3']], d.niv)}`;
const choixV = (n, a) => { const i = IMG[n].it; return i[4].length > 1 ? `<p>${ech(t('modele'))}${dp()}</p>` + bts(a, i[4].filter(v => v[0][0] !== 'i').map(v => [v[0], nomV(v) + (flou_(v[0]) ? ' ?' : '')]), n) + (/^(38|39|40|41)$/.test(n) ? P(t('etals')) : '') : ''; };
const RAY = () => `<p>${ech(t('pinceau'))}${dp()}</p>` + bts('ray', [[25,t('petit')],[45,t('moyen')],[75,t('grand')]], reg.r);
function panneau() {
  const o = choisi(), k = outil && outil.k; let h = `<h3>${ech(t(plan.fond))}${plan.mod ? ' · ' + ech(t('modifie')) : ''}</h3>`; const NCo = new Set();
  const K = conflits();
  if (br && br.t === 'p' && br.pret) { h += boite(h4(t('parcNouv')) + champsP(br) + '<div class="ac">' + bt('facade', t('facade')) + '</div><div class="ac">' + bt('valider', '✔ ' + t('valider'), 'or') + bt('laisser', t('laisser')) + '</div>', 'vif'); if (br.niv === 2) NCo.add('nc1'); }
  else if (br) h += boite(h4(t({ m: 'murNouv', p: 'parcNouv', r: 'routeNouv', c: 'champ', e: 'pature', z: 'zone' }[br.t])) + (br.t === 'm' ? matM(reg.w) : br.t === 'r' ? reglR(reg) : br.t === 'c' ? culture(reg.cu) : '') + '<div class="ac">' + (br.t === 'p' ? P(t('large1')) : bt('valider', '✔ ' + t('finir'), 'or', br.q.length < minB())) + bt('laisser', t('laisser')) + '</div>', 'vif');
  else if (k === 'b') { const i = IMG[outil.n]; h += boite(h4(nomIt(i.it)) + choixV(outil.n, 'modele') + (outil.porte ? P(t('aidePorte')) : '') + (outil.n === '99' ? P(t('manoirMur')) : '') + '<div class="ac">' + (outil.porte ? '' : bt('tourner', '↻ ' + t('tourner'))) + bt('laisser', t('stopPose')) + '</div>' + (i.it[0] === 29 ? P(t('formePat')) : ''), 'vif'); if (flou_(outil.n)) NCo.add('nc7'); if (nomNC(outil.n)) NCo.add('nc9'); }
  else if (PINC[k]) h += boite(h4(t(k)) + RAY() + (k === 'falaise' ? P(t('falaiseNote')) : k === 'fertile' ? P(t('fertileNote')) : '') + '<div class="ac">' + bt('laisser', t('finir')) + '</div>', 'vif');
  else if (o) {
    if (o.t === 'p') { h += boite(h4(t('parcChoisie')) + champsP({ ...o, n: 1 }) + P(t('tireMaison')) + '<div class="ac">' + bt('facade', t('facade')) + '</div>' + actions(o), 'vif'); if (o.niv === 2) NCo.add('nc1'); }
    if (o.t === 'r') { h += boite(h4(t('routeChoisie')) + reglR(o) + P(t('tireRond')) + (depart ? P(t('depart')) : '') + '<div class="ac">' + bt('plusPt', t('plusRond')) + bt('moinsPt', '✕ ' + t('retirerRond'), '', selPt < 0 || o.pts.length < 3) + bt('copier', '⧉ ' + t('copier')) + bt('suppr!', '✕ ' + t('effRoute')) + '</div>', 'vif') + boite(h4(t('suitRoute')) + P(t('sr1')) + P(t('sr2')) + P(t('sr3')) + P(t('sr4'))); NCo.add('nc3'); }
    if (o.t === 'm') h += boite(h4(t('murChoisi')) + matM(o.w) + '<div class="ac">' + bt('plusPorte', t('plusPorte'), 'or') + '</div>' + P(t('tireMur')) + '<div class="ac">' + bt('plusPt', t('plusRond')) + bt('moinsPt', '✕ ' + t('retirerRond'), '', selPt < 0 || o.pts.length < (o.f ? 4 : 3)) + bt('copier', '⧉ ' + t('copier')) + bt('suppr!', '✕ ' + t('effMur')) + '</div>', 'vif');
    if (o.t === 'b') { const i = IMG[o.n]; h += boite(h4(nomIt(i.it)) + (o.n === '3' || o.n === 'baies' && 0 ? '' : choixV(o.n, 'version')) + (o.n === '99' ? P(t('manoirMur')) : '') + actions(o), 'vif'); if (flou_(o.n)) NCo.add('nc7'); if (nomNC(o.n)) NCo.add('nc9'); }
    if (o.t === 'c') h += boite(h4(t('champ')) + culture(o.cu) + '<div class="ac">' + bt('moinsPt', '✕ ' + t('retirerCoin'), '', selPt < 0 || o.pts.length < 4) + '</div>' + actions(o), 'vif');
    if (o.t === 'e') h += boite(h4(t('pature')) + '<div class="ac">' + bt('moinsPt', '✕ ' + t('retirerCoin'), '', selPt < 0 || o.pts.length < 4) + '</div>' + actions(o), 'vif');
    if (o.t === 'z') { h += boite(h4(t('zone')) + typesZ('zk', o.k) + `<label>${ech(t('mot'))}<input id="mot" maxlength="40" value="${ech(o.mot || '')}" placeholder="${ech(motZ({ ...o, mot: '' }))}"></label>` + '<div class="ac">' + bt('moinsPt', '✕ ' + t('retirerCoin'), '', selPt < 0 || o.pts.length < 4) + bt('copier', '⧉ ' + t('copier')) + bt('suppr', '✕ ' + t('effacer')) + '</div>', 'vif'); NCo.add('nc4'); }
    if (o.t === 's' || o.t === 'f') h += boite(h4(t(o.t === 'f' ? 'foret' : o.k === 'riv' ? 'eau' : o.k)) + '<div class="ac">' + bt('porter', '✥ ' + t('deplacer')) + bt('copier', '⧉ ' + t('copier')) + bt('suppr', '✕ ' + t('effacer')) + '</div>', 'vif');
  } else if (k === 'zone') { h += boite(h4(t('zone')) + typesZ('zk', outil.z || 'travail') + `<label>${ech(t('mot'))}<input id="mot" maxlength="40" value="${ech(outil.mot || '')}"></label>`, 'vif'); NCo.add('nc4'); }
  else if (k === 'route') h += boite(h4(t('routeNouv')) + reglR(reg) + P(t('tireRond2')), 'vif');
  else if (k === 'mur') h += boite(h4(t('murNouv')) + matM(reg.w) + P(t('aideMur')) + P(t('murPuis')), 'vif');
  else if (k === 'pature') h += boite(h4(t('pature')) + P(t('aidePature')), 'vif');
  else if (k === 'champ') h += boite(h4(t('champ')) + culture(reg.cu), 'vif');
  else if (k === 'parcelle') h += boite(h4(t('parcNouv')) + P(t('aideParcelle')) + P(t('large1')), 'vif');
  else h += boite(h4(t('commentFaire')) + P(t('cfBat')) + P(t('aideParcelle')) + P(t('aideVoir')) + (plan.fond !== 'vide' && !plan.mod ? P(t('deZero')) : '') + (plan.fond !== 'vide' && plan.mod ? '<div class="ac">' + bt('plan:' + plan.fond, t('retourPlan')) + '</div>' : ''), 'vif');
  h = interro(h); if (k === 'falaise') NCo.add('nc5'); if (reg.mesures) NCo.add('nc6');
  const bons = plan.o.filter(x => !K.rouge.has(x.id)), n = bons.filter(x => x.t === 'p').length, b = bons.filter(x => x.n === '36').length, s = bons.filter(x => x.n === 'x37').length, malP = plan.o.filter(x => x.t === 'p').length - n, malW = plan.o.filter(x => x.n === '36' || x.n === 'x37').length - b - s, // ce qui est en rouge ne compte pas
    mal = (k, v) => v ? P(t(k + (v > 1 ? 's' : '')).replace('{n}', v)) : '', manque = Math.max(0, Math.ceil((n - b*15 - s*50)/15));
  if (reg.mesures && !br && !(o && /^[prcez]$/.test(o.t))) h += boite(P(t('aideMesures')));
  if (K.rouge.size) h += boite(P(t(K.qui.length > 1 ? 'chevauche2' : 'chevauche')) + K.qui.slice(0, 3).map(P).join('') + P(t(K.qui.length > 1 ? 'chevDeplace2' : 'chevDeplace')), 'alerte'); // sous les réglages : les boutons ne bougent pas
  if (K.frole.length) h += boite(K.frole.map(x => P(t(x))).join(''), 'doux');
  h += boite(`<span class="compte" id="compte">${nbP(n, 'p')} · ${nbP(b+s, 'w')}</span>` + mal('malPuits', malW) + mal('malParc', malP));
  const fin = manque ? (reg.lang === 'en' ? `You need ${manque} more ${manque > 1 ? 'wells' : 'well'}.` : `Il manque ${manque} puits.`) : n ? (reg.lang === 'en' ? `${nbP(n,'p')} and ${nbP(b+s,'w')}: that works.` : `${nbP(n,'p')} et ${nbP(b+s,'w')} : c’est bon.`) : '';
  h += boite(`<b class="past s">${ech(t('sur'))}</b>` + P(t('sur1') + ' ' + fin));
  h += boite(`<b class="past c">${ech(t('conseil'))}</b>` + (K.fume.size ? P(t('cFume')) : '') + P(t({ plan2: 'c2', plan3: 'c3' }[plan.fond] || 'c1')) + (SITE ? `<p><a href="mon-village.html">${ech(t('calculer'))}</a></p>` : ''));
  if (plan.o.some(x => x.t === 'p' && x.niv === 2)) NCo.add('nc1'); NCo.add('nc2');
  h += boite(`<b class="past n">${ech(t('nc'))}</b>` + [...NCo].sort().map(x => P(t(x))).join('')); return h;
}
const VUS = new Set(['x80','x83','x84','x85','x88','x93','x94','x95','x5','x26','x112','x118','xNC4','x45','xT14']); // aspect vérifié sur une source publique (Hera, 24/12) ; les autres restent « Non confirmé »
const flou_ = n => n[0] === 'x' && !VUS.has(n);
const nomNC = n => { const i = IMG[n].it; return /^(24|65|67)$/.test(i[0]) || i[3] === 'nc' || (/^(6|7|8|9|12|17|28|29|33|50)$/.test(i[0]) && i[4].length > 1); }; // noms sans source publique
const matM = v => `<p>${ech(t('matiere'))}${dp()}</p>` + bts('mw', [['101', t('bois')], ['102', t('pierre')]], v);
const reglR = r => bts('rc', [[1,t('courbe')],[0,t('droite')]], r.c) + `<p>${ech(t('largeur'))}${dp()}</p>` + bts('rl', [[0,t('fine')],[1,t('normale')],[2,t('large')]], r.l);
const culture = v => `<p>${ech(t('culture'))}${dp()}</p>` + bts('cu', CULT.map(c => [c, t(c) + (c === 'jachere' ? ' ?' : '')]), v), typesZ = (a, v) => bts(a, [['travail',t('zTravail')],['couper',t('zCouper')],['reserve',t('zReserve')]], v);
let htmlP = '';
let rougeVu = 0, orangeVu = 0;
function maj() {
  if (!pret) return; const h = panneau(), foc = document.activeElement, da = foc && foc.dataset && foc.closest('#panneau') ? foc.dataset.a : null, ecr = foc && foc.id === 'mot';
  if (h !== htmlP) { const d = $('#droite').scrollTop, pos = ecr ? foc.selectionStart : 0; $('#panneau').innerHTML = h; htmlP = h; $('#droite').scrollTop = d; if (da) { const b = $(`#panneau [data-a="${CSS.escape(da)}"]`); (b && !b.disabled ? b : sur).focus({ preventScroll: true }); } if (ecr) { const m = $('#mot'); if (m) { m.focus(); m.setSelectionRange(pos, pos); } } }
  const k = outil && outil.k; $('#zone').classList.toggle('prend', !!outil && !tel); $$('[data-a^="outil:"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === 'outil:' + k))); $$('#plans .bt').forEach(b => { const ici = b.dataset.a === 'plan:' + plan.fond, mod = !!(ici && plan.mod && plan.fond !== 'vide'); b.setAttribute('aria-pressed', String(ici)); b.classList.toggle('mod', mod); b.title = mod ? t('retourPlan').slice(2) : ''; });
  $$('.langues button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === 'lang:' + reg.lang))); $('#b-annuler').disabled = !pile.length && !br; $('#b-retablir').disabled = !refaire.length;
  $$('.tuile').forEach(b => b.setAttribute('aria-pressed', String(!!outil && b.dataset.a === (outil.n ? 'item:' + IMG[outil.n].it[0] : 'item:' + ({ foret: 101, eau: 102, route: 1, parcelle: 21, champ: 27, mur: 60 }[k] || 0)))));
  $('#aide').textContent = t(clav && !(br && br.pret) ? 'aideClavier' : k === 'b' && outil.porte ? 'aidePorte' : k === 'b' ? 'aideBat' : k === 'porter' ? 'aidePorter' : br && br.pret ? ($('#b-droite').offsetParent ? 'aideParc3' : 'aideParc2') : k === 'parcelle' ? 'aideParcelle' : k === 'champ' ? 'aideChamp' : k === 'pature' ? 'aidePature' : k === 'zone' ? 'aideZone' : k === 'effacer' ? 'aideEffacer' : PINC[k] ? 'aidePinceau' : k === 'route' ? 'aideRoute' : k === 'mur' ? 'aideMur' : (choisi() || {}).t === 'm' ? (selPt >= 0 && choisi().pts.length > (choisi().f ? 3 : 2) ? 'aideMur3' : 'aideMur2') : (choisi() || {}).t === 'r' ? (selPt >= 0 && choisi().pts.length > 2 ? 'aideRond' : 'aideRoute2') : choisi() ? 'aideSel' : 'aide0');
  { const b = $('#b-droite'), r = !!(choisi() || (k && k !== 'effacer') || br); b.textContent = t(r ? 'reglages' : 'conseils'); b.classList.toggle('vif', r); const K = conflits(), n = K.rouge.size; const cache = tel ? !!TEL && !TEL.ouverte() : b.offsetParent && !$('#droite').classList.contains('ouvert'); if (n > rougeVu && !br && cache) dire(t(K.qui.length > 1 ? 'chevauche2' : 'chevauche') + ' ' + K.qui[0], 1); else if (K.orange.size > orangeVu && !br && cache) dire(t(K.frole[0])); rougeVu = n; if (!br) orangeVu = K.orange.size; $('#b-menu').classList.toggle('or', /^(mur|zone|falaise)$/.test(k || '')); }
  majTuto();
  for (const [b, k] of [['#b-plus', 'agrandir'], ['#b-moins', 'reduire']]) { $(b).title = t(k); $(b).setAttribute('aria-label', t(k)); }
  loupe(); saleS = true; if (TEL) TEL.maj(); }
const lisse = x => sans(x).replace(/['’]/g, '');
const mots = i => lisse(i[1] + ' ' + i[2] + ' ' + (i[5]||'') + ' ' + (i[6]||'') + ' ' + i[4].map(x => (x[1]||'') + ' ' + (x[2]||'')).join(' ') + (i[0] === 21 ? ' maison habitation house home' : ''));
function ecart(a, b) { for (let i = 1; i < a.length; i++) if (a.slice(0, i-1) + a[i] + a[i-1] + a.slice(i+1) === b) return 1; let l = Array.from({ length: b.length+1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j-1]+1, l[j]+1, l[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); l = n; } return l[b.length]; }
function liste() { const q = lisse($('#cherche').value.trim()), el = $('#liste'), Q = q.split(/[^a-z0-9]+/).filter(Boolean); let h = '', bon = i => { const m = mots(i); return m.includes(q) || (Q.length > 0 && Q.every(w => m.includes(w))); };
  if (q.length > 3 && !IT.some(bon)) bon = i => { const M = mots(i), l = M.split(/[^a-z0-9]+/).filter(w => w.length > 3); return Q.length > 0 && Q.every(z => M.includes(z) || (z.length > 3 && l.some(w => ecart(z, w) <= (z.length > 6 ? 2 : 1)))); }; // une faute de frappe
  for (const [id, fr, en] of FAM) { const l = IT.filter(i => i[3] === id), v = q ? l.filter(bon) : l; if (q && !v.length) continue; const o = q || ouverte === id;
    h += `<button type="button" class="fam" data-a="fam:${id}" aria-expanded="${!!o}"><span>${o ? '▾' : '▸'} ${ech(reg.lang === 'en' ? en : fr)}</span><i>${v.length}</i></button>` + (o ? '<div class="tuiles">' + v.map(tuile).join('') + '</div>' : ''); }
  el.innerHTML = h || P(t('rien')); }
let ouverte = 'village'; const sans = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'").toLowerCase();
const VIG = { t: 'T:ble', 'm:foret': 'T:foret', 'm:eau': 'T:eau', i19: 'T:route', i30: 'V:30', baies: 'S:baies', 65: 'S:65' };
const q3 = i => reg.lang === 'fr' && i[5] && i[3] !== 'terrain' ? i[5] : nomIt(i);
function tuile(i) { const v = i[4][0][0], src = VIG[v] || (v[0] !== 'x' ? 'V:' + v : (window.PTV_IMG.X || {})[v] ? 'X:' + v : ''), u = src ? window.PTV_IMG[src[0]][src.slice(2)] : '', url = Array.isArray(u) ? u[0] : u; return `<button type="button" class="tuile" data-a="item:${i[0]}" title="${ech(nomIt(i))}"><span class="vig${src ? '' : ' inc'}" data-v="${src}"${url ? ` style="background-image:url(${url});${src[0] === 'T' ? 'background-size:cover' : ''}"` : ''}>${src ? '' : ech(t('aVenir'))}</span>${ech(q3(i))}${flou_(v) ? `<small>${ech(t('ncp'))}</small>` : ''}</button>`; }
function menu() { const l = [['mur', t('mur')], ['zone', t('zone')], ['falaise', t('falaise')], ...[['aimant','aimanter'],['noms','noms'],['zones','zones'],['fertile','fertilite']].map(([k, n]) => ['bascule:' + k, t(n) + t(reg[k] ? 'on' : 'off'), reg[k]]), ['bascule:mesures', t('mesures') + (reg.lang === 'en' ? ': ' : ' : ') + t(reg.mesures ? 'on' : 'off'), reg.mesures]];
  $('#menu').innerHTML = l.map(([a, n, v]) => `<button type="button" class="bt" data-a="${a}"${v === undefined ? '' : ` aria-pressed="${!!v}"`}>${ech(n)}</button>`).join(''); }
const majMenu = () => { $('#b-menu').textContent = t('plus') + ($('#menu').hidden ? ' ▾' : ' ▴'); $('#b-menu').setAttribute('aria-expanded', String(!$('#menu').hidden)); };
function fermerMenu(foc) { if ($('#menu').hidden) return; $('#menu').hidden = true; majMenu(); if (foc) $('#b-menu').focus(); }
const fermerTiroirs = () => { if (TEL) TEL.fermer(); for (const k of ['gauche', 'droite']) $('#' + k).classList.remove('ouvert'); };
function textes() { $('#b-retablir').title = t('retablir'); $('#b-retablir').setAttribute('aria-label', t('retablir')); document.documentElement.lang = reg.lang; document.title = t('onglet'); $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#cherche').placeholder = t('cherche'); $('#cherche').setAttribute('aria-label', t('cherche')); sur.setAttribute('aria-label', t('carteAlt')); for (const [q, k] of [['#mini-x', 'miniFermer'], ['#b-mini', 'miniOuvrir']]) { $(q).title = t(k); $(q).setAttribute('aria-label', t(k)); } liste(); menu(); majMenu(); htmlP = ''; maj(); }
let mInfo = 0; function dire(s, r) { if (TEL) return TEL.dire(s, r); const i = $('#info'); i.textContent = s; i.className = r ? 'rouge' : ''; clearTimeout(mInfo); if (s) mInfo = setTimeout(() => { i.textContent = ''; }, 6000); }
function demander(q) { return new Promise(ok => { const d = $('#question'); d.querySelector('p').textContent = q; const fin = v => { d.onclick = d.oncancel = null; if (d.open) d.close(); ok(v); }; d.onclick = e => { const b = e.target.closest('button'); if (b) fin(b.value === 'oui'); }; d.oncancel = e => { e.preventDefault(); fin(false); }; d.showModal(); d.querySelector('[value=non]').focus(); }); }

// ---------- actions
async function charger(k) { prendre(null); if (plan.mod && !await demander(t(plan.fond === k && k !== 'vide' ? 'qRetour' : 'qPlan'))) return; if (plan.fond === k && !plan.mod) return; const a = JSON.stringify(plan); plan = planDe(k); sel = null; selPt = -1; pile.push(a); refaire = []; voirVillage(); garder(); change(); maj(); }
async function toutEffacer() { prendre(null); if (!await demander(t('qTout'))) return; const a = JSON.stringify(plan), n = vide(); if (a === JSON.stringify(n)) return; pile.push(a); plan = n; sel = null; refaire = []; garder(); change(); maj(); dire(t('toutParti')); }
function modifier(cle, v) { // réglage : sur la parcelle en cours, sur l'objet choisi, ou pour la prochaine pose
  const o = choisi(); if (br && br.t === 'p') { br[cle] = v; if (cle !== 'n') reg[cle] = v; garderReg(); saleS = true; return maj(); }
  if (o && (cle in o || cle === 'fam') && !br) { acte(() => { o[cle] = v; if (cle === 'niv' && v === 3) delete o.hr; }); if (o.t === 'p' || o.t === 'c') { reg[cle] = v; garderReg(); } return; }
  reg[cle] = v; garderReg(); saleS = true; maj(); }
function agir(a, el, tirer) {
  const i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i), v = i < 0 ? '' : a.slice(i+1), o = choisi();
  if (!pret && k !== 'lang') return;
  switch (k) {
    case 'lang': reg.lang = v; garderReg(); textes(); saleS = true; if (br) sur.focus({ preventScroll: true }); break; case 'plan': charger(v); break; case 'annuler': annuler(); break; case 'retablir': retablir(); break; case 'toutEffacer': toutEffacer(); break; case 'image': image(); break; case 'toutVoir': toutVoir(); maj(); break; case 'monVillage': voirVillage(); maj(); break; case 'mini': reg.petite = !reg.petite; garderReg(); mini = -1; loupe(); $(reg.petite ? '#mini-x' : '#b-mini').focus({ preventScroll: true }); break; case 'zoom': zoomer(v > 0 ? 1.35 : 1/1.35, [W/2, H/2]); break;
    case 'outil': outil && outil.k === v ? recliquer({ k: v }) : prendre({ k: v }); break; case 'menu': { const m = $('#menu'); m.hidden = !m.hidden; if (!m.hidden) menu(); majMenu(); break; }
    case 'mur': prendre({ k: 'mur' }); break; case 'plusPorte': if (o) { fermerTiroirs(); prendre({ k: 'b', n: o.w === '102' ? '105' : '104', a: 0, porte: o.id }); } break; case 'mw': if (o && o.t === 'm' && !br) { reg.w = v; garderReg(); acte(() => { o.w = v; tenus(o).forEach(b => { if (!/^10[4-9]$/.test(b.n)) return; const p = +b.n & ~1, n = String(v === '102' ? p + 1 : p); if (b.n !== n) { b.mur.d += sens(n) - sens(b.n); b.n = n; } }); }); } else modifier('w', v); break; case 'zone': prendre({ k: 'zone', z: 'travail' }); if (!reg.zones) { reg.zones = true; garderReg(); } break; case 'falaise': prendre({ k: 'falaise' }); break;
    case 'bascule': reg[v] = !reg[v]; garderReg(); if (v === 'fertile') { if (reg.fertile) prendre({ k: 'fertile' }); else if (outil && outil.k === 'fertile') prendre(null); } menu(); if (v === 'fertile') saleB = true; { const b = $(`#menu [data-a="${a}"]`); if (b && !$('#menu').hidden) b.focus(); } maj(); break;
    case 'fam': ouverte = ouverte === v ? '' : v; liste(); { const b = $(`[data-a="fam:${v}"]`); if (b) b.focus(); } maj(); break;
    case 'item': { const it = IT.find(x => x[0] === +v); fermerTiroirs(); const T = it[7] || (it[0] === 60 && 'mur'); if (T) { outil && outil.k === T ? recliquer({ k: T }) : prendre({ k: T }); break; } if (!tirer && outil && outil.n && IMG[outil.n].it === it) { recliquer({ k: 'b', n: outil.n, a: outil.a || 0, choisi: outil.choisi }); break; } prendre({ k: 'b', n: it[4][0][0], a: 0 }); break; }
    case 'modele': outil.n = v; outil.choisi = 1; saleS = true; maj(); break; case 'version': acte(() => { if (o.mur) o.mur.d += sens(v) - sens(o.n); o.n = v; if (v === '38') { o.rx = 74; o.ry = 48; } else { delete o.rx; delete o.ry; } o.k = v === '36' ? 1.8 : v === '60' || v === '61' ? 1.5 : 1; }); break;
    case 'tourner': if (outil && outil.k === 'b') { outil.a = (outil.a + 15) % 360; saleS = true; } else if (o) acte(() => tourner(o, 15)); break; case 'copier': copier(); break; case 'suppr': if (o) { selPt = -1; effacerChoix(); } break; case 'suppr!': if (o) { selPt = -1; effacerChoix(); } break;
    case 'porter': if (o) { finPousse(); fermerTiroirs(); porteAvant = JSON.stringify(plan); outil = { k: 'porter', id: o.id }; saleB = true; maj(); } break;
    case 'facade': if (br) { br.q = [br.q[2], br.q[3], br.q[0], br.q[1]]; br.sn = [null, null]; saleS = true; maj(); } else if (o) acte(() => { o.q = [o.q[2], o.q[3], o.q[0], o.q[1]]; }); break;
    case 'n': if (br) { br.n = Math.max(1, Math.min(12, br.n + +v)); saleS = true; maj(); } else if (o) { enBrouillon(o, 2); } break;
    case 'valider': validerBr(); break; case 'laisser': if (br) { fermerTiroirs(); br = null; selPt = -1; saleS = saleB = true; maj(); } else { const d = outil && outil.dernier; prendre(null); if (d && obj(d)) { sel = d; maj(); } } break;
    case 'fam1': break; case 'cour': modifier('cour', v); break; case 'niv': modifier('niv', +v); break; case 'rc': modifier('c', +v); break; case 'rl': modifier('l', +v); break; case 'cu': modifier('cu', v); break; case 'ray': reg.r = +v; garderReg(); saleS = true; maj(); break;
    case 'zk': if (o) acte(() => { o.k = v; delete o.mk; }); else { outil.z = v; maj(); } break;
    case 'plusPt': if (o) { let m = [0, 0]; const L = D.ligne(o); o.pts.slice(1).forEach((p, j) => { const d = D.long(troncon(o, j)); if (d > m[0]) m = [d, j]; }); acte(() => ajouterPt(o, m[1], milieux(o)[m[1]])); } break; case 'moinsPt': retirerPt(); break;
    case 'ouvrir': { const e = $('#' + v), ouvert = e.classList.contains('ouvert'); fermerTiroirs(); if (!ouvert) { e.classList.add('ouvert'); if (v === 'droite') { const o = choisi(), l = br ? br.q : o ? contour(o) : null, x = l && l.length ? D.boite(l) : null; e.classList.toggle('cote', !tuto.ouvert && !!x && sur.getBoundingClientRect().left + ec([(x[0]+x[2])/2, x[1]])[0] > innerWidth - 360); } } break; } /* de l'autre côté s'il devait cacher ce qu'on règle */ case 'fermer': fermerTiroirs(); break;
  }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!$('#menu').hidden && !e.target.closest('#menu') && !e.target.closest('#b-menu')) fermerMenu(); if (!b || b.disabled) return; if (e.detail > 1 && b.closest('#panneau') && performance.now() - finiA < 500) return; if (mangeClic) { mangeClic = false; return; } let a = b.dataset.a; if (a.startsWith('fam:') && b.closest('#panneau')) return modifier('fam', +a.slice(4)); agir(a, b); if (!e.detail && outil && !br && /^(outil|item|mur|zone|falaise)/.test(a) && $('#question').open === false) croix(0, 0); }); // outil pris au clavier : on vise tout de suite, l'Entrée suivante pose
$('#cherche').addEventListener('input', () => { liste(); maj(); });
$('#panneau').addEventListener('change', e => { if (e.target.id !== 'mot') return; const v = e.target.value.trim(), o = choisi(); if (o && o.t === 'z') { if ((o.mot || '') !== v) acte(() => { if (v) o.mot = v; else delete o.mot; }); } else if (outil) outil.mot = v; });
$('#panneau').addEventListener('input', e => { if (e.target.id === 'mot' && outil && outil.k === 'zone' && !choisi()) outil.mot = e.target.value.trim(); }); $('#panneau').addEventListener('keydown', e => { if (e.target.id === 'mot' && e.key === 'Enter') sur.focus(); });

function peindreImage(max) { // max : nombre de points permis (téléphone) ; sans lui, image entière
  const C = boiteVillage() || ANCIEN, f = max ? Math.min(2, Math.sqrt(max/(C.w*C.h)), 4000/C.w, 4000/C.h) : 2, B = Math.round(37*f), c = D.cv(Math.round(C.w*f), Math.round(C.h*f) + B), x = c.getContext('2d'); x.setTransform(f, 0, 0, f, -C.x0*f, -C.y0*f); D.scene(x, plan, { arbres: arbresVus(new Set()), fertile: reg.fertile }); x.setTransform(1,0,0,1,0,0);
  x.save(); x.beginPath(); x.rect(0, 0, c.width, c.height-B); x.clip(); const s0 = sel; sel = null; cadreI = C; ecritures(x, p => [(p[0]-C.x0)*f, (p[1]-C.y0)*f], 1.45*f); cadreI = null; sel = s0; x.restore();
  x.fillStyle = '#0b0806'; x.fillRect(0, c.height-B, c.width, B); x.fillStyle = '#efe4d2'; x.textAlign = 'center'; x.textBaseline = 'middle'; let T = 20*f; do { x.font = 'italic 400 ' + T + "px 'EB Garamond',serif"; T--; } while (x.measureText(t('credit')).width > c.width - 30*f); x.fillText(t('credit'), c.width/2, c.height - B/2); return c; }
async function image() { prendre(outil && outil.k === 'porter' ? null : outil); const b = $('#b-image'); b.disabled = true; try {
  const c = peindreImage(), bl = await new Promise(r => c.toBlob(r, 'image/png')), u = URL.createObjectURL(bl), a = document.createElement('a'); a.href = u; a.download = reg.lang === 'en' ? 'my-village.png' : 'mon-village.png'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 20000); dire(t('imageOk')); } finally { b.disabled = false; } }

// ---------- tutoriel : ne touche jamais au village ni à la pile
const CLET = 'ptv2d-tuto', tuto = { ouvert: false, pas: 0, onglet: 0, fiche: 0, reduit: false }; let tutoH = '', premiere = false;
const etroit = matchMedia('(max-width:1099px)'), tx = a => a[reg.lang === 'en' ? 1 : 0].replace(/« /g, '«\u00a0').replace(/ ([»?!:;])/g, '\u00a0$1');
const garderTuto = () => { try { localStorage.setItem(CLET, JSON.stringify({ pas: tuto.pas })); } catch {} };
function placerBulle() { if (tel) return; // à côté du bouton si elle n'y cache rien ; sinon elle prend sa propre ligne, au-dessus des boutons
  const d = $('#t-bulle'); if (!d) return; const C = $('#centre').getBoundingClientRect(); if (!d.firstChild) d.append(document.createElement('span')); const s = d.firstChild, but = $('#b-tuto'); s.textContent = tx(TUTO.premiere); s.style.left = '';
  $('#t-lieu').append(d); const B = $$('.bas button, #zone, #gauche, #droite, #aide, footer').filter(e => e.offsetParent);
  for (const c of ['cote', 'gauche']) { d.className = c; const r = s.getBoundingClientRect(); if (r.left >= 12 && r.right <= innerWidth - 12 && B.every(e => { const q = e.getBoundingClientRect(); return q.right <= r.left || q.left >= r.right || q.bottom <= r.top || q.top >= r.bottom; })) return; }
  d.className = 'ligne'; $('.bas').prepend(d); const r = s.getBoundingClientRect(), b = but.getBoundingClientRect(), m = b.left + b.width/2, x = Math.max(C.left + 2, Math.min(C.right - 2 - r.width, m - r.width/2)); s.style.left = x - r.left + 'px'; s.style.setProperty('--fleche', Math.max(16, Math.min(r.width - 16, m - x)) + 'px'); }
function majTuto() {
  if (tel) return TEL ? TEL.tuto() : undefined;
  const b = $('#b-tuto'), e = $('#tuto'), T = TUTO, petit = etroit.matches, k = outil && outil.k, regle = !petit && !!(choisi() || br || (k && k !== 'effacer'));
  b.textContent = tx(T.bouton); b.title = tx(T.bulle); b.setAttribute('aria-expanded', String(tuto.ouvert)); placerBulle();
  const lieu = petit ? $('#zone') : $('#droite'); if (e.parentNode !== lieu) petit ? lieu.append(e) : lieu.insertBefore(e, $('#panneau'));
  e.hidden = !tuto.ouvert; e.setAttribute('aria-label', tx(T.titre)); $('#droite').classList.toggle('tuto', tuto.ouvert && !petit); $('#droite').classList.toggle('reg', tuto.ouvert && regle);
  const s = T.PAS[tuto.pas], reduit = petit && tuto.reduit; e.classList.toggle('reduit', reduit);
  const vise = new Set(); if (tuto.ouvert && !tuto.onglet) for (const q of s.vise) for (const y of $$(q)) { const x = y.closest('.cherche') || y; const g = x.closest('#gauche'); if (g && !g.offsetParent && getComputedStyle(g).display === 'none') vise.add($('#b-gauche')); else if (getComputedStyle(x).display === 'contents') [...x.children].forEach(c => vise.add(c)); else vise.add(x); }
  $$('.t-vise').forEach(x => vise.has(x) || x.classList.remove('t-vise')); vise.forEach(x => x.classList.add('t-vise'));
  if (!tuto.ouvert) return; const B = (a, h, c = '', p = '') => `<button type="button" data-tu="${a}"${c ? ` class="${c}"` : ''}${p}>${h}</button>`, etape = tx(T.etape).replace('{n}', tuto.pas + 1).replace('8', T.PAS.length), croixT = B('fermer', '✕', '', ` aria-label="${reg.lang === 'en' ? 'Close' : 'Fermer'}"`);
  let h; if (reduit) h = '<header>' + B('reduire', ech(tuto.onglet ? tx(T.onglets[1]) : etape + ' · ' + tx(s.t)), 'ligne', ` title="${ech(tx(T.rouvrir))}"`) + B('reduire', '+', '', ` title="${ech(tx(T.rouvrir))}" aria-label="${ech(tx(T.rouvrir))}"`) + croixT + '</header>';
  else { h = `<header><h3>${ech(tx(T.titre))}</h3>` + (petit ? B('reduire', '−', '', ` title="${ech(tx(T.reduire))}" aria-label="${ech(tx(T.reduire))}"`) : '') + croixT + '</header>';
    if (!regle || tuto.onglet || tuto.pas === T.PAS.length - 1) h += '<div class="o">' + T.onglets.map((o, i) => B('onglet:' + i, ech(tx(o)), '', ` aria-pressed="${tuto.onglet === i}"`)).join('') + '</div>';
    if (!tuto.onglet) h += `<div class="c"><small>${ech(etape)}</small><h4>${ech(tx(s.t))}</h4>${s.l.map(x => `<p>${ech(tx(x))}</p>`).join('')}</div>` + (regle || petit ? '' : '<div class="pts" aria-hidden="true">' + T.PAS.map((_, i) => `<i${i === tuto.pas ? ' class="a"' : ''}></i>`).join('') + '</div>') + '<div class="n">' + B('pas:-1', ech(tx(T.prec)), '', tuto.pas ? '' : ' style="visibility:hidden"') + B('pas:1', ech(tx(tuto.pas === T.PAS.length - 1 ? T.fin : T.suiv)), 's') + '</div>';
    else h += T.FICHES.map(([fr, en, l], i) => { const o = tuto.fiche === i; return regle && !o ? '' : B('fiche:' + i, `<span>${o ? '▾' : '▸'} ${ech(tx([fr, en]))}</span><span>${l.length}</span>`, 'f', ` aria-expanded="${o}"`) + (o ? '<ul>' + l.map(x => `<li>${ech(tx(x))}</li>`).join('') + '</ul>' : ''); }).join('');
    if (!regle && !petit) h += `<p class="g">${ech(tx(T.garde))}</p>`; }
  if (h !== tutoH) { const f = document.activeElement, a = f && e.contains(f) ? f.dataset.tu : null; e.innerHTML = h; tutoH = h; if (a) { const n = $(`#tuto [data-tu="${a}"]`) || $('#tuto .s') || $('#tuto button'); if (n) n.focus({ preventScroll: true }); } }
}
function fermerTuto() { const la = $('#tuto').contains(document.activeElement); tuto.ouvert = false; majTuto(); if (la) $('#b-tuto').focus({ preventScroll: true }); }
$('#b-tuto').addEventListener('click', () => { if (tuto.ouvert) return fermerTuto(); fermerTiroirs(); tuto.ouvert = true; tuto.reduit = false; majTuto(); $('#droite').scrollTop = 0; });
$('#tuto').addEventListener('click', e => { const b = e.target.closest('[data-tu]'); if (!b) return; const [a, v] = b.dataset.tu.split(':');
  if (a === 'fermer') return fermerTuto(); if (a === 'reduire') tuto.reduit = !tuto.reduit; if (a === 'onglet') tuto.onglet = +v; if (a === 'fiche') tuto.fiche = tuto.fiche === +v ? -1 : +v;
  if (a === 'pas') { const n = tuto.pas + +v; if (n >= TUTO.PAS.length) { tuto.pas = 0; garderTuto(); return fermerTuto(); } tuto.pas = Math.max(0, n); garderTuto(); } // fini : la prochaine fois repart du début
  majTuto(); if (a === 'pas' || a === 'onglet') { $('#tuto').scrollTop = 0; $('#droite').scrollTop = 0; } });
etroit.addEventListener('change', () => majTuto()); addEventListener('resize', placerBulle);
try { const g = JSON.parse(localStorage.getItem(CLET)); if (g && TUTO.PAS[g.pas]) tuto.pas = g.pas; if (!g && !localStorage.getItem(CLE)) premiere = true; if (premiere && !tel) { const d = document.createElement('div'); d.id = 't-bulle'; $('#t-lieu').append(d); const fin = e => { removeEventListener('pointerup', fin, true); removeEventListener('keydown', fin, true); if (e.type === 'keydown') d.remove(); else setTimeout(() => d.remove(), 60); }; addEventListener('pointerup', fin, true); addEventListener('keydown', fin, true); } if (!g) garderTuto(); } catch {} // première visite

// ---------- départ
try { const r = JSON.parse(localStorage.getItem(CLER)); for (const k in reg) if (r && typeof r[k] === typeof reg[k]) reg[k] = r[k]; if (!['fr','en'].includes(reg.lang)) reg.lang = 'fr'; if (![25,45,75].includes(reg.r)) reg.r = 45; if (!D.LARG[reg.l]) reg.l = 1; if (!/^10[12]$/.test(reg.w)) reg.w = '101'; if (!CULT.includes(reg.cu)) reg.cu = 'ble'; if (!['potager','verger','poulailler','atelier','vide'].includes(reg.cour)) reg.cour = 'potager'; if (![1,2,3].includes(reg.niv)) reg.niv = 1; if (![1,2].includes(reg.fam)) reg.fam = 1; } catch {}
if (SITE) { reg.lang = document.documentElement.lang === 'en' ? 'en' : 'fr'; garderReg(); }
if (tel) TEL = window.PTV_TELEPHONE({ t, tx, D, CARTE, ANCIEN, IMG, SITE, PINC, reg, tuto, sur, premiere, get W() { return W; }, get H() { return H; }, get plan() { return plan; }, get vue() { return vue; }, get nette() { return nette; }, get br() { return br; }, get outil() { return outil; }, get depart() { return depart; }, set depart(v) { depart = v; },
  get sel() { return sel; }, set sel(v) { sel = v; }, get selPt() { return selPt; }, set selPt(v) { selPt = v; }, get geste() { return geste; }, set geste(v) { geste = v; }, get bas() { return bas; }, set bas(v) { bas = v; }, get souris() { return souris; }, set souris(v) { souris = v; }, get ajuste() { return ajuste; }, set ajuste(v) { ajuste = v; }, get pret() { return pret; }, get refaits() { return refaire.length; },
  sale(b) { saleS = true; if (b) saleB = true; }, oublierClic() { dernierClic = null; }, mo, ec, sMin, sVil, borner, bouge, loupe, choisi, obj, contour, autour, milieux, poignee, tournable, ouvert, tenus, fantome, sousDe, ici, clic, mouvement, relache, lacher, acte, ajouterPt, retirerPt, tourner, prendre, poserBat, poserPorte, validerBr, reculer, annuler, pousser, finPousse, minB, change, maj, agir, conflits, nomIt, boiteVillage, peindreImage, garderTuto, copie, dansCarte, r1, ech, appel, petite });
plan = vide(); textes(); $('#attente').textContent = t('chargement');
(async () => { await Promise.all([D.preparer(), ...['600 12px "EB Garamond"', 'italic 400 12px "EB Garamond"', '400 12px "EB Garamond"', '700 20px Cinzel'].map(f => document.fonts.load(f))]);
  let g = null, mal = false; try { g = localStorage.getItem(CLE); } catch {} if (g) { try { const p = JSON.parse(g); if (planBon(p)) plan = agrandi(p); else mal = true; } catch { mal = true; } } else plan = planDe('plan1');
  $('#attente').remove(); const pas = arriver(); pret = true; mesurer(); if (pas && pas.vue) { vue = pas.vue; ajuste = pas.ajuste || ''; if (ajuste) recadrer(); else borner(); loupe(); } new ResizeObserver(mesurer).observe($('#zone')); addEventListener('resize', mesurer); change(); maj(); if (pas) { if (pas.tuto.ouvert) { Object.assign(tuto, pas.tuto); majTuto(); } if (br) sur.focus({ preventScroll: true }); mal = false; } if (mal) { dire(t('illisible')); garder(); } window.PTV_PRET = performance.now(); })();
// ---------- sur le site, FR et EN sont deux pages : ce qui est en cours passe de l'une à l'autre
let parti = false;
function partir() { finPousse(); if (geste) lacher(true); if (outil && outil.k === 'porter') poserPorte(true); garder(); let n = pile.length; const s = () => JSON.stringify({ quand: Date.now(), plan, pile: pile.slice(pile.length - n), refaire: refaire.slice(-n), br, outil, sel, depart, vue, ajuste, tuto });
  for (;;) { try { sessionStorage.setItem(CLEP, s()); return true; } catch { if (!n) return false; n = n >> 1; } } }
function arriver() { if (!SITE) return null; try { const p = JSON.parse(sessionStorage.getItem(CLEP)); sessionStorage.removeItem(CLEP); if (!p || Date.now() - p.quand > 30000 || !planBon(p.plan)) return null; ({ plan, pile, refaire, br, outil, sel, depart } = p); garder(); return p; } catch { return null; } }
if (SITE) { document.addEventListener('click', e => { const a = e.target.closest('.langue a'); if (!a || !pret || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey) return; parti = partir(); }, true);
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); } // revenue par « Précédent » : relit le village gardé
addEventListener('pagehide', () => { if (parti) return; finPousse(); if (geste && geste.avant) lacher(true); if (outil && outil.k === 'porter') poserPorte(true); if (br && br.pret) validerBr(); });
requestAnimationFrame(boucle);
addEventListener('storage', e => { if (e.key !== CLE || !e.newValue || !pret) return; try { const p = JSON.parse(e.newValue); if (!planBon(p)) return; if (geste || bas) lacher(true); plan = agrandi(p); if (!choisi()) sel = null; selPt = -1; cible = null; change(); maj(); } catch {} }); // la page ouverte dans deux onglets : chacun suit l'autre
window.PTV = { ecrits: () => ecrits, poignee, paires() { const S = plan.o.filter(solide), l = []; S.forEach((a, i) => S.slice(i+1).forEach(b => { if (!permis(a, b) && D.touche(reduit(emprise(a), a.t === 'b' ? 1 : .95), reduit(emprise(b), b.t === 'b' ? 1 : .95))) l.push((a.n || a.t + a.id) + '×' + (b.n || b.t + b.id)); })); return l; },  get plan() { return plan; }, get sel() { return sel; }, get outil() { return outil; }, get br() { return br; }, get duree() { return duree; }, get pile() { return pile.length; }, reg, conflits, ec, mo, get tel() { return TEL; }, get souris() { return souris; }, get geste() { return geste; }, get selPt() { return selPt; }, get vue() { return vue; }, get ajuste() { return ajuste; }, boiteVillage, get pos() { return D.posMaison; }, D };
})();
