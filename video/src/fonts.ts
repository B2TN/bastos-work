import '@fontsource/alfa-slab-one/latin-400.css';
import '@fontsource/audiowide/latin-400.css';
import '@fontsource/black-ops-one/latin-400.css';
import '@fontsource/bowlby-one/latin-400.css';
import '@fontsource/cinzel/latin-900.css';
import '@fontsource/lobster/latin-400.css';
import '@fontsource/m-plus-rounded-1c/latin-800.css';
import '@fontsource/permanent-marker/latin-400.css';
import '@fontsource/righteous/latin-400.css';
import { continueRender, delayRender } from 'remotion';

/** Polices libres (SIL OFL ou Apache 2.0), dessinées dans les vidéos seulement : le site ne les charge pas. */
const names = [
  '400 40px "Alfa Slab One"',
  '400 40px "Audiowide"',
  '400 40px "Black Ops One"',
  '400 40px "Bowlby One"',
  '900 40px "Cinzel"',
  '400 40px "Lobster"',
  '800 40px "M PLUS Rounded 1c"',
  '400 40px "Permanent Marker"',
  '400 40px "Righteous"',
];
const handle = delayRender('Polices des titres');
void Promise.all(names.map((name) => document.fonts.load(name, 'BASTOS À é'))).then(() =>
  continueRender(handle),
);
