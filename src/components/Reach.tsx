import Link from 'next/link';
import { identity } from '@/config/site';
import { screenPath, type Lang } from '@/i18n/routes';

/**
 * Moyen de contact cité dans les textes. Tant qu'aucun e-mail public n'est renseigné
 * dans src/config/site.ts, le texte renvoie au formulaire.
 * `inline` ajoute la préposition : « écrivez {à x@y.fr | par le formulaire de contact} ».
 */
export function Reach({ lang, inline = false }: { lang: Lang; inline?: boolean }) {
  const fr = lang === 'fr';
  if (identity.email) {
    const link = <a href={`mailto:${identity.email}`}>{identity.email}</a>;
    return inline ? (
      <>
        {fr ? 'à ' : 'to '}
        {link}
      </>
    ) : (
      link
    );
  }
  const link = (
    <Link href={screenPath('contact', lang)} scroll={false}>
      {fr ? 'formulaire de contact' : 'contact form'}
    </Link>
  );
  return inline ? (
    <>
      {fr ? 'par le ' : 'through the '}
      {link}
    </>
  ) : (
    link
  );
}
