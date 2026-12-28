/**
 * ============================================
 * Vzorové řešení m04-c03 · Funkce
 * ============================================
 * Lekce: M4 · Funkce (m04-l03)
 */
import { test, expect, type Page } from '@playwright/test';

// ============================================
// Část A – funkce bez prohlížeče
// ============================================

// Deklarace funkce: jméno, parametry s typy, návratový typ.
// >= a ne >: e-shop dává dopravu zdarma od 1 000 Kč včetně (cart.html: data.total >= 1000).
// Rozdíl mezi > a >= se projeví jen na hodnotě 1000, proto ji test hraničních hodnot obsahuje.
function cenaSDopravou(cena: number): number {
  if (cena >= 1000) {
    return cena;
  }
  return cena + 99;
}

// Šipková funkce uložená do konstanty. mena = 'Kč' je výchozí hodnota:
// použije se, když argument chybí. Typ string TypeScript odvodí z výchozí
// hodnoty sám, ale napsat ho je čitelnější.
const formatujCenu = (cena: number, mena: string = 'Kč'): string => `${cena} ${mena}`;

test('cenaSDopravou: pod limitem se přičte doprava', () => {
  expect(cenaSDopravou(299)).toBe(398);
  expect(cenaSDopravou(999)).toBe(1098);
});

test('cenaSDopravou: od 1 000 Kč je doprava zdarma (hraniční hodnoty)', () => {
  expect(cenaSDopravou(1000)).toBe(1000);
  expect(cenaSDopravou(1001)).toBe(1001);
  expect(cenaSDopravou(25999)).toBe(25999);
});

test('formatujCenu: výchozí a vlastní měna', () => {
  expect(formatujCenu(299)).toBe('299 Kč');
  expect(formatujCenu(12, 'EUR')).toBe('12 EUR');
  expect(formatujCenu(cenaSDopravou(299))).toBe('398 Kč');
});

// ============================================
// Část B – pomocná funkce s prohlížečem
// ============================================

// page: Page – typ Page exportuje Playwright (proto je v importu nahoře).
// Díky němu VS Code napovídá page.goto, page.getByLabel… i uvnitř naší funkce.
// Funkce nic nevrací (jen provádí kroky), ale protože je async, vrací Promise<void>
// – a volající na ni proto musí čekat přes await.
async function prihlas(page: Page, jmeno: string, heslo: string) {
  await page.goto('/login.html');
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Heslo').fill(heslo);
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}

// Funkce NEOVĚŘUJE, jestli přihlášení prošlo. To je rozhodnutí testu: jeden test
// čeká úspěch, druhý hlášku. S asercí uvnitř prihlas by negativní test napsat nešel.

test('přihlášení testera', async ({ page }) => {
  await prihlas(page, 'tester', 'test123');
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});

test('přihlášení administrátora – stejná funkce, jiná data', async ({ page }) => {
  await prihlas(page, 'admin', 'admin123');
  await expect(page.getByText('Ahoj, Administrátor!')).toBeVisible();
});

test('špatné heslo: uživatel zůstane nepřihlášený a vidí hlášku', async ({ page }) => {
  await prihlas(page, 'tester', 'spatne-heslo');
  // S bugem login-libovolne-heslo server heslo nekontroluje, hláška se neobjeví
  // a e-shop přesměruje pryč z login.html – tenhle test proto zčervená.
  await expect(page.getByText('Neplatné přihlašovací údaje')).toBeVisible();
  await expect(page).toHaveURL(/login\.html/);
});
