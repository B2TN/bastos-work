'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { FILM_SCENE, type FilmId } from '@/data/channels';
import { usePlaying } from '@/lib/stage';

interface Props {
  film: FilmId;
  sky: [string, string, string];
  title: string;
  /** Une phrase par scène, dans la langue de la page. */
  pitch: string[];
  label: string;
}

/**
 * Écran de lancement d'une chaîne : film muet et phrases synchronisées.
 * Les phrases sont du texte de la page, pas de l'image : nettes, traduites et lues par un lecteur d'écran.
 * Animations réduites ou sans JavaScript : une image fixe et les trois phrases ensemble.
 */
export function Launch({ film, sky, title, pitch, label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playing = usePlaying(box, 'screen');
  const [scene, setScene] = useState<number | null>(null);
  /** Lecture refusée par le navigateur : on montre l'image fixe. */
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    if (!video.current) return;
    if (playing)
      video.current.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'NotAllowedError') setRefused(true);
      });
    else video.current.pause();
  }, [playing]);

  return (
    <div
      className="launch"
      style={{ '--sky-top': sky[0], '--sky-mid': sky[1], '--sky-low': sky[2] } as CSSProperties}
    >
      <div className="launch-band">
        <div ref={box} className="launch-film">
          <video
            ref={video}
            poster={`/films/${film}-film.webp`}
            width={1280}
            height={720}
            muted
            loop
            playsInline
            preload="none"
            disableRemotePlayback
            tabIndex={-1}
            aria-hidden="true"
            data-shown={scene !== null || refused || undefined}
            onPlaying={(event) => setScene(Math.floor(event.currentTarget.currentTime / FILM_SCENE))}
            onTimeUpdate={(event) => {
              // La scène suivante entre en un quart de seconde : la phrase part avec elle.
              const next = Math.floor((event.currentTarget.currentTime + 0.12) / FILM_SCENE) % pitch.length;
              setScene((current) => (current === null ? null : next));
            }}
          >
            <source src={`/films/${film}-film.webm`} type="video/webm" />
            <source src={`/films/${film}-film.mp4`} type="video/mp4" />
          </video>
        </div>
      </div>
      <div className="launch-text">
        <h1 tabIndex={-1}>{title}</h1>
        <ol className="pitch" aria-label={label} data-static={refused || undefined}>
          {pitch.map((sentence, index) => (
            <li key={sentence} data-on={index === (scene ?? 0) || undefined}>
              {sentence}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
