/**
 * ============================================
 * Vzorové řešení m07-c04 · Hranice dopravy zdarma
 * ============================================
 * Lekce: M7 · Negativní scénáře a anti-patterny (m07-l03)
 *
 * Spuštění:
 *   npx playwright test reseni/m07/04-doprava-hranice.spec.ts
 *   $env:ESHOP_BUG="doprava-hranice"; npx playwright test reseni/m07/04-doprava-hranice.spec.ts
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
 */
async function pridejDoKosiku(page: Page, id: number, ks: number, kusuCelkem: number) {
  await page.goto(`/product.html?id=${id}`);
  await page.getByRole('spinbutton', { name: 'Množství' }).fill(String(ks));
  await page.getByRole('button', { name: 'Přidat do košíku' }).click();
  await expect(page.getByTestId('cart-count')).toHaveText(String(kusuCelkem));
}

// Analýza hraničních hodnot
//
// Hranice: 1 000 Kč (včetně) → zdarma. Klasicky bychom testovali 999 / 1 000 / 1 001.
// Z ceníku ale tyhle hodnoty poskládat nejde: všechny ceny končí na 99, takže
// každý kus chybí 1 Kč do celé stovky. Dva kusy končí na 98, tři na 97 atd.
// Na celou stovku (1 000 Kč) by bylo potřeba 100 kusů, a to už je cena dávno
// jinde. Součty kolem hranice jsou jen 995–998 Kč a 1 095–1 098 Kč.
//
// Co z toho plyne:
//   - Testujeme nejbližší DOSAŽITELNÉ hodnoty: 998 Kč (těsně pod) a 1 095 Kč
//     (těsně nad, pět kusů). Vyšší součet nad hranicí, třeba 1 098 Kč, by
//     nezachytil hranici posunutou nahoru mezi ně (například „>= 1096“).
//   - Přesnou hranici 1 000 Kč UI testem neověříme. Chyba typu „>“ místo „>=“
//     by prošla. Hranici přesně by šlo ověřit jen na úrovni, kde jde zadat
//     libovolnou cenu (unit test výpočtu, testovací data s jinou cenou). To je
//     poznámka pro vývojáře / test plán, ne důvod hranici netestovat vůbec.
//   - 998 je pořád nejcennější zástupce: chytí každou chybu, která hranici
//     posune níž (např. když se k hranici porovnává cena i s dopravou).
//
// Zástupce „hluboko pod“ (299 Kč) hlídá běžný případ a ukazuje, že doprava
// se vůbec účtuje. Hluboko nad (např. notebook) by nepřinesl nic, co by
// nepokryl 1 095 – stejná třída ekvivalence.
const PRIPADY_DOPRAVY = [
  {
    popis: 'hluboko pod hranicí: 1× Bug Mug (299 Kč) → doprava 99 Kč',
    polozky: [{ id: 6, ks: 1 }],
    ocekavaneCelkem: '398 Kč',
  },
  {
    popis: 'těsně pod hranicí: 2× QA T-Shirt (998 Kč) → doprava 99 Kč',
    polozky: [{ id: 5, ks: 2 }],
    ocekavaneCelkem: '1 097 Kč',
  },
  {
    popis: 'těsně nad hranicí: Bug Mug + 4× Poster (1 095 Kč) → doprava zdarma',
    polozky: [{ id: 6, ks: 1 }, { id: 7, ks: 4 }],
    ocekavaneCelkem: '1 095 Kč',
  },
];

test.describe('Doprava zdarma od 1 000 Kč', () => {
  test.beforeEach(async ({ page }) => {
    await prihlas(page);
  });

  for (const pripad of PRIPADY_DOPRAVY) {
    test(pripad.popis, async ({ page }) => {
      // Arrange: naplnit košík. Počítadlo v hlavičce ukazuje kusy celkem,
      // proto si průběžně sčítáme, kolik kusů v košíku má být.
      let kusuCelkem = 0;
      for (const polozka of pripad.polozky) {
        kusuCelkem += polozka.ks;
        await pridejDoKosiku(page, polozka.id, polozka.ks, kusuCelkem);
      }

      // Act
      await page.getByRole('link', { name: 'Košík' }).click();

      // Assert: „Celkem“ obsahuje dopravu, takže z jediného čísla poznáme,
      // jestli se doprava účtovala. Bez podmínky v testu – rozdíl mezi
      // případy je jen v datech.
      await expect(page.getByTestId('cart-total')).toHaveText(pripad.ocekavaneCelkem);
    });
  }
});
