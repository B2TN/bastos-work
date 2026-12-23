/** Un ressort à une dimension. `response` : temps de réaction en secondes. `damping` < 1 : il dépasse un peu, puis revient. */
export interface Spring {
  value: number;
  speed: number;
}
export const spring = (value = 0): Spring => ({ value, speed: 0 });

/** Avance d'un pas de temps. Pas fixes de 4 ms : même mouvement à 60 et à 144 images par seconde. */
export function stepSpring(s: Spring, target: number, response: number, damping: number, seconds: number) {
  const omega = (2 * Math.PI) / response;
  for (let left = Math.min(seconds, 0.064); left > 0; left -= 0.004) {
    const dt = Math.min(left, 0.004);
    s.speed += (omega * omega * (target - s.value) - 2 * damping * omega * s.speed) * dt;
    s.value += s.speed * dt;
  }
}
export const atRest = (s: Spring, target: number, near = 0.05) =>
  Math.abs(target - s.value) < near && Math.abs(s.speed) < near * 20;
