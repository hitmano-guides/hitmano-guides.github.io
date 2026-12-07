/* Les guides Manor Lords — v8 (essai du 05/12/2026) : les lanternes. Aucune connexion extérieure.
   Une petite lanterne « Allumer » dans le coin haut-droit de chaque GRAND cadre (arbre de la série, parcours, bibliothèque, Quoi de neuf).
   Au clic (ou Entrée / Espace), elle éclaire son cadre, chacun à sa façon :
   - l'arbre : une lueur dorée part du pied et se répand de feuille en feuille ;
   - le parcours : la lanterne éclaire le chemin étape par étape (le cadre suit, sauf si on le fait défiler soi-même) ;
   - la bibliothèque : une lumière de bougie passe sur chaque étagère (famille), l'une après l'autre ;
   - Quoi de neuf : les points du journal s'allument du plus récent au plus ancien.
   Un 2e clic éteint. Si le système demande moins de mouvement, tout s'allume d'un coup, sans animation. */
(function(){
  var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* une lanterne pendue à un clou : anneau, toit, cage à barreaux, flamme, socle (la flamme s'allume avec le cadre) */
  var SVG='<svg viewBox="0 0 22 28" aria-hidden="true"><circle cx="11" cy="2.6" r="1.8" fill="none" stroke="currentColor" stroke-width="1.4"/>'+
    '<path d="M4.5 9 11 4.6 17.5 9z" fill="currentColor"/><rect class="l-verre" x="5.5" y="9" width="11" height="13" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/>'+
    '<path d="M8.6 9.6v11.8M13.4 9.6v11.8" stroke="currentColor" stroke-width=".8" opacity=".55"/>'+
    '<path class="l-flamme" d="M11 11.6c1.4 2 2.4 3 2.4 4.9a2.4 2.4 0 0 1-4.8 0c0-1.7 1-2.8 2.4-4.9z"/><rect x="4.2" y="22" width="13.6" height="3" rx="1" fill="currentColor"/></svg>';

  /* l'arbre : chaque feuille attend selon sa distance au pied de l'arbre (milieu du bas du cadre) */
  function arbre(zone){
    var boite=zone.querySelector("#serie-arbre"); if(!boite) return;
    var r=boite.getBoundingClientRect(), x0=r.left+r.width/2, y0=r.bottom;
    boite.querySelectorAll(".feuille").forEach(function(f){
      var q=f.getBoundingClientRect(), d=Math.hypot(q.left+q.width/2-x0, q.top+q.height/2-y0);
      f.style.setProperty("--i", Math.round(d/38));
    });
  }
  function rang(sel){ return function(zone){ zone.querySelectorAll(sel).forEach(function(e,i){ e.style.setProperty("--i",i); }); }; }

  /* le parcours : une étape de plus toutes les 0,48 s */
  var minuteur=null;
  function chemin(zone,on){
    var lis=[].slice.call(zone.querySelectorAll(".chemin > li")), boite=zone.querySelector(".neuf-defile");
    clearInterval(minuteur);
    if(!on){ lis.forEach(function(l){ l.classList.remove("eclaire"); }); return; }
    if(calme||!boite){ lis.forEach(function(l){ l.classList.add("eclaire"); }); return; }
    var k=0, suivre=true, stop=function(){ suivre=false; };
    boite.addEventListener("wheel",stop,{once:true,passive:true}); boite.addEventListener("keydown",stop,{once:true});
    boite.scrollTop=0;
    minuteur=setInterval(function(){
      var li=lis[k++]; if(!li){ clearInterval(minuteur); return; }
      li.classList.add("eclaire");
      if(suivre){ var d=li.getBoundingClientRect().bottom-boite.getBoundingClientRect().bottom+30; if(d>0) boite.scrollBy({top:d,behavior:"smooth"}); }
    },480);
  }

  var CADRES=[
    /* même place pour les 4 : pendue dans le coin haut-droit du cadre (voir v8.css) */
    {zone:".serie", debut:"#serie-arbre", quoi:"l’arbre de la série", prepare:arbre},
    {zone:"#commencer", apres:"#t-commencer", quoi:"le parcours conseillé", allume:chemin},
    {zone:"#guides", apres:"#t-guides", quoi:"la bibliothèque", prepare:rang(".famille")},
    {zone:"#nouveau", apres:"#t-nouveau", quoi:"le journal du site", prepare:rang(".fil-neuf > li")}
  ];
  CADRES.forEach(function(c){
    var zone=document.querySelector(c.zone); if(!zone) return;
    var b=document.createElement("button"); b.type="button"; b.className="lanterne"; b.setAttribute("aria-pressed","false");
    b.innerHTML=SVG+'<span class="lanterne-mot">Allumer</span><span class="cache"> '+c.quoi+'</span>'; /* le mot change, le reste suit : « Allumer / Éteindre l’arbre de la série » */
    var mot=b.querySelector(".lanterne-mot");
    if(c.apres){ var a=document.querySelector(c.apres); if(!a) return; a.parentNode.insertBefore(b,a.nextSibling); }
    else { var p=document.querySelector(c.debut); if(!p) return; p.insertBefore(b,p.firstChild); }
    b.addEventListener("click",function(){
      var on=b.getAttribute("aria-pressed")!=="true";
      b.setAttribute("aria-pressed",on?"true":"false"); mot.textContent=on?"Éteindre":"Allumer";
      if(on&&c.prepare) c.prepare(zone);
      zone.classList.toggle("lumiere",on);
      if(c.allume) c.allume(zone,on);
    });
  });
})();
