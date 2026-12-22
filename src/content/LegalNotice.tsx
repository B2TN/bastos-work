import { Reach } from '@/components/Reach';
import { identity, site } from '@/config/site';
import type { Lang } from '@/i18n/routes';

function Hosts({ fr }: { fr: boolean }) {
  return (
    <ul>
      <li>
        <strong>{fr ? 'Ce portfolio' : 'This portfolio'}</strong>
        {fr ? ' : ' : ': '}Cloudflare, Inc. (Cloudflare Pages), 101 Townsend Street, San Francisco, CA 94107,{' '}
        {fr ? 'États-Unis' : 'United States'}. +1 888 993 5273,{' '}
        <a href="https://www.cloudflare.com" rel="noopener" target="_blank">
          cloudflare.com
        </a>
        .
      </li>
      <li>
        <strong>{fr ? 'Projets avec serveur' : 'Projects with a server'}</strong>{' '}
        {fr ? '(sous-domaines de ce site)' : '(subdomains of this site)'}
        {fr ? ' : ' : ': '}Contabo GmbH, Welfenstraße 22, 81541 München, {fr ? 'Allemagne' : 'Germany'}. +49
        89 356 471 770,{' '}
        <a href="https://contabo.com" rel="noopener" target="_blank">
          contabo.com
        </a>
        .
      </li>
    </ul>
  );
}

export function LegalNotice({ lang }: { lang: Lang }) {
  /** Une ligne sans valeur dans src/config/site.ts ne s'affiche pas. */
  const line = (label: string, value: string | null) =>
    value ? (
      <li>
        {label}
        {value}
      </li>
    ) : null;
  const complete = identity.legalStatus && identity.siret && identity.address && identity.phone;

  if (lang === 'fr') {
    return (
      <>
        <p>
          Ces informations sont publiées en application de l’article 1-1 de la loi n° 2004-575 du 21 juin 2004
          pour la confiance dans l’économie numérique (LCEN).
        </p>
        <h2>Éditeur du site</h2>
        <ul>
          <li>
            {site.owner}, sous le nom {site.studio}
          </li>
          {line('Statut : ', identity.legalStatus)}
          {line('SIRET : ', identity.siret)}
          {line('TVA : ', identity.vat)}
          {line('Adresse : ', identity.address)}
          {line('Téléphone : ', identity.phone)}
          <li>
            Contact : <Reach lang={lang} />
          </li>
        </ul>
        {complete ? null : <p>Les autres informations d’identification seront publiées sur cette page.</p>}
        <h2>Directeur de la publication</h2>
        <p>{site.owner}.</p>
        <h2>Hébergeurs</h2>
        <Hosts fr />
        <h2>Propriété intellectuelle</h2>
        <p>
          Les textes, le logo Bastos, les dessins, les animations et les sons de ce site ont été créés pour
          lui et appartiennent à {site.owner}, sauf mention contraire. Leur reproduction demande un accord
          écrit préalable, en dehors des exceptions prévues par le Code de la propriété intellectuelle.
        </p>
        <p>Le code des projets publiés suit la licence indiquée dans chaque dépôt :</p>
        <ul>
          <li>Aero IPTV : GNU GPL version 3.0</li>
          <li>Studoo : GNU GPL version 3.0 ou ultérieure</li>
          <li>Olympus Overlay : licence MIT</li>
        </ul>
        <h2>Interface et marques</h2>
        <p>
          Interface inspirée des menus de console des années 2000 — projet non affilié à Nintendo. Aucun logo,
          son, image ou police de Nintendo n’est utilisé : tout a été redessiné et recodé.
        </p>
        <p>
          Olympus Overlay n’est ni approuvé ni sponsorisé par Riot Games ; League of Legends est une marque de
          Riot Games, Inc. Roblox est une marque de Roblox Corporation. Android TV et Google Drive sont des
          marques de Google LLC, Fire TV est une marque d’Amazon.com, Inc., Windows et Azure sont des marques
          de Microsoft Corporation. Toutes les marques citées appartiennent à leurs propriétaires et ne
          servent qu’à décrire les projets.
        </p>
        <h2>Crédits</h2>
        <ul>
          <li>
            Polices : Zen Maru Gothic et DSEG7 pour l’horloge ; Righteous, Audiowide, Cinzel, Black Ops One,
            Bowlby One, M PLUS Rounded 1c, Alfa Slab One et Lobster dans les films (SIL Open Font License 1.1)
            ; Permanent Marker (Apache 2.0)
          </li>
          <li>Site : Next.js, React et Tailwind CSS, sous licence MIT</li>
          <li>Icônes, miniatures et sons : créations originales</li>
        </ul>
        <h2>Signaler un contenu</h2>
        <p>
          Pour signaler un contenu illicite ou une atteinte à vos droits, écrivez <Reach lang={lang} inline />{' '}
          en précisant l’adresse de la page, le contenu visé et le motif de votre demande.
        </p>
      </>
    );
  }
  return (
    <>
      <p>
        This information is published under article 1-1 of French law no. 2004-575 of 21 June 2004 on
        confidence in the digital economy (LCEN). The French version prevails.
      </p>
      <h2>Publisher</h2>
      <ul>
        <li>
          {site.owner}, trading as {site.studio}
        </li>
        {line('Legal status: ', identity.legalStatus)}
        {line('SIRET (French business number): ', identity.siret)}
        {line('VAT: ', identity.vat)}
        {line('Address: ', identity.address)}
        {line('Phone: ', identity.phone)}
        <li>
          Contact: <Reach lang={lang} />
        </li>
      </ul>
      {complete ? null : <p>The remaining identification details will be published on this page.</p>}
      <h2>Publication director</h2>
      <p>{site.owner}.</p>
      <h2>Hosting providers</h2>
      <Hosts fr={false} />
      <h2>Intellectual property</h2>
      <p>
        The texts, Bastos logo, drawings, animations and sounds on this site were made for it and belong to{' '}
        {site.owner}, unless stated otherwise. Reproducing them requires prior written permission, except
        where the law allows it.
      </p>
      <p>The code of published projects follows the license given in each repository:</p>
      <ul>
        <li>Aero IPTV: GNU GPL version 3.0</li>
        <li>Studoo: GNU GPL version 3.0 or later</li>
        <li>Olympus Overlay: MIT License</li>
      </ul>
      <h2>Interface and trademarks</h2>
      <p>
        The interface is inspired by console menus of the 2000s. This project is not affiliated with Nintendo.
        No Nintendo logo, sound, image or font is used: everything was redrawn and recoded.
      </p>
      <p>
        Olympus Overlay is not endorsed or sponsored by Riot Games; League of Legends is a trademark of Riot
        Games, Inc. Roblox is a trademark of Roblox Corporation. Android TV and Google Drive are trademarks of
        Google LLC, Fire TV is a trademark of Amazon.com, Inc., Windows and Azure are trademarks of Microsoft
        Corporation. All trademarks belong to their owners and are only used to describe the projects.
      </p>
      <h2>Credits</h2>
      <ul>
        <li>
          Typefaces: Zen Maru Gothic, and DSEG7 for the clock; Righteous, Audiowide, Cinzel, Black Ops One,
          Bowlby One, M PLUS Rounded 1c, Alfa Slab One and Lobster in the films (SIL Open Font License 1.1);
          Permanent Marker (Apache 2.0)
        </li>
        <li>Site: Next.js, React and Tailwind CSS, under the MIT License</li>
        <li>Icons, thumbnails and sounds: original work</li>
      </ul>
      <h2>Reporting content</h2>
      <p>
        To report unlawful content or an infringement of your rights, write <Reach lang={lang} inline /> with
        the page address, the content concerned and the reason for your request.
      </p>
    </>
  );
}
