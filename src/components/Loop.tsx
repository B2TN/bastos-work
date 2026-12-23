'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { home, type Lang } from '@/i18n/routes';
import { filmUrl, titleUrl, type FilmId } from '@/data/channels';
import { usePlaying, type Layer } from '@/lib/stage';

/**
 * Miniature d'une chaîne : une image d'attente, puis une boucle vidéo muette de 5 s.
 * La vidéo n'est demandée qu'une fois la case visible ; hors écran, elle s'arrête.
 */
export function Loop({
  film,
  lang,
  layer,
  eager = false,
}: {
  film: FilmId;
  lang: Lang;
  layer: Layer;
  eager?: boolean;
}) {
  // Le menu existe aussi derrière une page ouverte : là, ses images passent après celles de la page.
  const behind = usePathname() !== home(lang) && layer === 'menu';
  const first = eager && !behind;
  const box = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playing = usePlaying(box, layer);
  const [wanted, setWanted] = useState(false);
  const [shown, setShown] = useState(false);
  const { name, onError, sources } = useSources(film, () => setShown(false));
  if (playing && !wanted) setWanted(true);

  useEffect(() => {
    if (!video.current) return;
    // Lecture refusée (économie d'énergie sur iPhone) : l'image d'attente reste en place.
    if (playing) video.current.play().catch(() => {});
    else video.current.pause();
  }, [playing, wanted, sources.length]);

  return (
    <span ref={box} className="loop">
      {/* Image déjà compressée à la bonne taille : next/image n'apporterait rien en export statique. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={filmUrl(name, '.webp')}
        width={640}
        height={360}
        alt=""
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : behind ? 'low' : undefined}
        decoding="async"
      />
      {wanted ? (
        <video
          key={sources.length}
          ref={video}
          muted
          loop
          playsInline
          preload="auto"
          disableRemotePlayback
          tabIndex={-1}
          aria-hidden="true"
          data-shown={shown || undefined}
          onPlaying={() => setShown(true)}
          onError={onError}
        >
          {sources}
        </video>
      ) : null}
      {/* Le nom de la chaîne : un tracé fixe, hors de la vidéo. Le lien porte déjà ce nom. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="film-title" src={titleUrl(film, lang)} alt="" loading={first ? 'eager' : 'lazy'} />
    </span>
  );
}

/**
 * WebM d'abord, MP4 ensuite. Un décodeur peut accepter le WebM puis l'abandonner en route : le navigateur
 * ne passe alors pas tout seul au format suivant. `onError` recommence avec le seul MP4.
 */
export function useSources(name: string, onRetry?: () => void) {
  const [mp4Only, setMp4Only] = useState(false);
  const all = [
    <source key="webm" src={filmUrl(name, '.webm')} type="video/webm" />,
    <source key="mp4" src={filmUrl(name, '.mp4')} type="video/mp4" />,
  ];
  return {
    name,
    sources: mp4Only ? all.slice(1) : all,
    onError: () => {
      onRetry?.();
      setMp4Only(true);
    },
  };
}
