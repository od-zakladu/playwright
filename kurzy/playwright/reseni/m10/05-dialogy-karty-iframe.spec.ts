/**
 * ============================================
 * Vzorové řešení m10-c05 · Dialog, nová karta a iframe
 * ============================================
 * Lekce: M10 · Dialogy, karty, iframe a soubory (m10-l05)
 * Zadání: cviceni/m10/05-dialogy-karty-iframe.spec.ts
 */
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await expect(
    await page.request.post('/api/login', { data: { username: 'tester', password: 'test123' } }),
  ).toBeOK();
  await expect(
    await page.request.post('/api/cart/add', { data: { productId: 6, quantity: 2 } }),
  ).toBeOK();
});

test('po zrušení dialogu zůstane košík beze změny', async ({ page }) => {
  await page.goto('/cart.html');

  // Handler PŘED kliknutím. Text se jen uloží: kdyby expect spadl uvnitř handleru,
  // dialog by nikdo nezavřel.
  let zprava = '';
  page.once('dialog', async (dialog) => {
    zprava = dialog.message();
    await dialog.dismiss();
  });
  await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();
  // Bez tohohle řádku by test prošel, i kdyby se stránka vůbec nezeptala.
  expect(zprava).toBe('Opravdu chcete vyprázdnit košík?');

  // Po obnovení stránka ukazuje košík ze serveru.
  await page.reload();
  await expect(page.getByTestId('cart-count')).toHaveText('2');
});

test('po potvrzení dialogu je košík prázdný', async ({ page }) => {
  await page.goto('/cart.html');

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();

  const prazdnyKosik = page.getByRole('heading', { name: 'Váš košík je prázdný' });
  await expect(prazdnyKosik).toBeVisible();
  await page.reload();
  await expect(prazdnyKosik).toBeVisible();
});

test('obchodní podmínky se otevřou v nové kartě', async ({ page }) => {
  await page.goto('/register.html');
  await page.getByLabel('Uživatelské jméno').fill('novacek');

  // Promise PŘED akcí, await až po ní.
  const cekaniNaKartu = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'obchodními podmínkami' }).click();
  const podminky = await cekaniNaKartu;

  await expect(podminky.getByRole('heading', { name: 'Obchodní podmínky', level: 1 })).toBeVisible();
  // `page` je pořád registrace, rozepsaný formulář zůstal.
  await expect(page.getByLabel('Uživatelské jméno')).toHaveValue('novacek');
});

test('místo vybrané v iframe se ukáže v pokladně', async ({ page }) => {
  await page.goto('/checkout.html');

  const vyber = page.frameLocator('iframe[title="Výběr výdejního místa"]');
  await vyber.getByRole('button', { name: 'Vybrat Brno, Regresní 8' }).click();

  // Výsledek vypisuje pokladna, ne vložená stránka: hledá se přes `page`.
  await expect(page.getByText('Vybráno: Brno, Regresní 8')).toBeVisible();
});
