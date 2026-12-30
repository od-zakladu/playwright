/**
 * ============================================
 * Page Object: ProductsPage
 * ============================================
 * 
 * Page Object pro stránku s produkty.
 * Demonstruje práci s více elementy a filtrování.
 */

import { Page, Locator, expect } from '@playwright/test';

export class ProductsPage {
  readonly page: Page;
  
  // Navigace a filtry
  readonly searchInput: Locator;
  readonly categoryFilter: Locator;
  readonly sortSelect: Locator;
  readonly resetButton: Locator;
  
  // Produkty
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly addToCartButtons: Locator;
  
  // Prázdný stav
  readonly emptyState: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    // Filtry a vyhledávání
    this.searchInput = page.getByPlaceholder('Název produktu...');
    this.categoryFilter = page.locator('#category');
    this.sortSelect = page.locator('#sort');
    this.resetButton = page.getByRole('button', { name: 'Resetovat' });
    
    // Produkty
    this.productCards = page.locator('.product-card');
    this.productNames = page.locator('.product-name');
    this.productPrices = page.locator('.product-price');
    this.addToCartButtons = page.getByRole('button', { name: 'Do košíku' });
    
    // Prázdný stav
    this.emptyState = page.locator('.cart-empty');
  }
  
  // ============================================
  // Navigace
  // ============================================
  
  async goto() {
    await this.page.goto('/products.html');
  }
  
  // ============================================
  // Vyhledávání a filtrování
  // ============================================
  
  /**
   * Vyhledá produkty podle textu
   */
  async search(query: string) {
    await this.searchInput.fill(query);
    await this.searchInput.press('Enter');
  }
  
  /**
   * Filtruje podle kategorie
   */
  async filterByCategory(category: string) {
    await this.categoryFilter.selectOption(category);
  }
  
  /**
   * Seřadí produkty
   */
  async sortBy(sortOption: 'name' | 'price-asc' | 'price-desc') {
    await this.sortSelect.selectOption(sortOption);
  }
  
  /**
   * Vyčistí vyhledávání
   */
  async clearSearch() {
    await this.searchInput.clear();
    await this.searchInput.press('Enter');
  }
  
  // ============================================
  // Práce s produkty
  // ============================================
  
  /**
   * Vrátí seznam názvů produktů
   */
  async getProductNames(): Promise<string[]> {
    // allTextContents() nečeká, proto nejdřív počkáme na první produkt
    await expect(this.productNames.first()).toBeVisible();
    const names = await this.productNames.allTextContents();
    
    return names.map(name => name.trim());
  }
  
  /**
   * Najde produktovou kartu podle názvu
   */
  getProductByName(name: string): Locator {
    return this.productCards.filter({ hasText: name });
  }
  
  /**
   * Přidá produkt do košíku podle názvu
   */
  async addToCart(productName: string) {
    const product = this.getProductByName(productName);
    await product.getByRole('button', { name: 'Do košíku' }).click();
  }
  
  /**
   * Přidá první produkt do košíku
   */
  async addFirstProductToCart() {
    await this.addToCartButtons.first().click();
  }
  
  /**
   * Získá cenu produktu podle názvu
   */
  async getProductPrice(productName: string): Promise<string> {
    const product = this.getProductByName(productName);
    const priceElement = product.locator('.product-price');
    return await priceElement.textContent() || '';
  }
  
  /**
   * Klikne na produkt pro detail
   */
  async openProduct(productName: string) {
    await this.getProductByName(productName).click();
  }
  
  // ============================================
  // Ověřování
  // ============================================
  
  // toHaveCount() na správný počet čeká, count() vrátí jen okamžitý stav
  async expectProductCount(count: number) {
    await expect(this.productCards).toHaveCount(count);
  }
  
  async expectProductVisible(productName: string) {
    await expect(this.getProductByName(productName)).toBeVisible();
  }
  
  async expectNoProducts() {
    await expect(this.productCards).toHaveCount(0);
    await expect(this.emptyState).toBeVisible();
  }
  
  async expectProductsContainText(text: string) {
    // Kontrolu opakujeme, dokud se produkty nenačtou. Prázdný seznam neprojde.
    await expect.poll(async () => {
      const cards = await this.productCards.allTextContents();
      return cards.length > 0 && cards.every(card => card.includes(text));
    }, { message: `Všechny zobrazené produkty obsahují „${text}“` }).toBe(true);
  }
}
