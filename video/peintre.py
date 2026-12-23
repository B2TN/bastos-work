"""
Repeint une animation touche par touche, comme de la gouache épaisse animée sous la caméra.

    python peintre.py entree.mp4 sortie.mkv [--boucle] [--dose 0.62]
    python peintre.py calque.png calque-peint.png        (la transparence est gardée)

Principe (Hertzmann, « Painterly Rendering with Curved Brush Strokes », 1998), écrit pour ce projet :
- quatre brosses, de la plus large à la plus fine ; une brosse fine ne passe que là où l'image le demande ;
- chaque touche suit la forme (perpendiculaire au dégradé local), a des poils, une charge de peinture, une épaisseur ;
- les contours sont déformés comme à main levée, puis repris au crayon gras, qui saute par endroits ;
- d'une image à l'autre, seule la zone qui bouge est repeinte. Le décor garde ses touches, et la boucle se referme ;
- la grille des touches est fixe : seules leurs couleurs et leurs directions changent, la peinture ne fourmille pas ;
- `--dose` mêle la toile au dessin d'origine : 0 = dessin net, 1 = gouache épaisse.
"""
import argparse
import subprocess

import cv2
import numpy as np
from numba import njit

W, H = 1280, 720
FPS = 15
#         rayon, longueur, seuil d'erreur, opacité, respect des contours
BRUSHES = ((30, 3.4, 0.0, 0.96, 0.0), (15, 3.2, 0.035, 0.94, 2.2), (7, 3.0, 0.045, 0.94, 5.0), (3.2, 2.8, 0.05, 0.96, 9.0))
PENCIL = np.array([0.13, 0.085, 0.10], np.float32)


def noise(size, seed, w=W, h=H):
    """Bruit lisse entre -1 et 1, dont les taches font environ `size` pixels."""
    rng = np.random.default_rng(seed)
    small = rng.random((int(h / size) + 3, int(w / size) + 3), np.float32) * 2 - 1
    return cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC)


def bristles(seed, n=16, length=256, width=64):
    """Empreintes de brosse : u le long du trait, v en travers. Rouge = couverture, vert = épaisseur."""
    rng = np.random.default_rng(seed)
    out = np.zeros((n, width, length, 2), np.float32)
    u = np.linspace(-1, 1, length)[None]
    v = np.linspace(-1, 1, width)[:, None]
    for i in range(n):
        hair = cv2.GaussianBlur(rng.random((width, 1), np.float32), (1, 5), 0.9)
        hair = (hair - hair.min()) / np.ptp(hair)
        run = cv2.resize(rng.random((width // 2, 10), np.float32), (length, width), interpolation=cv2.INTER_CUBIC)
        load = 1.25 - 0.62 * (u + 1) / 2  # la brosse se vide en avançant
        start = np.clip((u + 1 - 0.16 * hair) * 14, 0, 1)
        end = np.clip((1 - u - 0.55 * (1 - hair)) * 6, 0, 1)
        side = np.clip((1 - np.abs(v) - 0.12 * run) * 7, 0, 1)
        dry = np.clip((load + 0.55 * hair + 0.35 * run - 0.72) * 3.2, 0, 1)
        out[i, ..., 0] = start * end * side * dry
        ridge = 0.35 + 0.65 * hair + 0.5 * np.exp(-((np.abs(v) - 0.82) ** 2) / 0.012)
        out[i, ..., 1] = ridge * (0.75 + 0.25 * run)
    return out


@njit(cache=True, fastmath=True)
def stroke(canvas, height, ref, tex, cx, cy, angle, radius, length, color, opacity, keep, bend, mask):
    h, w = height.shape
    c, s = np.cos(angle), np.sin(angle)
    half = radius * length
    ext_x = int(abs(c) * half + abs(s) * radius + abs(bend) + 2)
    ext_y = int(abs(s) * half + abs(c) * radius + abs(bend) + 2)
    tw, tl = tex.shape[0] - 1, tex.shape[1] - 1
    for y in range(max(0, int(cy) - ext_y), min(h, int(cy) + ext_y + 1)):
        for x in range(max(0, int(cx) - ext_x), min(w, int(cx) + ext_x + 1)):
            if not mask[y, x]:
                continue
            dx, dy = x - cx, y - cy
            u = (dx * c + dy * s) / half
            if u <= -1 or u >= 1:
                continue
            v = (-dx * s + dy * c - bend * (u * u - 0.33)) / radius
            if v <= -1 or v >= 1:
                continue
            fu, fv = (u + 1) * 0.5 * tl, (v + 1) * 0.5 * tw
            a = tex[int(fv), int(fu), 0] * opacity
            if keep > 0:
                d = abs(ref[y, x, 0] - color[0]) + abs(ref[y, x, 1] - color[1]) + abs(ref[y, x, 2] - color[2])
                a *= max(0.0, 1.0 - max(0.0, d - 0.12) * keep)
            if a <= 0.01:
                continue
            for k in range(3):
                canvas[y, x, k] += (color[k] - canvas[y, x, k]) * a
            height[y, x] += (tex[int(fv), int(fu), 1] * (0.45 + radius * 0.02) - height[y, x]) * a


@njit(cache=True)
def layer(canvas, height, ref, fine, angle, texs, radius, length, limit, opacity, keep, order, dice, mask):
    h, w = height.shape
    step = radius * 1.05
    nx = int(w / step) + 1
    for index in order:
        gx, gy = index % nx, index // nx
        r = dice[index]
        cx = (gx + 0.5 + (r[0] - 0.5) * 0.9) * step
        cy = (gy + 0.5 + (r[1] - 0.5) * 0.9) * step
        x0, x1 = max(0, int(gx * step)), min(w, int((gx + 1) * step) + 1)
        y0, y1 = max(0, int(gy * step)), min(h, int((gy + 1) * step) + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        # Erreur de la case : une brosse fine ne se pose que là où la large s'est trompée.
        total, n, touched = 0.0, 0, False
        for y in range(y0, y1, 2):
            for x in range(x0, x1, 2):
                touched = touched or mask[y, x]
                e = abs(canvas[y, x, 0] - ref[y, x, 0]) + abs(canvas[y, x, 1] - ref[y, x, 1]) + abs(canvas[y, x, 2] - ref[y, x, 2])
                total += e
                n += 1
        if radius > 12:
            touched = True  # une large brosse déborde : le masque la coupe au pixel près
        if not touched or (limit > 0 and total / (3 * n) < limit):
            continue
        px, py = min(w - 1, max(0, int(cx))), min(h - 1, max(0, int(cy)))
        light = (r[2] - 0.5) * 0.085
        warm = (r[3] - 0.5) * 0.035
        color = np.empty(3, np.float32)
        color[0] = min(1.0, max(0.0, ref[py, px, 0] * (1 + light) + warm))
        color[1] = min(1.0, max(0.0, ref[py, px, 1] * (1 + light)))
        color[2] = min(1.0, max(0.0, ref[py, px, 2] * (1 + light) - warm))
        a = angle[py, px] + (r[4] - 0.5) * 0.5
        if r[5] > 0.5:
            a += np.pi
        stroke(canvas, height, fine, texs[int(r[6] * len(texs))], cx, cy, a, radius * (0.8 + 0.45 * r[7]),
               length * (0.75 + 0.5 * r[3]), color, opacity, keep, (r[1] - 0.5) * radius * 0.9, mask)


class Painter:
    def __init__(self, w=W, h=H, dose=1.0):
        self.w, self.h, self.dose = w, h, dose
        k = 0.55 + 0.45 * dose  # la main tremble moins quand la peinture est légère
        rng = np.random.default_rng(7)
        self.texs = bristles(3)
        self.grids = []
        for radius, *_ in BRUSHES:
            step = radius * 1.05
            n = (int(w / step) + 1) * (int(h / step) + 1)
            self.grids.append((rng.permutation(n), rng.random((n, 8))))
        # Main levée : aucune droite n'est droite.
        gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
        self.map_x = gx + (noise(150, 1, w, h) * 4.2 + noise(38, 2, w, h) * 1.5) * k
        self.map_y = gy + (noise(150, 3, w, h) * 4.2 + noise(38, 4, w, h) * 1.5) * k
        # Sens des touches là où la forme n'en impose aucun : de grands gestes qui tournent.
        self.flow = -0.35 + noise(420, 5, w, h) * 0.8
        self.skip = np.clip(0.62 + noise(26, 6, w, h) * 0.75 + noise(5, 8, w, h) * 0.35, 0, 1)
        self.weave = noise(2.2, 9, w, h) * 0.5 + noise(1.2, 10, w, h) * 0.5
        self.canvas = np.full((h, w, 3), 0.35, np.float32)
        self.height = np.zeros((h, w), np.float32)
        self.seen = None

    def orientation(self, ref):
        gray = cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY)
        gx, gy = cv2.Sobel(gray, cv2.CV_32F, 1, 0), cv2.Sobel(gray, cv2.CV_32F, 0, 1)
        xx, yy, xy = (cv2.GaussianBlur(m, (0, 0), 7) for m in (gx * gx, gy * gy, gx * gy))
        # Tenseur de structure, mêlé au geste général selon la force du contour.
        weight = 0.0009
        c = (xx - yy) - np.cos(2 * self.flow) * weight
        s = 2 * xy - np.sin(2 * self.flow) * weight
        return (0.5 * np.arctan2(s, c) + np.pi / 2).astype(np.float32)

    def pencil(self, ref):
        """Contour au crayon gras : épais du côté sombre, il saute et se casse."""
        gray = cv2.cvtColor(ref, cv2.COLOR_RGB2GRAY)
        fine, wide = cv2.GaussianBlur(gray, (0, 0), 1.5), cv2.GaussianBlur(gray, (0, 0), 3.4)
        line = np.clip((wide - fine - 0.012) * 26, 0, 1)
        return cv2.GaussianBlur(line, (0, 0), 0.7) * np.clip((self.skip - 0.25) * 2.4, 0, 1)

    def paint(self, frame):
        src = cv2.remap(frame, self.map_x, self.map_y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        src = src.astype(np.float32) / 255
        if self.seen is None:
            soft = np.ones((self.h, self.w), np.float32)
            self.seen = src.copy()
        else:
            moved = cv2.blur(np.abs(src - self.seen).max(axis=2), (5, 5)) > 0.028
            moved = cv2.dilate(moved.astype(np.uint8), np.ones((9, 9), np.uint8))
            soft = cv2.GaussianBlur(moved.astype(np.float32), (0, 0), 1.6)
            self.seen[moved > 0] = src[moved > 0]
        mask = soft > 0.02
        if mask.any():
            canvas, height = self.canvas.copy(), self.height.copy()
            angle = self.orientation(src)
            for (radius, length, limit, opacity, keep), (order, dice) in zip(BRUSHES, self.grids):
                ref = cv2.GaussianBlur(src, (0, 0), radius * 0.42)
                layer(canvas, height, ref, src, angle, self.texs, radius, length, limit, opacity, keep, order, dice, mask)
            k = soft[..., None]
            self.canvas += (canvas - self.canvas) * k
            self.height += (height - self.height) * soft
        mixed = src + (self.canvas - src) * self.dose
        line = (0.72 * self.dose**1.5 * self.pencil(self.seen))[..., None]
        out = mixed * (1 - line) + PENCIL * line
        # Lumière rasante sur l'épaisseur, en haut à gauche, et trame du papier.
        smooth = cv2.GaussianBlur(self.height, (0, 0), 0.8)
        relief = np.zeros_like(smooth)
        relief[1:-1, 1:-1] = smooth[2:, 2:] - smooth[:-2, :-2]
        shade = np.clip(1 + (relief * 0.62 + self.weave * 0.022) * self.dose**0.7, 0.72, 1.32)[..., None]
        # Dans le noir, éclaircir de quelques pour cent ne se voit pas : la crête des touches y accroche un peu de lumière.
        luma = out @ np.array([0.299, 0.587, 0.114], np.float32)
        glint = (np.clip(relief, -0.12, 0.2) * 0.34 * np.clip(1 - luma * 1.9, 0, 1) * self.dose)[..., None]
        out = out + glint * (0.35 + out / np.maximum(out.max(axis=2, keepdims=True), 0.08))
        return (np.clip(out * shade, 0, 1) * 255 + 0.5).astype(np.uint8)


def read(path, W, H):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)


def still(source, target, dose):
    """Un calque transparent : la couleur déborde sous les bords, puis la découpe suit la même main levée."""
    image = cv2.imread(source, cv2.IMREAD_UNCHANGED)
    alpha = image[..., 3].astype(np.float32) / 255 if image.shape[2] == 4 else np.ones(image.shape[:2], np.float32)
    rgb = cv2.cvtColor(image[..., :3], cv2.COLOR_BGR2RGB).astype(np.float32)
    fill, weight = rgb * alpha[..., None], alpha.copy()
    for sigma in (3, 9, 27, 81):
        near = cv2.GaussianBlur(rgb * alpha[..., None], (0, 0), sigma)
        amount = cv2.GaussianBlur(alpha, (0, 0), sigma)
        hole = np.clip(1 - weight, 0, 1)[..., None]
        fill += near / np.maximum(amount, 1e-4)[..., None] * hole * (amount > 1e-4)[..., None]
        weight = np.maximum(weight, (amount > 1e-4).astype(np.float32))
    h, w = alpha.shape
    painter = Painter(w, h, dose)
    painted = painter.paint(np.clip(fill, 0, 255).astype(np.uint8))
    cut = cv2.remap(alpha, painter.map_x, painter.map_y, cv2.INTER_LINEAR)
    out = np.dstack([cv2.cvtColor(painted, cv2.COLOR_RGB2BGR), (cut * 255 + 0.5).astype(np.uint8)])
    cv2.imwrite(target, out)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('entree')
    parser.add_argument('sortie')
    parser.add_argument('--boucle', action='store_true', help='reprendre la peinture de la fin pour fermer la boucle')
    parser.add_argument('--dose', type=float, default=0.62)
    parser.add_argument('--haut', action='store_true', help='film vertical, en 720 × 1280')
    args = parser.parse_args()
    cv2.setNumThreads(1)  # plusieurs peintres tournent côte à côte
    if args.entree.endswith('.png'):
        return still(args.entree, args.sortie, args.dose)
    size = (H, W) if args.haut else (W, H)
    frames = read(args.entree, *size)
    painter = Painter(*size, dose=args.dose)
    if args.boucle and len(frames) > 1:
        for frame in frames:
            painter.paint(frame)
    pipe = subprocess.Popen(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{size[0]}x{size[1]}', '-r', str(FPS), '-i', '-',
         *(['-c:v', 'libx264rgb', '-crf', '6', '-preset', 'veryfast'] if len(frames) > 1 else ['-frames:v', '1']), args.sortie],
        stdin=subprocess.PIPE)
    for frame in frames:
        pipe.stdin.write(painter.paint(frame).tobytes())
    pipe.stdin.close()
    if pipe.wait():
        raise SystemExit('ffmpeg a échoué')


if __name__ == '__main__':
    main()
