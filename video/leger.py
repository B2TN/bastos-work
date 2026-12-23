"""
Compresse un calque peint en WebP.

    python leger.py entree.png sortie.webp qualite [largeur]

Le contour transparent pesait à lui seul un tiers des images : il est compressé lui aussi, ce que ffmpeg ne sait pas faire.
"""
import sys

from PIL import Image

source, target, quality, *width = sys.argv[1:]
image = Image.open(source)
if width:
    w = int(width[0])
    image = image.resize((w, round(image.height * w / image.width)), Image.LANCZOS)
image.save(target, 'webp', quality=int(quality), alpha_quality=60, method=6)
