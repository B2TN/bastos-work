'use client';

import { useEffect, useRef, useState } from 'react';
import type { FilmId } from '@/data/channels';
import { usePlaying, type Layer } from '@/lib/stage';

/**
 * Miniature d'une chaîne : une image d'attente, puis une boucle vidéo muette de 5 s.
 * La vidéo n'est demandée qu'une fois la case visible ; hors écran, elle s'arrête.
 */
export function Loop({ film, layer, eager = false }: { film: FilmId; layer: Layer; eager?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playing = usePlaying(box, layer);
  const [wanted, setWanted] = useState(false);
  const [shown, setShown] = useState(false);
  if (playing && !wanted) setWanted(true);

  useEffect(() => {
    if (!video.current) return;
    // Lecture refusée (économie d'énergie sur iPhone) : l'image d'attente reste en place.
    if (playing) video.current.play().catch(() => {});
    else video.current.pause();
  }, [playing, wanted]);

  return (
    <span ref={box} className="loop">
      {/* Image déjà compressée à la bonne taille : next/image n'apporterait rien en export statique. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/films/${film}.webp`}
        width={640}
        height={360}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
      {wanted ? (
        <video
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
        >
          <source src={`/films/${film}.webm`} type="video/webm" />
          <source src={`/films/${film}.mp4`} type="video/mp4" />
        </video>
      ) : null}
    </span>
  );
}
