'use client';

import { useEffect, useState } from 'react';
import { coursework } from '@/data/lab';
import type { Lang } from '@/i18n/routes';
import { playSound } from '@/lib/sound';
import { Art, Out } from './parts';

/** Atelier d'inventeur : chaque projet est un objet sur l'étagère ; le choisir épingle ses papiers au tableau. */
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
        <div className="lab-machine" aria-hidden="true">
          <Art name="roue" width={320} height={320} className="lab-gear" eager />
          <Art name="roue" width={320} height={320} className="lab-gear" />
          <Art name="fiole" width={300} height={400} className="lab-flask" eager />
          <i className="lab-puff" />
          <i className="lab-puff" />
          <i className="lab-puff" />
          <Art name="lampe" width={420} height={520} className="lab-lamp" eager />
        </div>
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
      </section>
      {/* Le tableau de liège : les vrais papiers du projet choisi, rien d'autre. */}
      <section
        aria-label={fr ? 'Le projet choisi, au tableau' : 'The chosen project, on the board'}
        className="lab-board"
      >
        {coursework.map((project) => (
          <article key={project.id} id={project.id} hidden={open !== project.id}>
            <header>
              <h2>{project.title[lang]}</h2>
              <p>{project.term[lang]}</p>
            </header>
            <div className="lab-notes">
              <div>
                <h3>{fr ? 'Le sujet' : 'The brief'}</h3>
                <p>{project.brief[lang]}</p>
              </div>
              <div>
                <h3>{fr ? 'Ma part' : 'My part'}</h3>
                <p>{project.mine[lang]}</p>
              </div>
              <div>
                <h3>{fr ? 'Où ça en est' : 'Where it stands'}</h3>
                <p>{project.result[lang]}</p>
                <p>
                  {fr ? 'Outils : ' : 'Tools: '}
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
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
