/**
 * ============================================
 * Cvičení m07-c04 · Hranice dopravy zdarma
 * ============================================
 * Lekce: M7 · Negativní scénáře a anti-patterny (m07-l03)
 *
 * SITUACE
 *   Marketing zavedl dopravu zdarma od 1 000 Kč. Po minulém releasu si
 *   zákazníci stěžovali, že platili dopravu, i když měli nárok na zdarma.
 *   Chceš hranici hlídat automaticky při každém releasu.
 *
 * SPECIFIKACE
 *   - Doprava stojí 99 Kč. Při hodnotě zboží od 1 000 Kč (včetně) je zdarma.
 *   - „Celkem“ v košíku (data-testid „cart-total“) = hodnota zboží + doprava.
 *   - Ceník (id: název – cena):
 *       1 Playwright Handbook – 599 Kč      5 QA T-Shirt – 499 Kč
 *       2 TypeScript Masterclass – 799 Kč   6 Bug Mug – 299 Kč
 *       3 Testing Laptop – 25 999 Kč        7 Selenium vs Playwright Poster – 199 Kč
 *       4 Mechanická klávesnice – 2 499 Kč  8 USB-C Hub – 899 Kč
 *
 * ZADÁNÍ
 *   TC-DOP-01 Doprava podle hodnoty zboží (analýza hraničních hodnot)
 *     1. Analýza (do komentáře u TODO 1): které hodnoty zboží chceš otestovat
 *        a proč? Pozor: přesně 1 000 Kč z ceníku poskládat NEJDE. Najdi
 *        nejbližší hodnotu, na kterou se dostaneš těsně pod hranicí, a tu
 *        nejbližší těsně nad ní. Co to znamená pro test, je v lekci.
 *     2. Pro každou vybranou hodnotu: přihlas se, naplň košík, otevři košík.
 *     3. Očekávaný výsledek: „Celkem“ odpovídá hodnotě zboží plus doprava
 *        podle specifikace.
 *     Aspoň tři zástupci: hluboko pod hranicí, těsně pod, těsně nad.
 *
 * JAK ZAČÍT
 *   - Přihlášení a přidání do košíku máš připravené jako funkce níže
 *     (stejný postup jako v m06-c02). Soustřeď se na data a parametrizaci.
 *   - Test napiš jako parametrizovaný (m07-l02): pole objektů + for...of,
 *     jeden zástupce = jeden test s unikátním názvem.
 *   - Každý zástupce potřebuje: popis, položky košíku (id + počet kusů)
 *     a očekávané „Celkem“ jako text („996 Kč“, mezery Playwright
 *     normalizuje, takže „1 097 Kč“ píšeš s obyčejnou mezerou).
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m07/04-doprava-hranice.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="doprava-hranice"; npx playwright test cviceni/m07/04-doprava-hranice.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu; s bugem „Doprava zdarma
 * už pod hranicí 1 000 Kč“ musí aspoň jeden test spadnout. Zkus předem
 * odhadnout, který to bude.
 */
import { test, expect, type Page } from '@playwright/test';

/** Přihlásí uživatele tester přes formulář a počká, až je přihlášení vidět. */
async function prihlas(page: Page) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Heslo').fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
}

/**
 * Přidá produkt do košíku z jeho detailu.
 * kusuCelkem = kolik kusů má být v košíku PO přidání (počítadlo v hlavičce).
 * Čekáme na něj, aby se přidání dokončilo dřív, než test odejde jinam.
 */
async function pridejDoKosiku(page: Page, id: number, ks: number, kusuCelkem: number) {
  await page.goto(`/product.html?id=${id}`);
  await page.getByRole('spinbutton', { name: 'Množství' }).fill(String(ks));
  await page.getByRole('button', { name: 'Přidat do košíku' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText(String(kusuCelkem));
}

// TODO 1: Analýza hraničních hodnot. Napiš sem komentář: kde je hranice,
//         které hodnoty testuješ a proč, proč přesně 1 000 Kč nejde a co z toho plyne.

// TODO 2: Pole testovacích dat. Každý zástupce: popis, polozky [{ id, ks }],
//         ocekavaneCelkem (text).

test.describe('Doprava zdarma od 1 000 Kč', () => {
  test.beforeEach(async ({ page }) => {
    await prihlas(page);
  });

  // TODO 3: Z tohoto testu udělej parametrizovaný test pro všechna data z TODO 2.
  test('1× Bug Mug (299 Kč) – doprava se účtuje', async ({ page }) => {
    // TODO: přidej položky do košíku (pozor na kusuCelkem u více položek)

    // TODO: otevři košík (odkaz „Košík“ v hlavičce)

    // TODO: ověř „Celkem“ (cart-total)

    // Až test dopíšeš, tenhle řádek smaž.
    throw new Error('TODO: doplň přidání do košíku a aserci na Celkem');
  });
});
