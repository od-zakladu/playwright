/**
 * ============================================
 * Cvičení m11-c02 · Vizuální kontrola karty a formuláře – VZOROVÉ ŘEŠENÍ
 * ============================================
 * Lekce: M11 · Vizuální testy (m11-l02)
 *
 * Baseline (referenční snímky) k tomuto řešení jsou commitnuté ve složce
 *   reseni/m11/02-vizualni.spec.ts-snapshots/
 * s příponou -chromium-win32.png. Na Linuxu (CI) by Playwright hledal
 * -chromium-linux.png, které tu nejsou – proto mají testy tag @vizualni
 * a v CI je lze vynechat přes --grep-invert @vizualni (M12).
 *
 * Proč takhle:
 *   - Snímkujeme PRVEK, ne celou stránku: menší plocha = méně důvodů ke
 *     změně, jasné, co test hlídá, a diff se dobře čte.
 *   - Kartu vybíráme podle textu („Bug Mug“), ne podle pořadí – kdyby se
 *     změnilo řazení produktů, test pořád fotí stejný produkt.
 *   - Formulář nemá přístupné jméno, takže ho getByRole('form') nenajde.
 *     id="login-form" je stabilní identifikátor (refaktoring CSS ho
 *     nemění), proto výjimečně locator('#login-form').
 *   - Na obrázek se čeká web-first asercí. Dva stejné snímky po sobě (to
 *     hlídá toHaveScreenshot sám) neříkají, že je stránka načtená: prázdné
 *     místo po obrázku je taky stabilní.
 *   - Animace se nevypínají ručně (animations: 'disabled' je výchozí).
 */
import { test, expect } from '@playwright/test';

test.describe('Vizuální kontrola', { tag: '@vizualni' }, () => {
  test('produktová karta Bug Mug vypadá jako v baseline', async ({ page }) => {
    await page.goto('/products.html');
    const karta = page.getByTestId('product-card').filter({ hasText: 'Bug Mug' });

    // Karta je až ve druhé řadě mřížky a obrázek má loading="lazy",
    // proto k ní nejdřív odrolovat a počkat, až stahování obrázku skončí.
    await karta.scrollIntoViewIfNeeded();
    await expect(karta.getByRole('img')).toHaveJSProperty('complete', true);
    await expect(karta).toHaveScreenshot('karta-bug-mug.png');
  });

  test('prázdný přihlašovací formulář vypadá jako v baseline', async ({ page }) => {
    await page.goto('/login.html');
    await expect(page.locator('#login-form')).toHaveScreenshot('prihlasovaci-formular.png');
  });
});
