/* =====================================================================
   LES CHIFFRES DU JEU utilisés par les calculettes (calculs.html).
   TOUS les chiffres sont ICI, et seulement ici : calculs.js ne contient aucun chiffre du jeu.
   Quand le jeu change : on relit ce fichier, on change seulement les lignes concernées,
   puis change « version » et « relu ». La page affiche ces deux valeurs toute seule.
   sur: true  = officiel, ou données du jeu / plusieurs sources qui s'accordent.
   sur: false = pas sûr : affiché en gris avec son étiquette (règle du propriétaire, 10/12/2026 : jamais de losange ni de « à vérifier en jeu ») :
     etiquette: "joueurs" = « selon des joueurs » · etiquette: "non-publie" = « non publié ». Sources : notre fiche des chiffres.
   Source : notre relecture du 04/12/2026.
   Marques dans les commentaires : [O] officiel · [D] données du jeu (0.8.048 / 0.8.097) · [J] joueurs · [notre choix] marge à nous.
   ===================================================================== */
window.CHIFFRES_JEU = {
  version: "0.8.117",
  reluChaines: "28/12/2026",
  relu: "04/12/2026",   /* date de notre relecture */

  /* Les mois du jeu (index 0 = janvier). Saisons [O wiki] : hiver décembre–février, printemps mars–mai, été juin–août, automne septembre–novembre. */
  mois: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],

  /* ---------- 1. PASSER L'HIVER ---------- */
  hiver: {
    combustibleParMois: [2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],  /* par PARCELLE : 1 de mars à novembre, 2 de décembre à février [O wiki « Fuel », 02/11/2025] */
    moisDepartConseille: 10,     /* stocker à partir du 1er octobre… [notre guide 2 ; « 6 mois au 1er octobre » = conseil, selon des joueurs] */
    moisFin: 3,                  /* …jusqu'à fin mars : octobre → mars = 9 combustibles par parcelle [calcul, guide 2 ch. 5.2] */
    marge: 0.2,                  /* + 20 % [notre choix, guide 2] */
    combustibleParAtelier: 1,    /* par atelier qui brûle (malterie, forge, bas fourneau, four à tuiles, four communal, manoir) et par mois [O wiki] ; par bâtiment ? non publié */
    charbonsParBois: 2,          /* charbonnière : 1 bois de chauffage → 2 charbons [O wiki, D] ; bois et charbon comptent tous deux comme combustible [O] */
    plafondCharbon: 1000,        /* [O] */
    nourritureParFamille: 1,     /* par famille et par mois [J + nos guides + manorlordsguide] (pas relu pour la 0.8.117) */
    painsParFarineFour: 2,       /* four communal : 1 farine de blé → 2 pains [D 0.8.097] */
    painsParFarineBoulangerie: 4,/* boulangerie (extension) : 1 farine → 4 pains [D 0.8.097] */
    biens: [                     /* facultatif : 1 tous les N mois par famille du niveau donné et plus */
      { id: "vetements", nom: "vêtements", tousLes: 6, niveau: 2, sur: false, etiquette: "joueurs" },   /* [J Doc_Hotpants, 09/2026] selon des joueurs */
      { id: "biere", nom: "bières", tousLes: 3, niveau: 2, sur: false, etiquette: "joueurs" },          /* [O pour le rythme ; niveau 2 ou 3 selon la source] selon des joueurs */
      { id: "chaussures", nom: "paires de chaussures", tousLes: 12, niveau: 3, sur: false, etiquette: "joueurs" }  /* [J] selon des joueurs */
    ],
    guides: [{ n: 2, titre: "Passer son premier hiver : les bases" }, { n: 3, titre: "Passer son premier hiver : en mode difficile" }],
    source: "wiki officiel « Fuel » (combustible) ; joueurs et notre guide 2 (nourriture, marge de 20 %)",
    notes: [
      { sur: true,  texte: "Le jeu affiche déjà les mois de réserve (le plus petit des deux stocks) : compare-les avec ce résultat." },
      { sur: true,  texte: "Les baies, les champignons et la pêche s’arrêtent en hiver ; la chasse continue." },
      { sur: true,  texte: "Compte aussi les familles qui vont arriver avant l’automne." },
      { sur: true,  texte: "Le combustible se compte par parcelle, pas par famille (wiki officiel « Fuel »)." },
      { sur: false, etiquette: "joueurs", texte: "« Six mois de nourriture et de combustible au 1er octobre » est un conseil de joueurs, pas une règle du jeu." },
      { sur: true,  texte: "Les ateliers (bas fourneau, forge, four à tuiles, malterie) consomment 1 combustible par mois (wiki officiel)." },
      { sur: false, etiquette: "non-publie", texte: "Ce combustible des ateliers se compte-t-il par bâtiment ou par famille ? Le wiki ne le dit pas : la calculette compte par bâtiment." },
      { sur: false, etiquette: "non-publie", texte: "Nous comptons 1 pain pour 1 nourriture." }
    ]
  },

  /* ---------- 2. LE CALENDRIER ---------- */
  /* Par mois (1 à 12). sur:true = date officielle (notes, wiki) ; sur:false = conseil (notre guide 2), selon des joueurs. */
  calendrier: {
    guides: [{ n: 2, titre: "Passer son premier hiver : les bases" }, { n: 16, titre: "La culture : champs, graines, fertilité, fumier" }],
    source: "notes de mise à jour et wiki officiel (saisons, champs, animaux) ; conseils de notre guide 2 (selon des joueurs)",
    chaqueMois: [
      { sur: true, quoi: "Le jeu affiche tes mois de réserve (le plus petit des deux, nourriture ou combustible) dans la jauge « Supplies », en haut à gauche.", guide: 2 },
      { sur: false, etiquette: "joueurs", quoi: "Le 1er du mois : contrôle tes stocks de nourriture et de combustible.", guide: 2 } ],
    mois: {
      1:  [ { sur: true, quoi: "Hiver : chaque parcelle brûle 2 combustibles par mois.", guide: 2 },
            { sur: true, quoi: "Rien à faire aux champs. Pas de baies, de champignons, de pêche, de lait ni de tonte ; la chasse continue.", guide: 16 },
            { sur: true, quoi: "Les potagers poussent à 20 % de leur vitesse.", guide: 17 },
            { sur: false, etiquette: "joueurs", quoi: "Attends le printemps, chasse, et vérifie tes stocks.", guide: 2 } ],
      2:  [ { sur: true, quoi: "Hiver : chaque parcelle brûle 2 combustibles par mois.", guide: 2 },
            { sur: true, quoi: "Fin de l’hiver : tu peux commencer à labourer.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Attends le printemps, chasse, et vérifie tes stocks.", guide: 2 } ],
      3:  [ { sur: true, quoi: "Printemps : retour à 1 combustible par parcelle. Les baies et les champignons reprennent.", guide: 2 },
            { sur: true, quoi: "Les champs se travaillent de mars à novembre : labour, semis d’orge, de lin et d’avoine.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Pose le centre du village (camp de bûcherons, grenier, entrepôt) et vérifie qui cueille.", guide: 2 } ],
      4:  [ { sur: true, quoi: "Semis de printemps : orge, lin, avoine.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Première source de nourriture ; jusqu’à 6 parcelles, un puits, le marché.", guide: 2 } ],
      5:  [ { sur: false, etiquette: "joueurs", quoi: "L’église, les extensions ; regarde ce qui manque à l’approbation.", guide: 2 } ],
      6:  [ { sur: true, quoi: "De juin à août : la tonte des moutons, une fois par an (2 laines par tonte).", guide: 10 },
            { sur: false, etiquette: "joueurs", quoi: "Deuxième source de nourriture, la charbonnière ; commence le stock de combustible.", guide: 2 } ],
      7:  [ { sur: true, quoi: "Été : une sécheresse est possible.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Fais les travaux éloignés maintenant ; les baies peuvent sécher.", guide: 2 } ],
      8:  [ { sur: false, etiquette: "joueurs", quoi: "Tout le monde sur la nourriture et le combustible ; fin des semis de printemps.", guide: 2 } ],
      9:  [ { sur: true, quoi: "Récolte des champs et des vergers.", guide: 16 },
            { sur: true, quoi: "Le 1er septembre : les champs sans récolte passent à la rotation suivante.", guide: 16 },
            { sur: true, quoi: "Automne : semis du blé et du seigle (cultures d’hiver) ; le miel se récolte à l’automne.", guide: 17 },
            { sur: false, etiquette: "joueurs", quoi: "Grand contrôle des stocks.", guide: 2 } ],
      10: [ { sur: true, quoi: "Une récolte pas faite en octobre : le blé commence à mourir et perd son rendement.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Sème les céréales d’hiver (blé, seigle) avant la fin d’octobre : conseil de joueurs.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Vérifie que tu as 6 mois de nourriture et de combustible (calculette « Passer l’hiver »).", guide: 2 } ],
      11: [ { sur: true, quoi: "Dernier mois pour labourer.", guide: 16 },
            { sur: true, quoi: "En décembre, la consommation de combustible double : 2 par parcelle et par mois tout l’hiver.", guide: 2 },
            { sur: false, etiquette: "joueurs", quoi: "Fais un dernier contrôle de tes stocks.", guide: 2 } ],
      12: [ { sur: true, quoi: "Hiver : chaque parcelle brûle 2 combustibles par mois. Plus de baies, de champignons, de pêche, de lait ni de tonte ; la chasse continue.", guide: 2 },
            { sur: true, quoi: "On ne plante plus d’arbres (sauf bonus « Foresterie expérimentée ») ; bûcherons, fendeurs et charbonniers continuent.", guide: 10 },
            { sur: false, etiquette: "joueurs", quoi: "Attends le printemps, chasse, et vérifie tes stocks.", guide: 2 } ]
    }
  },

  /* ---------- 3. REMONTER UNE CHAÎNE ---------- */
  /* Chaque étage : « entrees » (quantité de chaque matière) pour « sortie » unités du produit au-dessus.
     La chaîne continue avec la PREMIÈRE entrée de l'étage. Rapports SEULEMENT : jamais de nombre de bâtiments.
     Source : [D] manorlordsguide 0.8.097 et citybuilder.tools 0.8.048 ; [O] wiki officiel (bas fourneau, tisserand, malterie, tannerie, four à tuiles, moulin). */
  chaines: [
    { id: "biere", nom: "Bière", unite: "bières", guide: 10, depart: "Champ d’orge (ferme)", etages: [
      { batiment: "Brasserie", entrees: [{ de: "malts", qte: 1 }], sortie: 1 },
      { batiment: "Malterie (veut du combustible)", entrees: [{ de: "orges", qte: 1 }], sortie: 1 } ] },
    { id: "laine", nom: "Vêtement de laine", unite: "vêtements de laine", guide: 10, depart: "Moutons", etages: [
      { batiment: "Tailleur", entrees: [{ de: "fils", qte: 1 }], sortie: 1 },
      { batiment: "Tisserand", entrees: [{ de: "laines", qte: 1 }], sortie: 1 } ] },
    { id: "manteau", nom: "Manteau", unite: "manteaux", guide: 10, depart: "Moutons", etages: [
      { batiment: "Tailleur", entrees: [{ de: "fils", qte: 1 }], sortie: 1 },
      { batiment: "Tisserand", entrees: [{ de: "laines", qte: 1 }], sortie: 1 } ] },
    { id: "lin", nom: "Vêtement de lin", unite: "vêtements de lin", guide: 10, depart: "Champ de lin (ferme)", etages: [
      { batiment: "Tailleur", entrees: [{ de: "toiles", qte: 1 }], sortie: 1 },
      { batiment: "Tisserand", entrees: [{ de: "lins (la plante)", qte: 1 }], sortie: 1 } ] },
    { id: "gambison", nom: "Gambison", unite: "gambisons", guide: 10, depart: "Champ de lin (ferme)", etages: [
      { batiment: "Tailleur", entrees: [{ de: "toiles", qte: 1 }], sortie: 2, etiquette: "rapport-non-publie" },
      { batiment: "Tisserand", entrees: [{ de: "lins (la plante)", qte: 1 }], sortie: 1 } ] },
    { id: "chaussures", nom: "Chaussures", unite: "paires de chaussures", guide: 10, depart: "Peaux (élevage : chèvres et vaches)", etages: [
      { batiment: "Cordonnier", entrees: [{ de: "cuirs", qte: 1 }], sortie: 1 },
      { batiment: "Tannerie (ni combustible ni entretien)", entrees: [{ de: "peaux", qte: 1 }], sortie: 1 } ] },
    { id: "pain-four", nom: "Pain de blé (four communal)", unite: "pains", guide: 8, depart: "Champ de blé (ferme)", etages: [
      { batiment: "Four communal", entrees: [{ de: "farines", qte: 1 }], sortie: 2 },
      { batiment: "Moulin", entrees: [{ de: "grains de blé", qte: 1 }], sortie: 1 } ] },
    { id: "pain-boulangerie", nom: "Pain de blé (boulangerie)", unite: "pains", guide: 8, depart: "Champ de blé (ferme)", etages: [
      { batiment: "Boulangerie (extension)", entrees: [{ de: "farines", qte: 1 }], sortie: 4 },
      { batiment: "Moulin", entrees: [{ de: "grains de blé", qte: 1 }], sortie: 1 } ] },
    { id: "pain-seigle", nom: "Pain de seigle", unite: "pains", guide: 8, depart: "Champ de seigle (ferme)", etages: [
      { batiment: "Four", entrees: [{ de: "farines de seigle", qte: 1 }], sortie: 1 },
      { batiment: "Moulin", entrees: [{ de: "grains de seigle", qte: 1 }], sortie: 1 } ] },
    { id: "saucisses", nom: "Saucisses", unite: "saucisses", guide: 31, depart: "Enclos de cochons, et du sel (mine)", etages: [
      { batiment: "Boucher", entrees: [{ de: "porcs", qte: 1 }, { de: "sels", qte: 1 }], sortie: 2 } ] },
    { id: "fromage", nom: "Fromage", unite: "fromages", guide: 31, depart: "Vaches (pas de lait en hiver), et du sel (mine)", etages: [
      { batiment: "Fromager (parcelle de niveau 3)", entrees: [{ de: "laits", qte: 1 }, { de: "sels", qte: 1 }], sortie: 2 } ] },
    { id: "tuiles", nom: "Tuiles", unite: "tuiles", guide: 10, depart: "Fosse de mine (argile)", etages: [
      { batiment: "Four à tuiles (combustible, 3 familles)", entrees: [{ de: "argiles", qte: 1 }], sortie: 1 } ] },
    { id: "planches", nom: "Planches", unite: "planches", guide: 10, depart: "Camp de bûcherons (troncs)", etages: [
      { batiment: "Scierie", entrees: [{ de: "troncs", qte: 1 }], sortie: 5, etiquette: "joueurs" } ] },
    { id: "pierre", nom: "Pierre taillée", unite: "pierres taillées", guide: 31, depart: "Camp de pierre (pierre brute)", etages: [
      { batiment: "Tailleur de pierre", entrees: [{ de: "pierres brutes", qte: 1 }], sortie: 1 } ] }
  ],

  /* L'armée : chaque pièce demande des lingots (forgeron, armurerie) ou des planches (menuisier, qui ne dépend pas du fer).
     1 minerai → 1 lingot (bas fourneau, combustible, entretien en outils) [O wiki] ; 1 tronc → 5 planches (scierie) [D]. */
  armee: {
    pieces: [
      { id: "casque", nom: "Casques", atelier: "Armurerie", matiere: "lingots", qte: 2, pieces: 1 },
      { id: "maille", nom: "Cottes de mailles", atelier: "Armurerie", matiere: "lingots", qte: 3, pieces: 1 },
      { id: "plates", nom: "Armures de plates", atelier: "Armurerie", matiere: "lingots", qte: 6, pieces: 1 },
      { id: "cote", nom: "Armes de côté", atelier: "Atelier de forgeron", matiere: "lingots", qte: 1, pieces: 2, etiquette: "joueurs" },
      { id: "lance", nom: "Lances", atelier: "Atelier de forgeron", matiere: "lingots", qte: 1, pieces: 1, etiquette: "rapport-non-publie" },
      { id: "hast", nom: "Armes d’hast", atelier: "Atelier de forgeron", matiere: "lingots", qte: 1, pieces: 1, etiquette: "rapport-non-publie" },
      { id: "fer", nom: "Pièces de fer", atelier: "Atelier de forgeron", matiere: "lingots", qte: 1, pieces: 1 },
      { id: "petit-bouclier", nom: "Petits boucliers", atelier: "Menuisier", matiere: "planches", qte: 1, pieces: 1, etiquette: "non-confirme" },   /* non confirmé : le wiki se contredit */
      { id: "grand-bouclier", nom: "Grands boucliers", atelier: "Menuisier", matiere: "planches", qte: 2, pieces: 1, etiquette: "non-confirme" }
    ],
    minerai: { batiment: "Bas fourneau", entree: 1, sortie: 1 },
    troncs: { batiment: "Scierie", entree: 1, sortie: 5, etiquette: "joueurs" }
  },
  sourceChaines: "données du jeu 0.8.048 et 0.8.097, wiki officiel (décembre 2025) ; pour la bière, notes officielles de la mise à jour 7 (10/07/2026)",
  guidesChaines: [{ n: 10, titre: "Les ateliers : les chaînes de production" }, { n: 12, titre: "Les ateliers : rendre un atelier le plus efficace possible" }, { n: 31, titre: "Tous les bâtiments, fiche par fiche" }],
  notesChaines: [
    { sur: true,  texte: "Le jeu ne publie pas combien un bâtiment produit par mois : la calculette ne devine pas le nombre de bâtiments. Mesure-le dans ta partie (guide 10)." },
    { sur: true,  texte: "Non publiés, donc pas calculés : le bois de chauffage tiré d’un tronc (fendeur) et les lingots par outil (forge)." },
    { sur: true,  texte: "Rapports tirés des fichiers du jeu (versions 0.8.048 et 0.8.097) et du wiki officiel. La bière suit les notes officielles : 1 malt donne 1 bière depuis la mise à jour 7 (10/07/2026), au lieu de 2 avant." },
    { sur: false, etiquette: "non-publie", texte: "Pour le bas fourneau, les sources ne sont pas d’accord sur le combustible (bois ou charbon)." },
    { sur: true,  texte: "L’équipement exact de chaque type de milicien n’est pas encore relu : écris toi-même les pièces que tu veux." }
  ]
};
