import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LegalNotice } from '@/content/LegalNotice';
import { Privacy } from '@/content/Privacy';
import { Terms } from '@/content/Terms';
import { Accessibility } from '@/content/Accessibility';
import { identity, site } from '@/config/site';
import {
  channels,
  filmName,
  findChannel,
  localize,
  paginate,
  statusLabels,
  type Channel,
} from '@/data/channels';
import { experiments } from '@/data/lab';
import { skills } from '@/data/skills';
import { getDictionary } from '@/i18n/dictionary';
import { channelPath, detailsPath, screenPath, type Lang, type ScreenId } from '@/i18n/routes';
import { ChannelGrid } from './ChannelGrid';
import { ChannelTile } from './ChannelTile';
import { Contact } from './Contact';
import { Mark, SkillGlyph } from './Icons';
import { Launch } from './Launch';
import { Loop } from './Loop';
import { ActionLink, Screen } from './Screen';
import { Settings } from './Settings';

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
  return (
    <Screen
      key={slug}
      lang={lang}
      origin={`channel:${slug}`}
      action={{ kind: 'start', href: detailsPath(slug, lang) }}
      immersive
    >
      <Launch
        film={filmName(channel.film, lang)}
        sky={channel.sky}
        title={localize(channel.title, lang)}
        pitch={channel.pitch.map((sentence) => sentence[lang])}
        label={t.film}
      />
    </Screen>
  );
}

/** Derrière « Démarrer » : ce qu'est le projet, et comment l'avoir. */
export function DetailsPage({ slug, lang }: { slug: string; lang: Lang }) {
  const channel = findChannel(slug);
  if (!channel) return null;
  const t = getDictionary(lang);
  const status = [statusLabels[channel.status][lang], channel.statusNote?.[lang]].filter(Boolean).join(', ');

  return (
    <Screen
      key={`${slug}-details`}
      lang={lang}
      origin={`channel:${slug}`}
      action={channel.action}
      accent={channel.color}
    >
      <header className="banner" style={{ background: `linear-gradient(${channel.sky.join(', ')})` }}>
        <div className="banner-inner">
          <div className="banner-scene">
            <Loop film={channel.film} lang={lang} layer="screen" eager />
          </div>
          <div className="banner-title">
            <h1 tabIndex={-1}>{localize(channel.title, lang)}</h1>
            <p className="banner-subtitle">{channel.subtitle[lang]}</p>
          </div>
        </div>
      </header>
      <div className="channel-body">
        <div className="channel-text">
          {channel.extra === 'about' ? (
            <p className="brand">
              <span className="brand-badge">
                <Mark size={64} />
              </span>
              <span>
                <strong>{site.studio}</strong>
                <span className="hint">{site.owner}</span>
              </span>
            </p>
          ) : null}
          <p className="lead">{channel.description[lang]}</p>
          <section className="access" aria-labelledby="access-title">
            <h2 id="access-title">{channel.extra ? t.further : t.access}</h2>
            <ol>
              {channel.access.map((step) => (
                <li key={step.fr}>{step[lang]}</li>
              ))}
            </ol>
            {channel.action ? <ActionLink lang={lang} action={channel.action} /> : null}
          </section>
          {channel.extra ? <Extra kind={channel.extra} lang={lang} /> : null}
          {channel.features ? (
            <section aria-label={t.features}>
              <dl className="features">
                {channel.features.map((feature) => (
                  <div key={feature.title.fr}>
                    <dt>{feature.title[lang]}</dt>
                    <dd>{feature.text[lang]}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>
        <Facts channel={channel} status={status} lang={lang} />
        {channel.captures ? (
          <section className="captures" aria-labelledby="captures-title">
            <h2 id="captures-title">
              {channel.captures.some((capture) => !capture.drawing) ? t.captures : t.visuals}
            </h2>
            <ul>
              {channel.captures.map((capture) => (
                <li key={capture.src} data-wide={capture.width > capture.height * 4 || undefined}>
                  <figure>
                    <Image
                      src={capture.src}
                      width={capture.width}
                      height={capture.height}
                      alt={capture.alt[lang]}
                      loading="lazy"
                    />
                    <figcaption>{capture.caption[lang]}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {channel.notice ? <p className="notice">{channel.notice[lang]}</p> : null}
      </div>
    </Screen>
  );
}

function Facts({ channel, status, lang }: { channel: Channel; status: string; lang: Lang }) {
  const t = getDictionary(lang);
  return (
    <dl className="facts">
      <div>
        <dt>{t.facts.status}</dt>
        <dd>{status}</dd>
      </div>
      {channel.platforms ? (
        <div>
          <dt>{t.facts.platforms}</dt>
          <dd>{channel.platforms[lang]}</dd>
        </div>
      ) : null}
      {channel.stack.length > 0 ? (
        <div>
          <dt>{t.facts.stack}</dt>
          <dd>{channel.stack.join(', ')}</dd>
        </div>
      ) : null}
      {channel.license ? (
        <div>
          <dt>{t.facts.license}</dt>
          <dd>{channel.license}</dd>
        </div>
      ) : null}
      {channel.links ? (
        <div>
          <dt>{t.facts.links}</dt>
          {channel.links.map((link) => (
            <dd key={link.href}>
              <a href={link.href} target="_blank" rel="noopener">
                {link.label[lang]}
              </a>
            </dd>
          ))}
        </div>
      ) : null}
    </dl>
  );
}

function Extra({ kind, lang }: { kind: NonNullable<Channel['extra']>; lang: Lang }) {
  if (kind === 'skills') {
    return (
      <ul className="skills">
        {skills.map((skill) => {
          const channel = findChannel(skill.channel);
          return (
            <li key={skill.icon}>
              <span className={`skill-orb skill-${skill.icon}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <SkillGlyph icon={skill.icon} />
                </svg>
              </span>
              <div>
                <h2>{skill.title[lang]}</h2>
                <p>{skill.text[lang]}</p>
                {channel ? (
                  <Link href={channelPath(channel.slug, lang)} scroll={false}>
                    {lang === 'fr' ? 'Voir la chaîne' : 'Open the channel'} {localize(channel.title, lang)}
                  </Link>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }
  if (kind === 'lab') {
    return (
      <dl className="features">
        {experiments.map((experiment) => (
          <div key={experiment.title.fr}>
            <dt>{experiment.title[lang]}</dt>
            <dd>
              {experiment.text[lang]}
              <small className="hint">{experiment.tools.join(', ')}</small>
              {experiment.href ? (
                <a href={experiment.href} target="_blank" rel="noopener">
                  {lang === 'fr' ? 'Voir l’essai' : 'See the experiment'}
                </a>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <>
      <dl className="features">
        <div>
          <dt>{lang === 'fr' ? 'Ce que je cherche' : 'What I am looking for'}</dt>
          <dd>
            {lang === 'fr'
              ? 'Des missions freelance et des projets à construire à plusieurs : site, application, outil Windows, automatisation ou jeu.'
              : 'Freelance work and projects to build with others: a site, an app, a Windows tool, automation or a game.'}
          </dd>
        </div>
        {identity.background ? (
          <div>
            <dt>{lang === 'fr' ? 'Mon parcours' : 'My background'}</dt>
            <dd>{identity.background[lang]}</dd>
          </div>
        ) : null}
      </dl>
      {identity.photo ? (
        <Image src={identity.photo} width={220} height={220} alt={site.owner} className="portrait" />
      ) : null}
    </>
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
