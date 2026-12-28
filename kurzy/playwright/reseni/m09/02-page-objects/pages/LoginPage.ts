/**
 * Page Object: přihlašovací stránka (/login.html) – vzorové řešení m09-c02
 */
import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly jmeno: Locator;
  readonly heslo: Locator;
  readonly tlacitkoPrihlasit: Locator;
  readonly chybovaHlaska: Locator;

  constructor(page: Page) {
    this.page = page;
    // Lokátory se tady jen POPÍŠOU – nic se nehledá. Stránka může být klidně
    // ještě prázdná (about:blank); prvek se hledá až při akci nebo aserci (M5).
    this.jmeno = page.getByLabel('Uživatelské jméno');
    // Label, ne placeholder: label je přístupné jméno pole a nezmizí při psaní
    // (ukázkový soubor ukazky/pages/LoginPage.ts tu nekonzistentně používá placeholder).
    this.heslo = page.getByLabel('Heslo');
    this.tlacitkoPrihlasit = page.getByRole('button', { name: 'Přihlásit se' });
    // #login-alert má role="alert" – user-facing lokátor místo id.
    this.chybovaHlaska = page.getByRole('alert');
  }

  async otevri() {
    await this.page.goto('/login.html');
  }

  // Jen akce, žádné čekání na výsledek: stejnou metodu použije i negativní test
  // (špatné heslo), kde k žádnému přesměrování nedojde.
  async vyplnAOdesli(jmeno: string, heslo: string) {
    await this.jmeno.fill(jmeno);
    await this.heslo.fill(heslo);
    await this.tlacitkoPrihlasit.click();
  }

  async prihlas(jmeno: string, heslo: string) {
    await this.vyplnAOdesli(jmeno, heslo);
    // Synchronizace, ne aserce: e-shop přesměruje až 1 s po odpovědi serveru.
    // Kdyby test hned po kliknutí přešel jinam, mohl by přerušit rozběhnutý
    // POST /api/login a cookie se session by nevznikla. Čekáme na „opuštění“
    // login stránky – nezáleží, kam e-shop přesměruje (/ nebo ?redirect=…),
    // a na adrese serveru nezávisíme (na rozdíl od regexu s localhost:3000).
    await this.page.waitForURL((url) => url.pathname !== '/login.html');
  }
}
