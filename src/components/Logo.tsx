import type { CSSProperties } from 'react';
import { logoKey, type FilmId } from '@/data/channels';
import sheets from '@/data/lettrages.json';
import type { Lang } from '@/i18n/routes';

type Sheet = { w: number; words: number[][][] };

/** Pose de chaque lettre : penchée, montée ou descendue, plus ou moins grande. Jamais assez pour gêner la lecture. */
const POSES = [
  [-7, 0.02, 1.04],
  [4, -0.05, 0.95],
  [-3, 0.05, 1.06],
  [8, -0.01, 0.97],
  [-5, -0.05, 1.03],
  [3, 0.05, 0.96],
  [-8, 0, 1.05],
] as const;

/**
 * Nom d'une chaîne en logo de jeu : des lettres peintes une à une (video/titres.mjs), qui entrent chacune de leur
 * côté puis restent vivantes. L'entrée dépend de la chaîne (`data-film`, globals.css).
 * Purement visuel : le même nom, en texte, est toujours dans le titre de la page.
 */
export function Logo({ film, lang, away }: { film: FilmId; lang: Lang; away?: boolean }) {
  const key = logoKey(film, lang);
  const { w, words } = (sheets as unknown as Record<string, Sheet>)[key]!;
  // Les lettres se chevauchent, sauf la dernière de chaque mot, qui garde toute sa largeur.
  const lengths = words.map((word) =>
    word.reduce((sum, [, width = 0, step = 0], i) => sum + (i < word.length - 1 ? step : width), 0),
  );
  const total = lengths.reduce((sum, length) => sum + length, 0) + (words.length - 1) * 0.2;
  let n = 0;
  return (
    <span
      className="logo"
      data-film={film}
      data-away={away || undefined}
      aria-hidden="true"
      style={
        {
          '--sheet': `url(/titres/${key}.webp)`,
          '--sheet-w': `${w}em`,
          '--line': total.toFixed(2),
          '--word': Math.max(...lengths).toFixed(2),
          '--rows': words.length,
        } as CSSProperties
      }
    >
      {words.map((word, row) => (
        <span key={row} className="logo-word">
          {word.map(([x = 0, width = 0, step = 0], index) => {
            const i = n++;
            const [turn, lift, size] = POSES[i % POSES.length]!;
            return (
              <i
                key={i}
                style={
                  {
                    '--i': i,
                    width: `${width}em`,
                    marginRight: index < word.length - 1 ? `${(step - width).toFixed(3)}em` : 0,
                    rotate: `${turn}deg`,
                    translate: `0 ${lift}em`,
                    scale: size,
                  } as CSSProperties
                }
              >
                <b style={{ backgroundPosition: `${-x}em 0` }} />
              </i>
            );
          })}
        </span>
      ))}
    </span>
  );
}
