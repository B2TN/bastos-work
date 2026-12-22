/** Règles du formulaire, partagées par le navigateur et la fonction Cloudflare. */
export const LIMITS = { name: 100, email: 254, messageMin: 10, message: 5000 } as const;

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  consent: boolean;
}
export type ContactField = keyof ContactMessage;

const EMAIL = /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\]+\.[^\s@<>()",;:\\]{2,}$/;

export function validateContact(input: ContactMessage): ContactField[] {
  const errors: ContactField[] = [];
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  // Un retour à la ligne dans le nom permettrait de falsifier l'en-tête de l'e-mail.
  if (!name || name.length > LIMITS.name || /[\r\n]/.test(name)) errors.push('name');
  if (email.length > LIMITS.email || !EMAIL.test(email)) errors.push('email');
  if (message.length < LIMITS.messageMin || message.length > LIMITS.message) errors.push('message');
  if (input.consent !== true) errors.push('consent');
  return errors;
}
