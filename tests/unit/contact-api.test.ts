import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { onRequestPost } from '../../functions/api/contact.ts';

const realFetch = globalThis.fetch;
const realError = console.error;
afterEach(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

const mail = {
  name: 'Léa',
  email: 'lea@exemple.fr',
  message: 'Bonjour, un message de test.',
  consent: true,
  website: '',
};

function memoryKv() {
  const data = new Map<string, string>();
  return {
    data,
    get: async (key: string) => data.get(key) ?? null,
    put: async (key: string, value: string) => void data.set(key, value),
  };
}

const settings = () => ({
  RATE_LIMIT: memoryKv(),
  RATE_LIMIT_SECRET: 'secret-de-test',
  EMAIL_API_KEY: 'cle-de-test',
  CONTACT_TO: 'dest@exemple.fr',
  CONTACT_FROM: 'site@exemple.fr',
});

function post(body: unknown, env: object, headers: Record<string, string> = {}) {
  const request = new Request('https://bastos.work/api/contact', {
    method: 'POST',
    headers: {
      Origin: 'https://bastos.work',
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '203.0.113.7',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return (onRequestPost as unknown as (context: object) => Promise<Response>)({ request, env });
}

/** Remplace l'appel au fournisseur et garde ce qui aurait été envoyé. */
function mockProvider(status = 201) {
  const calls: { url: string; headers: Headers; body: Record<string, unknown> }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, headers: new Headers(init.headers), body: JSON.parse(String(init.body)) });
    return new Response('{}', { status });
  }) as unknown as typeof fetch;
  return calls;
}

test('Brevo par défaut : le message part avec la bonne adresse de réponse', async () => {
  const calls = mockProvider();
  assert.equal((await post(mail, settings())).status, 200);
  assert.equal(calls[0]?.url, 'https://api.brevo.com/v3/smtp/email');
  assert.equal(calls[0]?.headers.get('api-key'), 'cle-de-test');
  assert.deepEqual(calls[0]?.body.replyTo, { email: mail.email, name: mail.name });
  assert.deepEqual(calls[0]?.body.to, [{ email: 'dest@exemple.fr' }]);
});

test('Resend au choix', async () => {
  const calls = mockProvider(200);
  assert.equal((await post(mail, { ...settings(), EMAIL_PROVIDER: 'resend' })).status, 200);
  assert.equal(calls[0]?.url, 'https://api.resend.com/emails');
  assert.equal(calls[0]?.body.reply_to, mail.email);
});

test('refus : autre site, mauvais format, trop gros, champs invalides', async () => {
  const calls = mockProvider();
  const env = settings();
  assert.equal((await post(mail, env, { Origin: 'https://exemple.com' })).status, 403);
  assert.equal((await post(mail, env, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post('{', env)).status, 400);
  assert.equal((await post({ ...mail, message: 'x'.repeat(30_000) }, env)).status, 413);
  const invalid = await post({ ...mail, consent: 'oui', email: 'non' }, env);
  assert.equal(invalid.status, 422);
  assert.deepEqual(((await invalid.json()) as { fields: string[] }).fields, ['email', 'consent']);
  assert.equal(calls.length, 0);
});

test('piège à robots : réponse normale, aucun envoi', async () => {
  const calls = mockProvider();
  assert.equal((await post({ ...mail, website: 'http://spam' }, settings())).status, 200);
  assert.equal(calls.length, 0);
});

test('limite de 5 messages par heure, sans conserver l’adresse IP', async () => {
  const calls = mockProvider();
  const env = settings();
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await post(mail, env)).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
  assert.equal(calls.length, 5);
  assert.ok(![...env.RATE_LIMIT.data.keys()].join().includes('203.0.113.7'));
  assert.equal((await post(mail, env, { 'CF-Connecting-IP': '203.0.113.8' })).status, 200);
});

test('configuration absente ou panne du fournisseur : erreur claire, sans détail', async () => {
  console.error = () => {};
  mockProvider(500);
  assert.equal((await post(mail, settings())).status, 502);
  assert.equal((await post(mail, { ...settings(), EMAIL_API_KEY: undefined })).status, 503);
  assert.equal((await post(mail, {})).status, 503);
});
