/* Les guides Manor Lords — v7 (essai du 05/12/2026) : petits comportements, aucune connexion extérieure.
   1. Le menu reste visible quand on descend : il prend un fond sombre dès qu'on quitte le haut de la page.
   2. Chaque famille de guides se replie et se déplie d'un clic (ou Entrée / Espace). Ouvertes au départ.
      Une famille repliée s'ouvre toute seule si on y va par un lien (feuille de l'arbre, parcours…) ou si on cherche un guide.
   3. « Nous contacter » ouvre une petite fenêtre avec deux chemins (Discord, boîte à idées). Échap ou × la ferme. */
(function(){
  /* 1. Menu */
  var barre=document.querySelector(".barre");
  if(barre){
    var defile=function(){ barre.classList.toggle("barre-defile", scrollY>40); };
    addEventListener("scroll",defile,{passive:true}); defile();
  }

  /* 2. Familles repliables */
  var familles=[].slice.call(document.querySelectorAll("#guides .famille"));
  function regle(f,ouvert){
    f.classList.toggle("famille-repliee",!ouvert);
    var b=f.querySelector(".famille-bascule"); if(b) b.setAttribute("aria-expanded",ouvert?"true":"false");
  }
  familles.forEach(function(f){
    var h=f.querySelector(".famille-titre h3"); if(!h) return;
    var corps=[].slice.call(f.children).filter(function(e){ return !e.classList.contains("famille-titre"); });
    var id=f.id+"-contenu", zone=document.createElement("div"); zone.className="famille-contenu"; zone.id=id;
    corps.forEach(function(e){ zone.appendChild(e); }); f.appendChild(zone);
    var b=document.createElement("button"); b.type="button"; b.className="famille-bascule";
    b.setAttribute("aria-expanded","true"); b.setAttribute("aria-controls",id);
    while(h.firstChild) b.appendChild(h.firstChild);
    var fl=document.createElement("span"); fl.className="famille-fleche"; fl.setAttribute("aria-hidden","true"); b.appendChild(fl);
    var aide=document.createElement("span"); aide.className="cache"; aide.textContent=" (replier ou déplier)"; b.appendChild(aide);
    h.appendChild(b);
    b.addEventListener("click",function(){ regle(f, f.classList.contains("famille-repliee")); });
  });
  function ouvreVers(hash){
    if(!hash||hash.length<2) return;
    var cible=document.getElementById(decodeURIComponent(hash.slice(1))); if(!cible) return;
    var f=cible.closest&&cible.closest(".famille"); if(f&&f.classList.contains("famille-repliee")) regle(f,true);
  }
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]'); if(a) ouvreVers(a.getAttribute("href"));
  },true);
  addEventListener("hashchange",function(){ ouvreVers(location.hash); });
  ouvreVers(location.hash);
  var cherche=document.getElementById("v5-trouver");
  if(cherche){ var tout=function(){ familles.forEach(function(f){ regle(f,true); }); };
    cherche.addEventListener("input",tout); cherche.addEventListener("change",tout); cherche.addEventListener("submit",tout); }

  /* 2 bis. Les chiffres-clés du haut sont recomptés dans la page : ils ne peuvent plus être en retard d'un guide.
     (Sans script, les chiffres écrits dans index.html restent affichés.) */
  var cartes=document.querySelectorAll("#guides .famille .carte"), aVenir=document.querySelectorAll("#guides .a-venir li");
  var pages=0; cartes.forEach(function(c){ var m=/(\d+)\s*pages/.exec(c.querySelector(".infos")?c.querySelector(".infos").textContent:""); if(m) pages+=+m[1]; });
  var compte={prets:cartes.length, pages:pages, prevus:cartes.length+aVenir.length};
  if(cartes.length) document.querySelectorAll("[data-compte]").forEach(function(el){ var v=compte[el.getAttribute("data-compte")]; if(v) el.textContent=v; });
  /* les tuiles du menu (« 6 prêts · 3 à venir ») et le compte en tête de chaque famille, recomptés de la même façon */
  if(cartes.length) document.querySelectorAll("#guides .famille").forEach(function(f){
    var p=f.querySelectorAll(".carte").length, a=f.querySelectorAll(".a-venir li").length;
    var gp=p+(p>1?" guides prêts":" guide prêt"), pr=p+(p>1?" prêts":" prêt");
    var tuile=document.querySelector('.v5-menu a[href="#'+f.id+'"] i');
    if(tuile) tuile.textContent=!a?gp:!p?a+" à venir":pr+" · "+a+" à venir";
    var tete=f.querySelector(".famille-titre .compte");
    if(tete) tete.textContent=!a?gp:!p?a+" à venir":gp+" · "+a+" à venir";
  });
  var parcoursTuile=document.querySelector(".v5-menu a[href='#commencer'] i");
  if(parcoursTuile&&cartes.length) parcoursTuile.textContent=parcoursTuile.textContent.replace(/\d+ guides prêts/,cartes.length+" guides prêts");

  /* 3. Nous contacter */
  var fen=document.getElementById("contact");
  if(fen&&typeof fen.showModal==="function"){
    document.querySelectorAll("[data-contact]").forEach(function(b){ b.addEventListener("click",function(){ fen.showModal(); }); });
    fen.addEventListener("click",function(e){ if(e.target===fen) fen.close(); }); /* clic à côté de la fenêtre */
    fen.querySelectorAll("[data-contact-fermer]").forEach(function(a){ a.addEventListener("click",function(){ fen.close(); }); });
    /* venu d’une autre page par « Nous contacter » (index.html#contact) : on ouvre la fenêtre */
    if(location.hash==="#contact"){ fen.showModal(); if(history.replaceState) history.replaceState(null,"",location.pathname+location.search); }
  } else {
    /* très vieux navigateur : le bouton mène simplement à la boîte à idées */
    document.querySelectorAll("[data-contact]").forEach(function(b){ b.addEventListener("click",function(){ location.hash="#idees"; }); });
  }
})();
