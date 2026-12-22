# Mise en ligne

Partie A : le portfolio, gratuit sur Cloudflare Pages. Partie B : le serveur Contabo, utile seulement pour héberger d'autres projets.

## Avant de publier

1. `npm run placeholders`, puis remplir `src/config/site.ts`. Les mentions légales (nom, adresse, téléphone, SIRET) sont obligatoires pour un site professionnel.
2. Relire les pages légales et les textes des projets.

---

## A. Portfolio sur Cloudflare Pages

### 1. Domaine

Créer un compte Cloudflare avec la double authentification, puis **Domain Registration > Register Domains** et chercher `bastos.work`. S'il est pris ou refusé : `bastos.one`, puis `bastos.site`. Chez un autre vendeur, ajouter ensuite le domaine à Cloudflare et y pointer les serveurs DNS indiqués.

### 2. Compteur anti-abus

```powershell
npx wrangler login
npx wrangler kv namespace create RATE_LIMIT
```

Coller l'identifiant affiché dans `wrangler.toml`, à la place de `A_REMPLACER_PAR_L_ID_KV`. Sans cela, le déploiement échoue.

### 3. Dépôt GitHub

Créer un dépôt vide sur GitHub, puis :

```powershell
git init -b main
```

```powershell
git add .
```

```powershell
git status
```

Vérifier que ni `.dev.vars` ni aucun `.env` n'apparaît dans la liste, puis :

```powershell
git commit -m "Premier envoi"
```

```powershell
git remote add origin https://github.com/b2tn/bastos-work.git
```

```powershell
git push -u origin main
```

### 4. Projet Pages

Dans Cloudflare : **Workers & Pages > Create application**, lien **Continue to Pages** en bas de page, **Import an existing Git repository**.

| Réglage                         | Valeur                |
| ------------------------------- | --------------------- |
| Production branch               | `main`                |
| Framework preset                | None                  |
| Build command                   | `npm run build`       |
| Build output directory          | `out`                 |
| Variable `NEXT_PUBLIC_SITE_URL` | `https://bastos.work` |

La version de Node est lue dans `.node-version`. Ensuite, chaque `git push` publie le site.

### 5. E-mail du formulaire

1. Créer un compte Brevo et y vérifier le domaine : Brevo donne des enregistrements DNS (DKIM, DMARC) à ajouter dans Cloudflare.
2. Créer une clé d'API.
3. Dans le projet Pages, **Settings > Variables and Secrets**, ajouter ces valeurs en choisissant **Encrypt** :

| Secret              | Valeur                                             |
| ------------------- | -------------------------------------------------- |
| `EMAIL_API_KEY`     | clé Brevo                                          |
| `CONTACT_TO`        | adresse qui reçoit les messages                    |
| `CONTACT_FROM`      | expéditeur vérifié, par exemple `site@bastos.work` |
| `RATE_LIMIT_SECRET` | 32 caractères aléatoires ou plus                   |

4. Relancer un déploiement : les secrets ne s'appliquent qu'au suivant.

Pour Resend : `EMAIL_PROVIDER = "resend"` dans `wrangler.toml`, et adapter la politique de confidentialité. Ne jamais définir `CONTACT_DRY_RUN` en ligne : les messages seraient perdus.

### 6. Domaine et vérifications

1. Projet Pages, **Custom domains** : ajouter `bastos.work` et `www.bastos.work`.
2. **Rules > Redirect Rules** : rediriger `www.bastos.work/*` vers `https://bastos.work/${1}` en 301.
3. **SSL/TLS > Edge Certificates** : activer **Always Use HTTPS**.
4. Laisser **Web Analytics** désactivé : le site annonce n'utiliser aucune mesure d'audience.
5. Envoyer un vrai message par le formulaire, ouvrir une adresse au hasard (page 404), puis partager un lien de chaîne pour voir son image.

Le site impose HTTPS à **tous les sous-domaines** pendant un an (HSTS). Ne pas créer de sous-domaine en HTTP simple.

---

## B. Serveur Contabo

### 1. Commande

- **Cloud VPS 6**, durée **1 mois** (sans engagement), 6 vCPU, 12 Go de RAM.
- Stockage : choisir **100 Go NVMe**.
- Région : **European Union**.
- Système : **Debian 13**.
- Ajouter sa clé SSH publique à la commande.

Prix prévu dans le brief : 8,30 € HT, soit 9,96 € TTC par mois. Le site de Contabo affichait 7,06 € TTC, mais pour 24 mois d'engagement. **Vérifier dans le panier la durée, les frais d'installation et le total TTC.**

Pas encore de clé SSH ? Sur le PC :

```powershell
ssh-keygen -t ed25519
```

```powershell
Get-Content $HOME\.ssh\id_ed25519.pub
```

### 2. DNS

Dans Cloudflare, ajouter un enregistrement `A` vers l'IP du serveur pour `studoo` et pour `api`, en mode **DNS only** (nuage gris). Caddy obtient lui-même les certificats.

### 3. Durcissement et Docker

Sur le serveur, en root :

```bash
apt-get update && apt-get install -y git
git clone https://github.com/b2tn/bastos-work /opt/bastos
bash /opt/bastos/server/installation.sh bastos
```

Le script installe Docker, coupe la connexion par mot de passe, active le pare-feu (SSH, 80, 443), fail2ban et les mises à jour automatiques avec redémarrage à 4 h 30 si nécessaire. Il refuse de continuer sans clé SSH, pour ne pas t'enfermer dehors.

**Sans fermer la fenêtre**, vérifier depuis le PC que `ssh bastos@IP` fonctionne. Puis, sur le serveur :

```bash
chown -R bastos:bastos /opt/bastos
```

À partir d'ici, se connecter avec `bastos`. Si le dépôt est privé, ajouter au dépôt GitHub une clé de déploiement en lecture seule.

### 4. Démarrage

```bash
cd /opt/bastos/server
cp .env.example .env && chmod 600 .env
nano .env
sudo docker compose up -d
curl https://api.bastos.work/sante
```

La dernière commande doit répondre `ok`.

### 5. Studoo, si tu veux le déplacer

Aujourd'hui, Studoo tourne sur Vercel et ce lien fonctionne. Pour l'héberger ici :

```bash
git clone https://github.com/b2tn/studoo projets/studoo
nano projets/studoo.env          # variables de backend/studoo/config.py
chmod 600 projets/studoo.env
```

Au minimum : `SESSION_SECRET` et `JOB_SECRET` (32 caractères ou plus), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AZURE_OPENAI_KEY`, `AZURE_OPENAI_URL`. Mettre les deux mots de passe de base et `COMPOSE_PROFILES=studoo` dans `.env`, **avant** le premier démarrage de Postgres, puis :

```bash
sudo docker compose up -d --build
```

Il reste à déclarer la nouvelle adresse dans la console Google (OAuth), à importer la base Neon, puis à changer le lien dans `src/data/channels.ts` et l'hébergeur dans les pages légales de Studoo.

### 6. Sauvegardes externes

Les instantanés de Contabo restent chez Contabo : ils ne remplacent pas une copie ailleurs. Créer un stockage S3 dans l'UE chez un autre fournisseur, puis :

```bash
cp restic.env.example restic.env && chmod 600 restic.env
nano restic.env
sudo bash -c 'set -a; . ./restic.env; restic init'
sudo cp systemd/* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now bastos-sauvegarde.timer
sudo systemctl start bastos-sauvegarde && sudo journalctl -u bastos-sauvegarde -n 30
```

Garder `RESTIC_PASSWORD` dans un gestionnaire de mots de passe : sans lui, les sauvegardes sont perdues.

### 7. Tout reconstruire

Sur un serveur neuf : refaire les étapes 2 et 3, recréer `restic.env`, puis :

```bash
cd /opt/bastos/server
sudo bash -c 'set -a; . ./restic.env; restic restore latest --target /root/restauration'
sudo cp /root/restauration/var/lib/bastos-sauvegarde/env .env
sudo docker compose up -d postgres
sudo cat /root/restauration/var/lib/bastos-sauvegarde/postgres.sql | sudo docker compose exec -T postgres psql -U postgres
sudo docker compose up -d --build
```

Recopier aussi les fichiers `*.env` restaurés dans `projets/`. Les messages « role already exists » sont normaux. Faire cet essai une fois avant d'en avoir besoin.

### 8. Ajouter un projet en 5 minutes

1. **DNS** : enregistrement `A` pour `nom`, vers l'IP, en DNS only.
2. **Code** : `git clone … projets/nom`.
3. **Service**, dans `docker-compose.yml` :

   ```yaml
   nom:
     <<: *base
     build: ./projets/nom
     networks: [passerelle]
     mem_limit: 512m
     cpus: 1
   ```

4. **Adresse** : `cp sites/modele.exemple sites/nom.caddy`, puis remplacer `NOM`, `NOM-DU-SERVICE` et `PORT`.
5. **Lancer** :

   ```bash
   sudo docker compose up -d --build
   sudo docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
   ```

Ne jamais écrire `ports:` pour un projet : Docker contourne le pare-feu et l'exposerait directement sur Internet.

### 9. Petit modèle local, facultatif

L'IA passe par une API. Pour un petit modèle d'appoint, ajouter `ollama` à `COMPOSE_PROFILES`, puis :

```bash
sudo docker compose up -d ollama
sudo docker compose exec ollama ollama pull llama3.2:3b
```

Seuls les services placés sur le réseau `ia` peuvent l'appeler, à `http://ollama:11434`. Il est limité à 4 Go de mémoire. Pour l'éteindre : retirer `ollama` de `.env`, puis `sudo docker compose rm -sf ollama`.

### 10. Entretien et palier suivant

- Mettre à jour : `git pull && sudo docker compose pull --ignore-buildable && sudo docker compose up -d --build`.
- Surveiller : `sudo docker stats --no-stream`, `free -h`, `df -h`.
- Palier suivant : **Cloud VPS 8**, 24 Go de RAM, au mois. À prendre seulement si la mémoire dépasse durablement 80 %.
