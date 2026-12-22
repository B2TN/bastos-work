/**
 * Le téléviseur : lignes de balayage, grille de phosphore, neige légère, bande qui descend et bords assombris.
 * Tout est posé par-dessus la page, sans jamais recevoir de clic. Dosage : `data-crt` sur <html> (voir globals.css).
 */
export function Tube() {
  return (
    <div className="tube" aria-hidden="true">
      <div className="tube-blur" />
      <div className="tube-noise" />
      <div className="tube-roll" />
      <div className="tube-lines" />
      <div className="tube-glass" />
    </div>
  );
}
