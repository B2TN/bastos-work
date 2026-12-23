import { localize } from '@/data/channels';
import { Depth } from './Depth';
import { Art, Captures, End, Facts, far, Install, Small, type WorldProps } from './parts';
import { Sprite } from './Sprite';

/** Une carte par fonction, dans l'ordre de `features`. */
const RELICS = [
  { name: 'epee', width: 300, height: 420 },
  { name: 'bouclier', width: 360, height: 360 },
  { name: 'or', width: 360, height: 300 },
];

const Bolt = () => (
  <svg viewBox="-20 -6 60 108">
    <path d="M0 0L-10 28 0 27-13 60 6 56-8 96 26 44 9 46 24 18 10 20 18 0Z" />
  </svg>
);

/** Arène de marbre noir et d'or, la nuit, sous l'orage. Le gardien suit le visiteur du regard. */
export function Olympus({ channel, lang }: WorldProps) {
  const fr = lang === 'fr';
  return (
    <>
      {/* Le manteau est le plus grand élément de la page : demandé avant la feuille de style. */}
      <link
        rel="preload"
        as="image"
        href="/pages/manteau-petite.webp"
        media="(max-width: 899px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/pages/manteau.webp"
        media="(min-width: 900px)"
        fetchPriority="high"
      />
      <Depth className="oly-hero">
        <div className="oly-stage" aria-hidden="true">
          <div className="oly-storm">
            <Bolt />
            <Bolt />
          </div>
          {['far', 'far', 'near', 'near'].map((depth, i) => (
            <div
              key={i}
              className={`oly-column oly-${depth}`}
              data-side={i % 2 ? 'right' : 'left'}
              {...far(depth === 'far' ? -7 : -16)}
            >
              <Sprite name="flamme" width={1600} height={260} className="oly-flame" />
              <Art name="colonne" width={300} height={960} />
            </div>
          ))}
          <div className="oly-guard">
            <Art name="lance" width={140} height={1240} className="oly-spear" />
            <Art name="lance" width={140} height={1240} className="oly-spear" />
            <Small name="manteau">
              <Art name="manteau" width={1100} height={1300} className="oly-cape" eager />
            </Small>
            <Art name="casque" width={720} height={720} className="oly-helmet" eager {...far(22, 8, 7)} />
          </div>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} className="oly-leaf" />
          ))}
        </div>
        <div className="oly-words">
          <h1 tabIndex={-1}>{localize(channel.title, lang)}</h1>
          <p className="oly-tag">{channel.pitch[0][lang]}</p>
          <p>{channel.description[lang]}</p>
          <p>
            <a className="oly-button" href="#installer">
              {fr ? 'Entrer dans l’arène' : 'Enter the arena'}
            </a>
          </p>
        </div>
      </Depth>
      <div className="oly-body">
        <section aria-labelledby="cards-title">
          <h2 id="cards-title">{fr ? 'Trois atouts en main' : 'Three cards in hand'}</h2>
          <ul className="oly-cards">
            {channel.features?.map((feature, i) => (
              <li key={feature.title.fr}>
                <div className="oly-relic">
                  <Art {...RELICS[i % RELICS.length]!} />
                </div>
                <h3>{feature.title[lang]}</h3>
                <p>{feature.text[lang]}</p>
              </li>
            ))}
          </ul>
        </section>
        <Captures channel={channel} lang={lang} title={fr ? 'Vu pendant une partie' : 'Seen during a game'} />
        <Install channel={channel} lang={lang} title={fr ? 'L’installer' : 'Install it'} />
        <Facts channel={channel} lang={lang} />
        <End channel={channel} lang={lang} />
      </div>
    </>
  );
}
