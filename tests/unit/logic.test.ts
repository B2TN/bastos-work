import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import {
  bandUrl,
  channels,
  findChannel,
  hasPage,
  localize,
  logoKey,
  paginate,
  titleUrl,
} from '../../src/data/channels.ts';
import lettrages from '../../src/data/lettrages.json' with { type: 'json' };
import { coursework } from '../../src/data/lab.ts';
import { GAUGE, skills } from '../../src/data/skills.ts';
import { LANGS, parseSegments, SCREENS, toPath, toSegments, translatePath } from '../../src/i18n/routes.ts';
import { CONSENT_DAYS, createRecord, needsChoice, parseRecord } from '../../src/lib/consent.ts';
import { validateContact } from '../../src/lib/contact.ts';
import { nearest } from '../../src/lib/navigation.ts';

test('pagination : 12 cases par page, complétées par du vide', () => {
  assert.deepEqual(
    paginate(channels).map((page) => page.length),
    [12],
  );
  const pages = paginate(Array.from({ length: 13 }, (_, i) => i));
  assert.equal(pages.length, 2);
  assert.deepEqual(pages[1]?.slice(0, 2), [12, null]);
  assert.equal(paginate([])[0]?.length, 12);
});

test('chaînes : identifiants uniques, textes présents dans les deux langues', () => {
  assert.equal(new Set(channels.map(({ slug }) => slug)).size, channels.length);
  for (const channel of channels) {
    assert.match(channel.slug, /^[a-z0-9-]+$/);
    for (const lang of LANGS) assert.ok(channel.subtitle[lang] && channel.description[lang], channel.slug);
  }
});

test('ordre : Ce site, Compétences et À propos toujours en dernier', () => {
  assert.deepEqual(
    channels.slice(-3).map(({ slug }) => slug),
    ['ce-site', 'competences', 'a-propos'],
  );
});

test('univers : toute page lancée a le sien, et aucun ne sert deux fois', () => {
  const worlds = channels.filter(hasPage).map(({ world }) => world);
  assert.ok(worlds.every(Boolean));
  assert.equal(new Set(worlds).size, worlds.length);
});

test('compétences : chaque cran de jauge renvoie à un projet qui existe', () => {
  for (const { id, projects } of skills) {
    assert.ok(projects.length > 0 && projects.length <= GAUGE, id);
    for (const project of projects)
      assert.ok(
        'channel' in project
          ? findChannel(project.channel)
          : coursework.some((work) => work.id === project.lab),
        id,
      );
  }
});

test('films : chaque chaîne a sa boucle et son film, légers, avec image d’attente', () => {
  // La touche peinte et les mouvements plus francs pèsent davantage que l'aplat d'avant.
  const limits = { webm: 165, mp4: 175, webp: 30, '-film.webm': 960, '-film.mp4': 920, '-film.webp': 78 };
  // Films verticaux, pour les téléphones.
  Object.assign(limits, { '-haut.webm': 960, '-haut.mp4': 960, '-haut.webp': 78 });
  for (const { film } of channels) {
    for (const [suffix, limit] of Object.entries(limits)) {
      const name = `public/films/${film}${suffix.startsWith('-') ? '' : '.'}${suffix}`;
      assert.ok(statSync(name).size < limit * 1024, name);
    }
    for (const lang of LANGS) {
      assert.ok(statSync(`public${titleUrl(film, lang)}`).size < 9 * 1024, film);
      const key = logoKey(film, lang);
      assert.ok(statSync(`public/titres/${key}.webp`).size < 60 * 1024, key);
      // Une case par lettre peinte. Olympus et Gunbam n'affichent que le premier mot de leur nom.
      const title = localize(channels.find((channel) => channel.film === film)!.title, lang);
      const shown = ['olympus', 'gunbam'].includes(film) ? title.split(' ')[0]! : title;
      assert.deepEqual(
        lettrages[key as keyof typeof lettrages].words.map((word) => word.length),
        shown.split(' ').map((word) => word.length),
        key,
      );
    }
    assert.ok(statSync(`public${bandUrl(film)}`).size < 45 * 1024, film);
  }
});

test('films : gamme vidéo, sinon Chrome sous Windows abandonne la lecture en route', () => {
  // Boîte `colr` d'un MP4 : après « nclx » et trois codes de 16 bits, le bit de poids fort vaut 1 en gamme pleine.
  for (const { film } of channels) {
    const file = readFileSync(`public/films/${film}.mp4`);
    const at = file.indexOf('nclx');
    assert.ok(at > 0, film);
    assert.equal(file[at + 10]! & 0x80, 0, film);
  }
});

test('adresses : aller-retour dans chaque langue', () => {
  const routes = [
    { kind: 'home' } as const,
    { kind: 'channel', slug: 'studoo' } as const,
    { kind: 'details', slug: 'studoo' } as const,
    ...SCREENS.map((id) => ({ kind: 'screen', id }) as const),
  ];
  for (const route of routes) {
    for (const lang of LANGS) assert.deepEqual(parseSegments(toSegments(route, lang), lang), route);
    assert.equal(translatePath(toPath(route, 'fr'), 'fr', 'en'), toPath(route, 'en'));
    assert.equal(translatePath(toPath(route, 'en'), 'en', 'fr'), toPath(route, 'fr'));
  }
  assert.equal(parseSegments(['chaine', 'x', 'y'], 'fr'), null);
  assert.equal(parseSegments(['settings'], 'fr'), null);
});

test('consentement : rien à demander sans traceur, sinon question, durée et retrait', () => {
  const now = new Date('2026-12-22T12:00:00Z');
  const later = (days: number) => new Date(now.getTime() + days * 86_400_000);
  assert.equal(needsChoice(null, [], now), false);
  assert.equal(needsChoice(null, ['a'], now), true);
  const refused = createRecord(['a'], [], now, 'id');
  assert.equal(needsChoice(refused, ['a'], later(CONSENT_DAYS - 1)), false);
  assert.equal(needsChoice(refused, ['a'], later(CONSENT_DAYS)), true);
  assert.equal(needsChoice(refused, ['a', 'b'], now), true);
  assert.deepEqual(createRecord(['a'], ['a', 'z'], now, 'id').granted, ['a']);
  assert.deepEqual(parseRecord(JSON.stringify(refused)), refused);
  for (const broken of [null, '', '{', '{}', '{"id":"x","date":"y"}'])
    assert.equal(parseRecord(broken), null);
  assert.equal(needsChoice({ ...refused, date: 'illisible' }, ['a'], now), true);
});

test('formulaire : champs manquants, adresses douteuses et injection d’en-tête refusés', () => {
  const valid = { name: 'Léa', email: 'lea@exemple.fr', message: 'Un message assez long.', consent: true };
  assert.deepEqual(validateContact(valid), []);
  assert.deepEqual(validateContact({ name: ' ', email: '', message: 'court', consent: false }), [
    'name',
    'email',
    'message',
    'consent',
  ]);
  assert.deepEqual(validateContact({ ...valid, name: 'Léa\r\nBcc: x@y.fr' }), ['name']);
  for (const email of ['a@b', 'a b@c.fr', 'a@b.fr,c@d.fr', 'a@b.fr\nBcc:c@d.fr', '<a@b.fr>']) {
    assert.deepEqual(validateContact({ ...valid, email }), ['email'], email);
  }
  assert.deepEqual(validateContact({ ...valid, message: 'x'.repeat(5001) }), ['message']);
});

test('flèches : la cible la plus proche dans la bonne direction', () => {
  const grid = [
    { x: 100, y: 100 },
    { x: 300, y: 100 },
    { x: 100, y: 250 },
    { x: 300, y: 250 },
  ];
  const from = { x: 100, y: 100 };
  assert.equal(nearest(from, grid, 'right'), 1);
  assert.equal(nearest(from, grid, 'down'), 2);
  assert.equal(nearest(from, grid, 'left'), -1);
  assert.equal(nearest(from, grid, 'up'), -1);
});
