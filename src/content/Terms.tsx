import { Reach } from '@/components/Reach';
import { site } from '@/config/site';
import type { Lang } from '@/i18n/routes';

export function Terms({ lang }: { lang: Lang }) {
  if (lang === 'fr') {
    return (
      <>
        <h2>Objet</h2>
        <p>
          Ces conditions encadrent l’utilisation du portfolio de {site.studio}. Le site présente des projets
          et permet de prendre contact. Il ne vend rien en ligne. Une mission éventuelle fait l’objet d’un
          devis ou d’un contrat séparé.
        </p>
        <h2>Accès</h2>
        <p>
          L’accès est gratuit et sans compte. Le site peut être interrompu pour maintenance ou à cause d’un
          incident, sans garantie de disponibilité continue.
        </p>
        <h2>Bon usage</h2>
        <p>Vous vous engagez à ne pas :</p>
        <ul>
          <li>perturber le site, contourner ses protections ou automatiser l’envoi du formulaire ;</li>
          <li>envoyer un message illicite, trompeur ou publicitaire ;</li>
          <li>usurper l’identité d’une autre personne.</li>
        </ul>
        <h2>Contenus et licences</h2>
        <p>
          Les contenus du site sont protégés, comme l’indiquent les mentions légales. Le code des projets
          publiés sur GitHub reste utilisable selon la licence de chaque dépôt : GPL-3.0 pour Aero IPTV et
          Studoo, MIT pour Olympus Overlay. Ces licences priment sur les présentes conditions pour le code
          concerné.
        </p>
        <h2>Applications téléchargées</h2>
        <p>
          Les applications sont fournies en l’état, sans garantie, dans les conditions de leur licence. Aero
          IPTV ne fournit aucune chaîne ni aucun contenu : vous êtes responsable des listes que vous y ajoutez
          et devez avoir le droit de les regarder.
        </p>
        <h2>Liens externes</h2>
        <p>
          Le site renvoie vers des services tiers, comme GitHub. Leur contenu et leurs règles ne dépendent pas
          de {site.studio}.
        </p>
        <h2>Responsabilité</h2>
        <p>
          Les informations sont vérifiées avec soin mais peuvent contenir des erreurs. {site.owner} ne répond
          pas des dommages indirects liés à l’utilisation du site. Rien dans ces conditions n’exclut une
          responsabilité que la loi interdit de limiter, ni les droits des consommateurs.
        </p>
        <h2>Droit applicable</h2>
        <p>
          Le droit français s’applique. En cas de désaccord, écrivez d’abord <Reach lang={lang} inline /> pour
          chercher une solution amiable. À défaut, les tribunaux français compétents seront saisis, sous
          réserve des règles protectrices du pays de résidence du consommateur.
        </p>
        <h2>Modifications</h2>
        <p>Ces conditions peuvent évoluer. La version en ligne à la date de votre visite s’applique.</p>
      </>
    );
  }
  return (
    <>
      <p>The French version prevails.</p>
      <h2>Purpose</h2>
      <p>
        These terms cover the use of the {site.studio} portfolio. The site presents projects and lets you get
        in touch. It sells nothing online. Any assignment is subject to a separate quote or contract.
      </p>
      <h2>Access</h2>
      <p>
        Access is free and needs no account. The site may be interrupted for maintenance or because of an
        incident, and continuous availability is not guaranteed.
      </p>
      <h2>Fair use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>disrupt the site, bypass its protections or automate the form;</li>
        <li>send an unlawful, misleading or advertising message;</li>
        <li>impersonate another person.</li>
      </ul>
      <h2>Content and licenses</h2>
      <p>
        The site’s content is protected, as stated in the legal notice. The code of projects published on
        GitHub remains available under each repository’s license: GPL-3.0 for Aero IPTV and Studoo, MIT for
        Olympus Overlay. For that code, those licenses take precedence over these terms.
      </p>
      <h2>Downloaded apps</h2>
      <p>
        Apps are provided as is, without warranty, under the terms of their license. Aero IPTV provides no
        channels and no content: you are responsible for the playlists you add and must have the right to
        watch them.
      </p>
      <h2>External links</h2>
      <p>
        The site links to third-party services such as GitHub. {site.studio} does not control their content or
        their rules.
      </p>
      <h2>Liability</h2>
      <p>
        Information is checked with care but may contain errors. {site.owner} is not liable for indirect
        damage linked to the use of the site. Nothing in these terms excludes liability that cannot be limited
        by law, or consumer rights.
      </p>
      <h2>Governing law</h2>
      <p>
        French law applies. In case of disagreement, first write <Reach lang={lang} inline /> to look for an
        amicable solution. Failing that, the competent French courts will hear the case, subject to the
        protective rules of the consumer’s country of residence.
      </p>
      <h2>Changes</h2>
      <p>These terms may change. The version online on the date of your visit applies.</p>
    </>
  );
}
