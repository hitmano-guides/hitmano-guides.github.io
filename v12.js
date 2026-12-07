/* Les guides Manor Lords — v12 (essai du 05/12/2026) : morceaux de la maquette A choisie par Hitmano. Aucune connexion extérieure.
   1. « Par où commencer ? » : un chemin lumineux qui serpente, avec 8 panneaux (les 8 étapes du parcours, reprises de la liste
      en dessous : aucun texte nouveau). Un clic sur un panneau amène l'étape dans le cadre du parcours et la fait briller.
      Quand la lanterne du parcours éclaire les étapes, les panneaux s'allument avec elles.
      Sans script : pas de chemin, la liste des étapes reste comme avant. */
(function(){
  var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS="http://www.w3.org/2000/svg";

  /* ---------- 1. Le chemin des 8 étapes ---------- */
  var panneau=document.getElementById("commencer"), boite=panneau&&panneau.querySelector(".neuf-defile");
  var etapes=panneau?[].slice.call(panneau.querySelectorAll(".chemin > li")):[];
  if(panneau&&boite&&etapes.length){
    var nav=document.createElement("nav"); nav.className="sentier peint"; nav.setAttribute("aria-label","Les "+etapes.length+" étapes du parcours");
    var svg=document.createElementNS(NS,"svg"); svg.setAttribute("class","sentier-trace"); svg.setAttribute("aria-hidden","true"); svg.setAttribute("focusable","false");
    nav.appendChild(svg);
    var liste=document.createElement("ol"); liste.className="sentier-liste"; nav.appendChild(liste);
    function phrase(t){ t=t.toLocaleLowerCase("fr"); return t.charAt(0).toLocaleUpperCase("fr")+t.slice(1); }
    var poteaux=etapes.map(function(li,i){
      li.id=li.id||"etape-"+(i+1);
      var q=li.querySelector(".quand"), mot=q?q.firstChild.textContent.trim():"Étape "+(i+1);
      var item=document.createElement("li"), a=document.createElement("a");
      a.className="poteau"; a.href="#"+li.id;
      a.innerHTML='<span class="poteau-num" aria-hidden="true">'+(i+1)+'</span><span class="poteau-plaque"><span class="cache">Étape '+(i+1)+' : </span>'+phrase(mot)+'</span><span class="poteau-pied" aria-hidden="true"></span>';
      a.addEventListener("click",function(e){
        e.preventDefault();
        boite.scrollTo({top:Math.max(0,li.offsetTop-boite.offsetTop-8),behavior:calme?"auto":"smooth"});
        etapes.forEach(function(x){ x.classList.remove("repere"); }); void li.offsetWidth; li.classList.add("repere");
        var lien=li.querySelector(".titres a"); if(lien) lien.focus({preventScroll:true});
      });
      item.appendChild(a); liste.appendChild(item); return item;
    });
    var intro=panneau.querySelector(".parcours-intro"), apres=panneau.querySelector(".neuf-boite");
    panneau.insertBefore(nav,apres);

    /* le tracé : 8 points qui montent de gauche à droite en ondulant ; la courbe passe par chacun (comme sur la maquette) */
    function trace(){
      /* avec la peinture de Solo : les panneaux sont posés sur le chemin peint (points lus sur l'image, en fraction de sa taille) */
      var PEINT=[[.08,.87],[.2,.767],[.325,.72],[.45,.684],[.57,.573],[.69,.56],[.81,.44],[.93,.405]];
      if(nav.classList.contains("peint")&&poteaux.length===PEINT.length){ PEINT.forEach(function(p,i){ poteaux[i].style.setProperty("--x",(p[0]*100)+"%"); poteaux[i].style.setProperty("--y",(p[1]*100)+"%"); }); return; }
      var W=nav.clientWidth, H=nav.clientHeight; if(!W||!H||getComputedStyle(svg).display==="none") return;
      svg.setAttribute("viewBox","0 0 "+W+" "+H); svg.setAttribute("width",W); svg.setAttribute("height",H);
      var n=poteaux.length, pts=[];
      for(var i=0;i<n;i++){ var u=i/(n-1); pts.push([W*(.065+.87*u), H*(.9-.34*u+(i%2?-.07:.05))]); }
      var tete=[W*.005,H*.95], bout=[W*.995,H*.5], tous=[tete].concat(pts,[bout]);
      /* courbe douce (Catmull-Rom en Bézier) */
      var d="M"+tous[0][0].toFixed(1)+" "+tous[0][1].toFixed(1);
      for(var k=0;k<tous.length-1;k++){ var p0=tous[Math.max(0,k-1)], p1=tous[k], p2=tous[k+1], p3=tous[Math.min(tous.length-1,k+2)];
        d+=" C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+p2[0].toFixed(1)+" "+p2[1].toFixed(1); }
      svg.innerHTML='<defs><linearGradient id="sentier-or" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E8873A"/><stop offset=".5" stop-color="#F1C66B"/><stop offset="1" stop-color="#FFF3DC"/></linearGradient></defs>'+
        '<path class="sentier-halo" d="'+d+'"/><path class="sentier-or" d="'+d+'"/><path class="sentier-coeur" d="'+d+'"/>';
      pts.forEach(function(p,i){ poteaux[i].style.setProperty("--x",p[0].toFixed(1)+"px"); poteaux[i].style.setProperty("--y",p[1].toFixed(1)+"px"); });
    }
    if("ResizeObserver" in window) new ResizeObserver(trace).observe(nav); else addEventListener("resize",trace);
    trace();

    /* la lanterne du parcours : les panneaux s'allument en même temps que les étapes */
    new MutationObserver(function(){ etapes.forEach(function(li,i){ poteaux[i].classList.toggle("eclaire",li.classList.contains("eclaire")); }); nav.classList.toggle("sentier-lumiere",panneau.classList.contains("lumiere")); })
      .observe(panneau,{subtree:true,attributes:true,attributeFilter:["class"]});
  }
})();

/* 2. « L'arbre de la série » façon maquette A : les familles en grandes feuilles autour d'un tronc doré, la légende à droite,
      et une 8e branche « La suite de la série » (guides 43 et suivants). Tout est recompté dans la page :
      feuille dorée = la famille a des guides prêts ; feuille sombre = ses guides sont à venir ; ✦ = un des 6 guides les plus récents.
      Chaque feuille mène à sa famille dans la bibliothèque. L'arbre « une feuille par guide » reste en dessous. */
(function(){
  var serie=document.querySelector(".serie"), arbre=document.getElementById("serie-arbre"); if(!serie||!arbre) return;
  var NS="http://www.w3.org/2000/svg", FIN_SERIE=42;
  var neufs=((document.querySelector(".nouveautes[data-guides]")||{}).getAttribute?document.querySelector(".nouveautes[data-guides]").getAttribute("data-guides"):"").trim().split(/\s+/).slice(0,6);
  function num(c){ var m=/^g(\d+)$/.exec(c.id||""); return m?+m[1]:0; }
  var familles=[].slice.call(document.querySelectorAll("#guides .famille")).map(function(f){
    var h=f.querySelector(".famille-titre h3").cloneNode(true); [].slice.call(h.querySelectorAll(".emoji,.cache,.famille-fleche")).forEach(function(e){ e.remove(); });
    var cartes=[].slice.call(f.querySelectorAll(".carte"));   /* même compte que la tête de la famille dans la bibliothèque */
    return {nom:h.textContent.replace(/\s+/g," ").trim(), lien:"#"+f.id, prets:cartes.length, avenir:f.querySelectorAll(".a-venir li").length,
      neuf:cartes.some(function(c){ return neufs.indexOf(String(num(c)))>=0; })};
  });
  var suite=[].slice.call(document.querySelectorAll("#guides .carte")).filter(function(c){ return num(c)>FIN_SERIE; });
  familles.push({nom:"La suite de la série", lien:"#serie-arbre", prets:suite.length, avenir:0, suite:true, neuf:suite.some(function(c){ return neufs.indexOf(String(num(c)))>=0; })});
  if(familles.length<2) return;

  /* places autour du tronc (en % de la zone de l'arbre) : 3 à gauche, 1 en haut, 3 à droite, la suite en bas au centre */
  var PLACES=[[16,20],[13,50],[19,80],[50,13],[84,20],[87,50],[81,80]], BAS=[50,88];
  var bloc=document.createElement("div"); bloc.className="fa-bloc peint";
  /* avec la peinture de Solo : une feuille au bout de chacune des 8 branches peintes (en % de l'image) */
  var PEINT=[[16,19],[9.5,39],[9,60],[31,10],[49,8.5],[64,21],[68,41],[70,59]];
  if(familles.length<=PEINT.length){ PLACES=PEINT.slice(0,familles.length-1); BAS=PEINT[familles.length-1]; }
  var zone=document.createElement("div"); zone.className="fa-arbre"; bloc.appendChild(zone);
  var svg=document.createElementNS(NS,"svg"); svg.setAttribute("class","fa-tronc"); svg.setAttribute("aria-hidden","true"); svg.setAttribute("focusable","false"); zone.appendChild(svg);
  var ul=document.createElement("ul"); ul.className="fa-feuilles"; ul.setAttribute("aria-label","Les familles de guides"); zone.appendChild(ul);
  var FEUILLE='<svg class="fa-forme" viewBox="0 0 220 120" aria-hidden="true" preserveAspectRatio="none"><path class="fa-limbe" d="M4 60C38 6 150-2 216 60 150 122 38 114 4 60z"/><path class="fa-nervure" d="M10 60C70 56 150 56 208 60M60 59l26-24M60 61l26 24M110 58l24-26M110 62l24 26M156 59l20-20M156 61l20 20"/></svg>';
  var places=[], k=0;
  familles.forEach(function(f,i){
    var li=document.createElement("li"), a=document.createElement("a");
    var pret=f.prets>0, n=i+1;
    a.className="fa-feuille "+(pret?"fa-prete":"fa-avenir")+(f.suite?" fa-suite":""); a.href=f.lien;
    var detail=pret?f.prets+(f.prets>1?" guides":" guide"):"à venir";
    a.innerHTML=FEUILLE+'<span class="fa-texte"><span class="fa-nom">'+(f.suite?"":n+". ")+f.nom+'</span><span class="fa-detail">'+detail+'</span></span>'+
      (f.neuf?'<span class="fa-etoile" aria-hidden="true">✦</span><span class="cache"> (nouveau)</span>':'');
    li.appendChild(a); ul.appendChild(li);
    var p=f.suite?BAS:PLACES[k++%PLACES.length]; li.style.setProperty("--x",p[0]+"%"); li.style.setProperty("--y",p[1]+"%"); places.push(p);
  });
  var leg=document.createElement("div"); leg.className="fa-legende";
  leg.innerHTML='<p class="fa-legende-titre">Légende</p><ul>'+
    '<li><span class="fa-pastille fa-p-prete" aria-hidden="true"></span><span><b>Prête</b>&nbsp;: la famille a des guides à lire.</span></li>'+
    '<li><span class="fa-pastille fa-p-avenir" aria-hidden="true"></span><span><b>À venir</b>&nbsp;: ses guides sont en préparation.</span></li>'+
    '<li><span class="fa-pastille fa-p-neuf" aria-hidden="true">✦</span><span><b>Nouveau</b>&nbsp;: un des six guides les plus récents.</span></li></ul>';
  bloc.appendChild(leg);
  serie.insertBefore(bloc,arbre);
  /* la section montre maintenant les familles : nouveau titre (relu par Amy et Ursula), le HTML de la section reste celui du site en ligne */
  var tS=document.getElementById("t-serie"); if(tS) tS.textContent="Les familles de guides";

  /* le tronc et les branches : du pied (en bas au centre) jusqu'à la fourche, puis une branche vers chaque feuille */
  function dessine(){
    var W=zone.clientWidth, H=zone.clientHeight; if(!W||!H||getComputedStyle(svg).display==="none") return;
    svg.setAttribute("viewBox","0 0 "+W+" "+H); svg.setAttribute("width",W); svg.setAttribute("height",H);
    var fx=W/2, fy=H*.56, pied=H*1.02, b="", t=Math.max(14,W*.016);
    places.forEach(function(p,i){ if(familles[i].suite) return; var x=W*p[0]/100, y=H*p[1]/100;
      b+='<path class="fa-branche" d="M'+fx+" "+fy+" C"+fx+" "+(fy-(fy-y)*.55)+" "+(x+(fx-x)*.45)+" "+y+" "+x+" "+y+'" stroke-width="'+(familles[i].prets?10:6)+'"/>'; });
    svg.innerHTML='<defs><linearGradient id="fa-or" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a5a22"/><stop offset=".55" stop-color="#D9AB52"/><stop offset="1" stop-color="#F1C66B"/></linearGradient></defs>'+
      '<g class="fa-bois">'+b+'<path class="fa-fut" d="M'+(fx-t*3.4)+" "+pied+" C"+(fx-t*1.4)+" "+(H*.8)+" "+(fx-t*1.2)+" "+(H*.66)+" "+(fx-t*.9)+" "+fy+" L"+(fx+t*.9)+" "+fy+" C"+(fx+t*1.2)+" "+(H*.66)+" "+(fx+t*1.4)+" "+(H*.8)+" "+(fx+t*3.4)+" "+pied+'Z"/>'+
      '<path class="fa-racine" d="M'+(fx-30)+" "+(H-4)+" C"+(fx-80)+" "+(H-2)+" "+(fx-130)+" "+H+" "+(fx-180)+" "+(H+6)+'"/><path class="fa-racine" d="M'+(fx+30)+" "+(H-4)+" C"+(fx+80)+" "+(H-2)+" "+(fx+130)+" "+H+" "+(fx+180)+" "+(H+6)+'"/></g>';
  }
  if("ResizeObserver" in window) new ResizeObserver(dessine).observe(zone); else addEventListener("resize",dessine);
  dessine();
})();

/* 3. « Les nouveautés » façon A : 6 cartes avec l'image du guide, le ruban NOUVEAU, le numéro et le niveau
      (repris de la ligne du guide dans la bibliothèque). La liste elle-même est faite par v6.js. */
(function(){
  var cadre=document.querySelector(".nouveautes"); if(!cadre||cadre.hidden) return;
  cadre.classList.add("nv-cartes");
  [].slice.call(cadre.querySelectorAll(".nouveautes-liste a")).forEach(function(a){
    var n=(a.getAttribute("href")||"").replace("#g",""), carte=document.getElementById("g"+n); if(!carte) return;
    var b=a.querySelector(".nouveautes-texte b"); if(b) b.remove();
    var ruban=document.createElement("span"); ruban.className="nv-ruban"; ruban.textContent="NOUVEAU"; a.insertBefore(ruban,a.firstChild);
    var no=document.createElement("span"); no.className="nv-num"; no.textContent="n° "+n; a.insertBefore(no,a.firstChild);
    var niv=[].slice.call(carte.querySelectorAll(".badge")).map(function(x){ return x.textContent.trim(); }).filter(function(t){ return /DÉBUTANT|INTERMÉDIAIRE|AVANCÉ/i.test(t); })[0];
    if(niv){ var s=document.createElement("span"); s.className="nv-niveau"; s.innerHTML='<svg viewBox="0 0 14 12" aria-hidden="true"><rect x="0" y="7" width="3" height="5"/><rect x="5" y="4" width="3" height="8"/><rect x="10" y="0" width="3" height="12"/></svg><span class="cache">Niveau : </span>'+niv.toLocaleLowerCase("fr"); a.appendChild(s); }
    var img=a.querySelector("img"); if(img){ img.width=400; img.height=278; }
  });
})();

/* 4. « Quoi de neuf ? » façon A : un journal daté en rangées (date · nouvelle · étiquette). L'étiquette se déduit du texte :
      un ou des nouveaux guides → NOUVEAU GUIDE ; des guides corrigés ou mis à jour → MISE À JOUR ; le reste → SITE. */
(function(){
  var fil=document.querySelector("#nouveau .fil-neuf"); if(!fil) return;
  document.getElementById("nouveau").classList.add("journal-a");
  [].slice.call(fil.children).forEach(function(li){
    var p=li.querySelector("p"); if(!p||li.querySelector(".j-tag")) return;
    var t=p.textContent, tag=/nouveaux? guides?/i.test(t)?"Nouveau guide":/corrig|mis(e)? à jour/i.test(t)?"Mise à jour":"Site";
    var s=document.createElement("span"); s.className="j-tag"; s.textContent=tag; li.appendChild(s);
  });
})();
