'use client';

import { useEffect, useRef, useState } from 'react';
import { FILM_SCENE, filmUrl, type FilmId } from '@/data/channels';
import { usePlaying } from '@/lib/stage';
import { Early } from './Early';
import { useSources } from './Loop';

interface Props {
  film: FilmId;
  /** Tracé du nom de la chaîne, voir `titleUrl`. */
  name: string;
  /** Fond, visible autour du film. */
  band: string;
  title: string;
  /** Une phrase par scène, dans la langue de la page. */
  pitch: string[];
  label: string;
}

/**
 * Écran de lancement d'une chaîne : le film occupe tout l'écran, les phrases passent par-dessus.
 * Le nom est posé en grand sur la première scène ; le titre de la page le répète pour les lecteurs d'écran.
 * Les phrases sont du texte, pas de l'image : nettes, traduites et lues par un lecteur d'écran.
 * Animations réduites ou sans JavaScript : une image fixe, où le nom est visible, et les trois phrases.
 */
export function Launch({ film, name, band, title, pitch, label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const playing = usePlaying(box, 'screen');
  const [scene, setScene] = useState<number | null>(null);
  /** Lecture refusée par le navigateur : on montre l'image fixe. */
  const [refused, setRefused] = useState(false);
  const { sources, onError } = useSources(`${film}-film`);

  useEffect(() => {
    if (!video.current) return;
    if (playing)
      video.current.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'NotAllowedError') setRefused(true);
      });
    else video.current.pause();
  }, [playing, sources.length]);

  return (
    <div className="launch" style={{ backgroundImage: `url(${band})` }}>
      <Early src={filmUrl(film, '-film.webp')} priority="high" />
      <Early src={band} priority="low" />
      <div ref={box} className="launch-film">
        <video
          key={sources.length}
          ref={video}
          poster={filmUrl(film, '-film.webp')}
          width={1280}
          height={720}
          muted
          loop
          playsInline
          preload="none"
          disableRemotePlayback
          tabIndex={-1}
          aria-hidden="true"
          onError={onError}
          onPlaying={(event) => setScene(Math.floor(event.currentTarget.currentTime / FILM_SCENE))}
          onTimeUpdate={(event) => {
            // La scène suivante entre en un quart de seconde : la phrase part avec elle.
            const next = Math.floor((event.currentTarget.currentTime + 0.12) / FILM_SCENE) % pitch.length;
            setScene((current) => (current === null ? null : next));
          }}
        >
          {sources}
        </video>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="film-title"
          src={name}
          alt=""
          data-away={(!refused && (scene ?? 0) > 0) || undefined}
        />
      </div>
      <div className="launch-text">
        <h1 tabIndex={-1} className="sr-only">
          {title}
        </h1>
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
