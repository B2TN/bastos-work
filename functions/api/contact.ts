import { validateContact, type ContactMessage } from '../../src/lib/contact.ts';

/**
 * POST /api/contact (Cloudflare Pages Function).
 * Valide, filtre les robots, limite le débit, puis envoie l'e-mail. Rien n'est stocké ni journalisé.
 * Variables et secrets : voir .dev.vars.example et DEPLOY.md.
 */
interface Env {
  /** Espace KV du compteur anti-abus. */
  RATE_LIMIT?: KVNamespace;
  RATE_LIMIT_SECRET?: string;
  EMAIL_PROVIDER?: string;
  EMAIL_API_KEY?: string;
  /** Destinataire des messages. */
  CONTACT_TO?: string;
  /** Expéditeur vérifié chez le fournisseur, sur votre domaine. */
  CONTACT_FROM?: string;
  /** "1" en local uniquement : accepte le message sans l'envoyer. */
  CONTACT_DRY_RUN?: string;
}

const MAX_BODY = 24_000;
const MAX_PER_HOUR = 5;

const reply = (status: number, body: Record<string, unknown> = {}) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });

function parse(raw: string): (ContactMessage & { website: string }) | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return null;
    const record = data as Record<string, unknown>;
    const text = (key: string) => (typeof record[key] === 'string' ? record[key] : '');
    return {
      name: text('name'),
      email: text('email'),
      message: text('message'),
      website: text('website'),
      consent: record.consent === true,
    };
  } catch {
    return null;
  }
}

/** Empreinte à clé de l'IP : on compte sans conserver l'adresse. */
async function fingerprint(ip: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(ip));
  return [...new Uint8Array(signature).slice(0, 16)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/** Compteur par heure pleine. KV n'est pas atomique : une rafale peut dépasser un peu la limite. */
async function isLimited(kv: KVNamespace, secret: string, ip: string): Promise<boolean> {
  const hour = Math.floor(Date.now() / 3_600_000);
  const key = `contact:${hour}:${await fingerprint(ip, secret)}`;
  const count = Number((await kv.get(key)) ?? 0);
  if (count >= MAX_PER_HOUR) return true;
  await kv.put(key, String(count + 1), { expirationTtl: 3600 });
  return false;
}

async function sendEmail(provider: string, key: string, from: string, to: string, mail: ContactMessage) {
  const subject = `[bastos.work] Message de ${mail.name}`;
  const text = `${mail.message}\n\n--\n${mail.name} <${mail.email}>\nEnvoyé depuis le formulaire du portfolio. À supprimer 12 mois après le dernier échange.`;
  const init = { method: 'POST', signal: AbortSignal.timeout(10_000) };
  if (provider === 'resend') {
    return fetch('https://api.resend.com/emails', {
      ...init,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `Portfolio Bastos <${from}>`,
        to: [to],
        reply_to: mail.email,
        subject,
        text,
      }),
    });
  }
  return fetch('https://api.brevo.com/v3/smtp/email', {
    ...init,
    headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Portfolio Bastos', email: from },
      to: [{ email: to }],
      replyTo: { email: mail.email, name: mail.name },
      subject,
      textContent: text,
    }),
  });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  // Seules les pages du site peuvent appeler cette fonction.
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) return reply(403, { error: 'origin' });
  if (!request.headers.get('Content-Type')?.startsWith('application/json'))
    return reply(415, { error: 'type' });

  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) return reply(413, { error: 'size' });
  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { error: 'size' });

  const input = parse(raw);
  if (!input) return reply(400, { error: 'json' });
  // Le robot croit avoir réussi et ne réessaie pas.
  if (input.website) return reply(200, { ok: true });

  const mail: ContactMessage = {
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    consent: input.consent,
  };
  const fields = validateContact(mail);
  if (fields.length > 0) return reply(422, { error: 'validation', fields });

  const { RATE_LIMIT, RATE_LIMIT_SECRET, EMAIL_API_KEY, CONTACT_TO, CONTACT_FROM } = env;
  if (!RATE_LIMIT || !RATE_LIMIT_SECRET) {
    console.error('contact: RATE_LIMIT (KV) ou RATE_LIMIT_SECRET manquant');
    return reply(503, { error: 'unavailable' });
  }
  const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
  if (await isLimited(RATE_LIMIT, RATE_LIMIT_SECRET, ip)) return reply(429, { error: 'rate' });

  if (env.CONTACT_DRY_RUN === '1') return reply(200, { ok: true });
  if (!EMAIL_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error('contact: EMAIL_API_KEY, CONTACT_TO ou CONTACT_FROM manquant');
    return reply(503, { error: 'unavailable' });
  }

  try {
    const sent = await sendEmail(
      env.EMAIL_PROVIDER ?? 'brevo',
      EMAIL_API_KEY,
      CONTACT_FROM,
      CONTACT_TO,
      mail,
    );
    if (sent.ok) return reply(200, { ok: true });
    console.error(`contact: le fournisseur a répondu ${sent.status}`);
  } catch (error) {
    console.error('contact: envoi impossible', error instanceof Error ? error.name : 'inconnu');
  }
  return reply(502, { error: 'unavailable' });
};
