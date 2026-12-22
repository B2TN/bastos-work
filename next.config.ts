import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // Pas de fichier AGENTS.md généré dans le projet.
  agentRules: false,
  // Deux layouts racine (fr / en) : la 404 doit donc être globale.
  experimental: { globalNotFound: true },
};

export default config;
