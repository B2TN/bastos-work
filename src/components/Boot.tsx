'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/config/site';
import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { endLaunch, useGame, type Game } from '@/lib/boot';
import { Mark } from './Icons';

/** L'écran devient noir, puis la page change dessous. */
const BLACK = 460;
/** Durée minimale de l'écran de démarrage : le temps de lire le titre. */
const CARD = 1750;
const FADE = 420;
/** Réseau coupé : on rend la main plutôt que de rester bloqué. */
const GIVE_UP = 9000;

/** Lancement d'une chaîne comme un jeu : plongée dans l'image, noir, le tube s'allume sur le titre, puis la page. */
export function Boot({ lang }: { lang: Lang }) {
  const game = useGame();
  return game ? <Card key={game.href} game={game} lang={lang} /> : null;
}

function Card({ game, lang }: { game: Game; lang: Lang }) {
  const router = useRouter();
  const pathname = usePathname();
  const [from] = useState(pathname);
  const [ready, setReady] = useState(false);
  const arrived = pathname === game.href;
  /** Échap ou retour arrière pendant le lancement : il n'a plus lieu d'être. */
  const lost = !arrived && pathname !== from;

  useEffect(() => {
    const timers = [
      setTimeout(() => router.push(game.href, { scroll: false }), BLACK),
      setTimeout(() => setReady(true), CARD),
      setTimeout(endLaunch, GIVE_UP),
    ];
    // Un clic ou une touche abrège l'attente.
    const skip = () => setReady(true);
    window.addEventListener('keydown', skip);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', skip);
    };
  }, [game.href, router]);

  const leaving = ready && arrived;
  useEffect(() => {
    if (!leaving && !lost) return;
    const timer = setTimeout(endLaunch, lost ? 0 : FADE);
    return () => clearTimeout(timer);
  }, [leaving, lost]);

  return (
    <div className="boot" data-leaving={leaving || undefined} onPointerDown={() => setReady(true)}>
      <p role="status" className="sr-only">
        {getDictionary(lang).booting} {game.title}
      </p>
      <div className="boot-tube" aria-hidden="true" style={{ backgroundImage: `url(${game.band})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="boot-title" src={game.name} alt="" />
        <p className="boot-maker">
          <Mark size={44} />
          {site.studio}
        </p>
        <div className="boot-gauge" />
      </div>
    </div>
  );
}
