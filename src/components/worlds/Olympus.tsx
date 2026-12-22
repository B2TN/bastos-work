import { localize } from '@/data/channels';
import { Art, Captures, End, Facts, Install, type WorldProps } from './parts';

/** Une carte par fonction, dans l'ordre de `features`. */
const RELICS = [
  { name: 'epee', width: 300, height: 420 },
  { name: 'bouclier', width: 360, height: 360 },
  { name: 'or', width: 360, height: 300 },
];

/** Arène de marbre noir et d'or, la nuit, sous l'orage. Les fonctions sont des cartes de champion. */
export function Olympus({ channel, lang }: WorldProps) {
  const fr = lang === 'fr';
  return (
    <>
      <header className="oly-hero">
        <div className="oly-storm" aria-hidden="true">
          <svg viewBox="-20 -6 60 108">
            <path d="M0 0L-10 28 0 27-13 60 6 56-8 96 26 44 9 46 24 18 10 20 18 0Z" />
          </svg>
          <svg viewBox="-20 -6 60 108">
            <path d="M0 0L-10 28 0 27-13 60 6 56-8 96 26 44 9 46 24 18 10 20 18 0Z" />
          </svg>
        </div>
        <Art name="colonne" width={300} height={900} className="oly-column" eager />
        <div className="oly-words">
          <Art name="casque" width={720} height={720} className="oly-helmet" eager />
          <h1 tabIndex={-1}>{localize(channel.title, lang)}</h1>
          <p className="oly-tag">{channel.pitch[0][lang]}</p>
          <p>{channel.description[lang]}</p>
          <p>
            <a className="oly-button" href="#installer">
              {fr ? 'Entrer dans l’arène' : 'Enter the arena'}
            </a>
          </p>
        </div>
        <Art name="colonne" width={300} height={900} className="oly-column" eager />
      </header>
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
