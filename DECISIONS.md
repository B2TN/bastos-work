# Décisions

Choix faits sans attendre de validation. Chacun peut être changé.

## À vérifier par Emmanuel

- **Maquettes absentes.** Les trois images de référence n'ont été trouvées ni à la première version, ni à la deuxième. L'interface suit leur description écrite : grille 4×3, barre argentée à courbe bleu clair, bouton rond Bastos à gauche, enveloppe avec badge à droite, horloge au centre.
- **Mentions légales incomplètes.** Statut, SIRET, adresse et téléphone manquent dans `src/config/site.ts`. La page dit qu'ils seront publiés. Ils sont obligatoires pour une activité professionnelle.
- **Gunbam Evolution.** Présenté comme un projet en cours de refonte, sans date ni lien. Le bouton « Démarrer » s'activera quand `gunbamUrl` sera rempli.

## Contenus

- **Studoo** suit le README du projet : Microsoft Azure, et Gemini seulement avec la clé personnelle d'un élève. « Démarrer » ouvre `studoo-app.vercel.app` ; `studoo.vercel.app`, affiché sur GitHub, renvoie une erreur 404.
- **Deux chaînes ajoutées**, « Ce site » et « Code ouvert ». Il ne reste que deux cases « Bientôt », et chaque case remplie dit quelque chose de vrai.
- **Illustrations originales** pour IA Agent et Gunbam Evolution, faute de captures. Leur légende précise « illustration ».
- **Aero IPTV.** Les captures montrant des affiches, un visage d'acteur ou des logos de chaînes restent écartées. Celle du lecteur est retirée aussi : presque noire, elle affichait le titre d'un film. Un dessin neutre la remplace.
- **Informations manquantes.** Rien de provisoire n'est visible : la ligne disparaît, et les textes légaux renvoient au formulaire tant qu'aucun e-mail public n'est donné. Un test le vérifie sur toutes les pages.
- **Olympus Overlay** précise qu'il n'est pas affilié à Riot Games.

## Technique

- **Motion plutôt que GSAP.** La petite version (`motion/mini`) suffit pour ouvrir et fermer les chaînes, et le curseur utilise ses ressorts. Le curseur n'est chargé que s'il sert.
- **Menu toujours présent.** Une chaîne s'affiche par-dessus le menu au lieu de le remplacer : la position et le focus sont donc retrouvés au retour. Chaque chaîne garde sa vraie page, son adresse et son image de partage.
- **`npm start` passe par Wrangler**, pour servir aussi les en-têtes et la fonction de contact, comme en ligne.
- **E-mail par API HTTP, pas SMTP.** Brevo par défaut (société française), Resend possible.
- **Cloudflare Pages**, comme demandé. Cloudflare oriente désormais les nouveaux projets vers Workers ; Pages reste disponible. Une migration ne toucherait que `wrangler.toml` et la fonction de contact.
- **CSP stricte.** Chaque page porte l'empreinte de ses propres scripts, ce qui bloque tout script injecté. L'en-tête général est plus large, car il ne peut pas varier selon la page.
- **TypeScript 6 et ESLint 9.** Les versions suivantes ne sont pas encore acceptées par la configuration ESLint de Next.js.
- **Formulaire.** Cinq messages par heure et par visiteur. L'adresse IP n'est jamais enregistrée : seule une empreinte à clé est gardée une heure.

## Interface

- Thème clair par défaut ; « Nuit » et « Système » dans les paramètres.
- Sons actifs dès le premier geste, à volume modéré ; musique coupée par défaut. Tout est synthétisé, sans fichier audio.
- Les cases « Bientôt » ne sont pas cliquables, car elles ne mènent nulle part. Ondes gravées, reflet lent ; immobiles si les animations sont réduites.
- **Horloge écrite avant le premier affichage** par un court script placé juste après elle, autorisé par son empreinte dans la CSP. C'était aussi la cause de la lenteur mobile : l'horloge, plus grand élément de l'écran, attendait tout le JavaScript. Les noms de jours et de mois sont écrits dans le code : le premier appel à `Intl` bloquait un téléphone lent.
- **Dessins animés mis en route une seconde après l'activation de la page**, et seulement dans les cases visibles (`content-visibility`). Ils causaient plus de la moitié du blocage au démarrage sur mobile.
- **L'heure et la date tiennent sous le trait bleu**, quelle que soit la taille d'écran.
- **Cartouche en haut du menu** avec le nom. C'est aussi le titre principal de la page.
- **Bandeau des fiches à 40 % de la hauteur.** Le dessin est montré entier à droite et son fond se prolonge sur la largeur ; chaque projet règle son cadrage (`hero`). La carte de titre s'aligne sur le texte, et la description passe dans la page.
- **Barre du bas des fiches translucide**, posée sur le contenu : la page garde la place correspondante en bas, et le focus ne passe jamais dessous.
- **Curseur main réduit d'un tiers.** Le point de clic est juste devant l'index, qui ne cache plus la cible.
- **Pas de zoom du menu derrière la chaîne qui s'ouvre.** Essayé, puis retiré : il figeait la première ouverture plus d'une demi-seconde. La chaîne grandit toujours depuis sa case.
- **Échap** ferme la page depuis une case, un choix ou le volume. Dans un champ de texte, il quitte d'abord la saisie.
- Volume de départ à 35 sur 100, musique coupée.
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
- L'envoi réel d'un e-mail n'a pas été essayé, faute de clé. Les tests simulent Brevo et Resend.
- Les tests automatiques ne remplacent pas un essai avec un lecteur d'écran ni une relecture juridique.
