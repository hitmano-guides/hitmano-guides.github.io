'use strict';
const CARTE = { x0: -922, y0: -535, x1: 2406, y1: 1607, w: 3328, h: 2142 }, ANCIEN = { x0: -90, y0: 0, x1: 1574, y1: 1071, w: 1664, h: 1071 };
const MU = 6.2; // unités par mètre (approximatif)
const D = (() => {
  const SPR = {}, OMB = {}, MAT = {}, cache = new Map();
  // Safari (iPhone, iPad, Mac) n'a pas le flou des toiles : on le fait nous-mêmes. Ailleurs, rien ne change.
  const SANS_FLOU = !('filter' in CanvasRenderingContext2D.prototype); const SERRE = SANS_FLOU || document.documentElement.classList.contains('tel'); let poids = 0; const POIDS_MAX = navigator.deviceMemory <= 2 ? 16e6 : 32e6; // points gardés en mémoire : téléphones et Safari seulement
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  function flouter(c, s) { // masque noir : seule la transparence compte. Trois moyennes de suite valent un flou « gaussien » d'écart s
    const w = c.width, h = c.height, z = c.getContext('2d'), I = z.getImageData(0, 0, w, h), d = I.data, r = Math.max(1, Math.round((Math.sqrt(4*s*s + 1) - 1)/2)), n = 2*r + 1; let a = new Float32Array(w*h), b = new Float32Array(w*h);
    for (let i = 0; i < a.length; i++) a[i] = d[i*4+3];
    const passe = (A, B, N, M, pn, pm) => { for (let j = 0; j < M; j++) { let t = 0; const o = j*pm; for (let i = 0; i < Math.min(r, N); i++) t += A[o + i*pn]; for (let i = 0; i < N; i++) { if (i + r < N) t += A[o + (i+r)*pn]; if (i - r - 1 >= 0) t -= A[o + (i-r-1)*pn]; B[o + i*pn] = t/n; } } };
    for (let k = 0; k < 3; k++) { passe(a, b, w, h, 1, w); passe(b, a, h, w, w, 1); }
    for (let i = 0; i < a.length; i++) { d[i*4] = d[i*4+1] = d[i*4+2] = 0; d[i*4+3] = Math.round(a[i]); } z.putImageData(I, 0, 0); return c; }
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const hasard = s => { let g = (Math.abs(s | 0) * 7919 + 13) % 2147483646 + 1; return () => (g = (g * 16807) % 2147483647) / 2147483647; };
  const charge = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });
  const NC = { 37: [30,30], 45: [120,70], 100: [240,230], 23: [120,86], 25: [130,90], 43: [110,90], 112: [30,30], 113: [40,40], NC4: [110,80], NC5: [22,22], NC8: [130,60], NC6: [110,80], NC7: [110,80], 118: [36,30], 119: [44,34], 26: [40,24] };

  async function preparer() {
    const { S, T, X = {} } = window.PTV_IMG;
    await Promise.all(Object.entries({ ...S, ...X }).map(async ([k, v]) => { const c = await charge(v[0]); SPR[k] = { c, w: v[1] || c.width / 2, h: v[2] || c.height / 2, e: v[3] }; }));
    { // manoir : son herbe était un disque au bord net ; elle se fond, et le chemin va jusqu'à l'ouverture de la palissade
      const m = SPR['99'], W = m.c.width, u = W/592, n = document.createElement('canvas'); n.width = W; n.height = m.c.height; const z = n.getContext('2d', { willReadFrequently: true }); z.drawImage(m.c, 0, 0); const I = z.getImageData(0, 0, W, n.height), TOIT = [[93,135,208,253],[195,147,462,283],[102,253,210,445],[208,253,238,319],[350,230,462,445]];
      for (let y = 0; y < n.height; y++) for (let x = 0; x < W; x++) { const X = x/u, Y = y/u, d = Math.hypot(X-296, Y-296); if (d > 230 || TOIT.some(t => X >= t[0] && X <= t[2] && Y >= t[1] && Y <= t[3])) continue; const f = Math.max(0, Math.min(1, (212-d)/62)), chemin = Y > 330 && Math.abs(X-296) < 34 ? 1 : 0; I.data[(y*W+x)*4+3] *= chemin && d < 216 ? Math.max(f*f*(3-2*f), Math.min(1, (34-Math.abs(X-296))/14)) : f*f*(3-2*f); }
      z.putImageData(I, 0, 0); const b = document.createElement('canvas'); b.width = 68*u; b.height = 64*u; const q = b.getContext('2d'); q.drawImage(n, 262*u, 440*u, 68*u, 64*u, 0, 0, b.width, b.height); q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, 0, b.height); g.addColorStop(0, 'transparent'); g.addColorStop(.25, '#000'); g.addColorStop(.75, '#000'); g.addColorStop(1, 'transparent'); q.fillStyle = g; q.fillRect(0, 0, b.width, b.height); z.drawImage(b, 262*u, 500*u); SPR['99'] = { ...m, c: n };
    }
    { // tour en pierre : toit gris, comme sa vignette et comme l'autre tour en pierre
      const m = SPR['107'], n = document.createElement('canvas'); n.width = m.c.width; n.height = m.c.height; const z = n.getContext('2d', { willReadFrequently: true }); z.drawImage(m.c, 0, 0); const I = z.getImageData(0, 0, n.width, n.height), d = I.data;
      for (let i = 0; i < d.length; i += 4) { const f = Math.max(0, Math.min(1, (d[i]-d[i+1]-8)/14)); if (!f) continue; const l = d[i]*.3 + d[i+1]*.59 + d[i+2]*.11; d[i] += (l*1.14 - d[i])*f; d[i+1] += (l*1.06 - d[i+1])*f; d[i+2] += (l*.97 - d[i+2])*f; }
      z.putImageData(I, 0, 0); SPR['107'] = { ...m, c: n };
    }
    for (const k in SPR) { // ombre douce, préparée une fois
      if (/^(cloture|pieux|38|99|baies|poule\d)$/.test(k)) continue;
      const s = SPR[k], m = 10, w = Math.round(s.w*2), h = Math.round(s.h*2), n = cv(w, h), z = n.getContext('2d'); z.drawImage(s.c, 0, 0, w, h); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, w, h);
      const o = cv((w + 4*m) / 2, (h + 4*m) / 2), y = o.getContext('2d'); if (!SANS_FLOU) y.filter = 'blur(2.6px)'; y.drawImage(n, m, m, w/2, h/2); if (SANS_FLOU) { flouter(o, 2.6); n.width = n.height = 1; }
      OMB[k] = { c: o, fx: (w + 4*m) / w, fy: (h + 4*m) / h };
    }
    for (const k in T) { const im = await charge(T[k][0]), u = T[k][1];
      if (k === 'route') { const p = im; MAT[k] = { c: p, e: u / p.width }; continue; }
      if (k === 'eau') { SPR.bande = { c: im, w: u, h: 84 }; // l'eau du milieu sert aux étangs
        // bandes d'eau décalées et fondues l'une dans l'autre : ni couture, ni motif en miroir
          const ov = 18, w = im.width - 60 - ov, h = Math.round(im.height*0.42), y0 = im.height*0.29, pas = h - ov, N = 7, c = cv(w, pas*N), x = c.getContext('2d'), fond = (y, a, b, X, Y) => { const g = y.createLinearGradient(0, 0, X, Y); g.addColorStop(0, a); g.addColorStop(1, b); y.globalCompositeOperation = 'destination-in'; y.fillStyle = g; y.fillRect(0, 0, y.canvas.width, y.canvas.height); };
          const b1 = cv(w, h), z = b1.getContext('2d'), bord = cv(ov, h), v = bord.getContext('2d'); z.drawImage(im, 30, y0, w, h, 0, 0, w, h); v.drawImage(im, 30 + w, y0, ov, h, 0, 0, ov, h); fond(v, '#000', 'transparent', ov, 0); z.drawImage(bord, 0, 0);
          const rang = i => { const r = cv(w, h), y = r.getContext('2d'), d = Math.round(w*((i*.382) % 1)); y.save(); if (i % 2) { y.translate(w, 0); y.scale(-1, 1); } y.drawImage(b1, -d, 0); y.drawImage(b1, w-d, 0); y.restore(); const g = y.createLinearGradient(0, 0, 0, ov); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#000'); y.globalCompositeOperation = 'destination-in'; y.fillStyle = g; y.fillRect(0, 0, w, h); return r; };
          x.drawImage(b1, 0, 0); x.drawImage(rang(N-1), 0, -pas); for (let i = 0; i < N; i++) x.drawImage(rang(i), 0, i*pas);
          const m = x.getImageData(0, 0, c.width, c.height).data, a = [0, 0, 0]; let n = 0; for (let i = 0; i < m.length; i += 64) { a[0] += m[i]; a[1] += m[i+1]; a[2] += m[i+2]; n++; } x.globalAlpha = .4; x.fillStyle = `rgb(${a.map(q => Math.round(q/n))})`; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; MAT.eau = { c, e: 0.5 }; continue; }
      const w = im.width, h = im.height, c = cv(w*2, h*2), x = c.getContext('2d'); // miroir 2 x 2 : pas de raccord visible
      for (const [a, b] of [[1,1],[-1,1],[1,-1],[-1,-1]]) { x.save(); x.translate(w, h); x.scale(a, b); x.drawImage(im, -w-.5, -h-.5, w+1, h+1); x.restore(); }
      MAT[k] = { c, e: u / w }; }
  }
  const pat = (x, k) => { const m = MAT[k], p = x.createPattern(m.c, 'repeat'); p.setTransform(new DOMMatrix().scale(m.e)); return p; };

  // ---- géométrie
  const boite = l => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of l) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; } return [a, b, c, d]; };
  const dans = (p, q) => { let c = false; for (let i = 0, j = q.length-1; i < q.length; j = i++) if ((q[i][1] > p[1]) !== (q[j][1] > p[1]) && p[0] < (q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1]) + q[i][0]) c = !c; return c; };
  const signe = (p, q, r) => Math.sign((q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0]));
  const coupe = (a, b, c, d) => signe(a,b,c) !== signe(a,b,d) && signe(c,d,a) !== signe(c,d,b);
  const touche = (A, B) => { const a = boite(A), b = boite(B); if (a[0] > b[2] || b[0] > a[2] || a[1] > b[3] || b[1] > a[3]) return false; return A.some(p => dans(p, B)) || B.some(p => dans(p, A)) || A.some((p, i) => B.some((r, j) => coupe(p, A[(i+1)%A.length], r, B[(j+1)%B.length]))); };
  const long = l => { let t = 0; for (let i = 1; i < l.length; i++) t += Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); return t; };
  const en = (l, s) => { let t = 0; for (let i = 1; i < l.length; i++) { const d = Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); if (d && (t + d >= s || i === l.length-1)) { const u = Math.max(0, Math.min(1, (s-t)/d)), tx = (l[i][0]-l[i-1][0])/d, ty = (l[i][1]-l[i-1][1])/d; return { p: [l[i-1][0]+tx*d*u, l[i-1][1]+ty*d*u], n: [-ty, tx], a: Math.atan2(ty, tx) }; } t += d; } return { p: l[0], n: [0, 1], a: 0 }; };
  // point le plus proche sur une ligne : distance, abscisse, segment, point
  const proche = (l, p) => { let m = { d: 1e9 }, t = 0; for (let i = 1; i < l.length; i++) { const a = l[i-1], b = l[i], dx = b[0]-a[0], dy = b[1]-a[1], L = Math.hypot(dx, dy); if (!L) continue; const u = Math.max(0, Math.min(1, ((p[0]-a[0])*dx + (p[1]-a[1])*dy)/(L*L))), q = [a[0]+dx*u, a[1]+dy*u], d = Math.hypot(p[0]-q[0], p[1]-q[1]); if (d < m.d) m = { d, s: t + L*u, i: i-1, p: q }; t += L; } return m; };
  const PAS = 25;
  // même réponse que « en », pour des distances qui avancent : ne repart pas du début à chaque pas (longues routes)
  const marche = l => { let i = 1, t = 0; const n = l.length-1; return s => { for (; i <= n; i++) { const d = Math.hypot(l[i][0]-l[i-1][0], l[i][1]-l[i-1][1]); if (d && (t + d >= s || i === n)) { const u = Math.max(0, Math.min(1, (s-t)/d)); return [l[i-1][0]+(l[i][0]-l[i-1][0])*u, l[i-1][1]+(l[i][1]-l[i-1][1])*u]; } t += d; } return en(l, s).p; }; };
  const lignes = new WeakMap();
  function ligne(o) { // tracé fin d'une route ; en courbe, elle passe par tous les points
    const P = o.pts, k = o.c + '|' + (o.f||'') + '|' + P.join(';') + '|' + (o.a0||'') + '|' + (o.z0||''), m = lignes.get(o); if (m && m.k === k) return m.l;
    let l = P.map(p => p.slice()); if (o.t === 'm' && o.f) l.push(P[0].slice()); // mur fermé : il revient au départ
    if (o.c && P.length > 1) { l = []; for (let i = 0; i < P.length-1; i++) { const b = P[i], c = P[i+1], a = P[i-1] || o.a0 || b, d = P[i+2] || o.z0 || c; for (let n = 0; n < PAS; n++) { const t = n/PAS, t2 = t*t, t3 = t2*t; l.push([0,1].map(j => 0.5*(2*b[j] + (-a[j]+c[j])*t + (2*a[j]-5*b[j]+4*c[j]-d[j])*t2 + (-a[j]+3*b[j]-3*c[j]+d[j])*t3))); } } l.push(P[P.length-1].slice()); }
    lignes.set(o, { k, l }); return l;
  }
  const bi = (q, u, v) => { const a = [q[0][0]+(q[1][0]-q[0][0])*u, q[0][1]+(q[1][1]-q[0][1])*u], b = [q[3][0]+(q[2][0]-q[3][0])*u, q[3][1]+(q[2][1]-q[3][1])*u]; return [a[0]+(b[0]-a[0])*v, a[1]+(b[1]-a[1])*v]; };
  const centre = l => [0,1].map(k => l.reduce((s, p) => s + p[k], 0) / l.length);
  function taille(o) { const n = o.n, k = o.k || 1; if (n === '38') return [2*(o.rx||74)*k, 2*(o.ry||48)*k]; if (n[0] === 'x' && !SPR[n]) { const t = NC[n.slice(1)] || [64, 48]; return [t[0]*k, t[1]*k]; } const s = SPR[n]; return [s.w*k, s.h*k]; }
  const cadre = (o, f = 1, fy = f) => { const [w, h] = taille(o), a = (o.a||0)*Math.PI/180, c = Math.cos(a), s = Math.sin(a); return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i, j]) => { const X = i*w/2*f, Y = j*h/2*fy; return [o.x + X*c - Y*s, o.y + X*s + Y*c]; }); };
  // emprise réelle du dessin, sans l'herbe autour ; ronde pour l'enclos, l'église en bois et le manoir
  const ROND = { 58: [.47,.47], 99: [.455,.46], 44: [.46,.44] };
  function emprise(o, f = .92) { const [w, h] = taille(o), a = (o.a||0)*Math.PI/180, c = Math.cos(a), s = Math.sin(a), T = (X, Y) => [o.x + X*c - Y*s, o.y + X*s + Y*c], R = ROND[o.n];
    if (R) return Array.from({ length: 14 }, (_, i) => T(w*R[0]*f*Math.cos(i*Math.PI/7), h*R[1]*f*Math.sin(i*Math.PI/7)));
    const e = (SPR[o.n] && SPR[o.n].e) || [.04,.04,.96,.96], mx = (e[0]+e[2])/2-.5, my = (e[1]+e[3])/2-.5, dx = (e[2]-e[0])/2*f, dy = (e[3]-e[1])/2*f; return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i, j]) => T(w*(mx+i*dx), h*(my+j*dy))); }
  const trace = (x, l, ferme) => { x.beginPath(); l.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); if (ferme) x.closePath(); };

  // ---- images gardées (forêts, champs, eau) : redessinées seulement si leur forme change
  function garder(x, cle, l, marge, res, fn) {
    const b = boite(l), k = cle + '|' + l.map(p => (p[0]-b[0]).toFixed(1) + ',' + (p[1]-b[1]).toFixed(1)).join(';'); let g = cache.get(k);
    if (g) cache.delete(k); else { const w = b[2]-b[0]+2*marge, h = b[3]-b[1]+2*marge; res = Math.min(res, 4000/w, 4000/h); const c = cv(w*res, h*res), y = c.getContext('2d'); y.scale(res, res); y.translate(marge-b[0], marge-b[1]); fn(y, res, c); g = { c, w, h, m: marge }; poids += c.width*c.height; }
    cache.set(k, g); if (cache.size > 90 && !SERRE) cache.delete(cache.keys().next().value);
    if (SERRE) while (cache.size > 1 && (cache.size > 90 || poids > POIDS_MAX)) { const [v, u] = cache.entries().next().value; cache.delete(v); poids -= u.c.width*u.c.height; u.c.width = u.c.height = 1; } // la mémoire d'un téléphone est petite : on rend la plus ancienne image tout de suite
    x.drawImage(g.c, b[0]-g.m, b[1]-g.m, g.w, g.h);
  }
  // tache aux bords flous, remplie d'une matière
  const tache = (x, cle, l, marge, forme, mat, flou) => garder(x, cle, l, marge, 1.4, (y, res, c) => { const e = SANS_FLOU ? Math.min(1, 2.4/(flou*res)) : 1, m = cv(c.width*e, c.height*e), z = m.getContext('2d'), v = y.getTransform(); if (!SANS_FLOU) z.filter = 'blur(' + flou*res + 'px)'; if (e < 1) z.setTransform(v.a*m.width/c.width, 0, 0, v.d*m.height/c.height, v.e*m.width/c.width, v.f*m.height/c.height); else z.setTransform(v); forme(z); if (SANS_FLOU) flouter(m, flou*res*e); y.save(); y.setTransform(1,0,0,1,0,0); if (e < 1) y.drawImage(m, 0, 0, c.width, c.height); else y.drawImage(m, 0, 0); y.restore(); if (SANS_FLOU) m.width = m.height = 1; y.globalCompositeOperation = 'source-in'; y.fillStyle = pat(y, mat); const b = boite(l); y.fillRect(b[0]-marge, b[1]-marge, b[2]-b[0]+2*marge, b[3]-b[1]+2*marge); y.globalCompositeOperation = 'source-over'; });
  const coup = (z, o, r = o.r) => { z.lineCap = z.lineJoin = 'round'; z.lineWidth = r*2; z.strokeStyle = z.fillStyle = '#000'; if (o.pts.length < 2) { z.beginPath(); z.arc(o.pts[0][0], o.pts[0][1], r, 0, 7); z.fill(); } else { trace(z, o.pts); z.stroke(); } };

  function image(x, n, X, Y, a, k, dx = 5, dy = 6, al = 0.32) {
    const s = SPR[n], w = s.w*k, h = s.h*k, o = OMB[n], r = a*Math.PI/180;
    if (o) { x.save(); x.translate(X+dx, Y+dy); if (r) x.rotate(r); x.globalAlpha *= al; x.drawImage(o.c, -w*o.fx/2, -h*o.fy/2, w*o.fx, h*o.fy); x.restore(); }
    x.save(); x.translate(X, Y); if (r) x.rotate(r); x.drawImage(s.c, -w/2, -h/2, w, h); x.restore();
  }
  const arbre = (x, t) => image(x, t[2] ? 'T3' : 'T2', t[0], t[1], t[3], t[4]);

  function champ(x, o) { garder(x, 'c' + o.cu, o.pts, 10, 2, y => {
    trace(y, o.pts, 1); y.fillStyle = pat(y, o.cu === 'jachere' ? 'labour' : o.cu); y.fill(); if (o.cu === 'jachere') { y.globalAlpha = .45; y.fillStyle = pat(y, 'pre'); y.fill(); y.globalAlpha = 1; }
    const h = hasard(o.pts.length*31 + 5), p = pat(y, 'pre'); y.fillStyle = p;
    o.pts.forEach((a, i) => { const b = o.pts[(i+1) % o.pts.length], n = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1]) / 4); for (let k = 0; k < n; k++) { y.beginPath(); y.arc(a[0]+(b[0]-a[0])*k/n + h()*5-2.5, a[1]+(b[1]-a[1])*k/n + h()*5-2.5, 2 + h()*3, 0, 7); y.globalAlpha = .8; y.fill(); } }); y.globalAlpha = 1; }); }

  function riviere(x, o) { garder(x, 'riv' + o.r, o.pts, o.r + 6, 2, y => {
    const RV = o.pts, l = []; let p0 = RV[0]; if (RV.length < 3) l.push(...RV); for (let i = 1; i < RV.length-1; i++) { const c = RV[i], p1 = i === RV.length-2 ? RV[i+1] : [(c[0]+RV[i+1][0])/2, (c[1]+RV[i+1][1])/2]; for (let t = 0; t <= 1; t += .02) l.push([0,1].map(j => (1-t)*(1-t)*p0[j] + 2*(1-t)*t*c[j] + t*t*p1[j])); p0 = p1; }
    const b = SPR.bande.c, ech = 84/b.height; let u = 0;
    for (let i = 1; i < l.length; i++) { const [a, c] = [l[i-1], l[i]], L = Math.hypot(c[0]-a[0], c[1]-a[1]); if (!L) continue; y.save(); y.translate(a[0], a[1]); y.rotate(Math.atan2(c[1]-a[1], c[0]-a[0])); y.drawImage(b, (u/ech) % (b.width-40), 0, (L+2.5)/ech, b.height, 0, -42, L+2.5, 84); y.restore(); u += L; } }); }
  function etang(x, o) { tache(x, 'rive' + o.r, o.pts, o.r + 14, z => coup(z, o, o.r + 2), 'route', 3); tache(x, 'eau' + o.r, o.pts, o.r + 10, z => coup(z, o, o.r - 5), 'eau', 2); }
  const eauLigne = o => { if (o.k !== 'riv') return o.pts; const m = lignes.get(o), k = o.pts.join(); if (m && m.k === k) return m.l; const RV = o.pts, l = []; let p0 = RV[0]; if (RV.length < 3) l.push(...RV); for (let i = 1; i < RV.length-1; i++) { const c = RV[i], p1 = i === RV.length-2 ? RV[i+1] : [(c[0]+RV[i+1][0])/2, (c[1]+RV[i+1][1])/2]; for (let t = 0; t <= 1; t += .1) l.push([0,1].map(j => (1-t)*(1-t)*p0[j] + 2*(1-t)*t*c[j] + t*t*p1[j])); p0 = p1; } lignes.set(o, { k, l }); return l; };
  const distCoup = (o, p) => { const l = eauLigne(o); return l.length < 2 ? Math.hypot(p[0]-l[0][0], p[1]-l[0][1]) : proche(l, p).d; };

  function falaise(x, o) { const l = o.pts, L = long(l), h = hasard(Math.round(l[0][0]*3 + l[0][1])), pas = Math.max(24, o.r*.8), n = Math.max(1, Math.floor(L/pas) + 1);
    for (let i = 0; i < n; i++) { const e = l.length < 2 ? { p: l[0] } : en(l, i*pas); image(x, 'T11', e.p[0], e.p[1], h()*360, o.r*2.1/SPR.T11.w * (.9 + h()*.25)); } }

  // arbres d'une forêt peinte : semis régulier un peu bousculé, toujours le même au même endroit
  function semis(o) { const k = 'S' + o.pts.join() + o.r, m = lignes.get(o); if (m && m.k === k) return m.l; const b = boite(o.pts), l = [], P = 27;
    for (let i = Math.floor((b[0]-o.r)/P); i <= (b[2]+o.r)/P; i++) for (let j = Math.floor((b[1]-o.r)/P); j <= (b[3]+o.r)/P; j++) { const h = hasard(i*92821 + j*6899 + 77); h(); const p = [Math.round((i + h())*P), Math.round((j + h())*P)]; if (distCoup(o, p) < o.r) l.push([p[0], p[1], h() < .6 ? 0 : 1, Math.round(h()*360), .55 + h()*.55]); }
    lignes.set(o, { k, l }); return l; }

  const LARG = [8, 12, 17];
  function routes(x, l) {
    if (!l.length) return; x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#938660';
    for (const [e, al] of [[9, .2], [6, .3], [3, .35]]) { x.globalAlpha = al; for (const o of l) { x.lineWidth = LARG[o.l] + e; trace(x, ligne(o)); x.stroke(); } }
    x.globalAlpha = 1; x.strokeStyle = x.fillStyle = pat(x, 'route'); for (const o of l) { x.lineWidth = LARG[o.l]; trace(x, ligne(o)); x.stroke(); }
    x.globalAlpha = .7; for (const o of l) { const L = ligne(o), T = long(L), h = hasard(o.id*97 + 3), f = LARG[o.l]/12, va = marche(L); for (let s = 0; s < T; s += 7) { if (h() < .4) continue; const e = va(s); x.beginPath(); x.arc(e[0] + (h()*7-3.5)*f, e[1] + (h()*7-3.5)*f, (4 + h()*3.5)*f, 0, 7); x.fill(); } }
    x.restore();
  }
  function ponts(rs, eaux) { const o = []; for (const r of rs) { const l = ligne(r), T = long(l); for (const e of eaux) { const be = boite(eauLigne(e)), m = e.r - 4; let deb = null; const br = boite(l); if (br[0] > be[2]+m || br[2] < be[0]-m || br[1] > be[3]+m || br[3] < be[1]-m) continue;
    const va = marche(l); for (let s = 0; s <= T + 4; s += 4) { const q = va(Math.min(s, T)), d = s <= T && q[0] > be[0]-m && q[0] < be[2]+m && q[1] > be[1]-m && q[1] < be[3]+m && distCoup(e, q) < m; if (d && deb === null) deb = s; if (!d && deb !== null) { const A = en(l, Math.max(0, deb-22)).p, B = en(l, Math.min(T, s+18)).p, L = Math.hypot(B[0]-A[0], B[1]-A[1]); if (deb > 0 && s < T && L > 30) o.push({ A, B, L, l: r.l, r: r.id }); deb = null; } } } } return o; }
  function pont(x, p) { const s = SPR['3'], h = s.h*.92*(LARG[p.l]/12)**.6, n = Math.max(1, Math.round(p.L/150)), w = p.L/n; x.save(); x.translate(p.A[0], p.A[1]); x.rotate(Math.atan2(p.B[1]-p.A[1], p.B[0]-p.A[0])); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(4, -h/2+6, p.L-2, h); for (let i = 0; i < n; i++) x.drawImage(s.c, i*w, -h/2, w+1, h); x.restore(); }

  function place(x, o) { const [w, h] = taille(o), a = (o.a||0)*Math.PI/180; x.save(); x.translate(o.x, o.y); x.rotate(a); x.beginPath(); [[-1,-.5],[-.55,-1],[.3,-.85],[1,-.55],[.85,.45],[.35,1],[-.6,.8],[-1.05,.35]].forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0]*w/2, p[1]*h/2)); x.closePath(); x.fillStyle = pat(x, 'route'); x.fill(); x.restore(); }
  function bord(x, a, b, n, H) { const im = SPR[n].c, l = Math.hypot(b[0]-a[0], b[1]-a[1]), seg = H*im.width/im.height; x.save(); x.translate(a[0], a[1]); x.rotate(Math.atan2(b[1]-a[1], b[0]-a[0])); for (let u = 0; u < l; u += seg) { const d = Math.min(seg, l-u); x.drawImage(im, 0, 0, Math.max(1, im.width*d/seg), im.height, u, -H/2, d, H); } x.restore(); }
  function cloture(x, l) { x.save(); x.translate(3, 4); x.lineJoin = 'round'; x.strokeStyle = '#000'; trace(x, l, 1); x.globalAlpha *= .14; x.lineWidth = 7; x.stroke(); x.lineWidth = 4; x.stroke(); x.restore(); l.forEach((p, i) => bord(x, p, l[(i+1) % l.length], 'cloture', 7)); }
  function pature(x, o) { trace(x, o.pts, 1); x.fillStyle = 'rgba(150,165,70,.2)'; x.fill(); cloture(x, o.pts); const b = boite(o.pts), h = hasard(o.id*53 + 9), A = aire(o.pts), n = Math.min(24, Math.max(2, Math.round(A/3800))); let e = 0, i = 0; while (i < n && e++ < 200) { const p = [b[0] + h()*(b[2]-b[0]), b[1] + h()*(b[3]-b[1])]; if (dans(p, o.pts) && proche(o.pts.concat([o.pts[0]]), p).d > 13) { image(x, '60', p[0], p[1], h()*360, 1.5, 3, 4); i++; } } }
  const aire = l => Math.abs(l.reduce((s, p, i) => { const q = l[(i+1) % l.length]; return s + p[0]*q[1] - q[0]*p[1]; }, 0)) / 2;

  const TOIT = [0,2,3,1,0,4,2,3,0,1,2,4];
  function maison(x, X, Y, a, L, v) { image(x, 'toit' + v, X, Y, a*180/Math.PI, L / SPR['toit' + v].w, 4, 5, .36); }
  const mesuresP = o => { const q = o.q; return { ang: Math.atan2(q[3][1]-q[0][1], q[3][0]-q[0][0]), am: Math.atan2(q[1][1]-q[0][1], q[1][0]-q[0][0]), larg: Math.hypot(q[1][0]-q[0][0], q[1][1]-q[0][1]), prof: Math.hypot(q[3][0]-q[0][0], q[3][1]-q[0][1]) }; };
  const posMaison = o => { const { prof } = mesuresP(o); return o.m || [.5, Math.min(.3, 25/Math.max(1, prof))]; };
  function parcelle(x, o) {
    const q = o.q, i = o.i || 0, { ang, am, larg, prof } = mesuresP(o), h = hasard(i*131 + 17), P = (u, v) => bi(q, u, v);
    x.save(); trace(x, q, 1); x.fillStyle = i % 2 ? 'rgba(150,135,80,.22)' : 'rgba(60,70,20,.18)'; x.fill(); x.clip();
    if (o.cour === 'potager') { const s = SPR[['77','78','79'][i % 3]], im = s.c, v0 = .46, c = P(.5, (v0+.95)/2), hh = prof*(.95-v0), ww = larg*.86, t = ww/2; x.save(); x.translate(c[0], c[1]); x.rotate(ang - Math.PI/2); x.beginPath(); x.rect(-ww/2, -hh/2, ww, hh); x.clip(); if (t > 4) for (let Y = -hh/2; Y < hh/2; Y += t) for (let X = -ww/2; X < ww/2 - 1; X += t) x.drawImage(im, im.width*.14, im.height*.14, im.width*.72, im.height*.72, X, Y, t+.5, t+.5); x.restore(); }
    if (o.cour === 'verger') for (let v = .5; v < .95; v += Math.max(.08, 24/prof)) for (const u of larg > 110 ? [.16,.39,.62,.85] : [.28,.72]) { const p = P(u, v); image(x, 'T2', p[0], p[1], (u*400+v*300) % 360, 28/SPR.T2.w, 3, 3, .3); }
    if (o.cour === 'atelier') { const p = P(.5, .72); maison(x, p[0], p[1], ang, 30, 4); }
    if (o.cour === 'poulailler') { const p = P(.35, .82); maison(x, p[0], p[1], ang + 1.57, 30, 0); for (let k = 0; k < 7; k++) { const e = P(.18 + (k%3)*.3 + h()*.12, .44 + Math.floor(k/3)*.13 + h()*.05); if (larg < 60 && k > 3) continue; const s = SPR['poule' + [0,3,1,4,7,5,2,8,9][(i+k) % 9]]; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(e[0]+2.5, e[1]+3.5, 4, s.h*.36, 0, 0, 7); x.fill(); x.drawImage(s.c, e[0]-s.w/2, e[1]-s.h/2, s.w, s.h); } }
    x.restore(); cloture(x, q);
    const [mu, mv] = posMaison(o), L3 = Math.min(larg*.9, 68), L = o.niv === 3 ? L3 : Math.min(larg*(o.hr || .84), 78), v = o.niv === 3 ? 5 : TOIT[i % 12], p = P(mu, mv);
    if (o.fam === 2) { const dx = L*.27, c = Math.cos(am), s = Math.sin(am); maison(x, p[0]-c*dx, p[1]-s*dx, am, L*.52, v); maison(x, p[0]+c*dx, p[1]+s*dx, am, L*.52, v === 5 ? 5 : TOIT[(i+5) % 12]); } else maison(x, p[0], p[1], am, L, v);
  }
  function inconnu(x, o) { const [w, h] = taille(o); x.save(); x.translate(o.x, o.y); x.rotate((o.a||0)*Math.PI/180); x.fillStyle = 'rgba(116,112,106,.86)'; x.strokeStyle = '#d8d2c6'; x.lineWidth = 1.6; x.setLineDash([6, 4]); x.beginPath(); x.roundRect(-w/2, -h/2, w, h, 5); x.fill(); x.stroke(); x.setLineDash([]); x.fillStyle = '#f3e7cf'; x.font = '700 ' + Math.min(26, h*.6) + "px 'EB Garamond'"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, 1); x.restore(); }
  const dessin = o => o.n[0] === 'x' && SPR[o.n] ? cadre(o) : null; // les images neuves : leur dessin va jusqu'au bord
  function batiment(x, o) { if (o.n === '38') return place(x, o); if (o.n[0] === 'x' && !SPR[o.n]) return inconnu(x, o); if (o.n === '106' && o.mur) { const [w, h] = taille(o); x.save(); x.translate(o.x, o.y); x.rotate((o.a||0)*Math.PI/180); x.beginPath(); x.rect(-w*.25, -h*.29, w*.5, h*.58); x.clip(); x.rotate(-(o.a||0)*Math.PI/180); x.translate(-o.x, -o.y); image(x, o.n, o.x, o.y, o.a||0, o.k||1); x.restore(); return; } image(x, o.n, o.x, o.y, o.a||0, o.k||1, ...(o.n === '65' ? [11, 13, .33] : [])); }

  // ---- mur tracé : le dessin du morceau de mur, répété le long de chaque côté ; il s'ouvre sous une porte
  const MURS = { 101: { l: 6.2, c: [.0711, .482, .866, .058] }, 102: { l: 25, c: [.046, .388, .911, .248] } }, PORTE = { 104: 25, 105: 54 }; // PORTE : demi-largeur de l'ouverture
  function mur(x, o, B) {
    const L = ligne(o), M = MURS[o.w], S = SPR[o.w], im = S.c, [a, b, c, d] = M.c, tw = S.w*c, X = im.width*a, Y = im.height*b, w = im.width*c, h = im.height*d, morceaux = [];
    for (let i = 0; i < L.length-1; i++) { const p = L[i], q = L[i+1], T = Math.hypot(q[0]-p[0], q[1]-p[1]); if (!T) continue; const t = B.filter(z => z.mur && z.mur.id === o.id && z.mur.i === i && PORTE[z.n]).map(z => { const s = Math.hypot(z.x-p[0], z.y-p[1]), e = PORTE[z.n]; return [s-e, s+e]; }).sort((m, n) => m[0]-n[0]);
      let u = 0; for (const [m, n] of t.concat([[T, T]])) { if (Math.min(m, T) - u > .5) morceaux.push([p, Math.atan2(q[1]-p[1], q[0]-p[0]), u, Math.min(m, T)]); u = Math.max(u, n); } }
    const chacun = f => { for (const [p, r, u, v] of morceaux) { x.save(); x.translate(p[0], p[1]); x.rotate(r); f(u, v); x.restore(); } };
    x.save(); x.translate(4, 5); x.globalAlpha *= .3; x.fillStyle = '#000'; chacun((u, v) => x.fillRect(u, -M.l/2 - 1, v-u, M.l + 2)); x.restore();
    chacun((u, v) => { for (; u < v; u += tw) { const e = Math.min(tw, v-u); x.drawImage(im, X, Y, w*e/tw, h, u, -M.l/2, e + .4, M.l); } });
    const n = L.length, T = M.l, coin = (p, r) => { x.save(); x.translate(p[0], p[1]); x.rotate(r); x.drawImage(im, X + w*.32, Y, w*M.l/tw, h, -T/2, -T/2, T, T); x.restore(); }, dir = i => Math.atan2(L[i+1][1]-L[i][1], L[i+1][0]-L[i][0]);
    for (let i = 0; i < n; i++) { if (o.f && i === n-1) continue; const r = i < n-1 ? dir(i) : dir(n-2), q = i ? dir(i-1) : o.f ? dir(n-2) : r; coin(L[i], q); if (Math.abs(Math.sin(r-q)*Math.cos(r-q)) > .02) coin(L[i], r); } // l'angle est rempli dans le sens des deux côtés
  }
  function objet(x, o, B) { ({ m: (x, o) => mur(x, o, B || []), b: batiment, p: parcelle, c: champ, e: pature, r: (x, o) => routes(x, [o]), s: (x, o) => o.k === 'riv' ? riviere(x, o) : o.k === 'eau' ? etang(x, o) : o.k === 'falaise' ? falaise(x, o) : o.k === 'foret' ? (tache(x, 'F' + o.r, o.pts, o.r+16, z => coup(z, o), 'foret', 5), semis(o).forEach(t => arbre(x, t))) : fertile(x, [o]), f: (x, o) => { sousBois(x, o); o.arb.forEach(t => arbre(x, t)); }, z: () => {} })[o.t](x, o); }
  const sousBois = (x, o) => tache(x, 'f', o.pts, 14, z => { trace(z, o.pts, 1); z.fill(); }, 'foret', 5);
  function fertile(x, l) { if (!l.length) return; const c = cv(CARTE.w/2, CARTE.h/2), z = c.getContext('2d'); z.scale(.5, .5); z.translate(-CARTE.x0, -CARTE.y0); l.forEach(o => { coup(z, o); }); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#e2c02e'; z.fillRect(CARTE.x0, CARTE.y0, CARTE.w, CARTE.h); x.save(); x.globalAlpha = .42; x.drawImage(c, CARTE.x0, CARTE.y0, CARTE.w, CARTE.h); x.restore(); }

  // ---- toute la carte ; « sauf » : objets dessinés à part pendant un geste
  function scene(x, plan, opt = {}) {
    const sauf = opt.sauf || new Set(), O = plan.o.filter(o => !sauf.has(o.id)), t = k => O.filter(o => o.t === k);
    x.save(); x.beginPath(); x.rect(CARTE.x0, CARTE.y0, CARTE.w, CARTE.h); x.clip(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.fillStyle = pat(x, 'pre'); x.fillRect(CARTE.x0, CARTE.y0, CARTE.w, CARTE.h);
    const s = t('s'), bois = s.filter(o => o.k === 'foret'), eaux = s.filter(o => o.k === 'riv' || o.k === 'eau');
    t('f').forEach(o => sousBois(x, o)); bois.forEach(o => tache(x, 'F' + o.r, o.pts, o.r+16, z => coup(z, o), 'foret', 5));
    t('c').forEach(o => champ(x, o)); if (opt.fertile) fertile(x, s.filter(o => o.k === 'fertile'));
    eaux.forEach(o => o.k === 'riv' ? riviere(x, o) : etang(x, o)); s.filter(o => o.k === 'falaise').forEach(o => falaise(x, o));
    const rs = t('r'); routes(x, rs); ponts(rs, eaux).forEach(p => pont(x, p));
    const b = t('b'); b.filter(o => o.n === '38').forEach(o => place(x, o)); t('e').forEach(o => pature(x, o)); t('p').forEach(o => parcelle(x, o)); t('m').forEach(o => mur(x, o, b));
    b.filter(o => o.n === '58').forEach(o => batiment(x, o)); b.filter(o => o.n !== '38' && o.n !== '58').forEach(o => batiment(x, o));
    (opt.arbres || []).forEach(a => arbre(x, a));
    x.restore();
  }
  return { CARTE, SPR, dessin, preparer, scene, objet, ligne, eauLigne, distCoup, long, en, proche, boite, dans, coupe, touche, centre, cadre, emprise, taille, trace, bi, posMaison, mesuresP, aire, semis, ponts, pont, LARG, cv, hasard, parcelle, mur, PORTE, larg: o => o.t === 'm' ? MURS[o.w].l : LARG[o.l] };
})();
