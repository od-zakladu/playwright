/**
 * ============================================
 * Vzorové řešení m03-c01: Nahraj svůj první test
 * ============================================
 * Takhle kód vytvoří Codegen (Playwright 1.65). Řádky jsou vložené do testu
 * z kostry, přibyly komentáře a u posledního ověření ručně exact: true. Tvoje
 * verze se může lišit, například použitou asercí, a přesto být správná. Rozhoduje,
 * že test oba nadpisy ověřuje.
 *
 * Spuštění: npx playwright test reseni/m03/01-codegen.spec.ts
 * (soubory v reseni/ Playwright pustí jen s proměnnou KURZ_RESENI=1,
 *  učebnice si ji nastaví sama)
 */
import { test, expect } from '@playwright/test';

test('z domovské stránky vede menu na Produkty', async ({ page }) => {
  // Codegen zapsal celou adresu, protože ji zná z prohlížeče.
  // Kratší page.goto('/') a nastavení baseURL vysvětluje lekce 3.
  await page.goto('http://localhost:3000/');

  // Aserce z nástroje „Assert visibility“. Kvůli ní test chytí překlep:
  // nadpis s tímhle jménem pak na stránce není a ověření po 5 s selže.
  await expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' })).toBeVisible();

  // Odkaz „Produkty“ je na domovské stránce v menu i v patičce,
  // proto Codegen hledání zúžil na hlavní navigaci.
  await page.getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Produkty' }).click();

  // Ověření, že klik opravdu vedl na stránku s produkty. Bez exact: true stačí
  // část jména a prošel by i nadpis „Doporučené produkty“ na domovské stránce.
  await expect(page.getByRole('heading', { name: 'Produkty', exact: true })).toBeVisible();
});
