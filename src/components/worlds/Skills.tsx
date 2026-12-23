'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { findChannel, localize } from '@/data/channels';
import { coursework } from '@/data/lab';
import { GAUGE, skills } from '@/data/skills';
import { channelPath, detailsPath, type Lang } from '@/i18n/routes';
import { playSound } from '@/lib/sound';
import { Art } from './parts';

/** Nom et adresse de chaque projet cité, chaîne du site ou objet du Lab. */
function resolve(project: { channel: string } | { lab: string }, lang: Lang) {
  if ('channel' in project) {
    const channel = findChannel(project.channel)!;
    return { name: localize(channel.title, lang), href: channelPath(channel.slug, lang) };
  }
  const work = coursework.find(({ id }) => id === project.lab)!;
  return { name: work.title[lang], href: `${detailsPath('lab', lang)}#${work.id}` };
}

/** Petits signes qui flottent autour du personnage : la langue qu'il parle. */
const GLYPHS: Record<string, string[]> = {
  c: ['int', '*p', '{ }', ';'],
  python: ['def', '>>>', '[ ]', ':'],
  web: ['<a>', '#id', '</>', '::'],
  bdd: ['SELECT', 'JOIN', '*', 'id'],
  typescript: ['type', '=>', '<T>', '?.'],
  dart: ['final', 'Widget', '()', '??'],
  luau: ['local', 'end', '..', 'nil'],
};

/** Écran de sélection d'un jeu de rôle. Onglets ARIA : flèches pour changer, tous les panneaux dans la page. */
export function Skills({ title, lead, lang }: { title: string; lead: string; lang: Lang }) {
  const fr = lang === 'fr';
  const [chosen, setChosen] = useState(0);
  const [first, setFirst] = useState(true);
  // Les autres tenues arrivent après la page : changer de langage ne montre jamais un trou.
  useEffect(() => {
    const timer = setTimeout(
      () => skills.forEach((_, i) => void (new Image().src = `/pages/heros-${i}.webp`)),
      1800,
    );
    return () => clearTimeout(timer);
  }, []);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const choose = (index: number) => {
    const next = (index + skills.length) % skills.length;
    if (next !== chosen) setFirst(false);
    setChosen(next);
    tabs.current[next]?.focus();
    playSound('click');
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const next = step ? chosen + step : { Home: 0, End: skills.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
  };
  return (
    <div className="rpg">
      <header>
        <h1 tabIndex={-1}>{title}</h1>
        <p>{lead}</p>
      </header>
      <div className="rpg-hero" aria-hidden="true">
        {/* `key` : chaque choix rejoue la pirouette, avec la tenue du langage. */}
        <div key={chosen} className="rpg-swap" data-first={first || undefined}>
          <Art name={`heros-${chosen}`} width={740} height={776} eager />
          <i className="rpg-ring" />
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} className="rpg-spark" style={{ '--i': i } as React.CSSProperties} />
          ))}
          {GLYPHS[skills[chosen]!.id]?.map((glyph, i) => (
            <b key={glyph} className="rpg-glyph" style={{ '--i': i } as React.CSSProperties}>
              {glyph}
            </b>
          ))}
        </div>
      </div>
      <div className="rpg-tabs" role="tablist" aria-label={title} onKeyDown={onKeyDown}>
        {skills.map((skill, index) => (
          <button
            key={skill.id}
            ref={(node) => void (tabs.current[index] = node)}
            type="button"
            role="tab"
            id={`tab-${skill.id}`}
            aria-controls={`skill-${skill.id}`}
            aria-selected={index === chosen}
            tabIndex={index === chosen ? 0 : -1}
            onPointerEnter={() => playSound('hover')}
            onClick={() => choose(index)}
          >
            <span className="rpg-badge" style={{ '--n': index } as React.CSSProperties} />
            {skill.title[lang]}
          </button>
        ))}
      </div>
      {skills.map((skill, index) => (
        <section
          key={skill.id}
          role="tabpanel"
          id={`skill-${skill.id}`}
          aria-labelledby={`tab-${skill.id}`}
          className="rpg-sheet"
          hidden={index !== chosen}
        >
          <h2>{skill.title[lang]}</h2>
          <p
            className="rpg-gauge"
            role="img"
            aria-label={
              fr
                ? `${skill.projects.length} projet${skill.projects.length > 1 ? 's' : ''}`
                : `${skill.projects.length} project${skill.projects.length > 1 ? 's' : ''}`
            }
          >
            {Array.from({ length: GAUGE }, (_, i) => (
              <i key={i} data-on={i < skill.projects.length || undefined} />
            ))}
          </p>
          <p>{skill.text[lang]}</p>
          <h3>{fr ? 'Débloquée avec' : 'Unlocked with'}</h3>
          <ul>
            {skill.projects.map((project) => {
              const { name, href } = resolve(project, lang);
              return (
                <li key={href}>
                  <Link href={href} scroll={false}>
                    {name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
