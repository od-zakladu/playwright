/**
 * Page Object: detail produktu (/product.html?id=N) – vzorové řešení m09-c02
 */
import { type Page, type Locator } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  readonly nazev: Locator;
  readonly cena: Locator;
  readonly mnozstvi: Locator;
  readonly tlacitkoPridat: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nazev = page.getByRole('heading', { level: 1 });
    this.cena = page.getByTestId('product-detail-price');
    // getByLabel('Množství') by našel 3 prvky: pole (aria-label „Množství“)
    // a tlačítka „Snížit množství“ / „Zvýšit množství“ (jméno obsahuje
    // „množství“, getByLabel bez exact hledá podřetězec). Role spinbutton
    // (číselné pole) je jednoznačná.
    this.mnozstvi = page.getByRole('spinbutton', { name: 'Množství' });
    this.tlacitkoPridat = page.getByRole('button', { name: 'Přidat do košíku' });
  }

  async otevri(idProduktu: number) {
    await this.page.goto(`/product.html?id=${idProduktu}`);
  }

  async pridejDoKosiku(pocet = 1) {
    await this.mnozstvi.fill(String(pocet));
    // Promise uložíme PŘED kliknutím (M6): odpověď může přijít dřív, než bychom
    // začali čekat, a pak bychom na ni čekali marně.
    const potvrzeni = this.page.waitForResponse(
      (odpoved) => odpoved.url().endsWith('/api/cart/add') && odpoved.request().method() === 'POST',
    );
    await this.tlacitkoPridat.click();
    await potvrzeni;
  }
}
