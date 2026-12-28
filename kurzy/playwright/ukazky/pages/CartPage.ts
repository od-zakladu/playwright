/**
 * ============================================
 * Page Object: CartPage
 * ============================================
 * 
 * Page Object pro nákupní košík.
 * Demonstruje práci s dynamickými daty a výpočty.
 */

import { Page, Locator, expect } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  
  // Položky košíku
  readonly cartItems: Locator;
  readonly emptyCartMessage: Locator;
  
  // Souhrn
  readonly subtotal: Locator;
  readonly shipping: Locator;
  readonly total: Locator;
  
  // Akce
  readonly checkoutButton: Locator;
  readonly continueShoppingLink: Locator;
  readonly clearCartButton: Locator;
  
  constructor(page: Page) {
    this.page = page;
    
    // Položky
    this.cartItems = page.locator('.cart-item');
    this.emptyCartMessage = page.locator('.empty-cart');
    
    // Souhrn
    this.subtotal = page.locator('.subtotal-value');
    this.shipping = page.locator('.shipping-value');
    this.total = page.locator('.total-value');
    
    // Akce
    this.checkoutButton = page.getByRole('link', { name: 'Pokračovat k objednávce' });
    this.continueShoppingLink = page.getByRole('link', { name: 'Pokračovat v nákupu' });
    this.clearCartButton = page.getByRole('button', { name: 'Vyprázdnit košík' });
  }
  
  // ============================================
  // Navigace
  // ============================================
  
  async goto() {
    await this.page.goto('/cart.html');
  }
  
  // ============================================
  // Práce s položkami
  // ============================================
  
  /**
   * Vrátí počet položek v košíku
   */
  async getItemCount(): Promise<number> {
    return await this.cartItems.count();
  }
  
  /**
   * Najde položku v košíku podle názvu produktu
   */
  getItemByName(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }
  
  /**
   * Zvýší množství produktu
   */
  async increaseQuantity(productName: string) {
    const item = this.getItemByName(productName);
    await item.getByRole('button', { name: '+' }).click();
  }
  
  /**
   * Sníží množství produktu
   */
  async decreaseQuantity(productName: string) {
    const item = this.getItemByName(productName);
    await item.getByRole('button', { name: '-' }).click();
  }
  
  /**
   * Nastaví konkrétní množství
   */
  async setQuantity(productName: string, quantity: number) {
    const item = this.getItemByName(productName);
    const quantityInput = item.locator('input[type="number"]');
    await quantityInput.fill(quantity.toString());
  }
  
  /**
   * Odstraní produkt z košíku
   */
  async removeItem(productName: string) {
    const item = this.getItemByName(productName);
    await item.getByRole('button', { name: 'Odebrat' }).click();
  }
  
  /**
   * Vyprázdní celý košík
   */
  async clearCart() {
    await this.clearCartButton.click();
  }
  
  // ============================================
  // Ceny a souhrn
  // ============================================
  
  /**
   * Získá mezisoučet
   */
  async getSubtotal(): Promise<string> {
    return await this.subtotal.textContent() || '';
  }
  
  /**
   * Získá cenu dopravy
   */
  async getShipping(): Promise<string> {
    return await this.shipping.textContent() || '';
  }
  
  /**
   * Získá celkovou cenu
   */
  async getTotal(): Promise<string> {
    return await this.total.textContent() || '';
  }
  
  /**
   * Parsuje cenu z textu na číslo
   */
  parsePrice(priceText: string): number {
    // Odstraní "Kč" a mezery, převede na číslo
    return parseFloat(priceText.replace(/[^\d,.-]/g, '').replace(',', '.'));
  }
  
  // ============================================
  // Akce
  // ============================================
  
  /**
   * Pokračuje k checkout
   */
  async proceedToCheckout() {
    await this.checkoutButton.click();
  }
  
  /**
   * Pokračuje v nákupu
   */
  async continueShopping() {
    await this.continueShoppingLink.click();
  }
  
  // ============================================
  // Ověřování
  // ============================================
  
  async expectEmpty() {
    await expect(this.emptyCartMessage).toBeVisible();
    await expect(this.cartItems).toHaveCount(0);
  }
  
  async expectItemCount(count: number) {
    await expect(this.cartItems).toHaveCount(count);
  }
  
  async expectItemInCart(productName: string) {
    await expect(this.getItemByName(productName)).toBeVisible();
  }
  
  async expectItemNotInCart(productName: string) {
    await expect(this.getItemByName(productName)).not.toBeVisible();
  }
  
  async expectTotal(expectedTotal: string) {
    await expect(this.total).toHaveText(expectedTotal);
  }
}
