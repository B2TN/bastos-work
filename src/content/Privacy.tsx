import { Reach } from '@/components/Reach';
import { identity, site } from '@/config/site';
import type { Lang } from '@/i18n/routes';

const Cnil = () => (
  <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener">
    cnil.fr
  </a>
);
const StudooPolicy = () => (
  <a href="https://studoo.bastos.work/rgpd" target="_blank" rel="noopener">
    studoo.bastos.work/rgpd
  </a>
);

/**
 * Ce texte décrit le comportement réel du code. À relire si l'un de ces fichiers change :
 * src/lib/prefs.ts, src/lib/consent.ts, src/data/trackers.ts, functions/api/contact.ts.
 */
export function Privacy({ lang }: { lang: Lang }) {
  const address = identity.address ? `, ${identity.address}` : '';

  if (lang === 'fr') {
    return (
      <>
        <p>
          En bref : ce site ne vous suit pas. Il ne reçoit des données personnelles que si vous envoyez le
          formulaire de contact, et ne les utilise que pour vous répondre.
        </p>
        <h2>Responsable du traitement</h2>
        <p>
          {site.owner}, {site.studio}
          {address}. Contact : <Reach lang={lang} />. Aucun délégué à la protection des données n’est désigné,
          car l’activité ne l’exige pas.
        </p>
        <h2>Le formulaire de contact</h2>
        <ul>
          <li>
            <strong>Données :</strong> nom, adresse e-mail, message et langue de la page. Les trois premières
            sont nécessaires pour vous répondre.
          </li>
          <li>
            <strong>Finalité :</strong> lire votre demande, y répondre et assurer le suivi de l’échange.
          </li>
          <li>
            <strong>Base légale :</strong> votre consentement (article 6.1.a du RGPD), donné par une case non
            cochée à l’avance.
          </li>
          <li>
            <strong>Conservation :</strong> 12 mois au maximum après le dernier échange. Si l’échange mène à
            un contrat, les pièces utiles suivent les durées légales de conservation.
          </li>
          <li>
            <strong>Stockage :</strong> le message part par e-mail. Le site n’en garde aucune copie en base de
            données.
          </li>
        </ul>
        <h2>La protection contre les abus</h2>
        <p>
          Pour limiter les envois en masse, le serveur calcule une empreinte de votre adresse IP avec une clé
          secrète et compte les messages associés. L’adresse IP elle-même n’est pas enregistrée par le site,
          et l’empreinte est effacée au bout d’une heure. Un champ invisible piège les robots. Base légale :
          intérêt légitime à protéger le formulaire (article 6.1.f du RGPD).
        </p>
        <h2>Les données techniques de l’hébergeur</h2>
        <p>
          Comme tout hébergeur, Cloudflare traite votre adresse IP et des informations techniques de connexion
          pour livrer les pages et bloquer les attaques. Base légale : intérêt légitime à fournir un site sûr
          et disponible.
        </p>
        <h2>Les téléchargements</h2>
        <p>
          Les boutons d’installation d’Aero IPTV et d’Olympus Overlay font télécharger le fichier publié sur
          GitHub. GitHub (États-Unis) reçoit alors votre adresse IP et le type de votre navigateur, comme pour
          tout téléchargement. Rien ne lui est envoyé tant que vous n’appuyez pas sur un de ces boutons.
        </p>
        <h2>Cookies et stockage du navigateur</h2>
        <p>
          Le site ne dépose aucun cookie de mesure d’audience, de publicité ou de réseau social. Il enregistre
          seulement, dans le stockage de votre navigateur, des éléments nécessaires au service que vous
          demandez :
        </p>
        <ul>
          <li>
            <code>bastos:prefs:v1</code> : thème, son, volume, musique, effet télévision, curseur, animations,
            écran d’allumage, et le fait que la page Contact a déjà été ouverte. Conservé jusqu’à ce que vous
            l’effaciez.
          </li>
          <li>
            <code>bastos:allume</code> : l’écran a déjà été allumé. Effacé à la fermeture de l’onglet.
          </li>
          <li>
            <code>bastos:consent:v1</code> : votre choix sur les traceurs, avec sa date et un identifiant
            aléatoire. Enregistré seulement si un traceur est un jour proposé, et redemandé au bout de 6 mois.
          </li>
        </ul>
        <p>
          Ces éléments ne quittent pas votre appareil et sont exemptés de consentement (article 82 de la loi
          Informatique et Libertés). Vous pouvez les effacer dans les paramètres. Cloudflare peut ajouter un
          cookie de sécurité strictement nécessaire en cas d’attaque.
        </p>
        <h2>Destinataires et sous-traitants</h2>
        <ul>
          <li>{site.owner}, seul lecteur des messages.</li>
          <li>Cloudflare, Inc. (États-Unis) : hébergement du site et traitement du formulaire.</li>
          <li>
            Brevo (Sendinblue SAS, France), ou Resend (Plus Five Five, Inc., États-Unis) si ce service est
            choisi à la place : envoi de l’e-mail.
          </li>
          <li>
            Contabo GmbH (Allemagne) : serveur des projets hébergés sur des sous-domaines. Il ne reçoit rien
            de ce portfolio.
          </li>
        </ul>
        <p>Vos données ne sont ni vendues, ni louées, ni utilisées pour entraîner une IA.</p>
        <h2>Transferts hors de l’Union européenne</h2>
        <p>
          Cloudflare et Resend sont des sociétés américaines : des données peuvent donc être traitées aux
          États-Unis. Cloudflare déclare être certifié au titre du Data Privacy Framework (décision
          d’adéquation de la Commission européenne du 10 juillet 2023) et prévoit les clauses contractuelles
          types de la Commission européenne si cette certification devait cesser. Pour Resend, le transfert
          repose sur les clauses contractuelles types de son accord de traitement des données. Avec Brevo,
          l’envoi de l’e-mail est assuré par une société française.
        </p>
        <h2>Les projets et l’intelligence artificielle</h2>
        <p>
          Ce portfolio n’utilise aucune IA. Certains projets présentés en utilisent une et ont leurs propres
          règles. Studoo, par exemple, tourne sur un serveur loué chez Contabo, dans l’Union européenne. Son
          IA passe par les services gratuits de sociétés américaines : Groq d’abord, puis Cloudflare et
          OpenRouter en secours. Les voix de synthèse de ses podcasts et vidéos sont générées sur ce serveur.
          Google Gemini ne sert que si l’élève ajoute sa propre clé : voir <StudooPolicy />.
        </p>
        <h2>Vos droits</h2>
        <p>Vous pouvez à tout moment, gratuitement :</p>
        <ul>
          <li>retirer votre consentement, sans effet sur ce qui a été fait avant ;</li>
          <li>accéder à vos données et en recevoir une copie ;</li>
          <li>les faire rectifier ou effacer ;</li>
          <li>limiter leur traitement ou vous y opposer ;</li>
          <li>les récupérer dans un format courant (portabilité) ;</li>
          <li>donner des consignes sur leur sort après votre décès.</li>
        </ul>
        <p>
          Écrivez <Reach lang={lang} inline />. La réponse arrive dans un délai d’un mois. Une preuve
          d’identité n’est demandée qu’en cas de doute sérieux.
        </p>
        <p>
          Si la réponse ne vous convient pas, vous pouvez saisir la CNIL : 3 place de Fontenoy, TSA 80715,
          75334 Paris Cedex 07, ou en ligne sur <Cnil />.
        </p>
        <h2>Sécurité</h2>
        <p>
          Le site est servi en HTTPS, avec une politique de sécurité du contenu stricte. Les clés d’accès sont
          stockées chez l’hébergeur, hors du code. Aucune décision automatisée ni aucun profilage n’est
          effectué.
        </p>
        <h2>Modifications</h2>
        <p>Toute évolution de cette politique est publiée ici, avec une nouvelle date de mise à jour.</p>
      </>
    );
  }
  return (
    <>
      <p>
        In short: this site does not follow you. It only receives personal data if you send the contact form,
        and only uses it to reply. The French version prevails.
      </p>
      <h2>Data controller</h2>
      <p>
        {site.owner}, {site.studio}
        {address}. Contact: <Reach lang={lang} />. No data protection officer is appointed, as the activity
        does not require one.
      </p>
      <h2>The contact form</h2>
      <ul>
        <li>
          <strong>Data:</strong> name, email address, message and page language. The first three are needed to
          reply to you.
        </li>
        <li>
          <strong>Purpose:</strong> reading your request, replying and following up.
        </li>
        <li>
          <strong>Legal basis:</strong> your consent (article 6(1)(a) GDPR), given through a box that is not
          ticked in advance.
        </li>
        <li>
          <strong>Retention:</strong> 12 months at most after our last exchange. If it leads to a contract,
          the relevant documents follow statutory retention periods.
        </li>
        <li>
          <strong>Storage:</strong> the message is sent by email. The site keeps no copy in a database.
        </li>
      </ul>
      <h2>Protection against abuse</h2>
      <p>
        To limit mass sending, the server computes a fingerprint of your IP address with a secret key and
        counts the messages linked to it. The site does not store the IP address itself, and the fingerprint
        is deleted after one hour. A hidden field catches bots. Legal basis: legitimate interest in protecting
        the form (article 6(1)(f) GDPR).
      </p>
      <h2>Technical data handled by the host</h2>
      <p>
        Like any host, Cloudflare processes your IP address and technical connection data to deliver pages and
        block attacks. Legal basis: legitimate interest in providing a safe and available site.
      </p>
      <h2>Downloads</h2>
      <p>
        The install buttons for Aero IPTV and Olympus Overlay download the file published on GitHub. GitHub
        (United States) then receives your IP address and browser type, as with any download. Nothing is sent
        to GitHub until you press one of these buttons.
      </p>
      <h2>Cookies and browser storage</h2>
      <p>
        The site sets no analytics, advertising or social media cookies. It only saves, in your browser’s
        storage, what is needed for the service you ask for:
      </p>
      <ul>
        <li>
          <code>bastos:prefs:v1</code>: theme, sound, volume, music, TV effect, cursor, motion, power-on
          screen, and whether the Contact page has been opened. Kept until you clear it.
        </li>
        <li>
          <code>bastos:allume</code>: the screen has already been turned on. Cleared when the tab closes.
        </li>
        <li>
          <code>bastos:consent:v1</code>: your choice on trackers, with its date and a random identifier. Only
          saved if a tracker is ever offered, and asked again after 6 months.
        </li>
      </ul>
      <p>
        These items never leave your device and are exempt from consent (article 82 of the French Data
        Protection Act). You can clear them in the settings. Cloudflare may add a strictly necessary security
        cookie during an attack.
      </p>
      <h2>Recipients and processors</h2>
      <ul>
        <li>{site.owner}, the only person who reads the messages.</li>
        <li>Cloudflare, Inc. (United States): site hosting and form processing.</li>
        <li>
          Brevo (Sendinblue SAS, France), or Resend (Plus Five Five, Inc., United States) if that service is
          chosen instead: email delivery.
        </li>
        <li>
          Contabo GmbH (Germany): server for projects hosted on subdomains. It receives nothing from this
          portfolio.
        </li>
      </ul>
      <p>Your data is never sold, rented, or used to train an AI.</p>
      <h2>Transfers outside the European Union</h2>
      <p>
        Cloudflare and Resend are US companies, so data may be processed in the United States. Cloudflare
        states that it is certified under the Data Privacy Framework (European Commission adequacy decision of
        10 July 2023) and provides for the European Commission’s standard contractual clauses should that
        certification end. For Resend, the transfer relies on the standard contractual clauses in its data
        processing agreement. With Brevo, email delivery is handled by a French company.
      </p>
      <h2>Projects and artificial intelligence</h2>
      <p>
        This portfolio uses no AI. Some of the projects shown do, and have their own rules. Studoo, for
        example, runs on a server rented from Contabo, in the European Union. Its AI goes through free
        services from US companies: Groq first, then Cloudflare and OpenRouter as backups. The synthetic
        voices in its podcasts and videos are generated on that server. Google Gemini is only used if the
        student adds their own key: see <StudooPolicy />.
      </p>
      <h2>Your rights</h2>
      <p>At any time and free of charge, you can:</p>
      <ul>
        <li>withdraw your consent, without affecting what was done before;</li>
        <li>access your data and receive a copy;</li>
        <li>have it corrected or erased;</li>
        <li>restrict or object to its processing;</li>
        <li>receive it in a common format (portability);</li>
        <li>leave instructions on what happens to it after your death.</li>
      </ul>
      <p>
        Write <Reach lang={lang} inline />. You will get a reply within one month. Proof of identity is only
        requested in case of serious doubt.
      </p>
      <p>
        If the reply does not satisfy you, you can complain to the French authority, the CNIL: 3 place de
        Fontenoy, TSA 80715, 75334 Paris Cedex 07, France, or online at <Cnil />. You can also contact the
        authority of your own country.
      </p>
      <h2>Security</h2>
      <p>
        The site is served over HTTPS with a strict content security policy. Access keys are stored with the
        host, outside the code. There is no automated decision-making or profiling.
      </p>
      <h2>Changes</h2>
      <p>Any change to this policy is published here with a new update date.</p>
    </>
  );
}
