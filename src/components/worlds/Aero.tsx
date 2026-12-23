import Image from 'next/image';
import { localize, type Capture } from '@/data/channels';
import type { Lang } from '@/i18n/routes';
import { AeroTv } from '../lazy';
import { Depth } from './Depth';
import { Art, far, Small, End, Facts, Install, type WorldProps } from './parts';

/** Rangée de fenêtres de verre, en relief : elle se fait glisser, au doigt, à la molette ou aux flèches. */
function Windows({ shots, lang, label }: { shots: Capture[]; lang: Lang; label: string }) {
  return (
    <ul className="aero-windows" tabIndex={0} aria-label={label}>
      {shots.map((shot) => (
        <li key={shot.src}>
          <figure>
            <Image
              src={shot.src}
              width={shot.width}
              height={shot.height}
              alt={shot.alt[lang]}
              loading="lazy"
            />
            <figcaption>{shot.caption[lang]}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

const bubbles = (count: number) =>
  Array.from({ length: count }, (_, i) => <i key={i} className="aero-bubble" />);

/** Salon télé des années 2000, façon Frutiger Aero : baie ouverte sur le ciel, tapis d'herbe, verre et bulles. */
export function Aero({ channel, lang }: WorldProps) {
  const fr = lang === 'fr';
  const shots = channel.captures ?? [];
  const now = shots.filter((shot) => shot.set !== 'before');
  const before = shots.filter((shot) => shot.set === 'before');
  return (
    <>
      {/* Le salon est le plus grand élément de la page : demandé avant la feuille de style. */}
      <link
        rel="preload"
        as="image"
        href="/pages/salon-petite.webp"
        media="(max-width: 899px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/pages/salon.webp"
        media="(min-width: 900px)"
        fetchPriority="high"
      />
      <Depth className="aero-hero">
        <div className="aero-room" aria-hidden="true">
          <div className="aero-sky">
            <i className="aero-sun" {...far(-14, -8)} />
            <i className="aero-cloud" />
            <i className="aero-cloud" />
            <i className="aero-cloud" />
            <i className="aero-hill" {...far(-10)} />
            <i className="aero-hill" {...far(-20)} />
          </div>
          <Small name="salon">
            <Art name="salon" width={1920} height={1080} className="aero-walls" eager />
          </Small>
        </div>
        <div className="aero-words">
          <h1 tabIndex={-1}>{localize(channel.title, lang)}</h1>
          <p className="aero-tag">{channel.pitch[0][lang]}</p>
          <p>{channel.description[lang]}</p>
          <p className="aero-buttons">
            <a className="aero-button" href="#installer">
              {fr ? 'Installer' : 'Install'}
            </a>
            <a className="aero-button aero-button-clear" href="#programme">
              {fr ? 'Voir le programme' : 'See the line-up'}
            </a>
          </p>
        </div>
        <AeroTv
          lang={lang}
          shots={now
            .filter((shot) => shot.width === 1280 && shot.height === 720)
            .map((shot) => ({ src: shot.src, name: shot.caption[lang] }))}
        />
        <div className="aero-front" aria-hidden="true">
          <Art name="neon" width={260} height={540} className="aero-lamp" />
          <Art name="canape" width={1100} height={500} className="aero-sofa" {...far(12)} />
          <div className="aero-tank" {...far(9)}>
            <i className="aero-fish" />
            <i className="aero-fish" />
            <Art name="aquarium" width={640} height={560} />
          </div>
        </div>
        <div className="aero-air" aria-hidden="true">
          {bubbles(10)}
        </div>
      </Depth>
      <div className="aero-body">
        <section id="programme" aria-labelledby="programme-title">
          <h2 id="programme-title">{fr ? 'Au programme' : 'On the line-up'}</h2>
          <ul className="aero-drops">
            {channel.features?.map((feature) => (
              <li key={feature.title.fr}>
                <h3>{feature.title[lang]}</h3>
                <p>{feature.text[lang]}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className="aero-gallery" aria-labelledby="ecran-title">
          <h2 id="ecran-title">{fr ? 'À l’écran' : 'On screen'}</h2>
          <Windows
            shots={now}
            lang={lang}
            label={fr ? 'Captures de la version 0.3.0' : 'Screenshots of version 0.3.0'}
          />
          <h3>{fr ? 'Avant : la version 0.2.0' : 'Before: version 0.2.0'}</h3>
          <Windows
            shots={before}
            lang={lang}
            label={fr ? 'Captures de la version 0.2.0' : 'Screenshots of version 0.2.0'}
          />
        </section>
        <Install channel={channel} lang={lang} title={fr ? 'L’installer chez vous' : 'Install it at home'} />
        <Facts channel={channel} lang={lang} />
        <End channel={channel} lang={lang} />
        <div className="aero-air" aria-hidden="true">
          {bubbles(8)}
        </div>
      </div>
    </>
  );
}
