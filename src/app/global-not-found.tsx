import type { Metadata } from 'next';
import { bootScript } from '@/lib/prefs-boot';
import { font } from './render';
import './globals.css';

export const metadata: Metadata = { title: 'Page introuvable | bastos.work', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={font.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <main className="lost">
          <h1>Cette chaîne n’existe pas</h1>
          <p>L’adresse a peut-être changé. Toutes les chaînes sont dans le menu.</p>
          <p lang="en">This channel does not exist. Every channel is in the menu.</p>
          <p className="lost-actions">
            {/* Liens classiques : on quitte la page 404 pour un document complet. */}
            {/* eslint-disable @next/next/no-html-link-for-pages */}
            <a className="pill pill-start" href="/">
              Menu
            </a>
            <a className="pill" href="/en" lang="en" hrefLang="en">
              English menu
            </a>
            {/* eslint-enable @next/next/no-html-link-for-pages */}
          </p>
        </main>
      </body>
    </html>
  );
}
