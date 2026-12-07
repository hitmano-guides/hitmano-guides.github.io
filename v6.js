/* Les guides Manor Lords — v6 (essai du 05/12/2026) : le cadre « Les nouveautés ».
   La liste des guides tout juste sortis est écrite UNE seule fois, dans index.html :
   <div class="nouveautes" data-guides="43 44 45">. Le même chiffre allume le halo des feuilles de l'arbre (v4.js).
   Le cadre lit l'image, le numéro et le titre dans la ligne du guide : rien à recopier.
   Sans script, ou si la liste est vide, le cadre reste caché (pas de rubrique vide). */
(function(){
  var cadre=document.querySelector(".nouveautes[data-guides]");
  if(!cadre) return;
  var nums=cadre.getAttribute("data-guides").split(/\s+/).filter(Boolean).slice(0,6); /* 6 nouveautés au plus, les plus récentes d'abord */
  var ul=document.createElement("ul"); ul.className="nouveautes-liste";
  nums.forEach(function(n){
    var carte=document.getElementById("g"+n); if(!carte) return;
    var h=carte.querySelector("h4"), img=carte.querySelector("img.cg-scene");
    var li=document.createElement("li"), a=document.createElement("a");
    a.href="#g"+n;
    if(img){ var i=document.createElement("img"); i.src=img.getAttribute("src"); i.alt=""; i.width=96; i.height=67; i.loading="lazy"; a.appendChild(i); }
    var t=document.createElement("span"); t.className="nouveautes-texte";
    var b=document.createElement("b"); b.textContent="N° "+n;
    t.appendChild(b); t.appendChild(document.createTextNode(h?h.textContent.trim():"Guide "+n));
    a.appendChild(t); li.appendChild(a); ul.appendChild(li);
  });
  if(!ul.children.length) return;
  var titre=document.createElement("h2"); titre.className="nouveautes-titre"; titre.id="t-nouveautes";
  titre.innerHTML='<span aria-hidden="true">✦</span> Les nouveautés';
  cadre.appendChild(titre); cadre.appendChild(ul);
  cadre.setAttribute("role","region"); cadre.setAttribute("aria-labelledby","t-nouveautes");
  cadre.hidden=false;
})();
