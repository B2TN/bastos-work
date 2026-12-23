import Image from 'next/image';
import Link from 'next/link';
import { statusLabels, type Channel } from '@/data/channels';
import { getDictionary } from '@/i18n/dictionary';
import { screenPath, type Lang, type Localized } from '@/i18n/routes';

/** Morceaux communs aux pages lancées. Leur contenu est partagé, leur apparence vient de chaque univers. */
export interface WorldProps {
  channel: Channel;
  lang: Lang;
}

/** Relief d'un calque de `Depth` : son écart en pixels à chaque bout de l'écran, et son penchant en degrés. */
export const far = (x: number, y = 0, turn = 0) => ({ 'data-depth': `${x} ${y} ${turn}` });

/** Calque dessiné (video/src/art.tsx). Décor par défaut, donc sans texte de remplacement. */
export const Art = ({
  name,
  width,
  height,
  className,
  alt = '',
  eager = false,
  ...rest
}: {
  name: string;
  width: number;
  height: number;
  className?: string;
  alt?: string;
  eager?: boolean;
  'data-depth'?: string;
}) => (
  // Image déjà à la bonne taille : next/image n'apporterait rien en export statique.
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={`/pages/${name}.webp`}
    width={width}
    height={height}
    alt={alt}
    className={className}
    loading={eager ? 'eager' : 'lazy'}
    fetchPriority={eager ? 'high' : undefined}
    decoding={eager ? 'sync' : 'async'}
    {...rest}
  />
);

/** Calque servi en plus petit sur téléphone (`SMALL` dans video/render.mjs). */
export const Small = ({ name, children }: { name: string; children: React.ReactNode }) => (
  <picture>
    <source media="(max-width: 899px)" srcSet={`/pages/${name}-petite.webp`} />
    {children}
  </picture>
);

/** Fichiers à télécharger sur place, puis la marche à suivre par appareil. */
export function Install({ channel, lang, title }: WorldProps & { title: string }) {
  const { install } = channel;
  if (!install) return null;
  const t = getDictionary(lang);
  return (
    <section id="installer" className="w-install" aria-labelledby="install-title">
      <h2 id="install-title">{title}</h2>
      <ul className="w-files">
        {install.files.map((file) => (
          <li key={file.href}>
            <a href={file.href} download>
              <strong>{file.label[lang]}</strong>
              <span>{file.note[lang]}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="w-small">{t.installSource}</p>
      <div className="w-guides">
        {install.guides.map((guide) => (
          <div key={guide.title.fr}>
            <h3>{guide.title[lang]}</h3>
            <ol>
              {guide.steps.map((step) => (
                <li key={step.fr}>{step[lang]}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <p className="w-warning">{install.warning[lang]}</p>
    </section>
  );
}

export function Captures({ channel, lang, title }: WorldProps & { title: string }) {
  if (!channel.captures) return null;
  return (
    <section className="w-captures" aria-labelledby="captures-title">
      <h2 id="captures-title">{title}</h2>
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
  );
}

export function Facts({ channel, lang }: WorldProps) {
  const t = getDictionary(lang).facts;
  const rows: [string, string | undefined][] = [
    [t.status, [statusLabels[channel.status][lang], channel.statusNote?.[lang]].filter(Boolean).join(', ')],
    [t.platforms, channel.platforms?.[lang]],
    [t.stack, channel.stack.join(', ') || undefined],
    [t.license, channel.license],
  ];
  return (
    <dl className="w-facts">
      {rows.map(([name, value]) =>
        value ? (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

export const Out = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noopener" className="w-link">
    {children}
  </a>
);

/** Bas de page : code source, mentions, contact. */
export function End({ channel, lang, invite }: WorldProps & { invite?: Localized }) {
  return (
    <footer className="w-end">
      {invite ? <p>{invite[lang]}</p> : null}
      <p className="w-links">
        {channel.links?.map((link) => (
          <Out key={link.href} href={link.href}>
            {link.label[lang]}
          </Out>
        ))}
        <Link href={screenPath('contact', lang)} scroll={false} className="w-link">
          {lang === 'fr' ? 'Écrire un message' : 'Write a message'}
        </Link>
      </p>
      {channel.notice ? <p className="w-small">{channel.notice[lang]}</p> : null}
    </footer>
  );
}
