# bastos.work

Portfolio de Bastos Dev, présenté comme un menu de console. Site statique Next.js, plus une fonction Cloudflare pour le formulaire de contact.

## Lancer

Il faut Node 22.18 ou plus récent.

```powershell
npm install
npm run dev
```

Le site s'ouvre sur <http://localhost:3000>. Le formulaire ne marche pas dans ce mode : `next dev` ne lance pas les fonctions Cloudflare.

Version finale, identique à la mise en ligne (en-têtes de sécurité et formulaire compris) :

```powershell
Copy-Item .dev.vars.example .dev.vars   # une seule fois : le formulaire accepte les messages sans rien envoyer
npm run build
npm start
```

## Commandes

| Commande                              | Rôle                                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------- |
| `npm test`                            | Tests unitaires, puis navigateur (il faut un `npm run build` à jour)                      |
| `npm run lint`, `typecheck`, `format` | Qualité du code                                                                           |
| `npm run placeholders`                | Liste tout ce qui reste à compléter                                                       |
| `npm run og`                          | Refait les images de partage (site lancé avec `npm start`), puis relancer `npm run build` |

Premier lancement des tests navigateur : `npx playwright install chromium`. Les captures arrivent dans `test-results/captures/`.

Pour voir et tester le bandeau de consentement, absent du site tant qu'il n'y a aucun traceur, et les flèches avec une deuxième page de chaînes :

```powershell
$env:NEXT_PUBLIC_CONSENT_DEMO='1'; $env:NEXT_PUBLIC_DEMO_PAGES='1'; npm run build
Remove-Item Env:NEXT_PUBLIC_CONSENT_DEMO, Env:NEXT_PUBLIC_DEMO_PAGES
Move-Item out out-demo
$env:TEST_OUT='out-demo'; npx playwright test consent.spec; Remove-Item Env:TEST_OUT
npm run build
```

## Compléter les informations

Tout est dans `src/config/site.ts`. Une valeur `null` ne s'affiche pas sur le site : la ligne ou la section est masquée, et les textes renvoient au formulaire de contact. La remplacer suffit à l'afficher. Le domaine se change avec la variable `NEXT_PUBLIC_SITE_URL`.

## Ajouter une chaîne

1. Dans `src/data/channels.ts`, copier un objet de `projects` et changer `slug`, les textes FR et EN, la couleur, puis :
   - `pitch` : les trois phrases du film ;
   - `start` : ce que fait le bouton de droite de l'écran de lancement. `'page'` lance la chaîne comme un jeu, puis ouvre sa page ; `{ href: '…' }` ouvre directement un site ; `'soon'` affiche « Bientôt », éteint ;
   - `install` : les fichiers à installer depuis la page et leur mode d'emploi. Chaque adresse `/installer/…` se déclare aussi dans `public/_redirects`, vers la dernière version publiée ;
   - `access` : ce qu'il faut savoir pour s'en servir ;
   - `action` : `{ kind: 'external', href: '…', label: … }` pour un lien, `{ kind: 'install' }` pour descendre à l'installation, `{ kind: 'contact', label: … }` pour le formulaire, `null` s'il n'y a rien à ouvrir ;
   - `film` : le nom du film. Ses trois couleurs se déclarent dans `video/bandes.py` ; elles portent du texte blanc. Si le titre peint change selon la langue, ajouter aussi le nom à `TRANSLATED`.
2. Dessiner la miniature et le film (voir ci-dessous).
3. Déposer les captures en WebP dans `public/captures/` et les déclarer dans `captures`, avec une légende courte. Sans capture publiable, laisser la liste vide.
4. `npm run build`, `npm start`, puis `npm run og` dans un autre terminal pour l'image de partage, et de nouveau `npm run build`.

La case prend la place d'une case vide. « Ce site », « Compétences » et « À propos » restent en dernier. L'adresse, le plan du site et les tests suivent tout seuls. À la 13ᵉ chaîne, une deuxième page apparaît et les flèches s'activent.

Un projet du BUT s'ajoute dans `coursework`, dans `src/data/lab.ts` : il prend sa boîte sur l'étagère de la chaîne Lab.

## Miniatures et films

Ils sont dans `video/`, un projet à part que Cloudflare ne compile pas. Deux étapes : React et Remotion animent les objets (un fichier de `video/src` par chaîne : une boucle de 5 s et trois scènes), puis `peintre.py` repeint chaque image au pinceau. Un titre traduit donne deux fichiers, `-fr` et `-en`.

```powershell
cd video; npm install
python -m venv out/py; out/py/Scripts/pip install -r requirements.txt
npm run studio                    # aperçu en direct, avant peinture
node render.mjs --planche studoo  # planches d'images peintes dans video/out
node render.mjs studoo            # rend public/films/studoo.* ; sans nom, tout est rendu (compter une demi-heure)
out/py/Scripts/python bandes.py   # fonds peints des pages, public/bandes
```

Il faut `ffmpeg` dans le PATH. Remotion est gratuit pour une personne seule ou une petite entreprise.

## Structure

```text
src/config/site.ts      infos personnelles et domaine
src/data/               chaînes, compétences, lab, traceurs
src/i18n/               adresses et textes FR / EN
src/content/            pages légales FR / EN
src/components/         menu, écrans, effet télévision, écran de démarrage, paramètres, contact
src/lib/                son, préférences, consentement, navigation
src/app/                points d'entrée Next.js et styles
functions/api/contact.ts  envoi du formulaire (Cloudflare Pages Function)
public/_headers         en-têtes de sécurité
video/                  miniatures et films des chaînes (Remotion), projet à part
scripts/cursor.mjs      dessine le curseur main (public/curseur), `npm run cursor`
scripts/postbuild.mjs   CSP par empreinte, ajoutée à chaque page après la compilation
server/                 serveur Contabo : Docker, Caddy, sauvegardes
tests/                  unitaires et navigateur
```

Direction artistique : [DESIGN.md](DESIGN.md). Mise en ligne : [DEPLOY.md](DEPLOY.md). Choix techniques : [DECISIONS.md](DECISIONS.md).
