/** Společné kroky referenčních řešení Honu na bugy (jen pro lektora a validaci). */
import { expect, type Page, type APIRequestContext } from '@playwright/test';

/** Přihlášení přes API. Cookie se uloží do kontextu (sdílí ho page i page.request). */
export async function prihlasApi(request: APIRequestContext, jmeno = 'tester', heslo = 'test123') {
  const r = await request.post('/api/login', { data: { username: jmeno, password: heslo } });
  expect(r.ok()).toBeTruthy();
}

/** Přidá zboží do košíku přes API. */
export async function pridej(request: APIRequestContext, productId: number, quantity = 1) {
  const r = await request.post('/api/cart/add', { data: { productId, quantity } });
  expect(r.ok()).toBeTruthy();
}

export const unikatni = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

export async function otevriRegistraci(page: Page) {
  await page.goto('/register.html');
  await expect(page.getByRole('heading', { name: 'Registrace' })).toBeVisible();
}
