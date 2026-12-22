'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { identity, site } from '@/config/site';
import { detailsPath, screenPath, type Lang } from '@/i18n/routes';
import { motionReduced } from '@/lib/prefs';

/**
 * Promenade dans un village la nuit. La rue glisse derrière le texte pendant que l'on descend la page :
 * la maison, l'école, l'atelier, puis la boîte aux lettres.
 * Animations réduites : la rue saute d'un lieu à l'autre au lieu de défiler.
 */
export function About({ title, lead, lang }: { title: string; lead: string; lang: Lang }) {
  const fr = lang === 'fr';
  const walk = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = walk.current;
    const scroller = element?.closest<HTMLElement>('.screen-scroll');
    if (!element || !scroller) return;
    let frame = 0;
    const stops = [...element.querySelectorAll<HTMLElement>('.town-place')];
    const update = () => {
      frame = 0;
      const middle = scroller.scrollTop + scroller.clientHeight / 2;
      const centers = stops.map((stop) => stop.offsetTop + stop.offsetHeight / 2);
      // Position entre deux lieux, en nombre de lieux.
      let at = centers.findIndex((center) => center > middle);
      if (at === -1) at = centers.length;
      const [a, b] = [centers[at - 1], centers[at]];
      const exact =
        a === undefined ? 0 : b === undefined ? centers.length - 1 : at - 1 + (middle - a) / (b - a);
      element.style.setProperty('--walk', String(motionReduced() ? Math.round(exact) : exact));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const place = (id: string, name: string, body: ReactNode) => (
    <section className="town-place" aria-labelledby={id}>
      <div className="town-sign">
        <h2 id={id}>{name}</h2>
        {body}
      </div>
    </section>
  );
  return (
    <div className="town" ref={walk}>
      {/* La rue est le plus grand élément de la page : demandée avant la feuille de style. Mêmes seuils que worlds.css. */}
      <link
        rel="preload"
        as="image"
        href="/pages/rue-petite.webp"
        media="(max-width: 899px)"
        fetchPriority="high"
      />
      <link rel="preload" as="image" href="/pages/rue.webp" media="(min-width: 900px)" fetchPriority="high" />
      <div className="town-view" aria-hidden="true">
        <i className="town-stars" />
        <i className="town-moon" />
        <i className="town-far" />
        <i className="town-street" />
      </div>
      <section className="town-place">
        <div className="town-sign">
          <h1 tabIndex={-1}>{title}</h1>
          <p>{lead}</p>
          {identity.photo ? (
            <Image src={identity.photo} width={160} height={160} alt={site.owner} className="town-photo" />
          ) : null}
          <p className="w-small">
            {fr ? 'Descendez la page pour marcher dans la rue.' : 'Scroll down to walk along the street.'}
          </p>
        </div>
      </section>
      {place(
        'ecole',
        fr ? 'L’école' : 'The school',
        <>
          <p>
            {fr
              ? 'J’y prépare un BUT informatique : le C, le SQL, le web, et le travail à plusieurs.'
              : 'This is where I study for a BUT in computer science: C, SQL, the web, and working with others.'}
          </p>
          {identity.background ? <p>{identity.background[lang]}</p> : null}
          <p>
            <Link className="w-link" href={detailsPath('lab', lang)} scroll={false}>
              {fr ? 'Voir mes projets de BUT' : 'See my degree projects'}
            </Link>
          </p>
        </>,
      )}
      {place(
        'atelier',
        fr ? 'L’atelier' : 'The workshop',
        <>
          <p>
            {fr
              ? 'L’enseigne dit bastos.work. J’y fabrique un lecteur pour la télé, un site pour réviser, un compagnon de jeu, et ce menu.'
              : 'The sign says bastos.work. I build a player for the TV, a study site, a game companion, and this menu.'}
          </p>
          <p className="w-links">
            <Link className="w-link" href={detailsPath('competences', lang)} scroll={false}>
              {fr ? 'Voir mes compétences' : 'See my skills'}
            </Link>
            <a className="w-link" href={site.github} target="_blank" rel="noopener">
              {fr ? 'Profil GitHub' : 'GitHub profile'}
            </a>
          </p>
        </>,
      )}
      {place(
        'courrier',
        fr ? 'La boîte aux lettres' : 'The mailbox',
        <>
          <p>
            {fr
              ? 'Je cherche des missions freelance et des projets à construire à plusieurs : site, application, outil Windows, automatisation ou jeu.'
              : 'I am looking for freelance work and projects to build with others: a site, an app, a Windows tool, automation or a game.'}
          </p>
          <p>
            <Link className="w-link" href={screenPath('contact', lang)} scroll={false}>
              {fr ? 'Glisser une lettre dans la boîte' : 'Drop a letter in the box'}
            </Link>
          </p>
        </>,
      )}
    </div>
  );
}
