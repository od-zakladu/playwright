/**
 * Page Object: košík (/cart.html)
 * Cvičení m09-c02 – zadání najdeš v nakup.spec.ts ve stejné složce.
 *
 * Co tahle třída má umět (názvy neměň, počítá s nimi i m09-c03):
 *   - celkem       – lokátor celkové ceny („Celkem“, data-testid "cart-total")
 *   - pocitadlo    – lokátor počtu kusů u ikonky košíku v hlavičce
 *                    (data-testid "cart-count")
 *   - otevri()     – přejde na /cart.html
 *   - polozka(nazev)  – vrátí lokátor řádku košíku s daným produktem
 *   - mnozstvi(nazev) – vrátí lokátor pole Množství v tomto řádku
 *
 * Metody polozka() a mnozstvi() nejsou async a nic nedělají se stránkou –
 * jen sestaví a vrátí lokátor (lokátor je popis, jak prvek najít, M5).
 */
import { type Page, type Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  // TODO 1: Deklaruj readonly lokátory celkem a pocitadlo.

  constructor(page: Page) {
    this.page = page;
    // TODO 2: Přiřaď lokátory (oba prvky mají data-testid – podívej se do cart.html).
  }

  async otevri() {
    // TODO 3: Přejdi na košík.
  }

  polozka(nazev: string): Locator {
    // TODO 4: Řádky košíku mají v cart.html třídu "cart-item" a nemají roli ani
    //         data-testid. Vrať řádek, ve kterém je nadpis s přesně názvem
    //         `nazev` (filter s volbou has, M5).
    //         (V lekci je rozbor, proč je tu CSS třída kompromis.)
    return this.page.locator('TODO');
  }

  mnozstvi(nazev: string): Locator {
    // TODO 5: V řádku produktu najdi číselné pole „Množství“ (řetězení lokátorů).
    return this.page.locator('TODO');
  }
}
