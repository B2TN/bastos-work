# Décisions

Choix faits sans attendre de validation. Chacun peut être changé.

## À vérifier par Emmanuel

- **Maquettes absentes.** Les trois images de référence n'ont été trouvées ni à la première version, ni à la deuxième. L'interface suit leur description écrite : grille 4×3, barre argentée à courbe bleu clair, bouton rond Bastos à gauche, enveloppe avec badge à droite, horloge au centre.
- **Mentions légales incomplètes.** Statut, SIRET, adresse et téléphone manquent dans `src/config/site.ts`. La page dit qu'ils seront publiés. Ils sont obligatoires pour une activité professionnelle.
- **Projets du BUT informatique.** Trois projets sur l'étagère du Lab, avec les textes de `src/data/lab.ts`. Aidan Supama est nommé avec l'accord d'Emmanuel ; aucun enseignant ne l'est, aucun code privé n'est publié.

## Contenus

- **Studoo** suit sa page RGPD, https://studoo.bastos.work/rgpd (décision du 24/12/2026). Il tourne sur un serveur Contabo, dans l'Union européenne. LiteLLM y répartit les demandes entre des IA gratuites : Groq pour le texte et la transcription, puis Cloudflare Workers AI et OpenRouter en secours pour le texte. Les voix sont générées sur le serveur avec Pocket TTS. Gemini ne sert qu'avec la clé personnelle d'un élève. **Avant le 24/12/2026** : Vercel et Microsoft Azure, d'après le README du projet. Le lien ouvre `studoo.bastos.work` depuis le 24/12/2026 ; avant, `studoo-app.vercel.app`, qui répond encore. `studoo.vercel.app`, affiché sur GitHub, renvoie une erreur 404.
- **Neuf chaînes.** « Ce site », « Compétences » et « À propos » sont à part dans `src/data/channels.ts` (`pinned`) : elles restent en dernier, dans cet ordre, quel que soit le nombre de projets. « Code ouvert » est retirée ; les liens GitHub restent sur chaque page détaillée et dans « Contact ».
- **IA Agent et Gunbam Evolution : « Bientôt ».** Le bouton est éteint et ne mène nulle part. Leurs pages détaillées et les images tirées des films ont été retirées ; les anciennes adresses renvoient à la chaîne.
- **Installer sans passer par GitHub.** Les boutons de la page pointent vers `/installer/…`, sur ce site, qui renvoie vers le fichier de la dernière version publiée. Une nouvelle version est donc servie sans rien changer ici. `bastos.work/tv` est l'adresse courte à taper sur une télé.
- **Aero IPTV.** Toutes les captures du dépôt sont montrées, affiches de films et de séries comprises : décision d'Emmanuel. Les sept de la version 0.3.0 passent aussi à la télé du salon ; celles de la 0.2.0 sont rangées à part.
- **Informations manquantes.** Rien de provisoire n'est visible : la ligne disparaît, et les textes légaux renvoient au formulaire tant qu'aucun e-mail public n'est donné. Un test le vérifie sur toutes les pages.
- **Olympus Overlay** précise qu'il n'est pas affilié à Riot Games.

## Technique

- **Remotion et GSAP pour les films, animations natives sur le site.** Miniatures et films sont écrits en React dans `video/`, avec les courbes de GSAP, puis rendus en WebM et MP4. Rien n'en est envoyé au visiteur. Le zoom d'ouverture utilise les animations du navigateur : la bibliothèque Motion a été retirée.
- **Vidéos en gamme de couleurs « télé » (BT.709, 16-235).** En gamme pleine, le décodeur matériel de Chrome sous Windows abandonnait le WebM après une image : miniatures figées et écrans de lancement vides, alors que les tests, sans carte graphique, passaient. `render.mjs` force la gamme, un test la vérifie, et le site passe au MP4 si le WebM échoue.
- **Vidéos plutôt que dessins animés en direct.** Une boucle de 5 s ne coûte presque rien à l'affichage, et un film n'est chargé qu'à l'ouverture de sa chaîne. Quinze images par seconde, le rythme d'un dessin animé.
- **Dessins par calques, puis touche de peinture.** Chaque objet est un calque qui bouge seul ; l'image est ensuite repeinte par `video/peintre.py`, plus légèrement que la première fois, avec des coups de pinceau attachés aux formes pour que rien ne fourmille. Le nom de la chaîne n'est jamais peint. Une boucle pèse au plus 165 Ko, un film 960 Ko. Aucune image générée par une IA, aucun service extérieur.
- **L'adresse des films porte l'empreinte de leur contenu** (`?v=…`, calculée à la compilation). Sans elle, Cloudflare et les navigateurs servaient les anciens films jusqu'à huit jours après une mise à jour.
- **Phrases et noms hors de la vidéo.** Les phrases sont du HTML synchronisé, lisible par un lecteur d'écran. Sur une miniature, le nom est un SVG tracé depuis une vraie police : net et immobile. Au lancement et au démarrage, c'est un logo de jeu : des lettres peintes une à une (`npm run titres`) que `src/components/Logo.tsx` anime séparément. Le titre de la page le répète en texte.
- **Deux films par chaîne** : 16/9, et 9/16 (`-haut`) recomposé pour un écran tenu droit. Recadrer le premier coupait les sujets ; le mettre entier laissait deux bandes.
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
- **Musique active dès la première visite, volume 50.** Le bouton « Allumer » est le geste que les navigateurs exigent avant tout son. Sur un lien direct vers une chaîne, elle part au premier clic, toucher ou appui de touche. Un fichier silencieux (`silence.wav`) sert à savoir si le son est permis : ouvrir le moteur audio pour rien figeait un téléphone lent. Seuls les réglages changés par le visiteur sont enregistrés.
- **Cases vides** : un logement creusé, gris, marqué du petit b « Bonjour » en creux. Sur téléphone, une seule est gardée, pour finir la dernière ligne.
- **Horloge écrite avant le premier affichage** par un court script placé juste après elle, autorisé par son empreinte dans la CSP. C'était aussi la cause de la lenteur mobile : l'horloge, plus grand élément de l'écran, attendait tout le JavaScript. Les noms de jours et de mois sont écrits dans le code : le premier appel à `Intl` bloquait un téléphone lent.
- **Miniatures mises en route une seconde après l'activation de la page**, seulement si elles sont à l'écran. Elles s'arrêtent hors écran, derrière une chaîne ouverte, dans un onglet caché et si les animations sont réduites ; l'image d'attente reste alors affichée.
- **L'heure et la date tiennent sous le trait bleu**, quelle que soit la taille d'écran.
- **Rien en haut du menu.** Le titre principal existe toujours dans la page, pour les moteurs de recherche et les lecteurs d'écran.
- **Nom des chaînes dans l'image seulement.** Rien ne s'affiche au survol. Le même nom, en texte, reste lu par les lecteurs d'écran. Au doigt, un seul appui ouvre.
- **Zapping depuis un lancement** : flèches sur les côtés, flèches du clavier, glissement du doigt. L'adresse est remplacée, pas empilée : « Menu » ramène au menu du premier coup. La liste tourne en rond.
- **Une case ne grandit pas.** À la souris comme au clavier, c'est l'image qui avance dans son cadre. Elle ne recouvre jamais ses voisines.
- **Flèches toujours présentes**, serties d'argent ; bleues quand il y a une page de ce côté, grises sinon. `NEXT_PUBLIC_DEMO_PAGES=1` ajoute une deuxième page pour les essayer.
- **Chaque chaîne est un jeu.** Ouvrir montre son film, avec « Menu » et « Démarrer ». « Démarrer » plonge dans l'image, coupe au noir, allume le tube sur le titre, puis ouvre la page, où un bouton Home ramène au menu. Tout se règle par chaîne avec `start` ; Studoo s'ouvre directement.
- **Même vague en bas de tous les écrans.** La zone qui défile s'arrête au-dessus : rien ne passe dessous. Paramètres et Contact tiennent sur un écran d'ordinateur, sans défiler.
- **La main suit comme une télécommande à pointeur** : ressort, léger retard, inclinaison selon la vitesse, petit rebond (`HandCursor.tsx`). C'est toujours le vrai pointeur qui clique, et la main le rejoint d'un coup à l'appui. Avant le premier mouvement, `cursor: url(…)` montre la même main ; ensuite une seule est visible. Sans retard ni inclinaison avec les animations réduites, absente au doigt.
- **Télévision éteinte à l'arrivée**, sur le menu seulement et une fois par onglet. L'écran noir est posé par le script de démarrage : sans JavaScript, pour un moteur de recherche ou sur le lien direct d'une chaîne, il n'existe pas. Il se coupe dans les paramètres.
- **Le nom est bastos.work** partout, sauf sur le bouton rond du bas à gauche, « Bastos ».
- **Pages lancées en plein écran** : la barre du bas s'y réduit à sa languette de gauche, qui porte le bouton Home.
- **À propos se parcourt en tirant le promeneur.** C'est aussi un curseur au clavier (flèches, Début, Fin). Une flèche de chaque côté du personnage et la molette font pareil. Sans JavaScript, les quatre panneaux se lisent l'un sous l'autre.
- **Ouverture : un vrai zoom.** L'image que la case montre à cet instant grandit jusqu'à la place exacte du film, puis le film apparaît dessus. Pas de blanc : on passe par un écran de télé éteint.
- **Direction artistique** : voir [DESIGN.md](DESIGN.md). Un cadre commun, la console, et un univers par page lancée. Les onze familles de polices des univers ne sont pas préchargées : une page n'en télécharge que deux.
- **Outils d'audit.** Impeccable pour détecter, antislop comme seule porte de sortie. Taste n'a servi que par ses règles écrites : ses scripts, trop volumineux pour être relus, n'ont pas été lancés.
- **Logo.** « Bonjour », choisi par Emmanuel le 23 décembre 2026 : un petit personnage qui salue et forme un b, orange `#e4570f`. Icône d'onglet, cases vides, écran de démarrage, capot de la console.
- **Effet télévision** : lignes de balayage, grain, bords sombres, verre légèrement bombé et bande qui descend, sur tout l'écran. Quatre dosages dans les paramètres, « Léger » au départ, voulu nettement visible. Rouge et bleu seulement en filet sur les deux côtés de l'écran, jamais autour des chaînes ni du logo. Tout ce qui ne bouge pas tient dans un seul calque : six calques plein écran faisaient chuter la fluidité. Sur téléphone et avec les animations réduites, rien n'y bouge.
- **Une seule boucle d'images** (`src/lib/frame.ts`) pour la main, les décors en relief et le promeneur. Chacun écrit `transform` sur ses propres calques. Une variable CSS posée sur la page obligeait le navigateur à tout recalculer à chaque image.
- **Ce qui ne se voit pas s'arrête** : décors hors écran, onglet caché, menu derrière une page.
- **Une seule main.** Dès que la main dessinée est prête, le pointeur du système est masqué partout, `::before` et `::after` compris : écrits dans `:is()`, ils étaient ignorés et la main native doublait l'autre sur les films et les cases vides. Les barres de défilement sont dessinées par le site, car Chrome impose sa flèche sur celles du système ; la main suit la barre que l'on tire. Le glisser-déposer des liens et images est bloqué. Limite : juste après un chargement complet, le navigateur garde son pointeur jusqu'au premier mouvement.
- **Musique** : trente-deux mesures originales à 76 à la minute, soit 101 secondes avant de revenir au début. Nappes, lames douces et clochettes, avec beaucoup d'air. Tout est synthétisé, sans fichier audio.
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
- **Le serveur de tâches de Studoo** (podcasts, vidéos) est sur le serveur Contabo depuis le 24/12/2026. Avant, il restait sur Azure : il télécharge 3 à 7 Go de modèles et semblait trop lourd pour ce serveur.
- **Sauvegardes** : restic, chiffrées, vers un stockage S3 extérieur à Contabo.

## Limites connues

- Les fichiers de `server/` n'ont pas été exécutés : Docker n'est pas installé sur ce PC. Seule leur syntaxe a été contrôlée (scripts et YAML).
- L'envoi réel d'un e-mail a été confirmé par Emmanuel, avec Brevo. Les tests automatiques, eux, simulent Brevo et Resend.
- Les tests automatiques ne remplacent pas un essai avec un lecteur d'écran ni une relecture juridique.
