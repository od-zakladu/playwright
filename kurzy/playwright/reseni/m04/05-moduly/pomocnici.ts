/**
 * Vzorové řešení m04-c05: pomocné funkce.
 */
// Page je typ z balíčku. Slovo type říká, že se za běhu nic neimportuje.
import { type Page } from '@playwright/test';
import { type Produkt } from './data';

// Oprava: p.prize -> p.price (překlep ve vlastnosti).
//   tsc:  TS2551 Property 'prize' does not exist on type 'Produkt'. Did you mean 'price'?
//   běh:  p.prize je undefined, 0 + undefined = NaN, tedy Received: NaN.
export function soucetCen(polozky: Produkt[]): number {
  let soucet = 0;
  for (const p of polozky) {
    soucet = soucet + p.price;
  }
  return soucet;
}

// Přesunuto z testu. Bez export by import dodal undefined a volání by skončilo
// „TypeError: (0 , _pomocnici.cenaSDopravou) is not a function“.
export function cenaSDopravou(cena: number): number {
  if (cena >= 1000) {
    return cena;
  }
  return cena + 99;
}

export const formatujCenu = (cena: number, mena: string = 'Kč'): string => `${cena} ${mena}`;

export async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}
