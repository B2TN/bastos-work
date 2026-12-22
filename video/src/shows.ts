import { about } from './about';
import { agent } from './agent';
import { gunbam } from './gunbam';
import { iptv } from './iptv';
import { lab } from './lab';
import { olympus } from './olympus';
import type { Show } from './show';
import { site } from './site';
import { skills } from './skills';
import { studoo } from './studoo';

/** Clés = `film` de src/data/channels.ts : elles donnent le nom des fichiers dans public/films et public/titres. */
export const shows: Record<string, Show> = { agent, iptv, studoo, olympus, gunbam, lab, site, skills, about };
