# Mettre à jour le site des guides

Le site est un seul fichier, `index.html`, avec trois dossiers :
`guides/` (les PDF), `images/` (couvertures, bannière, icône, aperçu de partage) et `polices/` (les polices du site).
Tous les chemins sont relatifs : le site marche à n'importe quelle adresse GitHub Pages.

## Ajouter un nouveau guide en 3 étapes

1. **Le PDF.** Vérifier d'abord les droits d'images du guide (seules des images officielles ou faites soi-même).
   Mettre le PDF dans `guides/` avec un nom propre, sans espace ni accent :
   `Guide-Manor-Lords-NN-sujet.pdf` (NN = numéro sur 2 chiffres, ex. `Guide-Manor-Lords-05-habitants.pdf`).
2. **La couverture.** Faire une image de la page 1 du PDF (620 pixels de large, en .jpg),
   et la mettre dans `images/` avec le même nom que le PDF : `Guide-Manor-Lords-NN-sujet.jpg`.
3. **La carte.** Dans `index.html`, aller dans la bonne famille (repères `<!-- ===== … ===== -->`),
   copier une carte `<article class="carte"> … </article>` déjà prête, et changer :
   le numéro, le titre, la phrase de résumé, le nombre de pages, le nom de l'image et du PDF,
   le texte de l'image (`alt`) et la taille dans le bouton. Retirer la ligne du guide dans la liste « À VENIR » de sa famille.
   Si la famille n'avait pas encore de carte, mettre la carte dans un bloc `<div class="grille"> … </div>` au-dessus de « À VENIR ».

Puis mettre à jour le tableau du `README.md` (une ligne par guide).

## Faire passer un guide de « Bientôt » à « disponible »

Dans sa carte, remplacer `<span class="bouton bientot">Bientôt disponible</span>`
par le bouton `<a class="bouton" href="guides/….pdf" download> … </a>` d'une autre carte, en changeant le nom du PDF.

## Si l'adresse du site change

L'aperçu de partage (Facebook) a besoin de l'adresse complète. Elle est écrite dans `index.html`
(lignes `og:url` et `og:image`) et dans `README.md` : remplacer `https://hitmano-guides.github.io/` par la nouvelle adresse.
Si le site est publié dans un dépôt qui ne s'appelle pas `hitmano-guides.github.io`, l'adresse devient
`https://hitmano-guides.github.io/NOM-DU-DEPOT/`.

## Règles

- Aucun fichier de plus de 100 Mo (limite de GitHub). Les PDF actuels font entre 0,8 et 3,4 Mo.
- Le fichier `.nojekyll` doit rester : il dit à GitHub de servir les fichiers tels quels.
- Rien ne se publie sans l'accord de l'auteur.
