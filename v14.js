/* Les guides Manor Lords — v14 (essai du 08/12/2026) : « quand on allume le feu, tout le site prend vie » (idées de Solo).
   Aucune image n'est retouchée : on ne pose que de la LUMIÈRE par-dessus (comme la lumière qui monte dans l'arbre de l'en-tête).
   1. Le feu allumé, chaque grand cadre qui a une lanterne s'allume tout seul quand on arrive dessus ; le feu couvert, ils s'éteignent.
   2. « Par où commencer » : quand la lanterne s'allume, une lumière avance sur le chemin peint, du 1 au 8 ;
      chaque numéro s'allume au moment où elle passe (même rythme que les étapes de la liste, v8.js), et une lueur reste à chaque panneau.
   3. « Les familles de guides », la liste aux feuilles dorées : une vague de lumière chaude passe sur les feuilles, l'une après l'autre,
      puis un léger reflet doré reste (v14.css).
   4. « J'ai un problème » : le feu allumé, le petit feu du milieu devient la vidéo du feu de camp (la même que l'en-tête,
      chargée seulement à ce moment-là, déjà en cache du navigateur ; lue seulement quand le cadre est à l'écran).
   « Réduire les animations » : tout s'allume d'un coup, pas de vidéo, rien ne bouge. */
(function(){
  var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PAS=480;   /* une étape de plus toutes les 0,48 s : le même rythme que la lanterne du parcours (v8.js) */

  /* ---------- 2. La lumière qui avance sur le chemin peint ---------- */
  var parcours=document.getElementById("commencer"), sentier=parcours&&parcours.querySelector(".sentier");
  var torche=null, halos=[], course=0;
  function points(){
    return [].slice.call(sentier.querySelectorAll(".sentier-liste > li")).map(function(li){
      return [parseFloat(li.style.getPropertyValue("--x")), parseFloat(li.style.getPropertyValue("--y"))];
    });
  }
  function peint(){ var li=sentier&&sentier.querySelector(".sentier-liste > li"); return !!li&&getComputedStyle(li).position==="absolute"&&sentier.classList.contains("peint"); }
  /* courbe douce qui passe par chaque panneau (Catmull-Rom), u de 0 à 1 entre le point a et le point b */
  function surCourbe(p,k,u){
    var p0=p[Math.max(0,k-1)], p1=p[k], p2=p[Math.min(p.length-1,k+1)], p3=p[Math.min(p.length-1,k+2)], u2=u*u, u3=u2*u;
    function c(i){ return .5*((2*p1[i])+(-p0[i]+p2[i])*u+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*u2+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*u3); }
    return [c(0),c(1)];
  }
  function cheminEteint(){
    if(course){ cancelAnimationFrame(course); course=0; }
    if(torche) torche.classList.remove("sv-marche");
    halos.forEach(function(h){ h.remove(); }); halos=[];
  }
  function cheminAllume(){
    cheminEteint();
    if(!peint()) return;
    var p=points(); if(p.length<2||p.some(function(q){ return isNaN(q[0])||isNaN(q[1]); })) return;
    /* une lueur par panneau : elle apparaît quand la lumière passe, et reste */
    halos=p.map(function(q,i){
      var h=document.createElement("span"); h.className="sv-halo"; h.setAttribute("aria-hidden","true");
      h.style.left=q[0]+"%"; h.style.top=q[1]+"%"; sentier.insertBefore(h,sentier.firstChild);
      if(calme) h.classList.add("sv-vu"); else setTimeout(function(){ h.classList.add("sv-vu"); },(i+1)*PAS);
      return h;
    });
    if(calme) return;
    if(!torche){ torche=document.createElement("span"); torche.className="sv-torche"; torche.setAttribute("aria-hidden","true"); sentier.insertBefore(torche,sentier.firstChild); }
    /* départ un peu avant le panneau 1 (dans la direction du chemin), arrivée un peu après le 8 (vers le château) */
    var a=p[0], b=p[1], z=p[p.length-1], y=p[p.length-2];
    var tous=[[a[0]-(b[0]-a[0])*.6,a[1]-(b[1]-a[1])*.6]].concat(p,[[z[0]+(z[0]-y[0])*.45,z[1]+(z[1]-y[1])*.45]]);
    var debut=performance.now(), fin=(p.length+1)*PAS+600;
    torche.classList.add("sv-marche");
    (function avance(t){
      var e=t-debut;                       /* le panneau i (1 à 8) est atteint à i × 0,48 s, comme son étape dans la liste */
      var s=Math.min(tous.length-1, e/PAS), k=Math.min(tous.length-2,Math.floor(s)), q=surCourbe(tous,k,s-k);
      torche.style.left=q[0]+"%"; torche.style.top=q[1]+"%";
      if(e<fin){ course=requestAnimationFrame(avance); } else { course=0; torche.classList.remove("sv-marche"); }
    })(debut);
  }
  if(sentier) new MutationObserver(function(){ parcours.classList.contains("lumiere")?(halos.length||course?0:cheminAllume()):cheminEteint(); })
    .observe(parcours,{attributes:true,attributeFilter:["class"]});

  /* ---------- 3. La vague sur les feuilles : chaque feuille sait où elle est, de gauche (0) à droite (1) ---------- */
  var serie=document.querySelector(".serie"), rameaux=document.getElementById("serie-arbre");
  function places(){
    if(!rameaux) return;
    var r=rameaux.getBoundingClientRect(); if(!r.width) return;
    rameaux.querySelectorAll(".feuille").forEach(function(f){
      var q=f.getBoundingClientRect(), x=(q.left+q.width/2-r.left)/r.width, y=(q.top+q.height/2-r.top)/Math.max(1,r.height);
      f.style.setProperty("--sv-x",Math.max(0,Math.min(1,x*.85+y*.15)).toFixed(3));   /* la vague penche un peu : elle descend en avançant */
    });
  }
  if(serie&&rameaux){
    places(); addEventListener("resize",places);
    new MutationObserver(function(){ if(serie.classList.contains("lumiere")) places(); }).observe(serie,{attributes:true,attributeFilter:["class"]});
  }

  /* ---------- 4. Le petit feu de « J'ai un problème » ---------- */
  var probleme=document.getElementById("probleme"), foyer=probleme&&probleme.querySelector(".pb-foyer"), video=null, visible=false;
  function feuAllume(){ return document.body.classList.contains("v5-feu"); }
  function petitFeu(){
    if(!foyer||calme) return;
    if(feuAllume()&&visible){
      if(!video){
        var source=document.querySelector("#v5-feu video[data-src]"); if(!source) return;
        video=document.createElement("video"); video.className="sv-petit-feu"; video.muted=true; video.loop=true; video.playsInline=true;
        video.setAttribute("muted",""); video.setAttribute("playsinline",""); video.setAttribute("aria-hidden","true"); video.preload="auto";
        video.addEventListener("playing",function(){ if(feuAllume()) foyer.classList.add("sv-video-ok"); });
        video.addEventListener("error",function(){ foyer.classList.remove("sv-video-ok"); });
        video.src=source.getAttribute("data-src"); foyer.appendChild(video);
      }
      var lu=video.play(); if(lu&&lu.catch) lu.catch(function(){ foyer.classList.remove("sv-video-ok"); });
    } else if(video){
      video.pause(); if(!feuAllume()) foyer.classList.remove("sv-video-ok");
    }
  }

  /* ---------- 1. Le feu allumé : chaque cadre s'allume quand on arrive dessus ---------- */
  var parFeu=[];   /* les lanternes allumées par le feu (le feu couvert, on éteint celles-là seulement) */
  function lanterne(zone){ return zone&&zone.querySelector("button.lanterne"); }
  /* pour chaque cadre : ce qu’on regarde vraiment (le chemin peint, la liste aux feuilles…) ; il s’allume quand c’est bien à l’écran */
  var cadres=[[".serie","#serie-arbre"],["#commencer","#commencer .sentier"],["#guides","#guides"],["#nouveau","#nouveau"]].map(function(c){
    var zone=document.querySelector(c[0]), vue=document.querySelector(c[1])||zone; if(!zone) return null; vue.svZone=zone; return vue; }).filter(Boolean);
  function bienVu(el){ var r=el.getBoundingClientRect(), h=Math.min(r.bottom,innerHeight)-Math.max(r.top,0); return h>=Math.min(innerHeight*.45,r.height*.6); }
  function allumeCadre(vue){ if(vus.has(vue)) return; vus.add(vue); var b=lanterne(vue.svZone); if(b&&b.getAttribute("aria-pressed")!=="true"){ b.click(); parFeu.push(b); } }
  var vus=new WeakSet();
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(entrees){
      entrees.forEach(function(en){
        if(en.target===probleme){ visible=en.isIntersecting; petitFeu(); return; }
        if(en.isIntersecting&&feuAllume()&&bienVu(en.target)) allumeCadre(en.target);
      });
    },{threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});
    cadres.forEach(function(c){ io.observe(c); });
    if(probleme) io.observe(probleme);
    /* le feu change d'état (v5.js pose la classe v5-feu sur la page) */
    new MutationObserver(function(){
      if(feuAllume()){
        /* les cadres déjà à l'écran s'allument tout de suite */
        cadres.forEach(function(c){ if(bienVu(c)) allumeCadre(c); });
      } else {
        parFeu.forEach(function(b){ if(b.getAttribute("aria-pressed")==="true") b.click(); }); parFeu=[]; vus=new WeakSet();
      }
      petitFeu();
    }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  }
})();
