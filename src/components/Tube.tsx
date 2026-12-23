/**
 * Le téléviseur, posé par-dessus la page sans jamais recevoir de clic. Dosage : `data-crt` sur <html>.
 * Ici, seulement ce qui appartient au verre : bords bombés, coins sombres, reflet, bande qui descend, perte de piste.
 * La matière de l'image (lignes, phosphore, neige, métal brossé) est posée surface par surface dans globals.css.
 */
export function Tube() {
  return (
    <div className="tube" aria-hidden="true">
      <div className="tube-roll" />
      <div className="tube-track" />
      <div className="tube-glass" />
      {/* Bords bombés : quatre arcs noirs, plus épais dans les coins qu'au milieu. */}
      <svg className="tube-edge" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        <path d="M0 0H100V100H0ZM1.100 2.200Q50-0.700 98.900 2.200 100.500 50 98.900 97.800 50 100.700 1.100 97.800-0.500 50 1.100 2.200Z" />
      </svg>
    </div>
  );
}
