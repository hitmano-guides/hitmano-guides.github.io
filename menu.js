/* Le bouton « Menu » du petit écran (21/12/2026). Rien n'est envoyé ni enregistré. */
(function () {
  "use strict";
  var b = document.querySelector(".menu-bouton"), barre = b && b.closest(".barre");
  if (!barre) return;
  function ouvert() { return barre.classList.contains("menu-ouvert"); }
  function mettre(oui) { barre.classList.toggle("menu-ouvert", oui); b.setAttribute("aria-expanded", oui ? "true" : "false"); }
  b.addEventListener("click", function () { mettre(!ouvert()); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !ouvert()) return;
    var dedans = barre.contains(document.activeElement);
    mettre(false);
    if (dedans) b.focus();
  });
  // un lien choisi, ou un clic ailleurs dans la page, referme le menu
  document.addEventListener("click", function (e) {
    if (ouvert() && !b.contains(e.target) && (!barre.contains(e.target) || e.target.closest(".menu a,.contact-bouton"))) mettre(false);
  });
})();
