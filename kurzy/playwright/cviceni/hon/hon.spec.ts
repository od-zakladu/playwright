/**
 * ============================================
 * Hon na bugy · šablona
 * ============================================
 * Návod je v cviceni/hon/README.md a na stránce Hon na bugy v učebnici.
 *
 * Šablonu klidně zkopíruj do nového souboru pojmenovaného podle chování,
 * které hlídáš (např. registrace-heslo.spec.ts). Tenhle soubor můžeš
 * i smazat, až budeš mít první vlastní test.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/hon
 */
import { test, expect, type Page } from '@playwright/test';

/** Přihlásí uživatele přes formulář a počká, až je přihlášení vidět. */
async function prihlas(page: Page, jmeno = 'tester', heslo = 'test123') {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText(/^Ahoj, /)).toBeVisible();
}

// Šablona je vypnutá (fixme), aby nehlásila prázdný test. Při psaní vlastního
// testu fixme smaž, nebo test napiš do nového souboru.
test.fixme('co přesně tvůj test hlídá (chování, ne číslo kola)', async ({ page }) => {
  // Předpoklady: …
  // Kroky: …
  // Očekávaný výsledek: …
  await prihlas(page);
});
