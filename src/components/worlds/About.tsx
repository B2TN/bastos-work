'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { identity, site } from '@/config/site';
import { detailsPath, screenPath, type Lang } from '@/i18n/routes';
import { animate, settle as leave } from '@/lib/frame';
import { motionReduced } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { atRest, spring, stepSpring } from '@/lib/spring';
import { PageArrow } from '../Icons';
import { Art } from './parts';
import { Sprite } from './Sprite';

/** Abscisse de chaque lieu sur le dessin de la rue (video/src/art.tsx), en part de sa largeur. */
const STOPS = [0.2588, 0.4781, 0.6886, 0.8535];
const LAST = STOPS.length - 1;
/** La rue fait 4560 × 560. */
const RATIO = 4560 / 560;
const SLICES = 24;
/** Cheminées qui fument : abscisse et hauteur, en pour cent du dessin de la rue. */
const CHIMNEYS = [
  [9.4, 32],
  [27.3, 26],
  [40.2, 41],
  [55.2, 45],
  [76.6, 37],
];

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const streetAt = (place: number) => {
  const from = clamp(Math.floor(place), 0, LAST - 1);
  return mix(STOPS[from]!, STOPS[from + 1]!, place - from);
};

/**
 * Promenade dans un village la nuit. On attrape le promeneur et on le tire dans la rue : la maison, l'école,
 * l'atelier, la boîte aux lettres. Mêmes trajets à la molette, au doigt sur la rue, et aux flèches : les deux qui
 * l'encadrent à l'écran, ou celles du clavier.
 * Sans JavaScript, les quatre panneaux se lisent l'un sous l'autre.
 */
export function About({ title, lead, lang }: { title: string; lead: string; lang: Lang }) {
  const fr = lang === 'fr';
  const root = useRef<HTMLDivElement>(null);
  const street = useRef<HTMLDivElement>(null);
  const walker = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);
  const steps = useRef<HTMLElement>(null);
  const [place, setPlace] = useState(0);
  /** Le visiteur a compris : la bulle s'efface. */
  const [used, setUsed] = useState(false);
  const [held, setHeld] = useState(false);
  const world = useRef({ at: spring(0), goal: 0, hold: false, walked: 0, x: 0, side: 1, lit: '' });
  const grab = useRef({ x: 0, from: 0, scale: 1, speed: 0, time: 0, seen: 0 });

  /** Où se trouve le promeneur à l'écran : à gauche au début de la rue, à droite au bout. */
  const share = (at: number) => (innerWidth < 900 ? mix(0.29, 0.71, at / LAST) : mix(0.2, 0.8, at / LAST));

  const paint = useCallback(() => {
    const [element, road, person] = [root.current, street.current, walker.current];
    const [hills, body] = [far.current?.firstElementChild, person?.querySelector<HTMLElement>('.town-body')];
    const legs = body?.querySelector('img');
    if (!element || !road || !person || !body || !legs || !(hills instanceof HTMLElement)) return;
    const w = world.current;
    const at = w.at.value;
    const [view, width] = [element.clientWidth, road.offsetHeight * RATIO];
    const x = view * share(at);
    const camera = width * streetAt(clamp(at, 0, LAST)) - x;
    const position = camera + x;
    // Les jambes suivent la distance parcourue, jamais une horloge : les pieds ne glissent pas.
    const moved = position - w.x;
    w.x = position;
    if (Math.abs(moved) < view) w.walked += Math.abs(moved);
    if (Math.abs(moved) > 0.6) w.side = moved > 0 ? 1 : -1;
    const stride = road.offsetHeight * 0.042;
    const walking = w.hold || Math.abs(w.at.speed) > 0.05;
    const pose = walking ? Math.floor(w.walked / stride) % 8 : 0;
    // Écrit sur chaque calque, jamais en variable CSS sur la page : seul ce qui bouge est recalculé.
    road.style.transform = `translate3d(${(-camera).toFixed(1)}px, 0, 0)`;
    hills.style.transform = `translate3d(${(-camera * 0.15).toFixed(1)}px, 0, 0)`;
    person.style.transform = `translate3d(${x.toFixed(1)}px, ${walking && pose % 4 < 2 ? '-1.5%' : '0'}, 0)`;
    if (steps.current) steps.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    body.style.transform = `scaleX(${w.side})`;
    legs.style.transform = `translateX(${pose * -12.5}%)`;
    // Les fenêtres s'allument au passage.
    const near = Array.from({ length: SLICES }, (_, i) =>
      Math.abs((i + 0.5) / SLICES - position / width) < 0.13 ? 1 : 0,
    );
    if (near.join('') === w.lit) return;
    w.lit = near.join('');
    road.querySelectorAll('.town-lit').forEach((slice, i) => slice.toggleAttribute('data-on', near[i] === 1));
  }, []);

  const tick = useCallback(
    (seconds: number) => {
      const w = world.current;
      if (!w.hold) stepSpring(w.at, w.goal, 0.85, 0.92, seconds);
      paint();
      if (!w.hold && atRest(w.at, w.goal, 0.002)) {
        w.at.value = w.goal;
        w.at.speed = 0;
        paint();
        return false;
      }
      return true;
    },
    [paint],
  );

  const go = useCallback(
    (goal: number) => {
      const w = world.current;
      w.goal = clamp(goal, 0, LAST);
      setPlace(Math.round(w.goal));
      if (motionReduced()) {
        w.at.value = w.goal;
        paint();
      } else animate(tick);
    },
    [paint, tick],
  );
  const visit = (index: number) => {
    setUsed(true);
    if (index === place) return;
    playSound('click');
    go(index);
  };

  useEffect(() => {
    const element = root.current;
    const w = world.current;
    if (!element) return;
    paint();
    const onResize = () => paint();
    /** Flèches gauche et droite, où que soit le focus : le village entier leur répond. */
    const onKey = (event: globalThis.KeyboardEvent) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      setUsed(true);
      go(Math.round(w.goal) + step);
    };
    let settle: ReturnType<typeof setTimeout>;
    const onWheel = (event: WheelEvent) => {
      const sign = event.target instanceof Element ? event.target.closest('.town-sign') : null;
      if (event.ctrlKey || (sign && sign.scrollHeight > sign.clientHeight + 2)) return;
      event.preventDefault();
      setUsed(true);
      const pixels = (event.deltaY || event.deltaX) * (event.deltaMode === 1 ? 30 : 1);
      go(w.goal + clamp(pixels, -160, 160) / 420);
      clearTimeout(settle);
      // Un seul cran de molette suffit pour avancer d'un lieu : sans cet élan, il revenait sur ses pas.
      settle = setTimeout(() => go(Math.round(w.goal + Math.sign(pixels) * 0.35)), 220);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(settle);
      leave(tick);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      element.removeEventListener('wheel', onWheel);
    };
  }, [go, paint, tick]);

  /** `data-drag` vaut `walker` : on tire le personnage. `street` : on tire la rue sous lui, dans l'autre sens. */
  const onDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || !root.current || !street.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const w = world.current;
    const view = root.current.clientWidth;
    const across = (view * (share(LAST) - share(0))) / LAST;
    const along = street.current.offsetHeight * RATIO * ((STOPS[LAST]! - STOPS[0]!) / LAST) - across;
    grab.current = {
      x: event.clientX,
      from: w.at.value,
      scale: event.currentTarget.dataset.drag === 'walker' ? 1 / across : -1 / along,
      speed: 0,
      time: event.timeStamp,
      seen: event.clientX,
    };
    w.hold = true;
    w.at.speed = 0;
    setHeld(true);
    if (!motionReduced()) animate(tick);
  };
  const onMove = (event: PointerEvent<HTMLElement>) => {
    const w = world.current;
    const g = grab.current;
    if (!w.hold) return;
    const wanted = g.from + (event.clientX - g.x) * g.scale;
    // Au bout de la rue, il résiste au lieu de s'arrêter net.
    const inside = clamp(wanted, 0, LAST);
    w.at.value = inside + Math.tanh((wanted - inside) * 2) * 0.12;
    const seconds = Math.max(1, event.timeStamp - g.time) / 1000;
    g.speed = mix(g.speed, ((event.clientX - g.seen) * g.scale) / seconds, 0.4);
    g.time = event.timeStamp;
    g.seen = event.clientX;
    if (Math.abs(event.clientX - g.x) > 8) setUsed(true);
    setPlace(Math.round(inside));
    if (motionReduced()) paint();
  };
  const onUp = () => {
    const w = world.current;
    if (!w.hold) return;
    w.hold = false;
    setHeld(false);
    // Il continue sur sa lancée jusqu'au lieu le plus proche.
    w.at.speed = clamp(grab.current.speed, -4, 4);
    go(Math.round(clamp(w.at.value + w.at.speed * 0.22, 0, LAST)));
  };
  const drag = { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 1, PageDown: -1 }[
      event.key
    ];
    const next = step ? place + step : { Home: 0, End: LAST }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    visit(clamp(next, 0, LAST));
  };

  const places: { id: string; name: string; body: ReactNode }[] = [
    {
      id: 'maison',
      name: fr ? 'La maison' : 'The house',
      body: (
        <>
          <h1 tabIndex={-1} id="maison">
            {title}
          </h1>
          <p>{lead}</p>
          {identity.photo ? (
            <Image src={identity.photo} width={160} height={160} alt={site.owner} className="town-photo" />
          ) : null}
        </>
      ),
    },
    {
      id: 'ecole',
      name: fr ? 'L’école' : 'The school',
      body: (
        <>
          <p>
            {fr
              ? 'J’y prépare un BUT informatique : le C, le SQL, le web, et le travail à plusieurs.'
              : 'This is where I study for a BUT in computer science: C, SQL, the web, and working with others.'}
          </p>
          {identity.background ? <p>{identity.background[lang]}</p> : null}
          <p>
            <Link className="w-link" href={detailsPath('lab', lang)} scroll={false}>
              {fr ? 'Voir mes projets de BUT' : 'See my degree projects'}
            </Link>
          </p>
        </>
      ),
    },
    {
      id: 'atelier',
      name: fr ? 'L’atelier' : 'The workshop',
      body: (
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
        </>
      ),
    },
    {
      id: 'courrier',
      name: fr ? 'La boîte aux lettres' : 'The mailbox',
      body: (
        <>
          <p>
            {fr
              ? 'Je cherche des missions freelance et des projets à construire à plusieurs : site, application, outil Windows, automatisation ou jeu.'
              : 'I am looking for freelance work and projects to build with others: a site, an app, a Windows tool, automation or a game.'}
          </p>
          <p>
            <Link className="w-link" href={screenPath('contact', lang)} scroll={false}>
              {fr ? 'Glisser une lettre dans la boîte' : 'Drop a letter in the box'}
            </Link>
          </p>
        </>
      ),
    },
  ];

  return (
    <div className="town" ref={root} data-held={held || undefined}>
      {/* La rue est le plus grand élément de la page : demandée avant la feuille de style. Mêmes seuils que worlds.css. */}
      <link
        rel="preload"
        as="image"
        href="/pages/rue-petite.webp"
        media="(max-width: 899px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/pages/rue-nuit-petite.webp"
        media="(max-width: 899px)"
        fetchPriority="high"
      />
      <link rel="preload" as="image" href="/pages/lointain.webp" fetchPriority="high" />
      <link rel="preload" as="image" href="/pages/rue.webp" media="(min-width: 900px)" fetchPriority="high" />
      <div className="town-view" aria-hidden="true" data-drag="street" {...drag}>
        <i className="town-stars" />
        <i className="town-comet" />
        <i className="town-moon" />
        <div ref={far} className="contents">
          <Art name="lointain" width={1800} height={360} className="town-far" eager />
        </div>
        <div className="town-street" ref={street}>
          {Array.from({ length: SLICES }, (_, i) => (
            <i key={i} className="town-lit" style={{ '--i': i } as React.CSSProperties} />
          ))}
          {CHIMNEYS.map(([left, top]) => (
            <span key={left} className="town-smoke" style={{ left: `${left}%`, top: `${top}%` }}>
              <i />
              <i />
              <i />
            </span>
          ))}
          <Sprite name="passant" width={1600} height={272} className="town-passer" />
          <Sprite name="passant" width={1600} height={272} className="town-passer" />
        </div>
      </div>
      {places.map(({ id, name, body }, index) => (
        <section
          key={id}
          className="town-place"
          aria-labelledby={id}
          data-on={index === place || undefined}
          data-side={index < 2 ? 'right' : 'left'}
        >
          <div className="town-sign">
            {index ? (
              <h2 id={id} tabIndex={-1}>
                {name}
              </h2>
            ) : null}
            {body}
          </div>
        </section>
      ))}
      <div
        ref={walker}
        className="town-walker"
        role="slider"
        tabIndex={0}
        aria-label={fr ? 'Promeneur : le déplacer dans la rue' : 'Walker: move along the street'}
        aria-valuemin={1}
        aria-valuemax={places.length}
        aria-valuenow={place + 1}
        aria-valuetext={places[place]!.name}
        onKeyDown={onKeyDown}
        onPointerEnter={() => playSound('hover')}
        data-drag="walker"
        {...drag}
      >
        <Sprite name="marcheur" width={2400} height={408} className="town-body" small />
        {used ? null : (
          <span className="town-hint" aria-hidden="true">
            {fr ? 'Attrapez-moi et tirez !' : 'Grab me and pull!'}
            <svg viewBox="0 0 60 16">
              <path d="M2 8H56M46 2L56 8 46 14" />
            </svg>
          </span>
        )}
      </div>
      {/* Une flèche de chaque côté du promeneur : un clic, un lieu. */}
      <nav
        ref={steps}
        className="town-steps"
        aria-label={fr ? 'Se déplacer dans le village' : 'Move around the village'}
      >
        {([-1, 1] as const).map((step) => {
          const next = places[place + step];
          const side = step < 0 ? 'left' : 'right';
          return (
            <button
              key={side}
              type="button"
              className={`arrow arrow-${side}`}
              disabled={!next}
              aria-label={
                next
                  ? `${fr ? 'Aller à' : 'Go to'} : ${next.name}`
                  : fr
                    ? 'Bout de la rue'
                    : 'End of the street'
              }
              onPointerEnter={() => playSound('hover')}
              onClick={() => visit(place + step)}
            >
              <PageArrow side={side} />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
