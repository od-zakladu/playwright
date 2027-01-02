/**
 * ============================================
 * PŘÍKLAD: Dialog, stažení, příloha a iframe
 * ============================================
 *
 * Vyprázdnění košíku s potvrzením, doklad k objednávce, příloha v kontaktním
 * formuláři a výběr výdejního místa ve vložené stránce.
 */

import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';

const PNG = { name: 'prasklina.png', mimeType: 'image/png', buffer: Buffer.from('obrázek') };

/** Založí přes API nový účet, přihlásí ho a dá do košíku hrnek a tričko. */
async function prihlasSKosikem(page: Page) {
  const username = `zakaznik-${crypto.randomUUID()}`;
  const password = 'heslo123';
  await expect(await page.request.post('/api/register', {
    data: { username, email: 'zakaznik@example.com', password, confirmPassword: password, acceptTerms: true },
  })).toBeOK();
  await expect(await page.request.post('/api/login', { data: { username, password } })).toBeOK();
  for (const productId of [5, 6]) {
    await expect(await page.request.post('/api/cart/add', { data: { productId, quantity: 1 } })).toBeOK();
  }
}

async function vyplnPokladnu(page: Page) {
  await page.getByLabel('Jméno a příjmení').fill('Testovací Zákazník');
  await page.getByLabel('Ulice a číslo popisné').fill('Testovací 1');
  await page.getByLabel('PSČ').fill('60200');
  await page.getByLabel('Město').fill('Brno');
  await page.getByText('Platba kartou online').click();
  await page.getByLabel('Souhlasím s obchodními podmínkami').check();
}

async function vyplnKontakt(page: Page) {
  await page.getByLabel('Jméno').fill('Testovací Zákazník');
  await page.getByLabel('Email').fill('zakaznik@example.com');
  await page.getByLabel('Předmět').selectOption({ index: 1 });
  await page.getByLabel('Zpráva').fill('Hrnek dorazil s prasklinou.');
  await page.getByLabel('Souhlasím se zpracováním').check();
}

test.describe('Vyprázdnění košíku', () => {
  test.beforeEach(async ({ page }) => {
    await prihlasSKosikem(page);
    await page.goto('/cart.html');
  });

  test('po zrušení dialogu košík zůstane beze změny', async ({ page }) => {
    let zprava = '';
    page.once('dialog', async (dialog) => {
      zprava = dialog.message();
      await dialog.dismiss();
    });
    await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();

    expect(zprava).toBe('Opravdu chcete vyprázdnit košík?');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Odebrat' })).toHaveCount(2);
  });

  test('po potvrzení dialogu je košík prázdný', async ({ page }) => {
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();

    await expect(page.getByRole('heading', { name: 'Váš košík je prázdný' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Váš košík je prázdný' })).toBeVisible();
  });
});

test.describe('Výdejní místo a doklad', () => {
  test.beforeEach(async ({ page }) => {
    await prihlasSKosikem(page);
    await page.goto('/checkout.html');
  });

  test('vybrané místo je v objednávce i ve staženém dokladu', async ({ page }) => {
    await vyplnPokladnu(page);
    const vyber = page.frameLocator('iframe[title="Výběr výdejního místa"]');
    await vyber.getByRole('button', { name: 'Vybrat Brno, Regresní 8' }).click();
    await expect(page.getByText('Vybráno: Brno, Regresní 8')).toBeVisible();
    await page.getByRole('button', { name: 'Objednat a zaplatit' }).click();
    await expect(page).toHaveURL(/order-success/);

    await page.goto('/orders.html');
    await expect(page.getByRole('article')).toContainText('Výdejní místo: Brno, Regresní 8');

    const cekaniNaSoubor = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Stáhnout doklad' }).click();
    const soubor = await cekaniNaSoubor;
    expect(soubor.suggestedFilename()).toMatch(/^doklad-ORD-\d+\.txt$/);
    const obsah = await readFile(await soubor.path(), 'utf8');
    expect(obsah).toContain('1 ks  Bug Mug  299 Kč');
    expect(obsah).toContain('Výdejní místo: Brno, Regresní 8');
  });

  test('zrušený výběr se do objednávky nedostane', async ({ page }) => {
    await vyplnPokladnu(page);
    const vyber = page.frameLocator('iframe[title="Výběr výdejního místa"]');
    const zrusit = page.getByRole('button', { name: 'Zrušit výběr' });
    await expect(zrusit).toBeHidden();
    await vyber.getByRole('button', { name: 'Vybrat Brno, Regresní 8' }).click();
    await zrusit.click();
    await expect(page.getByText('Zatím nic nevybráno')).toBeFocused();
    await expect(vyber.getByRole('button', { name: 'Vybrat Brno, Regresní 8' })).toBeVisible();
    await page.getByRole('button', { name: 'Objednat a zaplatit' }).click();
    await expect(page).toHaveURL(/order-success/);

    await page.goto('/orders.html');
    await expect(page.getByRole('article')).toContainText('Bug Mug');
    await expect(page.getByRole('article')).not.toContainText('Výdejní místo');
  });
});

test.describe('Příloha v kontaktním formuláři', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact.html');
    await vyplnKontakt(page);
  });

  test('bez přílohy se zpráva odešle', async ({ page }) => {
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();

    await expect(page.getByText('Číslo tiketu:')).toBeVisible();
    await expect(page.getByText('Příloha:')).toHaveCount(0);
  });

  test('nepovolený typ formulář odmítne, po výměně souboru projde', async ({ page }) => {
    const chyba = page.getByText('Přiložte soubor PNG, JPG nebo PDF');
    await page.getByLabel('Příloha').setInputFiles({ ...PNG, name: 'skript.exe' });
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();
    await expect(chyba).toBeVisible();
    await expect(page.getByText('Číslo tiketu:')).toHaveCount(0);

    await page.getByLabel('Příloha').setInputFiles(PNG);
    await expect(chyba).toBeHidden();
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();
    await expect(page.getByText('Příloha: prasklina.png')).toBeVisible();
  });

  test('jméno souboru se značkami se vypíše jako text', async ({ page }) => {
    const name = '<b>hrnek</b>.png';
    await page.getByLabel('Příloha').setInputFiles({ ...PNG, name });
    await page.getByRole('button', { name: 'Odeslat zprávu' }).click();

    await expect(page.getByText(`Příloha: ${name}`, { exact: true })).toBeVisible();
  });
});
