/**
 * ============================================
 * PŘÍKLAD: Jméno uživatele se vypisuje jako text
 * ============================================
 *
 * Jméno si uživatel volí při registraci. Když do něj napíše HTML značky,
 * stránka je má ukázat přesně tak, jak je zadal, a nic z nich nespustit.
 */

import { test, expect } from '@playwright/test';

test('jméno s HTML značkami se v hlavičce ukáže jako text', async ({ page }) => {
  // E-shop si účty pamatuje do restartu, proto má každý běh vlastní jméno
  const jmeno = `<img src=x onerror="document.title='spusteno'"><b>Eva</b> & ${crypto.randomUUID()}`;
  const heslo = 'tajne123';

  // Účet připravíme přes API, předmětem testu je jen hlavička
  const registrace = await page.request.post('/api/register', {
    data: { username: jmeno, email: 'eva@example.com', password: heslo, confirmPassword: heslo, acceptTerms: true },
  });
  await expect(registrace).toBeOK();
  const prihlaseni = await page.request.post('/api/login', { data: { username: jmeno, password: heslo } });
  await expect(prihlaseni).toBeOK();

  await page.goto('/');

  const hlavicka = page.getByRole('navigation', { name: 'Hlavní navigace' });
  await expect(hlavicka.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
  await expect(hlavicka.getByText(`Ahoj, ${jmeno}!`, { exact: true })).toBeVisible();

  // Ze jména nevznikl žádný prvek, takže se nemá co spustit
  await expect(hlavicka.locator('.user-greeting > *')).toHaveCount(0);
});
