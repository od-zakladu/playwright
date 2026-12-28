/**
 * ============================================
 * Page Object: LoginPage
 * ============================================
 * 
 * Page Object Model (POM) je návrhový vzor, který:
 * - Odděluje testovací logiku od interakce se stránkou
 * - Centralizuje selektory na jednom místě
 * - Usnadňuje údržbu testů
 * 
 * Když se změní UI, stačí upravit jen Page Object,
 * ne všechny testy!
 */

import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  // Reference na stránku
  readonly page: Page;
  
  // Lokátory - definujeme je jako readonly properties
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly registerLink: Locator;
  readonly rememberMeCheckbox: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    // Inicializujeme lokátory v konstruktoru
    // Díky tomu jsou dostupné ve všech metodách
    this.usernameInput = page.getByLabel('Uživatelské jméno');
    this.passwordInput = page.getByPlaceholder('Zadejte heslo');
    this.loginButton = page.getByRole('button', { name: 'Přihlásit se' });
    this.errorMessage = page.locator('#login-alert');
    this.registerLink = page.getByRole('link', { name: 'Zaregistrujte se' });
    this.rememberMeCheckbox = page.getByLabel('Zapamatovat přihlášení');
  }
  
  // ============================================
  // Navigační metody
  // ============================================
  
  /**
   * Přejde na přihlašovací stránku
   */
  async goto() {
    await this.page.goto('/login.html');
  }
  
  // ============================================
  // Akční metody
  // ============================================
  
  /**
   * Vyplní přihlašovací údaje
   */
  async fillCredentials(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
  }
  
  /**
   * Klikne na tlačítko přihlásit
   */
  async submit() {
    await this.loginButton.click();
  }
  
  /**
   * Kompletní přihlášení - vyplní údaje a odešle
   */
  async login(username: string, password: string) {
    await this.fillCredentials(username, password);
    await this.submit();
  }
  
  /**
   * Přihlášení s očekáváním úspěchu
   */
  async loginAndExpectSuccess(username: string, password: string) {
    await this.login(username, password);
    // Po úspěšném loginu app přesměruje na / (homepage)
    await expect(this.page).toHaveURL(/localhost:3000\/($|\?)/);
  }
  
  /**
   * Přihlášení s očekáváním chyby
   */
  async loginAndExpectError(username: string, password: string) {
    await this.login(username, password);
    await expect(this.errorMessage).toBeVisible();
  }
  
  /**
   * Zaškrtne "Zapamatovat si mě"
   */
  async checkRememberMe() {
    await this.rememberMeCheckbox.check();
  }
  
  /**
   * Přejde na registraci
   */
  async goToRegister() {
    await this.registerLink.click();
  }
  
  // ============================================
  // Ověřovací metody
  // ============================================
  
  /**
   * Ověří, že jsme na přihlašovací stránce
   */
  async expectToBeOnLoginPage() {
    await expect(this.page).toHaveURL(/login/);
    await expect(this.loginButton).toBeVisible();
  }
  
  /**
   * Ověří zobrazení chybové zprávy
   */
  async expectErrorMessage(message?: string) {
    await expect(this.errorMessage).toBeVisible();
    if (message) {
      await expect(this.errorMessage).toContainText(message);
    }
  }
  
  /**
   * Získá text chybové zprávy
   */
  async getErrorText(): Promise<string> {
    return await this.errorMessage.textContent() || '';
  }
}
