/** Logique de consentement, sans dépendance au navigateur pour rester testable. */
export const CONSENT_KEY = 'bastos:consent:v1';
/** La CNIL recommande de reposer la question au bout de 6 mois. */
export const CONSENT_DAYS = 180;

export interface ConsentRecord {
  /** Identifiant aléatoire : preuve du choix, sans lien avec la personne. */
  id: string;
  date: string;
  /** Liste des traceurs présentés au moment du choix. */
  asked: string[];
  granted: string[];
}

export function createRecord(asked: string[], granted: string[], now: Date, id: string): ConsentRecord {
  return {
    id,
    date: now.toISOString(),
    asked,
    granted: granted.filter((tracker) => asked.includes(tracker)),
  };
}

export function parseRecord(raw: string | null): ConsentRecord | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ConsentRecord>;
    if (typeof value.id !== 'string' || typeof value.date !== 'string') return null;
    if (!Array.isArray(value.asked) || !Array.isArray(value.granted)) return null;
    return value as ConsentRecord;
  } catch {
    return null;
  }
}

/** Faut-il (re)poser la question ? Jamais s'il n'y a aucun traceur. */
export function needsChoice(record: ConsentRecord | null, trackers: string[], now: Date): boolean {
  if (trackers.length === 0) return false;
  if (!record) return true;
  const age = now.getTime() - new Date(record.date).getTime();
  if (!(age < CONSENT_DAYS * 86_400_000)) return true;
  return trackers.some((tracker) => !record.asked.includes(tracker));
}
