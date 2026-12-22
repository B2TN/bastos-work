import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.TEST_PORT ?? 3100);
/** TEST_OUT=out-demo : version compilée avec le traceur fictif (voir README). */
const OUT = process.env.TEST_OUT ?? 'out';
const STATE = `.wrangler/test-state-${PORT}`;

/** Teste le site compilé (npm run build), servi comme sur Cloudflare Pages : en-têtes, CSP et fonction compris. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // Le serveur de test est unique : au-delà, les pages attendent leurs fichiers.
  workers: 4,
  // Au premier lancement, le serveur local met plusieurs secondes à lire chaque fichier.
  timeout: 60_000,
  expect: { timeout: 20_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'on-first-retry' },
  projects: [
    {
      name: 'ordinateur',
      testIgnore: /mobile\.spec/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 810 } },
    },
    { name: 'mobile', testMatch: /mobile\.spec/, use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Compteur anti-abus remis à zéro à chaque lancement.
    command: `node -e "fs.rmSync('${STATE}',{recursive:true,force:true})" && npx wrangler pages dev ${OUT} --port ${PORT} --ip 127.0.0.1 --persist-to ${STATE} --binding CONTACT_DRY_RUN=1 --binding RATE_LIMIT_SECRET=test`,
    env: { WRANGLER_SEND_METRICS: 'false' },
    url: `http://127.0.0.1:${PORT}`,
    timeout: 60_000,
  },
});
