import { Composition, Folder } from 'remotion';
import './fonts';
import { art, bands } from './art';
import { LOOP, SCENE, Shot, Svg, TallShot, useTime } from './kit';
import { shows } from './shows';

function Thumb({ id }: { id: string }) {
  const t = useTime();
  const { Hero } = shows[id]!;
  return (
    <Svg>
      <Hero t={t} />
    </Svg>
  );
}

function Film({ id }: { id: string }) {
  const t = useTime();
  const { Hero, Opening = Hero, shots } = shows[id]!;
  return (
    <Svg>
      {[Opening, ...shots].map((Scene, i) => (
        <Shot key={i} t={t - SCENE * i} titled={i === 0}>
          <Scene t={t - SCENE * i} />
        </Shot>
      ))}
    </Svg>
  );
}

/** Le même film, composé pour un téléphone tenu droit. */
function TallFilm({ id }: { id: string }) {
  const t = useTime();
  const { Hero, Opening = Hero, shots, frames = [] } = shows[id]!;
  return (
    <Svg tall>
      {[Opening, ...shots].map((Scene, i) => (
        <TallShot key={i} t={t - SCENE * i} {...frames[i]}>
          <Scene t={t - SCENE * i} />
        </TallShot>
      ))}
    </Svg>
  );
}

/** 15 images par seconde : le rythme d'une animation faite à la main. */
const FPS = 15;
const size = { width: 1280, height: 720, fps: FPS };
/** Le nom de la chaîne n'est pas dans la vidéo (voir titres.mjs) : un seul film sert aux deux langues. */
export const Root = () => (
  <>
    {Object.keys(shows).map((id) => (
      <Folder key={id} name={id}>
        <Composition
          id={`${id}-boucle`}
          component={Thumb}
          durationInFrames={LOOP * FPS}
          {...size}
          defaultProps={{ id }}
        />
        <Composition
          id={`${id}-film`}
          component={Film}
          durationInFrames={Math.round(SCENE * 3 * FPS)}
          {...size}
          defaultProps={{ id }}
        />
        <Composition
          id={`${id}-haut`}
          component={TallFilm}
          durationInFrames={Math.round(SCENE * 3 * FPS)}
          width={720}
          height={1280}
          fps={FPS}
          defaultProps={{ id }}
        />
      </Folder>
    ))}
    {Object.entries({ page: art, bande: bands }).map(([kind, sheets]) => (
      <Folder key={kind} name={kind}>
        {Object.entries(sheets).map(([id, { w, h, Draw }]) => (
          <Composition
            key={id}
            id={`${kind}-${id}`}
            component={Draw}
            durationInFrames={1}
            fps={FPS}
            width={w}
            height={h}
          />
        ))}
      </Folder>
    ))}
  </>
);
