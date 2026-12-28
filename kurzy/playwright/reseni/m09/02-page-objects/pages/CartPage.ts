/**
 * Page Object: košík (/cart.html) – vzorové řešení m09-c02
 */
import { type Page, type Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly celkem: Locator;
  readonly pocitadlo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.celkem = page.getByTestId('cart-total');
    // Počítadlo je v hlavičce, tedy na každé stránce. Tady je v CartPage pro
    // jednoduchost; ve větší sadě by patřilo do komponenty Hlavicka (viz lekce).
    this.pocitadlo = page.getByTestId('cart-count');
  }

  async otevri() {
    await this.page.goto('/cart.html');
  }

  polozka(nazev: string): Locator {
    // Kompromis: řádek košíku nemá roli ani data-testid, takže CSS třída.
    // Je schovaná na jediném místě – kdyby se změnila, opravuje se jen tady.
    // Správné dlouhodobé řešení: domluvit s vývojáři data-testid="cart-item".
    // Řádek vybírá nadpis s přesným názvem. Filtr hasText by hledal podřetězec
    // a „Playwright“ je v názvech dvou produktů.
    return this.page.locator('.cart-item').filter({
      has: this.page.getByRole('heading', { name: nazev, exact: true }),
    });
  }

  mnozstvi(nazev: string): Locator {
    return this.polozka(nazev).getByRole('spinbutton', { name: 'Množství' });
  }
}
