'use client';

import { useEffect, useState } from 'react';
import { coursework, experiments } from '@/data/lab';
import type { Lang } from '@/i18n/routes';
import { playSound } from '@/lib/sound';
import { Art, Out } from './parts';

/** Atelier d'inventeur : chaque projet est un objet sur l'étagère, que l'on ouvre ; les essais sont au liège. */
export function Lab({ title, lead, lang }: { title: string; lead: string; lang: Lang }) {
  const fr = lang === 'fr';
  const [open, setOpen] = useState(coursework[0]!.id);

  // Lien depuis Compétences : l'objet visé est déjà ouvert.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (!coursework.some((project) => project.id === id)) return;
    const timer = setTimeout(() => {
      setOpen(id);
      document.getElementById(`objet-${id}`)?.focus();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="lab">
      <header>
        <h1 tabIndex={-1}>{title}</h1>
        <p>{lead}</p>
        <Art name="lampe" width={420} height={520} className="lab-lamp" eager />
      </header>
      <section aria-labelledby="shelf-title">
        <h2 id="shelf-title">{fr ? 'Projets de BUT, sur l’étagère' : 'Degree projects, on the shelf'}</h2>
        <ul className="lab-shelf">
          {coursework.map((project) => (
            <li key={project.id}>
              <button
                type="button"
                id={`objet-${project.id}`}
                aria-expanded={open === project.id}
                aria-controls={project.id}
                onPointerEnter={() => playSound('hover')}
                onClick={() => {
                  setOpen(project.id);
                  playSound('open');
                }}
              >
                <Art {...project.object} eager />
                <span className="lab-label">{project.label}</span>
                <span className="lab-name">{project.title[lang]}</span>
              </button>
            </li>
          ))}
        </ul>
        {coursework.map((project) => (
          <article key={project.id} id={project.id} className="lab-sheet" hidden={open !== project.id}>
            <h3>{project.title[lang]}</h3>
            <p className="w-small">{project.term[lang]}</p>
            <div className="lab-columns">
              <div>
                <h4>{fr ? 'Le sujet' : 'The brief'}</h4>
                <p>{project.brief[lang]}</p>
              </div>
              <div>
                <h4>{fr ? 'Ma part' : 'My part'}</h4>
                <p>{project.mine[lang]}</p>
              </div>
            </div>
            <p>
              <strong>{project.result[lang]}</strong>
            </p>
            <p>
              {fr ? 'Outils : ' : 'Tools: '}
              {project.tools.map((tool) => (fr ? tool : tool.replace(' et ', ' and '))).join(', ')}.
            </p>
            {project.links ? (
              <p className="w-links">
                {project.links.map((link) => (
                  <Out key={link.href} href={link.href}>
                    {link.label[lang]}
                  </Out>
                ))}
              </p>
            ) : null}
          </article>
        ))}
      </section>
      <section aria-labelledby="board-title" className="lab-board">
        <h2 id="board-title">{fr ? 'Essais, épinglés au tableau' : 'Experiments, pinned to the board'}</h2>
        <ul>
          {experiments.map((experiment) => (
            <li key={experiment.title.fr}>
              <h3>{experiment.title[lang]}</h3>
              <p>{experiment.text[lang]}</p>
              <p className="w-small">{experiment.tools.join(', ')}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
