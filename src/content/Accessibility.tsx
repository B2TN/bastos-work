import { Reach } from '@/components/Reach';
import { site } from '@/config/site';
import type { Lang } from '@/i18n/routes';

export function Accessibility({ lang }: { lang: Lang }) {
  if (lang === 'fr') {
    return (
      <>
        <h2>Niveau visé</h2>
        <p>
          Ce site vise le niveau AA des WCAG 2.2 et suit autant que possible le RGAA. Il n’a pas été audité
          par un organisme indépendant : aucun taux de conformité n’est donc annoncé.
        </p>
        <h2>Ce qui est en place</h2>
        <ul>
          <li>
            Navigation complète au clavier : flèches ou tabulation dans le menu, Entrée pour ouvrir, Échap
            pour revenir.
          </li>
          <li>Focus toujours visible, et rendu à la chaîne d’origine au retour.</li>
          <li>Thèmes clair et nuit, aux contrastes contrôlés.</li>
          <li>
            Animations réduites si votre système le demande, ou depuis les paramètres. Cette option fige aussi
            les miniatures et supprime l’écran de démarrage.
          </li>
          <li>Sons facultatifs : aucun ne porte une information absente de l’écran.</li>
          <li>
            Titres, zones et formulaires décrits aux lecteurs d’écran, avec des messages d’erreur à côté des
            champs.
          </li>
          <li>Agrandissement du texte et affichage sur petit écran sans perte de contenu.</li>
        </ul>
        <h2>Comment c’est vérifié</h2>
        <p>
          Des tests automatiques (axe-core) parcourent les pages dans les deux langues et les deux thèmes, et
          des scénarios au clavier accompagnent le code du site. Ces outils ne détectent qu’une partie des
          problèmes.
        </p>
        <h2>Limites connues</h2>
        <ul>
          <li>Aucun test complet n’a encore été mené avec des utilisateurs de lecteurs d’écran.</li>
          <li>Les captures des projets contiennent du texte qui n’est décrit que dans ses grandes lignes.</li>
          <li>Les sites et applications liés ont leur propre niveau d’accessibilité.</li>
        </ul>
        <h2>Signaler un problème</h2>
        <p>
          Si un contenu vous bloque, écrivez <Reach lang={lang} inline /> en précisant la page et votre
          matériel. {site.owner} vous répondra et vous fournira l’information sous une autre forme si besoin.
        </p>
        <p>
          Sans réponse satisfaisante, vous pouvez contacter le{' '}
          <a href="https://www.defenseurdesdroits.fr" target="_blank" rel="noopener">
            Défenseur des droits
          </a>
          .
        </p>
      </>
    );
  }
  return (
    <>
      <h2>Target level</h2>
      <p>
        This site aims for WCAG 2.2 level AA and follows the French RGAA guidelines as far as possible. It has
        not been audited by an independent body, so no compliance rate is claimed.
      </p>
      <h2>What is in place</h2>
      <ul>
        <li>Full keyboard navigation: arrows or Tab in the menu, Enter to open, Escape to go back.</li>
        <li>Focus is always visible, and returns to the original channel when you go back.</li>
        <li>Light and night themes with checked contrast.</li>
        <li>
          Reduced motion if your system asks for it, or from the settings. This also freezes the thumbnails
          and skips the launch screen.
        </li>
        <li>Optional sounds: none carries information missing from the screen.</li>
        <li>
          Headings, regions and forms described to screen readers, with error messages next to the fields.
        </li>
        <li>Text zoom and small screens without losing content.</li>
      </ul>
      <h2>How it is checked</h2>
      <p>
        Automated tests (axe-core) go through the pages in both languages and both themes, and keyboard
        scenarios ship with the site’s code. These tools only detect some of the problems.
      </p>
      <h2>Known limits</h2>
      <ul>
        <li>No full test has been carried out with screen reader users yet.</li>
        <li>Project screenshots contain text that is only described in broad terms.</li>
        <li>Linked sites and apps have their own level of accessibility.</li>
      </ul>
      <h2>Reporting a problem</h2>
      <p>
        If something blocks you, write <Reach lang={lang} inline /> with the page and your equipment.{' '}
        {site.owner} will reply and give you the information in another form if needed.
      </p>
      <p>
        Without a satisfactory answer, you can contact the French{' '}
        <a href="https://www.defenseurdesdroits.fr" target="_blank" rel="noopener">
          Defender of Rights
        </a>
        .
      </p>
    </>
  );
}
