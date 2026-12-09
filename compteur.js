/* Compteur de visites GoatCounter : sans cookies, sans rien savoir de la personne.
   Il compte les pages vues et chaque clic sur un PDF de guide (« lu en ligne » ou « téléchargé »).

   Il ne compte QUE sur le vrai site (guide.manorlords.xperium.be) : ouvert depuis l'ordinateur,
   en test ou sur une autre adresse, il ne fait RIEN (aucun envoi, aucun script chargé). */
(function () {
  var ADRESSE = "https://manorlords-xperium.goatcounter.com/count";
  var SITE = "guide.manorlords.xperium.be";
  if (location.hostname !== SITE) return;

  /* le script officiel de GoatCounter compte la page vue tout seul */
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", ADRESSE);
  document.head.appendChild(s);

  /* un clic sur un PDF = un « événement » à part, avec le nom du fichier */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href*=".pdf"]') : null;
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    var fichier = a.getAttribute("href").split("#")[0].split("?")[0].split("/").pop();
    var facon = a.hasAttribute("download") ? "téléchargé" : "lu en ligne";
    window.goatcounter.count({ path: "pdf/" + fichier + " (" + facon + ")", title: fichier, event: true });
  }, true);
})();
