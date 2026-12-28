/**
 * ============================================
 * Vzorové řešení m05-c01 · Přepiš lokátory na user-facing
 * ============================================
 * Lekce: M5 · Proč na lokátorech stojí všechno (m05-l01)
 *
 * Princip: každý lokátor popisuje prvek tak, jak ho vnímá uživatel
 * (role + přístupné jméno, popisek pole, viditelný text). Teprve když to
 * nejde, sáhneme po data-testid – ten je „smlouva“ s vývojáři a refaktoring
 * ho záměrně nemění. CSS třídy jsou detail implementace (styly), proto
 * v řešení nezůstala žádná.
 *
 * Spuštění:
 *   npx playwright test reseni/m05/01-prepis-lokatory.spec.ts
 *   $env:ESHOP_BUG="refaktor-css"; npx playwright test reseni/m05/01-prepis-lokatory.spec.ts
 */
import { test, expect } from '@playwright/test';

test('z domovské stránky se tlačítkem dostanu do katalogu', async ({ page }) => {
  await page.goto('/');

  // V HTML je to <a href="/products.html" role="button">. Atribut role přebíjí
  // implicitní roli odkazu, takže prvek má roli „button“.
  // getByRole('link', …) by ho nenašel – rozhoduje role, ne značka.
  await page.getByRole('button', { name: 'Prohlédnout produkty' }).click();

  // Nadpis 1. úrovně – level odpovídá <h1>, ale ptáme se přes roli,
  // ne přes tag. (Lokátor 'h1' by refaktoring přežil, ale je to pořád
  // vazba na strukturu HTML, ne na to, co vidí uživatel.)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produkty');
});

test('katalog zobrazí všech 8 produktů', async ({ page }) => {
  await page.goto('/products.html');

  // Karta produktu je <article> → role „article“. Na stránce katalogu jiné
  // články nejsou, takže počet sedí. Stejně dobrá volba by byla
  // page.getByTestId('product-card') – data-testid refaktoring nemění.
  await expect(page.getByRole('article')).toHaveCount(8);
});

test('ikona košíku v hlavičce otevře košík', async ({ page }) => {
  await page.goto('/products.html');

  // Odkaz nemá viditelný text (jen ikonu a číslo), ale má aria-label="Košík".
  // Přístupné jméno se počítá právě z aria-label – přesně to slyší uživatel čtečky.
  await page.getByRole('link', { name: 'Košík' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nákupní košík');
});

test('dlaždice kategorie Knihy zobrazí jen knihy', async ({ page }) => {
  await page.goto('/');

  // Dlaždice je odkaz; jeho přístupné jméno tvoří text uvnitř („Knihy“).
  // Navíc tím zmizela závislost na pořadí (.first()) – kdyby vývojáři dlaždice
  // přeházeli, test pořád klikne na Knihy.
  await page.getByRole('link', { name: 'Knihy' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Knihy');
  await expect(page.getByRole('article')).toHaveCount(2);
  // Názvy produktů jsou nadpisy 3. úrovně uvnitř karet.
  await expect(page.getByRole('heading', { level: 3 })).toHaveText(['Playwright Handbook', 'TypeScript Masterclass']);
});

test('přihlášený uživatel vidí pozdrav se svým jménem', async ({ page }) => {
  await page.goto('/login.html');

  // getByLabel najde pole podle popisku <label for="…"> – stejně jako ho
  // najde uživatel (a čtečka). Kdyby někdo popisek od pole odpojil,
  // test spadne – a právem, protože formulář přestal být přístupný.
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();

  // Pozdrav nemá roli ani popisek – je to prostý text v <span>.
  // getByText je tu správná volba. Očekávaný text se tím přesunul do lokátoru,
  // proto místo toHaveText stačí toBeVisible. Aserce počká na přesměrování (~1 s).
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});
