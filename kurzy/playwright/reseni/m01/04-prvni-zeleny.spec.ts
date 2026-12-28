/**
 * ============================================
 * VZOROVÉ ŘEŠENÍ · Cvičení m01-c04 · První zelený test
 * ============================================
 * Lekce: M1 · Anatomie projektu a první spuštění testů (m01-l04)
 *
 * Postup, který vede k řešení:
 *   1. Výstup testu ukázal:
 *        Expected: "Vítejte v QA Eshopu"
 *        Received: "Vítejte v QA E-Shopu"
 *   2. Specifikace říká „Vítejte v QA E-Shopu“ → aplikace se chová podle
 *      specifikace, chyba je v OČEKÁVANÉM VÝSLEDKU testu (chybí „-S“).
 *      Červený test tedy neznamenal bug v aplikaci, ale bug v testu.
 *   3. Opravit se má očekávaný řetězec v testu – ne aplikace a ne tak, aby
 *      test „prošel za každou cenu“.
 *
 * Proč učebnice test spouští ještě s bugem „nadpis-preklep“:
 *   S bugem e-shop zobrazí „Vítejte v QA E-Shpou“. Opravený test čeká přesně
 *   „Vítejte v QA E-Shopu“, takže zčervená – a tím dokazuje, že nadpis opravdu
 *   hlídá. Test „opravený“ tak, že jen kontroluje, jestli nadpis obsahuje
 *   slovo „Vítejte“, by prošel i s překlepem a nic by nehlídal.
 */
import { test, expect } from '@playwright/test';

test('domovská stránka má správný titulek', async ({ page }) => {
  // '/' se složí s baseURL z playwright.config.ts → http://localhost:3000/
  await page.goto('/');

  // Tento test byl v pořádku už v kostře. Bug „nadpis-preklep“ mění jen <h1>,
  // titulek ne – proto tento test s bugem zůstane zelený, a to je správně:
  // test má padat jen tehdy, když je rozbité to, co hlídá.
  await expect(page).toHaveTitle('QA E-Shop | Playwright Learning');
});

test('domovská stránka vítá zákazníka nadpisem', async ({ page }) => {
  await page.goto('/');

  // OPRAVA: očekávaná hodnota podle specifikace. toHaveText s řetězcem porovnává
  // CELÝ text prvku a rozlišuje velká a malá písmena – proto chytí i překlep
  // o jedno písmeno.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vítejte v QA E-Shopu');
});
