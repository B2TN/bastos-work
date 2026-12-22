import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import type { NextConfig } from 'next';

/** Empreinte des films : leur adresse change avec leur contenu, sinon les caches servent les anciens. */
const films = createHash('sha256');
for (const name of readdirSync('public/films').sort())
  films.update(name).update(readFileSync(`public/films/${name}`));

const config: NextConfig = {
  output: 'export',
  env: { FILMS_VERSION: films.digest('hex').slice(0, 10) },
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // Pas de fichier AGENTS.md généré dans le projet.
  agentRules: false,
  // Deux layouts racine (fr / en) : la 404 doit donc être globale.
  experimental: { globalNotFound: true },
};

export default config;
