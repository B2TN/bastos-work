/** Planche de huit poses (video/src/art.tsx) : l'image glisse derrière une fenêtre d'une pose de large. */
export const Sprite = ({
  name,
  width,
  height,
  className,
  small = false,
}: {
  name: string;
  width: number;
  height: number;
  className: string;
  /** Une version `-petite` existe pour le téléphone. */
  small?: boolean;
}) => (
  <i className={`sprite ${className}`} aria-hidden="true">
    <picture>
      {small ? <source media="(max-width: 899px)" srcSet={`/pages/${name}-petite.webp`} /> : null}
      {}
      <img
        src={`/pages/${name}.webp`}
        width={width}
        height={height}
        alt=""
        decoding="async"
        draggable={false}
      />
    </picture>
  </i>
);
