# Décisions

Choix faits sans attendre de validation. Chacun peut être changé.

## À vérifier par Emmanuel

- **Maquettes absentes.** Les trois images de référence n'ont été trouvées ni à la première version, ni à la deuxième. L'interface suit leur description écrite : grille 4×3, barre argentée à courbe bleu clair, bouton rond Bastos à gauche, enveloppe avec badge à droite, horloge au centre.
- **Mentions légales incomplètes.** Statut, SIRET, adresse et téléphone manquent dans `src/config/site.ts`. La page dit qu'ils seront publiés. Ils sont obligatoires pour une activité professionnelle.
- **Gunbam Evolution.** Présenté comme un projet en cours de refonte, sans date ni lien. Le bouton « Jouer sur Roblox » apparaîtra sur sa page détaillée quand `gunbamUrl` sera rempli.

## Contenus

- **Studoo** suit le README du projet : Microsoft Azure, et Gemini seulement avec la clé personnelle d'un élève. Le lien ouvre `studoo-app.vercel.app` ; `studoo.vercel.app`, affiché sur GitHub, renvoie une erreur 404.
- **Neuf chaînes.** « Ce site », « Compétences » et « À propos » sont à part dans `src/data/channels.ts` (`pinned`) : elles restent en dernier, dans cet ordre, quel que soit le nombre de projets. « Code ouvert » est retirée ; les liens GitHub restent sur chaque page détaillée et dans « Contact ».
- **Illustrations originales** pour IA Agent et Gunbam Evolution, faute de captures. Leur légende précise « illustration ».
- **Aero IPTV.** Les captures montrant des affiches, un visage d'acteur ou des logos de chaînes restent écartées. Celle du lecteur est retirée aussi : presque noire, elle affichait le titre d'un film. Un dessin neutre la remplace.
- **Informations manquantes.** Rien de provisoire n'est visible : la ligne disparaît, et les textes légaux renvoient au formulaire tant qu'aucun e-mail public n'est donné. Un test le vérifie sur toutes les pages.
- **Olympus Overlay** précise qu'il n'est pas affilié à Riot Games.

## Technique

- **Motion sur le site, Remotion et GSAP pour les films.** La petite version de Motion (`motion/mini`) ouvre et ferme les chaînes. Miniatures et films sont écrits en React dans `video/`, avec les courbes de GSAP, puis rendus en WebM et MP4. Rien de Remotion ni de GSAP n'est envoyé au visiteur.
- **Vidéos plutôt que dessins animés en direct.** Les anciennes miniatures SVG occupaient plus de la moitié du temps de calcul au démarrage sur mobile. Une boucle de 5 s pèse 40 à 115 Ko et ne coûte presque rien à l'affichage. Un film pèse 230 à 360 Ko en WebM et n'est chargé qu'à l'ouverture de sa chaîne.
- **Phrases des films en HTML**, synchronisées avec la vidéo : nettes, traduites, lisibles par un lecteur d'écran. Un seul film sert donc aux deux langues.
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
- **Cases vides muettes** : un panneau gris clair, sans texte. Sur téléphone, une seule est gardée, pour finir la dernière ligne.
- **Horloge écrite avant le premier affichage** par un court script placé juste après elle, autorisé par son empreinte dans la CSP. C'était aussi la cause de la lenteur mobile : l'horloge, plus grand élément de l'écran, attendait tout le JavaScript. Les noms de jours et de mois sont écrits dans le code : le premier appel à `Intl` bloquait un téléphone lent.
- **Miniatures mises en route une seconde après l'activation de la page**, seulement si elles sont à l'écran. Elles s'arrêtent hors écran, derrière une chaîne ouverte, dans un onglet caché et si les animations sont réduites ; l'image d'attente reste alors affichée.
- **L'heure et la date tiennent sous le trait bleu**, quelle que soit la taille d'écran.
- **Rien en haut du menu.** Le titre principal existe toujours dans la page, pour les moteurs de recherche et les lecteurs d'écran.
- **Nom des chaînes au survol ou au focus.** Au doigt, le premier appui montre le nom et le deuxième ouvre.
- **Flèches toujours présentes**, pâles et inactives quand il n'y a rien de ce côté. `NEXT_PUBLIC_DEMO_PAGES=1` ajoute une deuxième page pour les essayer.
- **Ouvrir une chaîne montre d'abord son film**, avec « Menu » et « Démarrer ». La page détaillée est derrière « Démarrer », à sa propre adresse (`/chaine/…/details`) : c'est la seule qui mène au projet.
- **Même vague en bas de tous les écrans.** Elle est posée sur le contenu : la page garde la place correspondante, et le focus ne passe jamais dessous.
- **Curseur main réduit d'un tiers.** Le point de clic est juste devant l'index, qui ne cache plus la cible.
- **Pas de zoom du menu derrière la chaîne qui s'ouvre.** Essayé, puis retiré : il figeait la première ouverture plus d'une demi-seconde. La chaîne grandit toujours depuis sa case.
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
