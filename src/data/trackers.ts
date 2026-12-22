import type { Localized } from '@/i18n/routes';

/**
 * Traceurs soumis à consentement. Vide par défaut : le bandeau n'apparaît donc jamais.
 * Ajouter une entrée suffit à activer le bandeau, le choix détaillé et le retrait.
 * `load` n'est appelé qu'après un accord explicite.
 */
export interface Tracker {
  id: string;
  name: string;
  purpose: Localized;
  load: () => void;
}

const demo: Tracker = {
  id: 'demo',
  name: 'Démo',
  purpose: { fr: 'Traceur fictif pour tester le bandeau.', en: 'Fake tracker to test the banner.' },
  load: () => document.documentElement.setAttribute('data-demo-tracker', 'loaded'),
};

export const trackers: Tracker[] = process.env.NEXT_PUBLIC_CONSENT_DEMO === '1' ? [demo] : [];
