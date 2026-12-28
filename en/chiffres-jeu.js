/* English figures: made from chiffres-jeu.js (French). Do not edit here. */
window.CHIFFRES_JEU = {
  version: "0.8.117",
  reluChaines: "Dec 28, 2026",
  relu: "Dec 4, 2026",   
  mois: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  hiver: {
    combustibleParMois: [2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],  
    moisDepartConseille: 10,     
    moisFin: 3,                  
    marge: 0.2,                  
    combustibleParAtelier: 1,    
    charbonsParBois: 2,          
    plafondCharbon: 1000,        
    nourritureParFamille: 1,     
    painsParFarineFour: 2,       
    painsParFarineBoulangerie: 4,
    biens: [                     
      { id: "vetements", nom: "clothing", tousLes: 6, niveau: 2, sur: false, etiquette: "joueurs" },   
      { id: "biere", nom: "ale", tousLes: 3, niveau: 2, sur: false, etiquette: "joueurs" },          
      { id: "chaussures", nom: "pairs of shoes", tousLes: 12, niveau: 3, sur: false, etiquette: "joueurs" }  
    ],
    guides: [{ n: 2, titre: "Getting through your first winter: the basics" }, { n: 3, titre: "Getting through your first winter: on the Challenging setting" }],
    source: "official wiki “Fuel” (fuel); players and our guide 2 (food, 20% margin)",
    notes: [
      { sur: true,  texte: "The game already shows months of reserve (the smaller of the two stocks): compare with this result." },
      { sur: true,  texte: "Berries, mushrooms and fishing stop in winter; hunting goes on." },
      { sur: true,  texte: "Also count the families arriving before autumn." },
      { sur: true,  texte: "Fuel is counted per plot, not per family (official wiki “Fuel”)." },
      { sur: false, etiquette: "joueurs", texte: "“Six months of food and fuel by October 1” is players' advice, not a game rule." },
      { sur: true,  texte: "Workshops (bloomery, smithy, clay furnace, malthouse) use 1 fuel a month (official wiki)." },
      { sur: false, etiquette: "non-publie", texte: "Is workshop fuel counted per building or per family? The wiki doesn't say: the calculator counts per building." },
      { sur: false, etiquette: "non-publie", texte: "We count 1 bread as 1 food." }
    ]
  },
  calendrier: {
    guides: [{ n: 2, titre: "Getting through your first winter: the basics" }, { n: 16, titre: "Farming: fields, seeds, fertility, dung" }],
    source: "patch notes and official wiki (seasons, fields, animals); advice from our guide 2 (according to players)",
    chaqueMois: [
      { sur: true, quoi: "The game shows your months of reserve (the smaller of food or fuel) in the “Supplies” gauge, top left.", guide: 2 },
      { sur: false, etiquette: "joueurs", quoi: "On the 1st of the month: check your food and fuel stocks.", guide: 2 } ],
    mois: {
      1:  [ { sur: true, quoi: "Winter: each plot burns 2 fuel a month.", guide: 2 },
            { sur: true, quoi: "Nothing to do in the fields. No berries, mushrooms, fishing, milk or shearing; hunting goes on.", guide: 16 },
            { sur: true, quoi: "Vegetable gardens grow at 20% speed.", guide: 17 },
            { sur: false, etiquette: "joueurs", quoi: "Wait for spring, hunt, and check your stocks.", guide: 2 } ],
      2:  [ { sur: true, quoi: "Winter: each plot burns 2 fuel a month.", guide: 2 },
            { sur: true, quoi: "End of winter: you can start plowing.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Wait for spring, hunt, and check your stocks.", guide: 2 } ],
      3:  [ { sur: true, quoi: "Spring: back to 1 fuel per plot. Berries and mushrooms return.", guide: 2 },
            { sur: true, quoi: "Fields are worked from March to November: plowing, sowing barley, flax and oats.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Lay out the village center (logging camp, granary, storehouse) and check who is foraging.", guide: 2 } ],
      4:  [ { sur: true, quoi: "Spring sowing: barley, flax, oats.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "First food source; up to 6 plots, a well, the market.", guide: 2 } ],
      5:  [ { sur: false, etiquette: "joueurs", quoi: "The church, backyard extensions; check what approval is missing.", guide: 2 } ],
      6:  [ { sur: true, quoi: "June to August: sheep shearing, once a year (2 wool per shearing).", guide: 10 },
            { sur: false, etiquette: "joueurs", quoi: "Second food source, the charcoal kiln; start building fuel stocks.", guide: 2 } ],
      7:  [ { sur: true, quoi: "Summer: a drought is possible.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Do distant work now; berries may dry up.", guide: 2 } ],
      8:  [ { sur: false, etiquette: "joueurs", quoi: "Everyone on food and fuel; end of spring sowing.", guide: 2 } ],
      9:  [ { sur: true, quoi: "Harvest of fields and orchards.", guide: 16 },
            { sur: true, quoi: "September 1: fields with no harvest move to the next rotation.", guide: 16 },
            { sur: true, quoi: "Autumn: sow wheat and rye (winter crops); honey is harvested in autumn.", guide: 17 },
            { sur: false, etiquette: "joueurs", quoi: "Big stock check.", guide: 2 } ],
      10: [ { sur: true, quoi: "A harvest left in October: wheat starts dying and loses yield.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Sow winter cereals (wheat, rye) before the end of October: players' advice.", guide: 16 },
            { sur: false, etiquette: "joueurs", quoi: "Check you have 6 months of food and fuel (“Surviving winter” calculator).", guide: 2 } ],
      11: [ { sur: true, quoi: "Last month for plowing.", guide: 16 },
            { sur: true, quoi: "In December fuel use doubles: 2 per plot per month all winter.", guide: 2 },
            { sur: false, etiquette: "joueurs", quoi: "Do one last stock check.", guide: 2 } ],
      12: [ { sur: true, quoi: "Winter: each plot burns 2 fuel a month. No more berries, mushrooms, fishing, milk or shearing; hunting goes on.", guide: 2 },
            { sur: true, quoi: "No more tree planting (except with the “Experienced Forestry” perk); loggers, woodcutters and charcoal burners carry on.", guide: 10 },
            { sur: false, etiquette: "joueurs", quoi: "Wait for spring, hunt, and check your stocks.", guide: 2 } ]
    }
  },
  chaines: [
    { id: "biere", nom: "Ale", unite: "ale", guide: 10, depart: "Barley field (Farmhouse)", etages: [
      { batiment: "Brewery", entrees: [{ de: "malt", qte: 1 }], sortie: 1 },
      { batiment: "Malthouse (needs fuel)", entrees: [{ de: "barley", qte: 1 }], sortie: 1 } ] },
    { id: "laine", nom: "Woolen clothing", unite: "woolen clothing", guide: 10, depart: "Sheep", etages: [
      { batiment: "Tailor's Shop", entrees: [{ de: "yarn", qte: 1 }], sortie: 1 },
      { batiment: "Weaver's Workshop", entrees: [{ de: "wool", qte: 1 }], sortie: 1 } ] },
    { id: "manteau", nom: "Cloak", unite: "cloaks", guide: 10, depart: "Sheep", etages: [
      { batiment: "Tailor's Shop", entrees: [{ de: "yarn", qte: 1 }], sortie: 1 },
      { batiment: "Weaver's Workshop", entrees: [{ de: "wool", qte: 1 }], sortie: 1 } ] },
    { id: "lin", nom: "Linen clothing", unite: "linen clothing", guide: 10, depart: "Flax field (Farmhouse)", etages: [
      { batiment: "Tailor's Shop", entrees: [{ de: "linen", qte: 1 }], sortie: 1 },
      { batiment: "Weaver's Workshop", entrees: [{ de: "flax (the plant)", qte: 1 }], sortie: 1 } ] },
    { id: "gambison", nom: "Gambeson", unite: "gambesons", guide: 10, depart: "Flax field (Farmhouse)", etages: [
      { batiment: "Tailor's Shop", entrees: [{ de: "linen", qte: 1 }], sortie: 2, etiquette: "rapport-non-publie" },
      { batiment: "Weaver's Workshop", entrees: [{ de: "flax (the plant)", qte: 1 }], sortie: 1 } ] },
    { id: "chaussures", nom: "Shoes", unite: "pairs of shoes", guide: 10, depart: "Hides (livestock: goats and cows)", etages: [
      { batiment: "Cobbler's Shop", entrees: [{ de: "leather", qte: 1 }], sortie: 1 },
      { batiment: "Tannery (no fuel or maintenance)", entrees: [{ de: "hides", qte: 1 }], sortie: 1 } ] },
    { id: "pain-four", nom: "Wheat bread (communal oven)", unite: "bread", guide: 8, depart: "Wheat field (Farmhouse)", etages: [
      { batiment: "Communal Oven", entrees: [{ de: "flour", qte: 1 }], sortie: 2 },
      { batiment: "Windmill", entrees: [{ de: "wheat grain", qte: 1 }], sortie: 1 } ] },
    { id: "pain-boulangerie", nom: "Wheat bread (bakery)", unite: "bread", guide: 8, depart: "Wheat field (Farmhouse)", etages: [
      { batiment: "Bakery (extension)", entrees: [{ de: "flour", qte: 1 }], sortie: 4 },
      { batiment: "Windmill", entrees: [{ de: "wheat grain", qte: 1 }], sortie: 1 } ] },
    { id: "pain-seigle", nom: "Rye bread", unite: "bread", guide: 8, depart: "Rye field (Farmhouse)", etages: [
      { batiment: "Oven", entrees: [{ de: "rye flour", qte: 1 }], sortie: 1 },
      { batiment: "Windmill", entrees: [{ de: "rye grain", qte: 1 }], sortie: 1 } ] },
    { id: "saucisses", nom: "Sausages", unite: "sausages", guide: 31, depart: "Animal Pen (pigs), and salt (mine)", etages: [
      { batiment: "Butcher's Shop", entrees: [{ de: "pigs", qte: 1 }, { de: "salt", qte: 1 }], sortie: 2 } ] },
    { id: "fromage", nom: "Cheese", unite: "cheese", guide: 31, depart: "Cows (no milk in winter), and salt (mine)", etages: [
      { batiment: "Cheesemonger (level 3 plot)", entrees: [{ de: "milk", qte: 1 }, { de: "salt", qte: 1 }], sortie: 2 } ] },
    { id: "tuiles", nom: "Roof Tiles", unite: "roof tiles", guide: 10, depart: "Mining Pit (clay)", etages: [
      { batiment: "Clay Furnace (fuel, 3 families)", entrees: [{ de: "clay", qte: 1 }], sortie: 1 } ] },
    { id: "planches", nom: "Planks", unite: "planks", guide: 10, depart: "Logging Camp (timber)", etages: [
      { batiment: "Sawpit", entrees: [{ de: "timber", qte: 1 }], sortie: 5, etiquette: "joueurs" } ] },
    { id: "pierre", nom: "Dressed Stone", unite: "dressed stone", guide: 31, depart: "Quarry (rough stone)", etages: [
      { batiment: "Stonemason's Station", entrees: [{ de: "rough stone", qte: 1 }], sortie: 1 } ] }
  ],
  armee: {
    pieces: [
      { id: "casque", nom: "Helmets", atelier: "Armorer's Shop", matiere: "lingots", qte: 2, pieces: 1 },
      { id: "maille", nom: "Mail Armor", atelier: "Armorer's Shop", matiere: "lingots", qte: 3, pieces: 1 },
      { id: "plates", nom: "Plate Armor", atelier: "Armorer's Shop", matiere: "lingots", qte: 6, pieces: 1 },
      { id: "cote", nom: "Sidearms", atelier: "Blacksmith's Shop", matiere: "lingots", qte: 1, pieces: 2, etiquette: "joueurs" },
      { id: "lance", nom: "Spears", atelier: "Blacksmith's Shop", matiere: "lingots", qte: 1, pieces: 1, etiquette: "rapport-non-publie" },
      { id: "hast", nom: "Polearms", atelier: "Blacksmith's Shop", matiere: "lingots", qte: 1, pieces: 1, etiquette: "rapport-non-publie" },
      { id: "fer", nom: "Iron Parts", atelier: "Blacksmith's Shop", matiere: "lingots", qte: 1, pieces: 1 },
      { id: "petit-bouclier", nom: "Small shields", atelier: "Joiner's Shop", matiere: "planches", qte: 1, pieces: 1, etiquette: "non-confirme" },   
      { id: "grand-bouclier", nom: "Large shields", atelier: "Joiner's Shop", matiere: "planches", qte: 2, pieces: 1, etiquette: "non-confirme" }
    ],
    minerai: { batiment: "Bloomery", entree: 1, sortie: 1 },
    troncs: { batiment: "Sawpit", entree: 1, sortie: 5, etiquette: "joueurs" }
  },
  sourceChaines: "game data 0.8.048 and 0.8.097, official wiki (December 2025); for ale, official notes of Update 7 (July 10, 2026)",
  guidesChaines: [{ n: 10, titre: "Workshops: production chains" }, { n: 12, titre: "Workshops: making a workshop as efficient as possible" }, { n: 31, titre: "Every building, one profile at a time" }],
  notesChaines: [
    { sur: true,  texte: "The game doesn't publish how much a building produces a month: the calculator doesn't guess the number of buildings. Measure it in your game (guide 10)." },
    { sur: true,  texte: "Not published, so not calculated: firewood per log (woodcutter) and slabs per tool (smithy)." },
    { sur: true,  texte: "Ratios taken from the game files (versions 0.8.048 and 0.8.097) and the official wiki. Ale follows the official notes: since Update 7 (July 10, 2026), 1 malt makes 1 ale instead of 2." },
    { sur: false, etiquette: "non-publie", texte: "For the bloomery, sources disagree on the fuel (wood or charcoal)." },
    { sur: true,  texte: "The exact gear of each militia type hasn't been checked yet: enter the pieces you want yourself." }
  ]
};
