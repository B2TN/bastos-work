# Direction artistique

Design Read : le portfolio d'un étudiant développeur, pour des recruteurs et des curieux, joué comme le menu d'une console de salon de 2006 branchée sur un vieux téléviseur.
Réglages : **ENERGY 3, RHYTHM 2, MOTION 3**.

Ce fichier tranche. Quand un outil ou une recommandation générale le contredit, c'est lui qui gagne. Les choix d'Emmanuel passent avant lui.

## L'idée

1. **La console** ne change jamais : plastique gris argenté, cadres de métal, trait cyan, barre du bas, bouton Home, main.
2. **Les jeux** changent tous. Derrière « Démarrer », chaque page a sa palette, sa typographie, ses matières et son décor. Passer du menu à une page doit donner l'impression de lancer un autre jeu, pas de changer d'onglet.
3. **Le téléviseur** est par-dessus tout : lignes, neige, coins noirs. Fort sur les illustrations, léger sur le texte.

## Les univers

| Page        | Lieu                                                        | Titres / texte                | Fond                    | Ce qui bouge                                                          |
| ----------- | ----------------------------------------------------------- | ----------------------------- | ----------------------- | --------------------------------------------------------------------- |
| Aero IPTV   | Salon télé des années 2000, baie sur le ciel, tapis d'herbe | Istok Web                     | ciel `#0f6cc9`          | nuages, poissons, bulles, télé qui zappe les vraies captures          |
| Olympus     | Arène de marbre noir, la nuit                               | Cinzel / Alegreya Sans        | `#0a0a1e`, or `#f0c05a` | gardien, lances, flammes, feuilles d'or, éclairs espacés              |
| Lab         | Atelier de bois, étagère, tableau de liège                  | Caveat Brush / Bitter         | bois `#7a4728`          | engrenages, fiole, papiers qui s'épinglent                            |
| Ce site     | Console ouverte sur un plan bleu                            | IBM Plex Mono / IBM Plex Sans | `#0c394e`               | ventilateur, courant dans les pistes, caméra vers une pièce           |
| Compétences | Sélection du personnage                                     | Jersey 15 / Barlow            | violet nuit `#33257a`   | une tenue par langage, pirouette au changement                        |
| À propos    | Village éclairé, la nuit                                    | Berkshire Swash / Alegreya    | nuit `#1d2a68`          | le promeneur que l'on tire, les fenêtres qui s'allument, les passants |

- Rien n'est partagé entre deux univers, sauf la structure des blocs communs (installation, captures) et le bouton Home, porté par la languette gauche de la barre argentée. Un univers occupe tout l'écran, et son décor va jusqu'au bas de la page.
- Styles dans `src/app/worlds.css`, composants dans `src/components/worlds/`, polices dans `src/app/world-fonts.ts`.

## La console

| Rôle                 | Clair                 | Nuit                  |
| -------------------- | --------------------- | --------------------- |
| Fond                 | `#dfe3e5`             | `#161c24`             |
| Panneaux             | `#f7f8f8` à `#cdd3d7` | `#2b3541` à `#1b232d` |
| Texte                | `#2b353d`             | `#e2e8ed`             |
| Accent unique : cyan | `#34beed`             | `#45c8f5`             |
| Cyan pour écrire     | `#06506f`             | `#86ddfb`             |

- Le cyan dit « ceci répond ». Il ne sert pas de décor.
- **Zen Maru Gothic** dans le menu, la barre, les paramètres, le contact et les pages légales. L'heure est en segments.
- Pas de frange rouge et bleue, ni sur les cases ni sur les cadres. Le logo non plus.
- Pas de pastel, pas de blanc pur en grande surface.

## Illustrations

- Dessinées en code (SVG, `video/src`), jamais prises ailleurs, jamais d'élément de Nintendo, aucune image générée.
- Formes pleines sans contour, trois tons par matière, lumière d'un seul côté, puis **repeintes au pinceau** par `video/peintre.py` : la touche suit la forme. Dosage 0,62, un peu plus pour les scènes sombres ou en aplats (`FILM_DOSES`), pour que toutes les miniatures montrent la même peinture ; 0,3 pour le plastique et le verre d'Aero. Les miniatures de Ce site et de Compétences restent comme elles sont.
- Mains, pieds et bases des maisons complets. Rien de coupé, rien qui flotte.
- Un objet précis par projet, qui raconte ce que le projet fait.
- **Le nom de la chaîne n'est pas dans l'image.** C'est un tracé fixe, d'une vraie police, posé par-dessus par le site.
- Sur l'écran de lancement, le nom prend toute la largeur ; la première scène lui laisse la place.
- Les animations bougent des calques séparés, franchement : un bras, un ventilateur, une bulle. Jamais toute l'image, jamais le nom d'une miniature. Le nom d'un lancement, lui, est un logo dont chaque lettre bouge.
- Méthode : capturer, critiquer, corriger, recommencer.

## Mouvement

- Arrivée : écran éteint, « Allumer », ligne du tube, image qui se déplie, musique.
- Une chaîne s'ouvre en grandissant depuis sa case. « Démarrer » plonge, coupe au noir, montre le titre, ouvre la page. Deux secondes au plus, abrégeables.
- « Animations réduites » : images fixes, ni éclair, ni bulles, ni écran de démarrage ; la rue d'À propos passe d'un lieu à l'autre sans glisser.

## Interdit

- Mii, mascotte copiée, plastique luisant de banque d'images, icônes au trait de bibliothèque.
- Verre flouté : le verre d'Aero est un reflet net, pas un flou.
- Petit texte en capitales ou pastille au-dessus d'un titre. Numéros sur ce qui n'est pas une suite.
- Jauge qui note un niveau. Dans Compétences, un cran allumé est un vrai projet.
- Tiret cadratin dans les textes du site. Chiffres, avis ou promesses inventés.
- Deux curseurs à l'écran. La main traîne et penche comme une télécommande, mais le clic reste au pixel ; dans un champ, le curseur de texte revient.
- Un bouton qui a l'air de marcher et ne fait rien. Une chaîne pas prête affiche « Bientôt », éteint.
- Éclair blanc pendant une transition, allumage compris : l'image naît sombre et monte en lumière.
- Un décor qui s'arrête avant le bas de la page, une bande de couleur entre deux sections.
- Un `filter` ou une variable CSS animés à chaque image.
