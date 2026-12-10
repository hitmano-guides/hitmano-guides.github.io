/* Les guides Manor Lords — v14 (essai du 08/12/2026) : « quand on allume le feu, tout le site prend vie » (idées du propriétaire).
   Aucune image n'est retouchée : on ne pose que de la LUMIÈRE par-dessus (comme la lumière qui monte dans l'arbre de l'en-tête).
   1. Le feu allumé, chaque grand cadre qui a une lanterne s'allume tout seul quand on arrive dessus ; le feu couvert, ils s'éteignent.
   2. « Par où commencer » : quand la lanterne s'allume, une lumière avance sur le chemin peint, du 1 au 8 ;
      chaque numéro s'allume au moment où elle passe (même rythme que les étapes de la liste, v8.js), et une lueur reste à chaque panneau.
   3. « Les familles de guides », la liste aux feuilles dorées : une feuille par guide ; à la lanterne, elles s'allument une par une,
      dans l'ordre, du guide 1 jusqu'au dernier guide prêt ; celles des guides pas encore faits restent éteintes (v14.css).
   4. « J'ai un problème » : le feu allumé, le petit feu du milieu devient la vidéo du feu de camp (la même que l'en-tête,
      chargée seulement à ce moment-là, déjà en cache du navigateur ; lue seulement quand le cadre est à l'écran).
   5. « Les familles de guides », la grande peinture de l'arbre : le feu allumé, elle devient la vidéo du propriétaire (arbre-vivant.mp4).
   6. L'en-tête : le feu allumé, la peinture devient la vidéo du propriétaire (bandeau-vivant.mp4) : fenêtres, lanterne, lueur dans l'arbre.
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

  /* ---------- 3. Une feuille par guide : elles s'allument une par une, du guide 1 jusqu'au dernier guide prêt ----------
     La liste des guides prêts n'est pas écrite ici : on la lit dans les feuilles elles-mêmes (v4.js les fabrique depuis les cartes
     de la bibliothèque, une par guide, classe « prete » et numéro). Un nouveau guide prêt prend donc sa place tout seul.
     Les guides pas encore faits (« bientot », « avenir ») restent éteints. */
  var serie=document.querySelector(".serie"), rameaux=document.getElementById("serie-arbre");
  var PAS_FEUILLE=150;   /* une feuille de plus toutes les 0,15 s : 41 guides ≈ 6 secondes */
  function numero(f){
    var n=f.querySelector(".num"), m=n?n.textContent.match(/\d+/):null;
    if(!m) m=(f.getAttribute("aria-label")||"").match(/\d+/);
    return m?+m[0]:Infinity;
  }
  function ordre(){
    if(!rameaux) return;
    var pretes=[].slice.call(rameaux.querySelectorAll(".feuille.prete")).sort(function(a,b){ return numero(a)-numero(b); });
    pretes.forEach(function(f,i){ f.style.setProperty("--sv-n",i); });
    rameaux.style.setProperty("--sv-total",pretes.length);
  }
  if(serie&&rameaux){
    ordre();
    new MutationObserver(function(){ if(serie.classList.contains("lumiere")) ordre(); }).observe(serie,{attributes:true,attributeFilter:["class"]});
    rameaux.style.setProperty("--sv-pas",PAS_FEUILLE+"ms");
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

  /* ---------- 5. L'arbre des familles vivant : la vidéo du propriétaire (arbre-vivant.mp4, telle quelle) par-dessus la peinture ----------
     Même cadrage que la peinture (16:9), donc les étiquettes des familles restent sur les bouts de branches.
     Chargée seulement quand le feu est allumé ET que l'arbre est à l'écran ; lue seulement à l'écran.
     2 fois la même vidéo : 0,9 s avant la fin, l'autre repart du début et prend le relais en fondu (la boucle ne saute pas).
     Seulement quand la peinture est le fond du cadre (grand écran) ; « Réduire les animations » : la peinture fixe reste. */
  /* une vidéo en boucle sans saut : 2 fois la même vidéo dans « boite » ; 0,9 s avant la fin, l'autre repart du début en fondu.
     « cadre » reçoit la classe « ok » quand l'image bouge vraiment (sinon la peinture fixe reste visible). */
  function boucle(boite,cadre,ok,fichier){
    var vs=[], actif=0, relais=false;
    function relaie(){
      var v=vs[actif], autre=vs[1-actif];
      if(relais||!v.duration||v.currentTime<v.duration-.9) return;
      relais=true; autre.currentTime=0;
      var lu=autre.play(); if(lu&&lu.catch) lu.catch(function(){});
      autre.classList.add("sv-devant"); v.classList.remove("sv-devant");
      setTimeout(function(){ v.pause(); actif=1-actif; relais=false; },950);
    }
    for(var i=0;i<2;i++){
      var v=document.createElement("video"); v.muted=true; v.playsInline=true; v.preload="auto";
      v.setAttribute("muted",""); v.setAttribute("playsinline","");
      v.addEventListener("playing",function(){ if(feuAllume()) cadre.classList.add(ok); });
      v.addEventListener("error",function(){ cadre.classList.remove(ok); });
      v.addEventListener("timeupdate",function(e){ if(e.target===vs[actif]) relaie(); });
      v.src=fichier; boite.appendChild(v); vs.push(v);
    }
    vs[0].classList.add("sv-devant");
    return {
      joue:function(){ var lu=vs[actif].play(); if(lu&&lu.catch) lu.catch(function(){ cadre.classList.remove(ok); }); },
      pause:function(){ vs.forEach(function(v){ v.pause(); }); if(!feuAllume()) cadre.classList.remove(ok); },
      videos:vs
    };
  }

  var blocArbre=document.querySelector(".fa-bloc.peint"), arbreAEcran=false, arbreB=null;
  var grandCadre=window.matchMedia?matchMedia("(min-width:1101px)"):{matches:true};
  function arbreVivant(){
    if(!blocArbre||calme) return;
    if(feuAllume()&&arbreAEcran&&grandCadre.matches){
      if(!arbreB){
        var boite=document.createElement("div"); boite.className="sv-arbre-video"; boite.setAttribute("aria-hidden","true");
        blocArbre.insertBefore(boite,blocArbre.firstChild);   /* sous l'arbre aux étiquettes et sous la légende */
        arbreB=boucle(boite,blocArbre,"sv-arbre-ok","images/arbre-vivant.mp4");
      }
      arbreB.joue();
    } else if(arbreB) arbreB.pause();
  }
  if(blocArbre&&grandCadre.addEventListener) grandCadre.addEventListener("change",arbreVivant);

  /* ---------- 6. L'en-tête vivant : la vidéo du propriétaire (bandeau-vivant.mp4, telle quelle) sur la peinture allumée ----------
     La vidéo est la peinture 1C recadrée au milieu en 16:9 (il manque 98 px de chaque côté sur 1774) : on la pose
     exactement sur la peinture, quel que soit son cadrage à l'écran (object-fit cover + object-position), et ses bords
     s'effacent sur la peinture fixe. Chargée seulement quand on allume ; elle apparaît en fondu une fois que la lumière
     est montée dans l'arbre (v5-vivant) ; arrêtée quand l'en-tête n'est plus à l'écran ou quand on couvre le feu.
     Le feu de camp séparé de l'en-tête est caché depuis la peinture 1C (v13.css) : s'il démarre, on l'arrête (pas de doublon). */
  var haut=document.getElementById("haut"), arbreHaut=document.getElementById("v5-arbre"), peinture=arbreHaut&&arbreHaut.querySelector(".v5-allume");
  var bandeau=null, bandeauB=null, hautAEcran=true;
  var P_L=1774, P_H=887, V_X=98.5, V_L=1577;     /* la peinture et la part qu'en montre la vidéo (en px de la peinture) */
  function placeBandeau(){
    if(!bandeau||!peinture) return;
    var W=arbreHaut.clientWidth, H=arbreHaut.clientHeight; if(!W||!H) return;
    var pos=(getComputedStyle(peinture).objectPosition||"50% 50%").split(" ").map(function(s){ return parseFloat(s)/100; });
    var k=Math.max(W/P_L,H/P_H), dw=P_L*k, dh=P_H*k, ox=(W-dw)*(isNaN(pos[0])?.5:pos[0]), oy=(H-dh)*(isNaN(pos[1])?.5:pos[1]);
    bandeau.style.left=(ox+V_X*k)+"px"; bandeau.style.top=oy+"px"; bandeau.style.width=(V_L*k)+"px"; bandeau.style.height=dh+"px";
  }
  function bandeauVivant(){
    if(!haut||!peinture||calme) return;
    if(feuAllume()&&hautAEcran){
      if(!bandeauB){
        bandeau=document.createElement("div"); bandeau.className="sv-bandeau"; bandeau.setAttribute("aria-hidden","true");
        peinture.parentNode.insertBefore(bandeau,peinture.nextSibling);   /* juste au-dessus de la peinture allumée, sous le texte */
        bandeauB=boucle(bandeau,haut,"sv-bandeau-ok","images/bandeau-vivant.mp4");
        placeBandeau(); addEventListener("resize",placeBandeau);
      }
      bandeauB.joue();
    } else if(bandeauB) bandeauB.pause();
  }
  var feuHaut=document.getElementById("v5-feu");
  if(feuHaut) [].forEach.call(feuHaut.querySelectorAll("video"),function(v){
    v.addEventListener("playing",function(){ if(getComputedStyle(feuHaut).display==="none") v.pause(); });
  });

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
        if(en.target===blocArbre){ arbreAEcran=en.isIntersecting; arbreVivant(); return; }
        if(en.target===haut){ hautAEcran=en.isIntersecting; bandeauVivant(); return; }
        if(en.isIntersecting&&feuAllume()&&bienVu(en.target)) allumeCadre(en.target);
      });
    },{threshold:[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});
    cadres.forEach(function(c){ io.observe(c); });
    if(probleme) io.observe(probleme);
    if(blocArbre) io.observe(blocArbre);
    if(haut&&peinture) io.observe(haut);
    /* le feu change d'état (v5.js pose la classe v5-feu sur la page) */
    new MutationObserver(function(){
      if(feuAllume()){
        /* les cadres déjà à l'écran s'allument tout de suite */
        cadres.forEach(function(c){ if(bienVu(c)) allumeCadre(c); });
      } else {
        parFeu.forEach(function(b){ if(b.getAttribute("aria-pressed")==="true") b.click(); }); parFeu=[]; vus=new WeakSet();
      }
      petitFeu(); arbreVivant(); bandeauVivant();
    }).observe(document.body,{attributes:true,attributeFilter:["class"]});
  }
})();
