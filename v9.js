/* Les guides Manor Lords — v9 (essai du 05/12/2026) : les racines et le feu. Aucune connexion extérieure.
   Repères de design : la designer de l'équipe web (les racines sont un DÉCOR : on les sent plus qu'on ne les voit).
   1. Les RACINES : du pied de l'arbre de vie, deux racines partent par les côtés et descendent dans les marges.
      Chacune vient tenir 2 cadres en alternant les côtés (gauche : parcours puis Quoi de neuf ; droite : les nouveautés
      puis le haut de la bibliothèque), puis s'effile et s'arrête. Elles restent à 12 px au moins des cadres et ne passent
      jamais dessous. Marge trop étroite (moins de 56 px) : pas de racines. Le dessin suit la page (taille, familles repliées).
   2. Le FEU : des braises rougeoient au pied du feu (elles respirent 20 s, puis restent fixes) ; au clic, une vingtaine
      d'étincelles montent en ondulant ; puis la lumière court le long des racines, orange au pied du feu et or plus loin,
      et chaque cadre tenu prend un liseré doré quand elle arrive. Éteindre le feu remet tout au repos.
   Moins de mouvement demandé par le système : pas d'étincelles ni de course, tout s'allume d'un coup. */
(function(){
  var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS="http://www.w3.org/2000/svg", haut=document.getElementById("haut");
  if(!haut) return;
  var GAUCHE=["#commencer","#nouveau"], DROITE=[".nouveautes:not([hidden])","#guides .famille"];
  var MARGE_MIN=56, ECART=12;

  /* ---------- 1. Les racines ---------- */
  var svg=document.createElementNS(NS,"svg"); svg.setAttribute("class","racines"); svg.setAttribute("aria-hidden","true"); svg.setAttribute("focusable","false");
  document.body.insertBefore(svg,document.body.firstChild);
  var tenus=[], allumees=false, minuteurs=[];

  function el(nom,att){ var e=document.createElementNS(NS,nom); for(var k in att) e.setAttribute(k,att[k]); return e; }
  function f(n){ return n.toFixed(1); }
  /* petit bruit stable : toujours le même dessin pour une même page */
  function bruit(i){ var x=Math.sin(i*127.1+11.7)*43758.5453; return x-Math.floor(x); }
  function cadre(sel,sy){ var e=document.querySelector(sel); if(!e) return null; var r=e.getBoundingClientRect(); if(r.height<20||r.width<200) return null;
    return {el:e,haut:r.top+sy,bas:r.bottom+sy,g:r.left,d:r.right}; }

  function dessine(){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    tenus.forEach(function(t){ t.el.classList.remove("tenu","tenu-allume"); }); tenus=[];
    svg.setAttribute("height","0"); /* sinon l’ancien dessin empêcherait la page de raccourcir */
    var W=document.documentElement.clientWidth, H=document.documentElement.scrollHeight, sy=scrollY;
    svg.setAttribute("width",W); svg.setAttribute("height",H); svg.setAttribute("viewBox","0 0 "+W+" "+H);
    var hb=haut.getBoundingClientRect().bottom+sy;
    var chiffres=cadre(".chiffres ul",sy);
    /* la lumière : orange au pied du feu, or plus loin */
    var defs=el("defs",{}), grad=el("linearGradient",{id:"racine-feu",gradientUnits:"userSpaceOnUse",x1:0,y1:hb-60,x2:0,y2:hb+900});
    grad.appendChild(el("stop",{offset:"0","stop-color":"#E8873A"})); grad.appendChild(el("stop",{offset:"1","stop-color":"#F1C66B"}));
    defs.appendChild(grad);
    /* les ramifications s'effacent vers le bord de la fenêtre */
    [["g",1,0],["d",0,1]].forEach(function(c){ var g=el("linearGradient",{id:"racine-fuit-"+c[0],x1:c[1],y1:0,x2:c[2],y2:0});
      g.appendChild(el("stop",{offset:"0","stop-color":"#A8772A","stop-opacity":"1"})); g.appendChild(el("stop",{offset:"1","stop-color":"#A8772A","stop-opacity":"0"})); defs.appendChild(g); });
    svg.appendChild(defs);
    var gBois=el("g",{"class":"racines-bois"}), gLum=el("g",{"class":"racines-lumiere"});
    svg.appendChild(gBois); svg.appendChild(gLum);

    [[-1,GAUCHE],[1,DROITE]].forEach(function(cote){
      var s=cote[0], cibles=cote[1].map(function(c){ return cadre(c,sy); }).filter(Boolean);
      if(!cibles.length) return;
      var bord=s<0?Math.min.apply(null,cibles.map(function(c){return c.g;})):Math.max.apply(null,cibles.map(function(c){return c.d;}));
      var marge=s<0?bord:W-bord; if(marge<MARGE_MIN) return;             /* trop étroit : pas de racine de ce côté */
      /* amplitude des détours : jusqu'à 30 px, sans jamais approcher le cadre à moins de 12 px ni le bord de la fenêtre */
      var xm=s<0?bord/2:bord+marge/2, amp=Math.max(0,Math.min(30,marge/2-ECART-4));
      var dernier=cibles[cibles.length-1], fin=dernier.haut+170;
      /* le tracé : sort sous l'en-tête (caché par lui), contourne les chiffres-clés, plonge dans la marge, puis descend
         en serpentant. Les deux côtés ne se ressemblent pas : la racine gauche entre dans la marge plus bas, avec une
         courbe plus lente, et ses détours ne tombent pas à la même hauteur que ceux de droite (jamais un cadre symétrique). */
      var x0=W/2+s*30, y0=hb-60, xc=chiffres?(s<0?chiffres.g-ECART-10:chiffres.d+ECART+10):W/2+s*W*.3;
      var descente=s<0?290:130, sens=s<0?1:-1;
      var pts=[[x0,y0],[xc,hb-14],[xm+sens*amp*.4,hb+descente]], y=hb+descente, k=1;
      while(y<fin-1){ y=Math.min(fin,y+(s<0?330:280)+bruit(k*3+s)*150); sens=-sens; pts.push([xm+sens*amp*(.55+.45*bruit(k*7+s*5)),y]); k++; }
      var n=pts.length-1, dist=0, segs=[], longueur=0, lums=[], noeuds=0;
      for(var i=0;i<n;i++){
        var a=pts[i], b=pts[i+1], d, cy1=a[1]+(b[1]-a[1])*(.3+.25*bruit(i*13+s)), cy2=a[1]+(b[1]-a[1])*(.55+.25*bruit(i*17+s));
        if(i===0) d="M"+f(a[0])+" "+f(a[1])+" C"+f(a[0]+s*60)+" "+f(a[1])+" "+f(b[0]-s*80)+" "+f(b[1])+" "+f(b[0])+" "+f(b[1]);
        else if(i===1&&s<0) d="M"+f(a[0])+" "+f(a[1])+" C"+f(a[0]-20)+" "+f(a[1]+60)+" "+f(b[0]+15)+" "+f(b[1]-190)+" "+f(b[0])+" "+f(b[1]);
        else if(i===1) d="M"+f(a[0])+" "+f(a[1])+" C"+f(a[0]+30)+" "+f(a[1]+10)+" "+f(b[0])+" "+f(b[1]-90)+" "+f(b[0])+" "+f(b[1]);
        else d="M"+f(a[0])+" "+f(a[1])+" C"+f(a[0])+" "+f(cy1)+" "+f(b[0])+" "+f(cy2)+" "+f(b[0])+" "+f(b[1]);
        var lg=3.5-2.5*(i/Math.max(1,n-1));                                 /* 3,5 px au départ, 1 px au bout */
        gBois.appendChild(el("path",{d:d,"stroke-width":f(lg),"class":"bois"}));
        var l=el("path",{d:d,"stroke-width":f(Math.max(1,lg*.7)),"class":"lueur"}); gLum.appendChild(l);
        var len=l.getTotalLength(); segs.push({y0:a[1],y1:b[1],t:dist,len:len,p:l}); lums.push({p:l,t:dist,len:len}); dist+=len;
        /* 3 ou 4 nœuds par racine au plus : de petits renflements sur le tracé */
        if(i>=2&&noeuds<4){ var m=l.getPointAtLength(len*(.4+.2*bruit(i*19+s))), m2=l.getPointAtLength(Math.min(len,len*.5+3)); noeuds++;
          var ang=Math.atan2(m2.y-m.y,m2.x-m.x)*180/Math.PI;
          gBois.appendChild(el("ellipse",{cx:f(m.x),cy:f(m.y),rx:3,ry:2,transform:"rotate("+f(ang)+" "+f(m.x)+" "+f(m.y)+")","class":"noeud"})); }
      }
      longueur=dist;
      /* le point exact de la racine à une hauteur donnée (pour y accrocher radicelles et ramifications) */
      function surRacine(yv){ for(var q=2;q<segs.length;q++){ var g=segs[q]; if(yv>=g.y0&&yv<=g.y1){
          var lo=0, hi=g.len; for(var it=0;it<18;it++){ var md=(lo+hi)/2; if(g.p.getPointAtLength(md).y<yv) lo=md; else hi=md; }
          var pt=g.p.getPointAtLength(lo); return {x:pt.x,y:pt.y,t:g.t+lo}; } } return null; }
      /* 1 ou 2 petites ramifications partent vers le bord de la fenêtre et s'éteignent dans la marge */
      var nbRam=1+(bruit(s*41+7)>.45?1:0), yDeb=hb+descente+60, yFin=dernier.haut-40;
      for(var rm=0;rm<nbRam&&yFin>yDeb;rm++){
        var pr=surRacine(yDeb+(yFin-yDeb)*(nbRam===1?.5:(.25+.5*rm)+(bruit(rm*23+s)-.5)*.15)); if(!pr) continue;
        var xr=s<0?Math.max(8,pr.x-(40+bruit(rm*29+s)*40)):Math.min(W-8,pr.x+(40+bruit(rm*29+s)*40));
        if(Math.abs(xr-pr.x)<20) continue;
        var yr=pr.y+40+bruit(rm*37+s)*50;
        var dm="M"+f(pr.x)+" "+f(pr.y)+" C"+f(pr.x+(xr-pr.x)*.5)+" "+f(pr.y+4)+" "+f(xr-(xr-pr.x)*.1)+" "+f(yr-22)+" "+f(xr)+" "+f(yr);
        gBois.appendChild(el("path",{d:dm,"stroke-width":"0.9","class":"bois fin fuyante",style:"stroke:url(#racine-fuit-"+(s<0?"g":"d")+")"}));
      }
      /* vitesse : environ 1,5 s jusqu'au premier cadre, et au plus 5 s en tout */
      var premier=0; for(var j=0;j<segs.length;j++){ if(segs[j].y1>=cibles[0].haut){ premier=segs[j].t+segs[j].len; break; } }
      var v=calme?0:Math.max(premier/1500,longueur/5000,.4);
      function heure(px){ return v?px/v:0; }
      lums.forEach(function(o){ o.p.style.setProperty("--l",f(o.len)); o.p.style.setProperty("--t",heure(o.t).toFixed(0)+"ms"); o.p.style.setProperty("--d",(v?o.len/v:1).toFixed(0)+"ms"); });
      function arrivee(yv){ for(var q=0;q<segs.length;q++){ var g=segs[q]; if(yv<=g.y1) return heure(g.t+g.len*Math.max(0,(yv-g.y0)/((g.y1-g.y0)||1))); } return heure(longueur); }
      /* les radicelles : 2 ou 3 en éventail au point d'accroche ; la plus longue s'arrête juste au bord du cadre */
      cibles.forEach(function(c,ci){
        var bordC=s<0?c.g:c.d, ya=c.haut+40+bruit(ci*9+s)*30, pa=surRacine(ya), xa=pa?pa.x:xm;
        var nb=2+(bruit(ci*31+s)>.5?1:0), t0=pa&&v?pa.t/v:arrivee(ya);
        for(var r=0;r<nb;r++){
          var longue=r===0, xe=longue?bordC+s*1:xa+(bordC-xa)*(.45+.25*bruit(ci*3+r)), ye=ya+(longue?28:20+r*26+bruit(r+ci)*20);
          var dr="M"+f(xa)+" "+f(ya)+" C"+f(xa+(xe-xa)*.4)+" "+f(ya+4)+" "+f(xe-(xe-xa)*.25)+" "+f(ye-14)+" "+f(xe)+" "+f(ye);
          var lgr=longue?1.25:.9-r*.2;
          gBois.appendChild(el("path",{d:dr,"stroke-width":f(lgr),"class":"bois fin"}));
          var lr=el("path",{d:dr,"stroke-width":f(Math.max(.6,lgr)),"class":"lueur"}); gLum.appendChild(lr);
          var lenr=lr.getTotalLength(); lr.style.setProperty("--l",f(lenr)); lr.style.setProperty("--t",t0.toFixed(0)+"ms"); lr.style.setProperty("--d",(v?lenr/v*1.5:1).toFixed(0)+"ms");
          if(longue) tenus.push({el:c.el,t:t0+(v?lenr/v*1.5:0)});
        }
      });
    });
    tenus.forEach(function(t){ t.el.classList.add("tenu"); });
    if(allumees){ svg.classList.add("racines-sans-delai","racines-on"); tenus.forEach(function(t){ t.el.classList.add("tenu-allume"); }); }
  }

  function allumeRacines(on){
    minuteurs.forEach(clearTimeout); minuteurs=[]; allumees=on;
    svg.classList.remove("racines-sans-delai");
    if(!on){ svg.classList.remove("racines-on"); tenus.forEach(function(t){ t.el.classList.remove("tenu-allume"); }); return; }
    void svg.getBoundingClientRect(); svg.classList.add("racines-on");
    tenus.forEach(function(t){ if(calme) t.el.classList.add("tenu-allume"); else minuteurs.push(setTimeout(function(){ t.el.classList.add("tenu-allume"); },t.t)); });
  }

  var attente=0;
  function plusTard(){ clearTimeout(attente); attente=setTimeout(dessine,150); }
  addEventListener("resize",plusTard);
  if("ResizeObserver" in window) new ResizeObserver(plusTard).observe(document.body);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(plusTard);
  addEventListener("load",plusTard);
  dessine();

  /* ---------- 2. Le feu : braises, étincelles, lumière dans les racines ---------- */
  var place=document.getElementById("v5-feu");
  if(place){ var br=document.createElement("span"); br.className="braises"; br.setAttribute("aria-hidden","true"); place.insertBefore(br,place.firstChild); }

  var cv=null, cx=null, parts=[], boucle=0;
  function etincelles(){
    if(calme||!place) return;
    if(!cv){ cv=document.createElement("canvas"); cv.className="etincelles"; cv.setAttribute("aria-hidden","true"); haut.appendChild(cv); cx=cv.getContext("2d"); }
    var h=haut.getBoundingClientRect(), fr=place.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    cv.width=h.width*dpr; cv.height=h.height*dpr; cx.setTransform(dpr,0,0,dpr,0,0);
    var ox=fr.left-h.left+fr.width/2, oy=fr.top-h.top+fr.height*.62;
    for(var i=0;i<20;i++) parts.push({x:ox+(Math.random()-.5)*fr.width*.2,y:oy+(Math.random()-.5)*12,vx:(Math.random()-.5)*30,vy:-(60+Math.random()*90),
      vie:0,fin:2+Math.random(),r:1+Math.random(),ph:Math.random()*6.3,fq:3+Math.random()*3});
    if(!boucle){ var avant=performance.now(); boucle=requestAnimationFrame(function pas(t){
      var dt=Math.min(.05,(t-avant)/1000); avant=t;
      cx.clearRect(0,0,cv.width,cv.height); cx.globalCompositeOperation="lighter";
      parts=parts.filter(function(p){ p.vie+=dt; if(p.vie>p.fin) return false;
        p.ph+=dt*p.fq; p.x+=(p.vx+Math.sin(p.ph)*18)*dt; p.y+=p.vy*dt;   /* elles montent en ondulant */
        var u=p.vie/p.fin, a=1-u*u;
        /* orange vif au départ, puis or pâle, puis plus rien */
        var rr=Math.round(232+(246-232)*u), gg=Math.round(135+(214-135)*u), bb=Math.round(58+(130-58)*u);
        var g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*2.2);
        g.addColorStop(0,"rgba(255,240,200,"+a+")"); g.addColorStop(.4,"rgba("+rr+","+gg+","+bb+","+(a*.9)+")"); g.addColorStop(1,"rgba("+rr+","+gg+","+bb+",0)");
        cx.fillStyle=g; cx.beginPath(); cx.arc(p.x,p.y,p.r*2.2,0,6.3); cx.fill(); return true; });
      cx.globalCompositeOperation="source-over";
      if(parts.length) boucle=requestAnimationFrame(pas); else { boucle=0; cx.clearRect(0,0,cv.width,cv.height); }
    }); }
  }

  /* on suit l'état du feu posé par v5.js sur la page (classe v5-feu) */
  var feu=document.body.classList.contains("v5-feu");
  new MutationObserver(function(){
    var on=document.body.classList.contains("v5-feu"); if(on===feu) return; feu=on;
    if(on){ etincelles(); if(calme) allumeRacines(true); else minuteurs.push(setTimeout(function(){ allumeRacines(true); },400)); }
    else allumeRacines(false);
  }).observe(document.body,{attributes:true,attributeFilter:["class"]});
})();
