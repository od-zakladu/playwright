/**
 * ============================================
 * Cvičení m04-c03 · Funkce
 * ============================================
 * Lekce: M4 · Funkce (m04-l03)
 *
 * ZADÁNÍ
 *   Část A (bez prohlížeče): napiš dvě funkce podle pravidel e-shopu.
 *     - cenaSDopravou(cena): k ceně zboží přičte dopravu 99 Kč;
 *       od 1 000 Kč VČETNĚ je doprava zdarma (podle eshop/public/cart.html).
 *     - formatujCenu(cena, mena): vrátí text „<cena> <měna>“; měna je
 *       nepovinná a výchozí hodnota je 'Kč'.
 *     Testy pro obě funkce jsou hotové – včetně hraničních hodnot.
 *
 *   Část B (s prohlížečem): napiš pomocnou funkci prihlas(page, jmeno, heslo),
 *     která otevře /login.html, vyplní jméno a heslo a klikne na „Přihlásit se“.
 *     Tři testy ji používají s různými argumenty – to je celý smysl funkce:
 *     jeden postup, různá data.
 *
 *   Očekávaný výsledek: všech 6 testů je zelených. Učebnice pak test spustí
 *   ještě s bugem „login-libovolne-heslo“ (server přijme jakékoli heslo):
 *   negativní test musí zčervenat.
 *
 * JAK ZAČÍT
 *   npx playwright test cviceni/m04/03-funkce.spec.ts
 *   Nejdřív část A – podívej se na připravené testy, co funkce dostává a co
 *   má vracet. Pak část B. Kroky přihlášení klidně nahraj v Codegenu (M3)
 *   a vlož je do těla funkce – jen místo napevno napsaného 'tester' použij
 *   parametr jmeno.
 *   Až bude vše zelené, ověř cvičení v učebnici tlačítkem „Ověřit“
 *   (spustí test normálně i s bugem).
 */
import { test, expect, type Page } from '@playwright/test';

// ============================================
// Část A – funkce bez prohlížeče
// ============================================

// TODO 1: Doplň tělo funkce. Parametr i návratová hodnota jsou čísla.
//         Rozhoduje podmínka if. Hranice: 1000 → doprava zdarma, 999 → +99.
function cenaSDopravou(cena: number): number {
  return 0;
}

// TODO 2: Napiš šipkovou funkci formatujCenu s parametry cena (number)
//         a mena (string, výchozí hodnota 'Kč'), která vrací string.
//         Použij template literal. Prozatímní řádek pod komentářem nahraď svým:
const formatujCenu = (cena: number, mena?: string): string => '';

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
  // Funkce se dají skládat: výsledek jedné je argumentem druhé.
  expect(formatujCenu(cenaSDopravou(299))).toBe('398 Kč');
});

// ============================================
// Část B – pomocná funkce s prohlížečem
// ============================================

// TODO 3: Doplň tělo funkce prihlas. Je async, protože mluví s prohlížečem –
//         a uvnitř proto patří await před každou akci (detail v lekci 04).
//         Lokátory: pole „Uživatelské jméno“, pole „Heslo“, tlačítko „Přihlásit se“.
async function prihlas(page: Page, jmeno: string, heslo: string) {
  // TODO: otevři /login.html
  // TODO: vyplň uživatelské jméno hodnotou parametru jmeno
  // TODO: vyplň heslo hodnotou parametru heslo
  // TODO: klikni na tlačítko Přihlásit se
}

test('přihlášení testera', async ({ page }) => {
  // Volání funkce: await, protože prihlas je async a vrací Promise.
  await prihlas(page, 'tester', 'test123');
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});

test('přihlášení administrátora – stejná funkce, jiná data', async ({ page }) => {
  // TODO 4: Zavolej prihlas pro účet admin s heslem admin123.

  await expect(page.getByText('Ahoj, Administrátor!')).toBeVisible();
});

test('špatné heslo: uživatel zůstane nepřihlášený a vidí hlášku', async ({ page }) => {
  // TODO 5: Zavolej prihlas pro uživatele tester se špatným heslem (třeba 'spatne-heslo').

  await expect(page.getByText('Neplatné přihlašovací údaje')).toBeVisible();
  await expect(page).toHaveURL(/login\.html/);
});
