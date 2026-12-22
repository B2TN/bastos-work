import { Composition, Folder } from 'remotion';
import './fonts';
import { about } from './about';
import { agent } from './agent';
import { gunbam } from './gunbam';
import { iptv } from './iptv';
import { lab } from './lab';
import { olympus } from './olympus';
import { site } from './site';
import { skills } from './skills';
import { studoo } from './studoo';
import { LOOP, SCENE, Shot, Svg, Title, useTime } from './kit';
import type { Lang, Show } from './show';

/** Clés = `film` de src/data/channels.ts : elles donnent le nom des fichiers dans public/films. */
const shows: Record<string, Show> = { agent, iptv, studoo, olympus, gunbam, lab, site, skills, about };

const name = ({ title }: Show, lang: Lang) => (typeof title === 'string' ? title : title[lang]);

function Thumb({ id, lang }: { id: string; lang: Lang }) {
  const t = useTime();
  const show = shows[id]!;
  return (
    <Svg>
      <show.Hero t={t} />
      <Title text={name(show, lang)} look={show.look} clock={t} />
    </Svg>
  );
}

function Film({ id, lang }: { id: string; lang: Lang }) {
  const t = useTime();
  const show = shows[id]!;
  const [Second, Third] = show.shots;
  return (
    <Svg>
      <Shot t={t}>
        <show.Hero t={t} />
      </Shot>
      {t < SCENE ? (
        <Title
          text={name(show, lang)}
          look={show.look}
          t={t}
          clock={t}
          s={1.22}
          y={(show.look.y ?? 52) + 10}
        />
      ) : null}
      <Shot t={t - SCENE}>
        <Second t={t - SCENE} />
      </Shot>
      <Shot t={t - SCENE * 2}>
        <Third t={t - SCENE * 2} />
      </Shot>
    </Svg>
  );
}

/** 15 images par seconde : le rythme d'une animation peinte à la main. Même valeur dans peintre.py. */
const FPS = 15;
/** Une version par langue seulement quand le nom change : `skills-fr-boucle`, sinon `iptv-boucle`. */
export const Root = () =>
  Object.entries(shows).map(([id, show]) => (
    <Folder key={id} name={id}>
      {(typeof show.title === 'string' ? ([''] as const) : (['-fr', '-en'] as const)).map((suffix) => {
        const defaultProps = { id, lang: (suffix.slice(1) || 'fr') as Lang };
        const size = { width: 1280, height: 720, fps: FPS, defaultProps };
        return [
          <Composition
            key="b"
            id={`${id}${suffix}-boucle`}
            component={Thumb}
            durationInFrames={LOOP * FPS}
            {...size}
          />,
          <Composition
            key="f"
            id={`${id}${suffix}-film`}
            component={Film}
            durationInFrames={Math.round(SCENE * 3 * FPS)}
            {...size}
          />,
        ];
      })}
    </Folder>
  ));
