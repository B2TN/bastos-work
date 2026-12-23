'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { FILM_SCENE, filmUrl, type FilmId } from '@/data/channels';
import type { Lang } from '@/i18n/routes';
import { usePlaying } from '@/lib/stage';
import { Early } from './Early';
import { Logo } from './Logo';
import { useSources } from './Loop';

interface Props {
  film: FilmId;
  lang: Lang;
  /** Fond, visible tant que l'image n'est pas arrivée. */
  band: string;
  title: string;
  /** Une phrase par scène, dans la langue de la page. */
  pitch: string[];
  label: string;
}

/** Écran tenu droit : il a son propre film, composé en 9/16. Même seuil que `.launch` dans globals.css. */
const TALL = '(max-aspect-ratio: 4/5)';
const useTall = () =>
  useSyncExternalStore(
    (listener) => {
      const query = matchMedia(TALL);
      query.addEventListener('change', listener);
      return () => query.removeEventListener('change', listener);
    },
    () => matchMedia(TALL).matches,
    () => null,
  );

/**
 * Écran de lancement d'une chaîne : le film occupe tout l'écran, en large ou en hauteur, et les phrases passent
 * par-dessus. Le nom est un logo peint et animé, posé sur la première scène ; le titre de la page le répète en texte.
 * Les phrases sont du texte, pas de l'image : nettes, traduites et lues par un lecteur d'écran.
 * Animations réduites ou sans JavaScript : une image fixe, où le nom est visible, et les trois phrases.
 */
export function Launch({ film, lang, band, title, pitch, label }: Props) {
  const tall = useTall();
  const [scene, setScene] = useState<number | null>(null);
  /** Lecture refusée par le navigateur : on montre l'image fixe. */
  const [refused, setRefused] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const playing = usePlaying(box, 'screen');

  return (
    <div className="launch" style={{ backgroundImage: `url(${band})` }}>
      <Early src={filmUrl(film, '-haut.webp')} priority="high" media={TALL} />
      <Early src={filmUrl(film, '-film.webp')} priority="high" media="not all and (max-aspect-ratio: 4/5)" />
      <Early src={band} priority="low" />
      <div ref={box} className="launch-film">
        <picture>
          <source media={TALL} srcSet={filmUrl(film, '-haut.webp')} />
          <img src={filmUrl(film, '-film.webp')} width={1280} height={720} alt="" fetchPriority="high" />
        </picture>
        {tall === null ? null : (
          <Film
            key={String(tall)}
            name={`${film}-${tall ? 'haut' : 'film'}`}
            tall={tall}
            playing={playing}
            count={pitch.length}
            onScene={setScene}
            onRefused={() => setRefused(true)}
          />
        )}
      </div>
      <Logo film={film} lang={lang} away={!refused && (scene ?? 0) > 0} />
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

function Film({
  name,
  tall,
  playing,
  count,
  onScene,
  onRefused,
}: {
  name: string;
  tall: boolean;
  playing: boolean;
  count: number;
  onScene: (scene: number) => void;
  onRefused: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);
  const { sources, onError } = useSources(name, () => setShown(false));
  const refuse = useRef(onRefused);

  useEffect(() => {
    if (!video.current) return;
    if (playing)
      video.current.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'NotAllowedError') refuse.current();
      });
    else video.current.pause();
  }, [playing, sources.length]);

  return (
    <video
      key={sources.length}
      ref={video}
      width={tall ? 720 : 1280}
      height={tall ? 1280 : 720}
      muted
      loop
      playsInline
      preload="none"
      disableRemotePlayback
      tabIndex={-1}
      aria-hidden="true"
      data-shown={shown || undefined}
      onError={onError}
      onPlaying={(event) => {
        setShown(true);
        onScene(Math.floor(event.currentTarget.currentTime / FILM_SCENE) % count);
      }}
      onTimeUpdate={(event) => {
        // La scène suivante entre en un quart de seconde : la phrase part avec elle.
        if (shown) onScene(Math.floor((event.currentTarget.currentTime + 0.12) / FILM_SCENE) % count);
      }}
    >
      {sources}
    </video>
  );
}
