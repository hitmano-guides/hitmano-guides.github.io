/* Les guides Manor Lords — v10 (essai du 05/12/2026) : « J'ai un problème ». Aucune connexion extérieure.
   8 cartes-questions autour du feu. Un clic (ou Entrée / Espace) sur une carte affiche sa réponse en une ligne,
   avec le guide qui aide et le bouton « Lire le guide ». Un 2e clic sur la même carte referme la réponse.
   Sans script, toutes les réponses restent affichées les unes sous les autres (les cartes y mènent par un lien). */
(function(){
  var zone=document.getElementById("probleme"); if(!zone) return;
  var calme=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cartes=[].slice.call(zone.querySelectorAll(".pb-carte")), boite=zone.querySelector(".pb-reponses");
  var reponses=[].slice.call(zone.querySelectorAll(".pb-reponse")), invite=zone.querySelector(".pb-invite");
  boite.setAttribute("aria-live","polite");
  reponses.forEach(function(r){ r.hidden=true; }); if(invite) invite.hidden=false;

  function choisis(carte){
    var id=carte.getAttribute("href").slice(1), deja=carte.getAttribute("aria-pressed")==="true";
    cartes.forEach(function(c){ c.setAttribute("aria-pressed","false"); });
    reponses.forEach(function(r){ r.hidden=deja||r.id!==id; });
    if(invite) invite.hidden=!deja;
    boite.classList.toggle("pb-actif",!deja);
    zone.classList.remove("pb-choisi");
    if(deja) return;
    carte.setAttribute("aria-pressed","true");
    void zone.offsetWidth; zone.classList.add("pb-choisi");   /* le feu se ravive une fois */
    /* si la réponse est hors de l'écran, on la fait venir (sans bouger si elle se voit déjà) */
    var r=boite.getBoundingClientRect();
    if(r.bottom>innerHeight||r.top<0) boite.scrollIntoView({behavior:calme?"auto":"smooth",block:"nearest"});
  }
  cartes.forEach(function(c){
    c.setAttribute("role","button"); c.setAttribute("aria-pressed","false");
    c.setAttribute("aria-controls",c.getAttribute("href").slice(1));
    c.addEventListener("click",function(e){ e.preventDefault(); choisis(c); });
    c.addEventListener("keydown",function(e){ if(e.key===" "||e.key==="Spacebar"){ e.preventDefault(); choisis(c); } });
  });
})();
