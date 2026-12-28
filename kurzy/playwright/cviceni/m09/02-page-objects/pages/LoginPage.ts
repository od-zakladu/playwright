/**
 * Page Object: přihlašovací stránka (/login.html)
 * Cvičení m09-c02 – zadání najdeš v nakup.spec.ts ve stejné složce.
 *
 * Co tahle třída má umět (testy v nakup.spec.ts a později fixtures v m09-c03
 * počítají přesně s těmito názvy – neměň je):
 *   - otevri()                    – přejde na /login.html
 *   - vyplnAOdesli(jmeno, heslo)  – vyplní formulář a klikne na „Přihlásit se“,
 *                                   na nic dalšího nečeká (hodí se i pro
 *                                   negativní testy se špatným heslem)
 *   - prihlas(jmeno, heslo)       – vyplnAOdesli + počká, až e-shop po úspěšném
 *                                   přihlášení odejde z /login.html
 *
 * Lokátory ověř v eshop/public/login.html (labely polí, text tlačítka, role="alert").
 */
import { type Page, type Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  // TODO 1: Deklaruj readonly vlastnosti typu Locator:
  //         jmeno, heslo, tlacitkoPrihlasit, chybovaHlaska

  constructor(page: Page) {
    this.page = page;
    // TODO 2: Přiřaď lokátory. Používej user-facing lokátory (M5):
    //         pole podle labelu, tlačítko podle role a jména,
    //         chybovou hlášku podle role „alert“.
  }

  async otevri() {
    // TODO 3: Přejdi na přihlašovací stránku (relativní URL – baseURL je v configu).
  }

  async vyplnAOdesli(jmeno: string, heslo: string) {
    // TODO 4: Vyplň obě pole a klikni na tlačítko. Pracuj přes this.<lokátor>.
  }

  async prihlas(jmeno: string, heslo: string) {
    // TODO 5: Zavolej vyplnAOdesli a pak počkej, až URL přestane končit na
    //         /login.html. Proč čekat, je vysvětlené v lekci (oddíl „Čekání na dokončení kroku“).
    //         Nápověda: await this.page.waitForURL((url) => url.pathname !== '/login.html');
  }
}
