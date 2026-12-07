/* Les guides Manor Lords — v4 : petits comportements ajoutés (aucune connexion extérieure).
   1. Remplace les émojis par les pictos dorés (si le script ne tourne pas, les émojis restent).
   2. Lucioles dorées devant l'arbre de l'en-tête (rien si « réduire les animations »).
   3. Construit « l'arbre de la série » en lisant les guides déjà présents dans la page :
      rien à recopier, il se met à jour tout seul quand un guide passe de « bientôt » à « prêt ». */
(function(){
  var DOSSIER="v4/images/pictos/";
  var EMOJI={"🌱":"debuter","🏠":"village","🌾":"terre","💰":"domaine","⚔️":"guerre","⚔":"guerre","📚":"references","🎯":"techniques","💡":"idee","🔒":"cadenas"};
  var PAR_FAMILLE={debuter:"debuter",village:"village",terre:"terre",domaine:"domaine",guerre:"guerre",references:"references",techniques:"techniques"};
  function picto(nom){ var i=document.createElement("img"); i.className="picto"; i.src=DOSSIER+nom+".svg"; i.alt=""; i.width=32; i.height=32; i.setAttribute("aria-hidden","true"); return i; }

  /* 1. Pictos */
  document.querySelectorAll(".emoji").forEach(function(e){
    var n=EMOJI[e.textContent.trim()]; if(n) e.replaceWith(picto(n));
  });

  /* 2. Lucioles */
  var haut=document.querySelector(".haut"), calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(haut&&!calme){
    var cv=document.createElement("canvas"); cv.className="lucioles"; cv.setAttribute("aria-hidden","true");
    haut.insertBefore(cv,haut.firstChild);
    var cx=cv.getContext("2d"), W=0,H=0,dpr=1, L=[], vu=true, avant=0;
    /* une lueur dorée dessinée une fois, puis réutilisée */
    var lueur=document.createElement("canvas"); lueur.width=lueur.height=48;
    var g=lueur.getContext("2d"), rg=g.createRadialGradient(24,24,0,24,24,24);
    rg.addColorStop(0,"rgba(255,244,200,1)"); rg.addColorStop(.18,"rgba(246,214,130,.9)"); rg.addColorStop(.45,"rgba(217,171,82,.35)"); rg.addColorStop(1,"rgba(217,171,82,0)");
    g.fillStyle=rg; g.fillRect(0,0,48,48);
    function r(a,b){return a+Math.random()*(b-a)}
    function taille(){ dpr=Math.min(devicePixelRatio||1,2); W=haut.clientWidth; H=haut.clientHeight; cv.width=W*dpr; cv.height=H*dpr; cx.setTransform(dpr,0,0,dpr,0,0);
      var n=W<760?16:34; while(L.length<n) L.push(neuve()); L.length=n; }
    function neuve(){ return {x:r(0,W),y:r(H*.15,H*.95),vx:r(-8,8),vy:r(-10,-3),t:r(0,6.3),f:r(.6,1.6),s:r(.35,.8)}; }
    function image(t){
      if(!vu||document.hidden){avant=0;return;}
      var dt=Math.min(.05,(t-(avant||t))/1000); avant=t;
      cx.clearRect(0,0,W,H); cx.globalCompositeOperation="lighter";
      L.forEach(function(l,i){
        l.t+=dt*l.f; l.x+=(l.vx+Math.sin(l.t*1.3)*10)*dt; l.y+=(l.vy+Math.cos(l.t)*6)*dt;
        if(l.y<-20||l.x<-20||l.x>W+20){ L[i]=l=neuve(); l.y=H+10; }
        var a=Math.max(0,Math.sin(l.t*2.2)); a=a*a; /* elles s'allument et s'éteignent doucement */
        var d=48*l.s; cx.globalAlpha=.25+.75*a; cx.drawImage(lueur,l.x-d/2,l.y-d/2,d,d);
      });
      cx.globalAlpha=1; cx.globalCompositeOperation="source-over";
      requestAnimationFrame(image);
    }
    taille(); addEventListener("resize",taille);
    if("IntersectionObserver" in window) new IntersectionObserver(function(e){ var avait=vu; vu=e[0].isIntersecting; if(vu&&!avait) requestAnimationFrame(image); }).observe(haut);
    document.addEventListener("visibilitychange",function(){ if(!document.hidden&&vu) requestAnimationFrame(image); });
    requestAnimationFrame(image);
  }

  /* 3. L'arbre de la série */
  var boite=document.getElementById("serie-arbre");
  if(boite){
    var NS="http://www.w3.org/2000/svg";
    /* le dégradé doré des feuilles allumées, une seule fois dans la page */
    var defs=document.createElementNS(NS,"svg"); defs.setAttribute("width","0"); defs.setAttribute("height","0"); defs.setAttribute("aria-hidden","true"); defs.style.position="absolute";
    defs.innerHTML='<defs><linearGradient id="feuille-or" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1BE"/><stop offset=".45" stop-color="#F1C66B"/><stop offset="1" stop-color="#A8772A"/></linearGradient><linearGradient id="feuille-or-neuf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D6"/><stop offset=".45" stop-color="#F6D27E"/><stop offset="1" stop-color="#B8862F"/></linearGradient></defs>';
    document.body.appendChild(defs);
    var FEUILLE='<path d="M13 1C5 8 2 15 4 23c1.4 5 5 8.5 9 10 4-1.5 7.6-5 9-10 2-8-1-15-9-22z"/><path d="M13 5v28" fill="none" stroke-opacity=".7"/>';
    function texte(el){ var c=el.cloneNode(true); c.querySelectorAll(".emoji,.picto,b").forEach(function(x){x.remove()}); return c.textContent.replace(/\s+/g," ").trim(); }
    var total=0, pretes=0, bientot=0;
    /* les guides tout juste sortis (liste unique, posée sur le cadre « Les nouveautés ») : leur feuille a un halo */
    var cadreNeuf=document.querySelector(".nouveautes[data-guides]");
    /* data-guides : du plus récent au plus ancien. Seuls les 6 premiers comptent comme « nouveaux » :
       l'étiquette NOUVEAU est retirée des autres guides, pour que la page, l'arbre et le cadre disent la même chose. */
    var NEUFS=cadreNeuf?cadreNeuf.getAttribute("data-guides").split(/\s+/).filter(Boolean).map(Number).slice(0,6):[];
    if(cadreNeuf) document.querySelectorAll(".famille .carte").forEach(function(c){
      var n=c.querySelector(".numero-rond"), b=c.querySelector(".badge.nouveau");
      if(b&&n&&NEUFS.indexOf(+n.textContent.trim())===-1) b.remove();
    });

    var liste=document.querySelector(".liste");
    if(liste){
      var gr=document.createElement("a"); gr.className="graine"; gr.href="#t-liste";
      gr.innerHTML='<span></span><span>La liste</span>'; gr.setAttribute("aria-label","La liste des guides : prête");
      boite.appendChild(gr); /* la Liste n'est pas un guide : elle n'entre pas dans le compte */
    }
    /* La série de départ va de 1 à 42. Les guides ajoutés ensuite (43, 44…) ont leur propre rameau, tout en bas :
       les numéros restent ainsi dans l'ordre. Leur ligne dans la bibliothèque, elle, reste dans sa famille. */
    var FIN_SERIE=42, suite=[];
    function feuilles(guides){
      var ol=document.createElement("ol"); ol.className="rameau-feuilles";
      guides.forEach(function(g){
        total++; if(g.e==="prete") pretes++; if(g.e==="bientot") bientot++;
        var etat=g.e==="prete"?"prêt":g.e==="bientot"?"bientôt":"à venir";
        var li=document.createElement("li"), a=document.createElement("a");
        var neuf=g.e==="prete"&&NEUFS.indexOf(g.n)!==-1;
        a.className="feuille "+g.e+(neuf?" nouveau":""); a.href=g.h; a.setAttribute("aria-label","Guide "+g.n+", "+g.t+" : "+etat+(neuf?", nouveau":""));
        a.innerHTML='<svg viewBox="0 0 26 34" aria-hidden="true">'+FEUILLE+'</svg><span class="num" aria-hidden="true">'+g.n+'</span><span class="bulle" aria-hidden="true"><b>GUIDE '+g.n+' · '+etat.toUpperCase()+(neuf?" · NOUVEAU":"")+'</b></span>';
        a.querySelector(".bulle").appendChild(document.createTextNode(g.t));
        li.appendChild(a); ol.appendChild(li);
      });
      return ol;
    }
    document.querySelectorAll(".famille").forEach(function(f){
      var guides=[];
      f.querySelectorAll(".carte").forEach(function(c){
        var n=c.querySelector(".numero-rond"), h=c.querySelector("h4"); if(!n||!h) return;
        guides.push({n:+n.textContent.trim(), t:h.textContent.trim(), e:c.querySelector(".badge.bientot")?"bientot":"prete", h:"#"+(c.id||f.id)});
      });
      f.querySelectorAll(".a-venir li").forEach(function(li){
        var b=li.querySelector("b"); if(!b) return;
        guides.push({n:+b.textContent.trim(), t:texte(li), e:"avenir", h:"#"+f.id});
      });
      guides=guides.filter(function(g){ if(g.n>FIN_SERIE){ suite.push(g); return false; } return true; });
      if(!guides.length) return;
      guides.sort(function(a,b){return a.n-b.n});
      var nomFamille=texte(f.querySelector(".famille-titre h3"));
      var ram=document.createElement("div"); ram.className="rameau";
      var ol=feuilles(guides); ol.setAttribute("aria-label",nomFamille);
      var nom=document.createElement("a"); nom.className="rameau-nom"; nom.href="#"+f.id;
      var p=PAR_FAMILLE[f.id]; if(p) nom.appendChild(picto(p));
      /* nom court : celui du menu des familles (« Débuter », « Village »…) */
      var court=document.querySelector('.familles-nav a[href="#'+f.id+'"]');
      nom.appendChild(document.createTextNode(court?texte(court):nomFamille));
      ram.appendChild(ol); ram.appendChild(nom); boite.appendChild(ram);
    });
    if(suite.length){
      suite.sort(function(a,b){return a.n-b.n});
      var rs=document.createElement("div"); rs.className="rameau rameau-suite";
      var ols=feuilles(suite); ols.setAttribute("aria-label","La suite de la série");
      var ns=document.createElement("span"); ns.className="rameau-nom";
      ns.innerHTML='<span class="rameau-etoile" aria-hidden="true">✦</span>La suite de la série';
      rs.appendChild(ols); rs.appendChild(ns); boite.appendChild(rs);
    }
    /* la bulle ne doit jamais sortir de l'écran : on la décale si besoin */
    function recale(e){
      var b=e.currentTarget.querySelector(".bulle"); if(!b) return;
      b.style.marginLeft="0px"; var r=b.getBoundingClientRect(), dx=0;
      if(r.left<8) dx=8-r.left; else if(r.right>innerWidth-8) dx=innerWidth-8-r.right;
      b.style.marginLeft=dx+"px";
    }
    boite.querySelectorAll(".feuille").forEach(function(a){ a.addEventListener("mouseenter",recale); a.addEventListener("focus",recale); });
    var compte=document.getElementById("serie-compte");
    if(compte) compte.innerHTML="<b>"+pretes+"</b> feuilles dorées · "+(bientot?"<b>"+bientot+"</b> bientôt · ":"")+"<b>"+total+"</b> en tout";
  }
})();
