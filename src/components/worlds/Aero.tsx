import { localize } from '@/data/channels';
import { Art, Captures, End, Facts, Install, type WorldProps } from './parts';

/** Salon des années 2000, façon Frutiger Aero : ciel, herbe, eau, verre, et une télé qui change de chaîne. */
export function Aero({ channel, lang }: WorldProps) {
  const fr = lang === 'fr';
  return (
    <>
      <header className="aero-hero">
        <div className="aero-sky" aria-hidden="true">
          <i className="aero-cloud" />
          <i className="aero-cloud" />
          <i className="aero-hill" />
          <i className="aero-hill" />
          <i className="aero-grass" />
          <i className="aero-water" />
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} className="aero-bubble" />
          ))}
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
        {/* Le poste : quatre programmes inventés défilent derrière la vitre. */}
        <div className="aero-tv" aria-hidden="true">
          <Art name="tv" width={1000} height={700} eager />
          <div className="aero-screen scan">
            <Art name="programmes" width={1920} height={352} eager />
          </div>
        </div>
      </header>
      <div className="aero-body">
        <section id="programme" className="aero-guide" aria-labelledby="programme-title">
          <h2 id="programme-title">{fr ? 'Au programme' : 'On the line-up'}</h2>
          <ol>
            {channel.features?.map((feature) => (
              <li key={feature.title.fr}>
                <h3>{feature.title[lang]}</h3>
                <p>{feature.text[lang]}</p>
              </li>
            ))}
          </ol>
        </section>
        <Captures channel={channel} lang={lang} title={fr ? 'À l’écran' : 'On screen'} />
        <Install channel={channel} lang={lang} title={fr ? 'L’installer chez vous' : 'Install it at home'} />
        <Facts channel={channel} lang={lang} />
        <End channel={channel} lang={lang} />
      </div>
    </>
  );
}
