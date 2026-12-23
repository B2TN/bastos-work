/**
 * Le téléviseur, posé par-dessus la page sans jamais recevoir de clic. Dosage : `data-crt` sur <html>.
 * Lignes de balayage et grain sur toute l'image, puis ce qui appartient au verre : bords bombés, coins sombres, reflet,
 * bande qui descend, perte de piste. Tout est fait de calques fixes que l'on déplace : rien n'est repeint.
 */
export function Tube() {
  return (
    <div className="tube" aria-hidden="true">
      <div className="tube-grain" />
      <div className="tube-roll" />
      <div className="tube-track" />
      {/* Tout ce qui ne bouge pas tient dans un seul calque : peint une fois, superposé d'un bloc. */}
      <div className="tube-still">
        <div className="tube-lines" />
        <div className="tube-glass" />
        {/* Bords bombés : quatre arcs noirs, plus épais dans les coins qu'au milieu. */}
        <svg className="tube-edge" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          <path d="M0 0H100V100H0ZM0.800 1.600Q50-0.700 99.200 1.600 100.500 50 99.200 98.400 50 100.700 0.800 98.400-0.500 50 0.800 1.600Z" />
        </svg>
      </div>
    </div>
  );
}
