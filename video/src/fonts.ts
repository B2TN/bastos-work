import '@fontsource/m-plus-rounded-1c/latin-800.css';
import '@fontsource/permanent-marker/latin-400.css';
import { continueRender, delayRender } from 'remotion';

/** Polices libres (SIL OFL ou Apache 2.0), dessinées dans les vidéos seulement : le site ne les charge pas. */
const names = ['800 40px "M PLUS Rounded 1c"', '400 40px "Permanent Marker"'];
const handle = delayRender('Polices des titres');
void Promise.all(names.map((name) => document.fonts.load(name, 'BASTOS À é'))).then(() =>
  continueRender(handle),
);
