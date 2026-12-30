/**
 * ============================================
 * PŘÍKLAD: Moje objednávky
 * ============================================
 *
 * Nepřihlášený návštěvník, prázdný seznam, seznam po nákupu a výpadek API.
 * Každý test si založí vlastní účet, aby neviděl objednávky z jiných testů.
 */

import { test, expect, type Page } from '@playwright/test';

const HESLO = 'heslo123';

// Datum se vypisuje v časovém pásmu prohlížeče, proto ho držíme pevné
test.use({ timezoneId: 'Europe/Prague' });

/** Založí přes API nový účet a vrátí jeho jméno. */
async function zalozUcet(page: Page): Promise<string> {
  const jmeno = `zakaznik-${crypto.randomUUID()}`;
  const odpoved = await page.request.post('/api/register', {
    data: { username: jmeno, email: 'zakaznik@example.com', password: HESLO, confirmPassword: HESLO, acceptTerms: true },
  });
  await expect(odpoved).toBeOK();
  return jmeno;
}

async function prihlasPresApi(page: Page) {
  const username = await zalozUcet(page);
  await expect(await page.request.post('/api/login', { data: { username, password: HESLO } })).toBeOK();
}

/** Objedná dva hrnky za 299 Kč a vrátí číslo objednávky. */
async function objednejHrnky(page: Page): Promise<string> {
  await expect(await page.request.post('/api/cart/add', { data: { productId: 6, quantity: 2 } })).toBeOK();
  const odpoved = await page.request.post('/api/orders', {
    data: {
      shippingAddress: { name: 'Zákazník', street: 'Testovací 1', city: 'Brno', zip: '60200' },
      paymentMethod: 'cod',
    },
  });
  await expect(odpoved).toBeOK();
  return (await odpoved.json()).order.id;
}

test('nepřihlášený se po přihlášení vrátí na Moje objednávky', async ({ page }) => {
  const jmeno = await zalozUcet(page);

  await page.goto('/orders.html');
  await expect(page).toHaveURL('/login.html?redirect=%2Forders.html');

  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(HESLO);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();

  await expect(page).toHaveURL('/orders.html');
  await expect(page.getByRole('heading', { name: 'Moje objednávky' })).toBeVisible();
});

test('bez objednávek se ukáže prázdný stav', async ({ page }) => {
  await prihlasPresApi(page);
  await page.goto('/orders.html');

  await expect(page.getByRole('heading', { name: 'Zatím tu není žádná objednávka' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('po nákupu ukáže číslo, stav, položky a cenu zboží', async ({ page }) => {
  await prihlasPresApi(page);
  const cislo = await objednejHrnky(page);
  await page.goto('/orders.html');

  const objednavka = page.getByRole('article', { name: `Objednávka ${cislo}` });
  await expect(objednavka).toContainText('Čeká na zpracování');
  await expect(objednavka.getByRole('listitem')).toHaveCount(1);
  await expect(objednavka.getByRole('listitem')).toContainText('Bug Mug');
  await expect(objednavka.getByRole('listitem')).toContainText('2 ks po 299 Kč');
  // Objednávka v API nemá dopravu ani dobírku, stránka to musí říct
  await expect(objednavka.getByRole('paragraph').filter({ hasText: 'Zboží celkem' })).toContainText('598 Kč');
  await expect(objednavka).toContainText('Částka je bez dopravy a dobírky.');
});

test('nejnovější objednávka je první a má čitelné datum', async ({ page }) => {
  await prihlasPresApi(page);
  const starsi = await objednejHrnky(page);
  const novejsi = await objednejHrnky(page);
  await page.route('**/api/orders', async (route) => {
    const odpoved = await route.fetch();
    const json = await odpoved.json();
    json.orders[0].createdAt = '2026-01-05T10:30:00.000Z';
    await route.fulfill({ response: odpoved, json });
  });
  await page.goto('/orders.html');

  await expect(page.getByRole('article').getByRole('heading')).toHaveText([
    `Objednávka ${novejsi}`,
    `Objednávka ${starsi}`,
  ]);
  await expect(page.getByRole('article').last()).toContainText('5. ledna 2026 v 11:30');
});

test('název s HTML značkami se vypíše jako text', async ({ page }) => {
  await prihlasPresApi(page);
  await objednejHrnky(page);
  const nazev = '<b>Hrnek</b><img src="x">';
  await page.route('**/api/orders', async (route) => {
    const odpoved = await route.fetch();
    const json = await odpoved.json();
    json.orders[0].items[0].name = nazev;
    await route.fulfill({ response: odpoved, json });
  });
  await page.goto('/orders.html');

  await expect(page.getByRole('article').getByText(nazev, { exact: true })).toBeVisible();
});

test('při výpadku API nabídne nový pokus', async ({ page }) => {
  await prihlasPresApi(page);
  await page.route('**/api/orders', (route) => route.fulfill({ status: 500, body: 'výpadek' }), { times: 1 });
  await page.goto('/orders.html');

  await expect(page.getByRole('alert')).toContainText('Objednávky se nepodařilo načíst.');
  await page.getByRole('button', { name: 'Zkusit znovu' }).click();
  await expect(page.getByRole('heading', { name: 'Zatím tu není žádná objednávka' })).toBeVisible();
});
