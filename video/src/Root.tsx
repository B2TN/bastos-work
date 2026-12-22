import { Composition, Folder } from 'remotion';
import { about } from './about';
import { agent } from './agent';
import { gunbam } from './gunbam';
import { iptv } from './iptv';
import { H, LOOP, SCENE, Shot, Svg, useTime, W } from './kit';
import { lab } from './lab';
import { olympus } from './olympus';
import type { Show } from './show';
import { site } from './site';
import { skills } from './skills';
import { studoo } from './studoo';

/** Clés = `scene` de src/data/channels.ts : elles donnent le nom des fichiers dans public/films. */
const shows: Record<string, Show> = { agent, iptv, studoo, olympus, gunbam, lab, site, skills, about };

function Thumb({ id }: { id: string }) {
  const t = useTime();
  const show = shows[id]!;
  return (
    <Svg>
      {show.sky(t, LOOP)}
      <show.Thumb t={t} />
    </Svg>
  );
}

function Film({ id }: { id: string }) {
  const t = useTime();
  const show = shows[id]!;
  return (
    <Svg>
      {show.sky(t, SCENE * show.shots.length)}
      {show.shots.map((Scene, i) => (
        <Shot key={i} t={t - i * SCENE}>
          <Scene t={t - i * SCENE} />
        </Shot>
      ))}
    </Svg>
  );
}

const FPS = 30;
export const Root = () =>
  Object.keys(shows).map((id) => (
    <Folder key={id} name={id}>
      <Composition
        id={`${id}-boucle`}
        component={Thumb}
        defaultProps={{ id }}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={LOOP * FPS}
      />
      <Composition
        id={`${id}-film`}
        component={Film}
        defaultProps={{ id }}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={SCENE * 3 * FPS}
      />
    </Folder>
  ));
