# Direction artistique

Design Read : le portfolio d'un étudiant développeur, pour des recruteurs et des curieux, joué comme le menu d'une console de salon de 2006 branchée sur un vieux téléviseur, filmé par une cassette VHS.
Réglages : **ENERGY 3, RHYTHM 2, MOTION 3**.

Ce fichier tranche. Quand un outil ou une recommandation générale le contredit, c'est lui qui gagne.

## L'idée

Trois couches, toujours les mêmes, de la plus profonde à la plus proche :

1. **Des peintures.** Chaque projet est une petite toile animée, peinte au pinceau, avec son nom peint dedans.
2. **La console.** Du plastique gris argenté, des cadres de métal, un trait cyan. Elle ne fait que tenir les toiles.
3. **Le téléviseur.** Lignes, franges rouges et bleues, neige, coins noirs. Il est par-dessus tout.

Le motif d'identité est la **frange rouge et cyan** : un contour qui se dédouble comme une image mal calée. Elle est sur le B du logo, sur les titres, sur le bord du tube.

## Couleurs

| Rôle                 | Clair                 | Nuit                  |
| -------------------- | --------------------- | --------------------- |
| Fond de la console   | `#dfe3e5`             | `#161c24`             |
| Panneaux             | `#f7f8f8` à `#cdd3d7` | `#2b3541` à `#1b232d` |
| Texte                | `#2b353d`             | `#e2e8ed`             |
| Accent unique : cyan | `#34beed`             | `#45c8f5`             |
| Cyan pour écrire     | `#06506f`             | `#86ddfb`             |

- Le cyan dit « ceci répond » : trait de la barre, contour d'une case choisie, boutons. Il ne sert pas de décor.
- Les couleurs vives vivent dans les toiles : rouge brique, vert canard, violet, bleu nuit, orange. Trois couleurs franches par chaîne, déclarées dans `video/bandes.py`.
- Pas de pastel, pas de blanc pur en grande surface, pas de brun ni de mauve grisâtre.

## Typographie

- **Zen Maru Gothic** partout dans la console : une gothique japonaise ronde, de la famille d'esprit des consoles de l'époque. Graisses 500 et 700.
- L'heure est dessinée en segments, comme un magnétoscope.
- Chaque chaîne a sa propre lettre peinte, seulement dans son image.
- Pas de police à chasse fixe pour « faire technique », pas de capitales espacées au-dessus des titres.

## Matières

- **Plastique** : dégradé vertical très court, reflet cassé net à mi-hauteur.
- **Métal** : reflet en biais, plusieurs bandes. Réservé aux cadres et à la plaque de constructeur.
- **Peinture** : coups de brosse, léger relief, trait de crayon gras irrégulier. Faite par `video/peintre.py` sur chaque image.
- **Ombres** : courtes et dures sous les objets posés. Une ombre dit que l'élément est posé ou se presse, jamais autre chose.
- **Tube** : réglable (éteint, faible, moyen, fort), à « Moyen » à la première visite. Au réglage moyen, il doit se voir d'un coup d'œil.

## Formes

Cases et panneaux à coins ronds de taille moyenne ; boutons de la barre en gélule ; Home, Bastos et courrier en dôme ; plaque de constructeur presque carrée. Quatre formes, quatre rôles.

## Mouvement

- Les neuf miniatures bougent vraiment : le sujet se déplace ou se transforme, pas seulement la lumière.
- Une chaîne s'ouvre en grandissant depuis sa case.
- « Démarrer » plonge dans l'image, coupe au noir, allume le tube sur le titre, puis ouvre la page. Deux secondes au plus, et un clic ou une touche passe la séquence.
- Avec « Animations réduites » : images fixes, aucun écran de démarrage, aucune perte de piste.

## Illustrations

- Un objet précis par projet, qui raconte ce que le projet fait. Une trieuse à courrier et une main qui tamponne pour IA Agent, un carnet pour Studoo.
- Jamais de fichier pris ailleurs, jamais d'élément de Nintendo.
- Toute image passe par le même peintre. Une image plate ou brillante détonne et doit être refaite.
- Méthode : capturer, critiquer, corriger, recommencer.

## Interdit

- Mascotte mignonne, robot souriant, forme en bonbon, plastique luisant de banque d'images.
- Étincelles, orbes, icônes au trait de bibliothèque, dégradé violet et bleu par défaut.
- Verre flouté sur les panneaux, halo coloré sur tout.
- Petit texte en capitales au-dessus d'un titre, pastille au-dessus d'un titre, numéros sur ce qui n'est pas une suite d'étapes.
- Tiret cadratin dans les textes du site. Chiffres, avis ou promesses inventés.
- Deux curseurs à l'écran. La main est le curseur du système, dessinée dans un PNG.
- Un bouton qui a l'air de marcher et ne fait rien. Une chaîne pas prête affiche « Bientôt », éteint.
- Éclair blanc pendant une transition.
