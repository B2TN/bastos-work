# Décisions

Choix faits sans attendre de validation. Chacun peut être changé.

## À vérifier par Emmanuel

- **Maquettes absentes.** Les trois images de référence n'ont été trouvées ni à la première version, ni à la deuxième. L'interface suit leur description écrite : grille 4×3, barre argentée à courbe bleu clair, bouton rond Bastos à gauche, enveloppe avec badge à droite, horloge au centre.
- **Mentions légales incomplètes.** Statut, SIRET, adresse et téléphone manquent dans `src/config/site.ts`. La page dit qu'ils seront publiés. Ils sont obligatoires pour une activité professionnelle.
- **Projets du BUT informatique.** La chaîne Lab leur réserve une étagère, vide pour l'instant : aucun n'était décrit dans les documents fournis, et rien n'a été inventé. Ils s'ajoutent dans `src/data/lab.ts`.

## Contenus

- **Studoo** suit le README du projet : Microsoft Azure, et Gemini seulement avec la clé personnelle d'un élève. Le lien ouvre `studoo-app.vercel.app` ; `studoo.vercel.app`, affiché sur GitHub, renvoie une erreur 404.
- **Neuf chaînes.** « Ce site », « Compétences » et « À propos » sont à part dans `src/data/channels.ts` (`pinned`) : elles restent en dernier, dans cet ordre, quel que soit le nombre de projets. « Code ouvert » est retirée ; les liens GitHub restent sur chaque page détaillée et dans « Contact ».
- **IA Agent et Gunbam Evolution : « Bientôt ».** Le bouton est éteint et ne mène nulle part. Leurs pages détaillées et les images tirées des films ont été retirées ; les anciennes adresses renvoient à la chaîne.
- **Installer sans passer par GitHub.** Les boutons de la page pointent vers `/installer/…`, sur ce site, qui renvoie vers le fichier de la dernière version publiée. Une nouvelle version est donc servie sans rien changer ici. `bastos.work/tv` est l'adresse courte à taper sur une télé.
- **Aero IPTV.** Les captures montrant des affiches, un visage d'acteur ou des logos de chaînes restent écartées. Celle du lecteur affichait le titre d'un film : seule sa barre de commandes est montrée, et la légende dit qu'elle est recadrée.
- **Informations manquantes.** Rien de provisoire n'est visible : la ligne disparaît, et les textes légaux renvoient au formulaire tant qu'aucun e-mail public n'est donné. Un test le vérifie sur toutes les pages.
- **Olympus Overlay** précise qu'il n'est pas affilié à Riot Games.

## Technique

- **Remotion et GSAP pour les films, animations natives sur le site.** Miniatures et films sont écrits en React dans `video/`, avec les courbes de GSAP, puis rendus en WebM et MP4. Rien n'en est envoyé au visiteur. Le zoom d'ouverture utilise les animations du navigateur : la bibliothèque Motion a été retirée.
- **Vidéos en gamme de couleurs « télé » (BT.709, 16-235).** En gamme pleine, le décodeur matériel de Chrome sous Windows abandonnait le WebM après une image : miniatures figées et écrans de lancement vides, alors que les tests, sans carte graphique, passaient. `render.mjs` force la gamme, un test la vérifie, et le site passe au MP4 si le WebM échoue.
- **Vidéos plutôt que dessins animés en direct.** Une boucle de 5 s ne coûte presque rien à l'affichage, et un film n'est chargé qu'à l'ouverture de sa chaîne. Quinze images par seconde : c'est le rythme d'un dessin animé peint, et cela laisse du poids à la matière.
- **Films repeints image par image.** `video/peintre.py` pose de vrais coups de brosse, du plus large au plus fin, dans le sens des formes. Seules les zones qui bougent sont repeintes, sinon toute la toile fourmille. Aucune image générée par une IA, aucun service extérieur : tout tourne sur le PC.
- **L'adresse des films porte l'empreinte de leur contenu** (`?v=…`, calculée à la compilation). Sans elle, Cloudflare et les navigateurs servaient les anciens films jusqu'à huit jours après une mise à jour.
- **Phrases des films en HTML**, synchronisées avec la vidéo : nettes, traduites, lisibles par un lecteur d'écran. Le nom de la chaîne, lui, est peint en grand dans l'image ; quatre chaînes ont donc un film par langue.
- **Remotion** est gratuit pour une personne seule ou une petite entreprise ; au-delà, il faut une licence.
- **Menu toujours présent.** Une chaîne s'affiche par-dessus le menu au lieu de le remplacer : la position et le focus sont donc retrouvés au retour. Chaque chaîne garde sa vraie page, son adresse et son image de partage.
- **`npm start` passe par Wrangler**, pour servir aussi les en-têtes et la fonction de contact, comme en ligne.
- **E-mail par API HTTP, pas SMTP.** Brevo par défaut (société française), Resend possible.
- **Cloudflare Pages**, comme demandé. Cloudflare oriente désormais les nouveaux projets vers Workers ; Pages reste disponible. Une migration ne toucherait que `wrangler.toml` et la fonction de contact.
- **CSP stricte.** Chaque page porte l'empreinte de ses propres scripts, ce qui bloque tout script injecté. L'en-tête général est plus large, car il ne peut pas varier selon la page.
- **TypeScript 6 et ESLint 9.** Les versions suivantes ne sont pas encore acceptées par la configuration ESLint de Next.js.
- **Formulaire.** Cinq messages par heure et par visiteur. L'adresse IP n'est jamais enregistrée : seule une empreinte à clé est gardée une heure.

## Interface

- Thème clair par défaut ; « Nuit » et « Système » dans les paramètres.
- **Musique active dès la première visite, volume 100.** Le site essaie de la lancer une seconde après l'arrivée. La plupart des navigateurs l'interdisent sans geste : elle part alors au premier clic, toucher ou appui de touche. Un fichier silencieux (`silence.wav`) sert à savoir si le son est permis : ouvrir le moteur audio pour rien figeait un téléphone lent. Seuls les réglages changés par le visiteur sont enregistrés ; ceux qui avaient encore « musique coupée, volume 35 » reçoivent les nouveaux réglages. Tout est synthétisé, sans fichier audio.
- **Cases vides** : un logement creusé, gris, marqué d'un B en relief. Sur téléphone, une seule est gardée, pour finir la dernière ligne.
- **Horloge écrite avant le premier affichage** par un court script placé juste après elle, autorisé par son empreinte dans la CSP. C'était aussi la cause de la lenteur mobile : l'horloge, plus grand élément de l'écran, attendait tout le JavaScript. Les noms de jours et de mois sont écrits dans le code : le premier appel à `Intl` bloquait un téléphone lent.
- **Miniatures mises en route une seconde après l'activation de la page**, seulement si elles sont à l'écran. Elles s'arrêtent hors écran, derrière une chaîne ouverte, dans un onglet caché et si les animations sont réduites ; l'image d'attente reste alors affichée.
- **L'heure et la date tiennent sous le trait bleu**, quelle que soit la taille d'écran.
- **Rien en haut du menu.** Le titre principal existe toujours dans la page, pour les moteurs de recherche et les lecteurs d'écran.
- **Nom des chaînes au survol ou au focus.** Au doigt, le premier appui montre le nom et le deuxième ouvre.
- **Flèches toujours présentes**, serties d'argent ; bleues quand il y a une page de ce côté, grises sinon. `NEXT_PUBLIC_DEMO_PAGES=1` ajoute une deuxième page pour les essayer.
- **Chaque chaîne est un jeu.** Ouvrir montre son film, avec « Menu » et « Démarrer ». « Démarrer » plonge dans l'image, coupe au noir, allume le tube sur le titre, puis ouvre la page, où un bouton Home ramène au menu. Tout se règle par chaîne avec `start` ; Studoo s'ouvre directement.
- **Même vague en bas de tous les écrans.** La zone qui défile s'arrête au-dessus : rien ne passe dessous. Paramètres et Contact tiennent sur un écran d'ordinateur, sans défiler.
- **La main est le curseur du système.** L'ancienne main était dessinée par la page, et la flèche de Windows revenait à côté. C'est maintenant une image donnée au navigateur (`cursor: url(…)`) : une seule main, sans retard, partout. Près des bords, Chrome refuse les grands curseurs : une main plus petite prend le relais.
- **Ouverture : un vrai zoom.** L'image que la case montre à cet instant grandit jusqu'à la place exacte du film, puis le film apparaît dessus. Pas de blanc : on passe par un écran de télé éteint.
- **Direction artistique** : voir [DESIGN.md](DESIGN.md). Les dessins vectoriels à grain ont été remplacés par des toiles peintes, et le robot d'IA Agent par une trieuse et une main humaine.
- **Outils d'audit.** Impeccable pour détecter, antislop comme seule porte de sortie. Taste n'a servi que par ses règles écrites : ses scripts, trop volumineux pour être relus, n'ont pas été lancés.
- **Logo.** Un B aux contours dédoublés rouge et cyan, sans carré d'application autour. Sur « À propos », il est posé sur une plaque de constructeur en aluminium brossé.
- **Effet télévision** : lignes de balayage, grille de phosphore, neige, bande qui descend, perte de piste de temps en temps, bavure rouge et bleue, bords sombres et coins arrondis. Quatre dosages dans les paramètres, « Moyen » au départ. Sur téléphone et avec les animations réduites, il reste fixe. Les tests d'accessibilité mesurent les contrastes effet éteint, car aucun outil ne sait les mesurer à travers un calque.
- **Musique** : huit mesures originales, piano électrique, basse et balai. L'ancienne nappe partait bien au premier geste, mais trop faible pour être entendue. Le témoin à côté du bouton Bastos bouge quand elle joue, et sert à la couper.
- **Échap** ferme la page depuis une case, un choix ou le volume. Dans un champ de texte, il quitte d'abord la saisie.
- Sur connexion lente, un reflet parcourt la case cliquée en attendant la page.
- Aucun bandeau de cookies tant qu'aucun traceur n'est déclaré dans `src/data/trackers.ts`.

## Mise en ligne

- **Cloudflare Pages, relié à GitHub.** Site statique plus une fonction : Pages suffit, gratuitement. Chaque envoi sur `main` publie le site.
- **Dépôt public**, car la chaîne « Ce site » renvoie vers son code. Les commits utilisent l'adresse anonyme de GitHub.
- **`www` redirige vers `bastos.work`** en 301, pour une seule adresse dans les moteurs de recherche.

## Serveur

- **Un seul port d'entrée** : Caddy. Base de données et Ollama ne publient aucun port.
- **Ollama désactivé par défaut.** Modèle conseillé : `llama3.2:3b`. Qwen 2.5 3B est écarté, sa licence interdisant l'usage commercial.
- **Le serveur de tâches de Studoo** (podcasts, vidéos) reste sur Azure : il télécharge 3 à 7 Go de modèles et pèserait trop lourd ici.
- **Sauvegardes** : restic, chiffrées, vers un stockage S3 extérieur à Contabo.

## Limites connues

- Les fichiers de `server/` n'ont pas été exécutés : Docker n'est pas installé sur ce PC. Seule leur syntaxe a été contrôlée (scripts et YAML).
- L'envoi réel d'un e-mail a été confirmé par Emmanuel, avec Brevo. Les tests automatiques, eux, simulent Brevo et Resend.
- Les tests automatiques ne remplacent pas un essai avec un lecteur d'écran ni une relecture juridique.
