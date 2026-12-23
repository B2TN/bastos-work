import type { ReactNode } from 'react';
import { LegalNotice } from '@/content/LegalNotice';
import { Privacy } from '@/content/Privacy';
import { Terms } from '@/content/Terms';
import { Accessibility } from '@/content/Accessibility';
import { worldFonts } from '@/app/world-fonts';
import { site } from '@/config/site';
import { bandUrl, channels, findChannel, localize, paginate, type Channel } from '@/data/channels';
import { getDictionary } from '@/i18n/dictionary';
import { channelPath, detailsPath, screenPath, type Lang, type ScreenId } from '@/i18n/routes';
import { ChannelGrid } from './ChannelGrid';
import { ChannelTile } from './ChannelTile';
import { Contact } from './Contact';
import { Launch } from './Launch';
import { About, Lab, Skills } from './lazy';
import { Loop } from './Loop';
import { Screen } from './Screen';
import { Settings } from './Settings';
import { Aero } from './worlds/Aero';
import { Olympus } from './worlds/Olympus';
import { Site } from './worlds/Site';

/** Grille du menu, rendue une fois par langue dans le layout. */
export function Grid({ lang }: { lang: Lang }) {
  const pages = paginate(channels);
  // Version de test : une deuxième page, pour essayer les flèches avant d'en avoir besoin.
  if (process.env.NEXT_PUBLIC_DEMO_PAGES) pages.push(...paginate(channels.slice(0, 5)));
  return (
    <ChannelGrid
      lang={lang}
      pages={pages.map((page) =>
        page.map((channel, index) =>
          channel ? (
            <ChannelTile
              key={channel.slug}
              slug={channel.slug}
              href={channelPath(channel.slug, lang)}
              title={localize(channel.title, lang)}
              subtitle={channel.subtitle[lang]}
            >
              <Loop film={channel.film} lang={lang} layer="menu" eager={index < 4} />
            </ChannelTile>
          ) : (
            <li key={index} className="tile-empty" aria-hidden="true" />
          ),
        ),
      )}
    />
  );
}

/** Ce que l'on voit en ouvrant une chaîne : son film, et deux boutons. */
export function LaunchPage({ slug, lang }: { slug: string; lang: Lang }) {
  const channel = findChannel(slug);
  if (!channel) return null;
  const t = getDictionary(lang);
  const { start } = channel;
  /** La liste tourne en rond : après la dernière chaîne vient la première. */
  const around = (step: number) => {
    const next = channels[(channels.indexOf(channel) + step + channels.length) % channels.length]!;
    return { href: channelPath(next.slug, lang), title: localize(next.title, lang) };
  };
  return (
    <Screen
      key={slug}
      lang={lang}
      origin={`channel:${slug}`}
      action={
        start === 'soon'
          ? { kind: 'soon' }
          : start === 'page'
            ? {
                kind: 'game',
                game: {
                  href: detailsPath(slug, lang),
                  title: localize(channel.title, lang),
                  film: channel.film,
                  band: bandUrl(channel.film),
                },
              }
            : { kind: 'site', href: start.href }
      }
      immersive
      neighbours={[around(-1), around(1)]}
    >
      <Launch
        film={channel.film}
        lang={lang}
        band={bandUrl(channel.film)}
        title={localize(channel.title, lang)}
        pitch={channel.pitch.map((sentence) => sentence[lang])}
        label={t.film}
      />
    </Screen>
  );
}

/** L'intérieur de chaque page lancée. Un univers = un composant, plus sa partie de src/app/worlds.css. */
function WorldView({ channel, lang }: { channel: Channel; lang: Lang }) {
  const words = { title: localize(channel.title, lang), lead: channel.description[lang], lang };
  switch (channel.world) {
    case 'aero':
      return <Aero channel={channel} lang={lang} />;
    case 'olympus':
      return <Olympus channel={channel} lang={lang} />;
    case 'site':
      return <Site channel={channel} lang={lang} />;
    case 'skills':
      return <Skills {...words} />;
    case 'lab':
      return <Lab {...words} />;
    case 'about':
      return <About {...words} />;
    default:
      return null;
  }
}

/** Derrière « Démarrer » : la page lancée comme un jeu, avec sa propre direction artistique. */
export function DetailsPage({ slug, lang }: { slug: string; lang: Lang }) {
  const channel = findChannel(slug);
  if (!channel?.world) return null;
  return (
    <Screen key={`${slug}-details`} lang={lang} origin={`channel:${slug}`} launched>
      <div className={`world w-${channel.world} ${worldFonts[channel.world]}`}>
        <WorldView channel={channel} lang={lang} />
      </div>
    </Screen>
  );
}

const documents: Record<Exclude<ScreenId, 'settings' | 'contact'>, (props: { lang: Lang }) => ReactNode> = {
  legal: LegalNotice,
  privacy: Privacy,
  terms: Terms,
  accessibility: Accessibility,
};

export function ScreenPage({ id, lang }: { id: ScreenId; lang: Lang }) {
  if (id === 'settings') {
    return (
      <Screen key={id} lang={lang} origin="settings">
        <Settings lang={lang} />
      </Screen>
    );
  }
  if (id === 'contact') {
    return (
      <Screen key={id} lang={lang} origin="contact">
        <Contact lang={lang} />
      </Screen>
    );
  }
  const t = getDictionary(lang);
  const Document = documents[id];
  return (
    <Screen
      key={id}
      lang={lang}
      origin="settings"
      secondary={{ href: screenPath('settings', lang), label: t.backToSettings }}
    >
      <article className="page prose">
        <h1 tabIndex={-1}>{t.legalNav[id]}</h1>
        <p className="hint">
          {t.updated}{' '}
          {new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(
            new Date(site.legalUpdated),
          )}
        </p>
        <Document lang={lang} />
      </article>
    </Screen>
  );
}
