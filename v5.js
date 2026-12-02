/* Les guides Manor Lords — v5 (02/12/2026).
   1. « Allume le feu » : la lumière part du feu de camp et monte dans tout l'arbre de la V1 (2,4 s),
      puis l'arbre respire doucement. Le feu lui-même sera une image réaliste (ChatGPT) : rien n'est dessiné en code.
      « Réduire les animations » : l'arbre s'allume d'un coup.
   2. « Chercher un guide » : filtre les cartes de la page par mot, niveau et nouveautés.
   Rien n'est chargé ni envoyé sur Internet. */
(function(){
  /* ================= 1. LE FEU ================= */
  var haut=document.getElementById("haut"), arbre=document.getElementById("v5-arbre"), place=document.getElementById("v5-feu");
  var bt=document.getElementById("v5-allumer"), mot=document.getElementById("v5-mot"), leg=document.getElementById("v5-legende");
  if(haut&&arbre&&place&&bt){
    var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
    var LEG_OFF=leg.textContent, LEG_ON="Le feu a pris, l’arbre s’éclaire. Pioche maintenant le guide qu’il te faut.";
    var rayonMax=0, allume=false, debut=0;

    /* l'état est mis sur l'en-tête (l'arbre) ET sur la page (le feu et sa vidéo) */
    var img=arbre.querySelector(".v5-allume"), videos=[].slice.call(place.querySelectorAll("video"));
    function etat(nom,oui){ haut.classList.toggle(nom,oui); document.body.classList.toggle(nom,oui); }
    /* le feu AU PIED de l'arbre, un peu plus bas que la ligne des racines :
       on calcule où sont les racines dans l'image de l'arbre (en « cover », calée à 50 % / 32 %), on y pose le pied du feu,
       on remonte le texte juste au-dessus des flammes, et l'en-tête s'allonge si besoin pour que le feu reste au-dessus du bandeau. */
    function placeFeu(){
      var s=Math.round(Math.min(haut.clientWidth*.92,Math.max(260,Math.min(460,innerHeight*.38)))), hv=s*9/16;   /* largeur et hauteur de la vidéo (16:9), jamais plus large que l'écran */
      haut.style.setProperty("--v5-s",s+"px"); haut.style.minHeight="";
      for(var i=0;i<4;i++){                               /* la hauteur de l'en-tête dépend du texte et du feu : 4 passages suffisent */
        var W=haut.clientWidth, H=haut.clientHeight, nw=img.naturalWidth||1600, nh=img.naturalHeight||800;
        var k=Math.max(W/nw,H/nh), dh=nh*k, oy=(H-dh)*.32;
        var racines=oy+dh*.845;                           /* la ligne où le tronc touche le sol et où partent les racines */
        var haute=racines+H*.025-hv*.8;                   /* le pied du feu (vers 80 % de la vidéo) un peu sous cette ligne */
        haut.style.setProperty("--v5-y",haute+"px");
        haut.style.setProperty("--v5-bas",Math.max(40,H-(haute+hv*.06)+8)+"px");
        var bas=haute+hv*.95;                             /* le bas visible du feu (le reste s'efface dans le noir) */
        if(bas+10>H) haut.style.minHeight=Math.ceil(bas+10)+"px";
      }
    }
    /* la vidéo du feu : chargée seulement quand on allume (jamais en mouvement réduit) ; si elle ne se lit pas, l'image fixe reste.
       2 fois la même vidéo : 0,9 s avant la fin, l'autre repart du début et prend le relais en fondu (la boucle ne saute pas). */
    var actif=0, relais=false, suivi=0;
    function videoJoue(){
      if(!videos.length||calme) return;
      videos.forEach(function(v){
        if(v.getAttribute("src")) return;
        v.addEventListener("playing",function(){ if(allume) place.classList.add("v5-video-ok"); });
        v.addEventListener("error",function(){ place.classList.remove("v5-video-ok"); });
        v.src=v.getAttribute("data-src");
      });
      var v=videos[actif]; v.classList.add("v5-devant");
      var p=v.play(); if(p&&p.catch) p.catch(function(){ place.classList.remove("v5-video-ok"); });
      if(!suivi) suivi=requestAnimationFrame(surveille);
    }
    function surveille(){
      suivi=0; if(!allume) return;
      var v=videos[actif], autre=videos[1-actif];
      if(autre&&!relais&&v.duration&&v.currentTime>=v.duration-.9){
        relais=true; autre.currentTime=0;
        var p=autre.play(); if(p&&p.catch) p.catch(function(){});
        autre.classList.add("v5-devant"); v.classList.remove("v5-devant");
        setTimeout(function(){ v.pause(); actif=1-actif; relais=false; },950);
      }
      suivi=requestAnimationFrame(surveille);
    }
    function videoStop(){
      videos.forEach(function(v){ if(v.getAttribute("src")) v.pause(); v.classList.remove("v5-devant"); });
      place.classList.remove("v5-video-ok"); relais=false;
      if(suivi){ cancelAnimationFrame(suivi); suivi=0; }
    }
    /* le point de départ de la lumière : le pied des flammes */
    function mesure(){
      placeFeu();
      var h=haut.getBoundingClientRect(), f=place.getBoundingClientRect();
      var x=f.left-h.left+f.width/2, y=f.top-h.top+f.height*.7;   /* le pied des flammes dans la vidéo */
      rayonMax=Math.sqrt(Math.pow(Math.max(x,h.width-x),2)+Math.pow(Math.max(y,h.height-y),2))+200;
      arbre.style.setProperty("--fx",x+"px"); arbre.style.setProperty("--fy",y+"px");
      if(allume&&!debut) arbre.style.setProperty("--r",rayonMax+"px");
    }
    /* la lumière qui monte : doucement au début, plus vite ensuite */
    function montee(t){
      if(!debut) return;
      var u=Math.min(1,(t-debut)/2800), e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
      arbre.style.setProperty("--r",(e*rayonMax)+"px");
      if(u>=1){ debut=0; etat("v5-vivant",true); return; }
      requestAnimationFrame(montee);
    }
    function allumer(){
      mesure(); allume=true; etat("v5-feu",true); haut.setAttribute("data-etat","allume");
      bt.setAttribute("aria-pressed","true"); mot.textContent="Couvre le feu"; leg.textContent=LEG_ON;
      if(calme){ arbre.style.setProperty("--r",rayonMax+"px"); etat("v5-vivant",true); return; }
      videoJoue();
      arbre.style.setProperty("--r","0px"); debut=performance.now(); requestAnimationFrame(montee);
    }
    function eteindre(){
      allume=false; debut=0; videoStop();
      etat("v5-feu",false); etat("v5-vivant",false); haut.setAttribute("data-etat","eteint");
      bt.setAttribute("aria-pressed","false"); mot.textContent="Allume le feu"; leg.textContent=LEG_OFF;
      arbre.style.setProperty("--r","0px");
    }
    bt.addEventListener("click",function(){ allume?eteindre():allumer(); });
    window.addEventListener("resize",mesure);
    if(!img.complete) img.addEventListener("load",mesure);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(mesure);
    mesure();
  }

  /* ================= 2. CHERCHER UN GUIDE ================= */
  var form=document.getElementById("v5-trouver"), champ=document.getElementById("v5-mot-cle"), res=document.getElementById("v5-resultat");
  if(!form||!champ) return;
  var neufs=document.getElementById("v5-nouveaux");
  function simple(s){ return (s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[’']/g," "); }
  var cartes=[].slice.call(document.querySelectorAll("#guides .carte")).map(function(c){
    var img=c.querySelector("img");
    return{el:c,txt:simple(c.querySelector("h4").textContent+" "+c.querySelector(".resume").textContent+" "+(img?img.alt:"")+" guide "+c.id.slice(1)),
      niveau:(c.querySelector(".badge:not(.nouveau)")||{}).textContent||"", neuf:!!c.querySelector(".badge.nouveau")};
  });
  var prochains=[].slice.call(document.querySelectorAll("#guides .a-venir li")).map(function(li){ return{el:li,txt:simple(li.textContent)}; });
  var familles=[].slice.call(document.querySelectorAll("#guides .famille"));
  function filtre(){
    var mots=simple(champ.value).split(/\s+/).filter(Boolean);
    var niv=(form.querySelector("input[name=niveau]:checked")||{}).value||"", seulNeuf=neufs&&neufs.checked;
    var actif=mots.length||niv||seulNeuf, n=0;
    function ok(t){ return mots.every(function(m){return t.indexOf(m)!==-1}); }
    cartes.forEach(function(c){ var v=ok(c.txt)&&(!niv||c.niveau.trim()===niv)&&(!seulNeuf||c.neuf); c.el.hidden=!v; if(v) n++; });
    prochains.forEach(function(p){ p.el.hidden=!!(niv||seulNeuf)||!ok(p.txt); });
    familles.forEach(function(f){
      var g=f.querySelector(".grille"), l=f.querySelector(".a-venir");
      var vg=g&&g.querySelector(".carte:not([hidden])"), vl=l&&l.querySelector("li:not([hidden])");
      if(g) g.hidden=!vg; if(l) l.hidden=!vl; f.hidden=!(vg||vl);
    });
    if(!actif){ res.textContent=""; return; }
    res.innerHTML=n?(n+(n>1?" guides prêts correspondent. ":" guide prêt correspond. ")+'<a href="#guides">Les voir&nbsp;↓</a>')
                   :"Aucun guide prêt ne correspond pour l’instant. Essaie un autre mot, ou propose ton idée plus bas.";
  }
  form.addEventListener("input",filtre); form.addEventListener("change",filtre);
  form.addEventListener("submit",function(e){ e.preventDefault(); filtre(); var g=document.getElementById("guides"); if(g) g.scrollIntoView(); });
})();
