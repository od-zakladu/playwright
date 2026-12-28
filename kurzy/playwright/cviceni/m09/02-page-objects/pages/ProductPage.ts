/**
 * Page Object: detail produktu (/product.html?id=N)
 * Cvičení m09-c02 – zadání najdeš v nakup.spec.ts ve stejné složce.
 *
 * Co tahle třída má umět (názvy neměň, počítá s nimi i m09-c03):
 *   - vlastnosti nazev, cena, mnozstvi, tlacitkoPridat (lokátory)
 *   - otevri(idProduktu)      – přejde na detail produktu s daným id
 *   - pridejDoKosiku(pocet)   – nastaví množství, klikne na „Přidat do košíku“
 *                               a POČKÁ, až server přidání potvrdí
 *
 * Lokátory ověř v eshop/public/product.html. Pozor na pole Množství: vedle něj jsou
 * tlačítka „Snížit množství“ a „Zvýšit množství“ – getByLabel('Množství') by
 * našel všechny tři prvky (strict mode, M5). Která role má číselné pole?
 */
import { type Page, type Locator } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  // TODO 1: Deklaruj readonly lokátory: nazev, cena, mnozstvi, tlacitkoPridat

  constructor(page: Page) {
    this.page = page;
    // TODO 2: Přiřaď lokátory:
    //   nazev          – nadpis 1. úrovně
    //   cena           – data-testid "product-detail-price"
    //   mnozstvi       – číselné pole s přístupným jménem „Množství“
    //   tlacitkoPridat – tlačítko „Přidat do košíku“
  }

  async otevri(idProduktu: number) {
    // TODO 3: Přejdi na /product.html?id=... (template literal z M4).
  }

  async pridejDoKosiku(pocet = 1) {
    // TODO 4: Vyplň množství (fill chce text → String(pocet)).
    // TODO 5: Ulož si Promise čekající na odpověď POST /api/cart/add
    //         (waitForResponse z M6 – PŘED kliknutím), klikni, pak na ni počkej.
    //         Proč: přidání je síťový požadavek. Kdyby test hned odešel na jinou
    //         stránku, prohlížeč by požadavek mohl zrušit a košík by zůstal prázdný.
  }
}
