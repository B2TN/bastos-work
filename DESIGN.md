# Direction artistique

Design Read : le portfolio d'un étudiant développeur, pour des recruteurs et des curieux, joué comme le menu d'une console de salon de 2006 branchée sur un vieux téléviseur.
Réglages : **ENERGY 3, RHYTHM 2, MOTION 3**.

Ce fichier tranche. Quand un outil ou une recommandation générale le contredit, c'est lui qui gagne. Les choix d'Emmanuel passent avant lui.

## L'idée

1. **La console** ne change jamais : plastique gris argenté, cadres de métal, trait cyan, barre du bas, bouton Home, main.
2. **Les jeux** changent tous. Derrière « Démarrer », chaque page a sa palette, sa typographie, ses matières et son décor. Passer du menu à une page doit donner l'impression de lancer un autre jeu, pas de changer d'onglet.
3. **Le téléviseur** est par-dessus tout : lignes, neige, coins noirs. Fort sur les illustrations, léger sur le texte.

## Les univers

| Page        | Lieu                                  | Titres / texte                | Fond                    | Ce qui bouge                       |
| ----------- | ------------------------------------- | ----------------------------- | ----------------------- | ---------------------------------- |
| Aero IPTV   | Prairie, eau et verre des années 2000 | Istok Web                     | ciel `#0f6cc9`          | bulles, télé qui change de chaîne  |
| Olympus     | Arène de marbre noir, la nuit         | Cinzel / Alegreya Sans        | `#0a0a1e`, or `#f0c05a` | éclairs espacés                    |
| Lab         | Atelier de bois, étagère, liège       | Caveat Brush / Bitter         | bois `#7a4728`          | objets que l'on ouvre              |
| Ce site     | Console ouverte sur un plan bleu      | IBM Plex Mono / IBM Plex Sans | `#0c394e`               | rien : c'est une planche technique |
| Compétences | Sélection du personnage               | Jersey 15 / Barlow            | violet nuit `#33257a`   | personnage qui respire, insigne    |
| À propos    | Village éclairé, la nuit              | Berkshire Swash / Alegreya    | nuit `#1d2a68`          | la rue, qui suit le défilement     |

- Rien n'est partagé entre deux univers, sauf la structure des blocs communs (installation, captures) et la barre du bas.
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
- Pas de frange rouge et bleue, ni sur les cases ni sur les cadres. Le logo actuel garde la sienne tant qu'il n'est pas remplacé.
- Pas de pastel, pas de blanc pur en grande surface.

## Illustrations

- Dessinées en code (SVG, `video/src`), jamais prises ailleurs, jamais d'élément de Nintendo, aucune image générée.
- Formes pleines sans contour, trois tons par matière, lumière d'un seul côté, grain posé **objet par objet** sur le bord dans l'ombre.
- Un objet précis par projet, qui raconte ce que le projet fait.
- **Le nom de la chaîne n'est pas dans l'image.** C'est un tracé fixe, d'une vraie police, posé par-dessus par le site.
- Les animations bougent des calques séparés : un bras, un ventilateur, une bulle. Jamais toute l'image, jamais le titre.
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
- Deux curseurs à l'écran. La main est le curseur du système.
- Un bouton qui a l'air de marcher et ne fait rien. Une chaîne pas prête affiche « Bientôt », éteint.
- Éclair blanc pendant une transition. Seule exception : l'allumage, supprimé avec les animations réduites.
