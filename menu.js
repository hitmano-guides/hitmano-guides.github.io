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

/* L'entrée « Plus » (24/12/2026) : un lien choisi, un clic ailleurs, Échap ou une fenêtre élargie la referme. Elle s'ouvre aussi sans script. */
(function () {
  "use strict";
  var d = document.querySelector(".barre .plus");
  if (!d) return;
  document.addEventListener("click", function (e) { if (d.open && (!d.contains(e.target) || e.target.closest(".plus a"))) d.open = false; });
  document.addEventListener("focusin", function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key !== "Escape" || !d.open) return; var dedans = d.contains(document.activeElement); d.open = false; if (dedans) d.querySelector("summary").focus(); });
  addEventListener("resize", function () { if (d.open && !d.offsetParent) d.open = false; });
})();
