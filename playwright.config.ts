import { defineConfig, devices } from '@playwright/test';

/**
 * ============================================
 * Konfigurace Playwrightu (kurz Playwright)
 * ============================================
 * Tento soubor čte Playwright při každém spuštění `npx playwright test`.
 * Podrobně ho rozebíráme v modulu 11 – do té doby ho stačí znát od vidění.
 * Testy kurzu leží v `kurzy/playwright/` (ukazky, cviceni, projekt, reseni).
 */

// Bug mód: když spustíš testy s proměnnou prostředí ESHOP_BUG,
// každý požadavek do e-shopu ponese hlavičku "x-eshop-bug" a e-shop
// předvede danou chybu. Seznam bugů: kurzy/playwright/eshop/bugs.js nebo učebnice → Bug mód.
//   PowerShell:  $env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m06
//   (vypnutí:    Remove-Item Env:ESHOP_BUG)
const bug = process.env.ESHOP_BUG;

export default defineConfig({
  // Kde hledat testy: ve složce kurzu (ukazky/, cviceni/, projekt/, reseni/).
  // Soubor je test, pokud končí na .spec.ts
  testDir: 'kurzy/playwright',
  // Vzorová řešení (reseni) jsou skrytá, aby je neukazoval Testing panel ve VS Code.
  // Učebnice a validátor si je zpřístupní proměnnou KURZ_RESENI=1.
  testIgnore: ['**/node_modules/**', ...(process.env.KURZ_RESENI ? [] : ['**/reseni/**'])],

  // Maximální doba běhu jednoho testu
  timeout: 30 * 1000,

  // Jak dlouho maximálně čeká expect() (např. toBeVisible), než to vzdá
  expect: {
    timeout: 5000,
  },

  // Spouštět testy paralelně (každý test má vlastní izolovaný prohlížeč)
  fullyParallel: true,

  // Na CI serveru zakázat zapomenuté test.only
  forbidOnly: !!process.env.CI,

  // Opakování neúspěšných testů (lokálně ne, na CI 2×)
  retries: process.env.CI ? 2 : 0,

  // Počet paralelních workerů (undefined = výchozí, tj. polovina logických jader procesoru)
  workers: process.env.CI ? 1 : undefined,

  // Výstup: 'list' do terminálu + HTML report (otevřeš: npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],

  // Sdílené nastavení pro všechny testy
  use: {
    // Díky tomu stačí v testu psát page.goto('/login.html')
    baseURL: 'http://localhost:3000',

    // Bug mód – viz komentář nahoře
    extraHTTPHeaders: bug ? { 'x-eshop-bug': bug } : undefined,

    // Screenshot a video jen když test selže
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    // Trace ("černá skříňka") – při selhání si ho uložíme (modul 8)
    trace: 'retain-on-failure',
  },

  // Před testy automaticky spustit e-shop (pokud už neběží)
  webServer: {
    command: 'npm run eshop',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 20 * 1000,
  },

  // Prohlížeče, ve kterých se testy spouští
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // Firefox a WebKit (Safari) zapneme v modulu 11.
    // Stačí odkomentovat a nainstalovat: npx playwright install
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
