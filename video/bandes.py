"""
Peint le fond de chaque chaîne : bandeau de sa page et écran de démarrage (public/bandes).

    out/py/Scripts/python bandes.py
"""
from pathlib import Path

import cv2
import numpy as np

import peintre

OUT = Path(__file__).parent.parent / 'public' / 'bandes'
# Trois couleurs franches par chaîne, du haut vers le bas. Assez sombres pour porter un titre blanc.
BANDS = {
    'agent': ('#0f4a50', '#14666a', '#8a2a14'),
    'iptv': ('#122a68', '#1b5699', '#2f6b34'),
    'studoo': ('#7a3f1a', '#8f4d20', '#24407c'),
    'olympus': ('#2c1a5e', '#5a2f7d', '#8a2331'),
    'gunbam': ('#7c1f2c', '#ab3a20', '#7a3514'),
    'lab': ('#241a52', '#43318a', '#2c6a2a'),
    'site': ('#0d3a55', '#12607a', '#6b3518'),
    'skills': ('#0d3b3c', '#17594f', '#94201c'),
    'about': ('#0f2a55', '#1a5a86', '#8a3a12'),
}


def rgb(code):
    return np.array([int(code[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    h, w = peintre.H, peintre.W
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    for index, (name, codes) in enumerate(BANDS.items()):
        top, mid, low = map(rgb, codes)
        # Ciel en haut, grande vague de la troisième couleur en bas : la même ligne que la barre du site.
        hill = h * 0.74 + np.sin(x / w * 5.2 + index) * 38 + peintre.noise(260, 40 + index) * 22
        sky = top + (mid - top) * np.clip(y / hill, 0, 1)[..., None]
        ground = low * (1.12 - 0.5 * np.clip((y - hill) / (h - hill), 0, 1))[..., None]
        image = np.where((y < hill)[..., None], sky, ground) * (1 + peintre.noise(120, 60 + index) * 0.13)[..., None]
        painted = peintre.Painter().paint(np.clip(image, 0, 255).astype(np.uint8))
        cv2.imwrite(str(OUT / f'{name}.webp'), painted[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 42])


if __name__ == '__main__':
    main()
