---
nazev: Tahák příkazů
---

Nejčastější příkazy na jednom místě. Všechny se spouští v terminálu ve VS Code
(<kbd>Ctrl</kbd>+<kbd>`</kbd>) ve složce projektu. Co přesně dělají, se dozvíš v lekcích.
U každé skupiny je odkaz na lekci, kde se o ní mluví.

## Učebnice a e-shop · [M1](#/lekce/m01-l04/prvni-spusteni)

```powershell
npm run kurz          # učebnice (localhost:4000) + e-shop (localhost:3000)
npm run eshop         # jen e-shop
# ukončení běžícího serveru: Ctrl+C v jeho terminálu
```

## Spouštění testů · [M1](#/lekce/m01-l04/prvni-spusteni), [M11](#/lekce/m11-l01/spusteni-jen-casti-sady)

```powershell
npx playwright test                     # všechny testy v projektu
npx playwright test cviceni/m06         # testy ve složce
npx playwright test cviceni/m06/02-kosik-soucet.spec.ts  # jeden soubor
npx playwright test -g "košík"          # jen testy s „košík“ v názvu
npx playwright test --headed            # uvidíš prohlížeč
npx playwright test --repeat-each=10    # odhalení flaky testu
npx playwright test --project=firefox   # jen Firefox (musí být v configu)
npx playwright show-report              # otevře poslední HTML report
```

## Nástroje Playwrightu · [M3](#/lekce/m03-l01), [M8](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika)

```powershell
npm run codegen                          # nahrávání testu (Codegen)
npx playwright test --ui                 # UI Mode
npx playwright test cviceni/m08 --debug  # krokování v Inspectoru
npx playwright show-trace test-results/…/trace.zip  # Trace Viewer
npx playwright test --update-snapshots   # nové snímky pro vizuální testy
```

## Bug mód · [M1](#/lekce/m01-l04/bug-mod-v-overeni)

```powershell
# testy proti rozbitému e-shopu:
$env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m06
# vypnutí:
Remove-Item Env:ESHOP_BUG
```

Seznam bugů a globální přepínač pro ruční zkoumání: [<svg class="i" aria-hidden="true"><use href="/ikony.svg#bug"/></svg> Bug mód](#/bugy).

## Terminál (PowerShell) · [M1](#/lekce/m01-l02)

```powershell
pwd                  # kde jsem
ls                   # co je v aktuální složce
cd kurzy/playwright/cviceni/m06  # přejdi do složky (Tab doplňuje názvy)
cd ..                # o úroveň výš
cls                  # vyčistit obrazovku
# šipka nahoru = předchozí příkaz, Ctrl+C = zastavit běžící příkaz
```

## Git · [M1](#/lekce/m01-l03/ctyri-prikazy-na-kazdy-den), [M12](#/lekce/m12-l01/vetev-a-pull-request)

```powershell
git status                         # co se změnilo
git switch -c test-ci              # nová větev a přepnutí na ni
git add .                          # připravit všechny změny do commitu
git commit -m "M6: cvičení košík"  # uložit snímek s popisem
git push                           # odeslat na GitHub
git push -u origin test-ci         # první odeslání nové větve
git switch main                    # zpět na hlavní větev
git pull                           # stáhnout změny z GitHubu
git branch -d test-ci              # smazat sloučenou lokální větev
git log --oneline -10              # posledních 10 commitů
```

## Kontrola TypeScriptu · [M4](#/lekce/m04-l05/vystup-typove-kontroly)

```powershell
npx tsc --noEmit                   # najde typové chyby ve všech souborech
node kurzy/playwright/cviceni/m04/hriste.ts  # spustí TypeScript soubor (hřiště)
```

## Klávesové zkratky VS Code

| Zkratka | Co dělá |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>`</kbd> | otevřít / zavřít terminál |
| <kbd>Ctrl</kbd>+<kbd>P</kbd> | rychle otevřít soubor podle názvu |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> | paleta příkazů (všechno, co VS Code umí) |
| <kbd>Ctrl</kbd>+<kbd>/</kbd> | zakomentovat / odkomentovat řádek |
| <kbd>F2</kbd> | přejmenovat proměnnou všude |
| <kbd>F12</kbd> | skočit na definici (např. do Page Objectu) |
| <kbd>Ctrl</kbd>+<kbd>Space</kbd> | nabídka doplňování (co tu můžu napsat?) |
| <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> | zformátovat soubor |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> | hledat ve všech souborech |

## Kostra testu

```ts
import { test, expect } from '@playwright/test';

test.describe('Košík', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login.html');
  });

  test('přidání produktu zvýší počítadlo', async ({ page }) => {
    // Arrange – příprava
    // Act – akce uživatele
    // Assert – ověření výsledku
    await expect(page.getByTestId('cart-count')).toHaveText('1');
  });
});
```

## Který lokátor vybrat · [M5](#/lekce/m05-l01/hierarchie-lokatoru)

```ts
// 1. Výchozí volba: role a přístupné jméno
page.getByRole('button', { name: 'Přihlásit se' })

// 2. Prvek roli a stálé jméno nemá: metoda podle druhu prvku, pořadí mezi nimi není
page.getByLabel('Heslo')                 // pole s popiskem
page.getByPlaceholder('Název produktu')  // nápověda v prázdném poli; pro pole bez popisku (v e-shopu ho mají všechna)
page.getByText('Přihlášení úspěšné!')    // text, na který se neklikne
page.getByAltText('Bug Mug')             // obrázek
// getByTitle: prvek s atributem title (v e-shopu jen výběr výdejního místa v pokladně)

// 3. Testovací id (smlouva s vývojáři)
page.getByTestId('cart-total')

// 4. CSS a XPath až nakonec, s komentářem proč
page.locator('.product-card')
```

## Nejčastější web-first aserce · [M6](#/lekce/m06-l02/katalog-web-first-aserci)

```ts
await expect(page).toHaveURL(/cart/);
await expect(page).toHaveTitle(/QA E-Shop/);
await expect(lokator).toBeVisible();
await expect(lokator).toHaveText('Přihlášení');  // celý text (okolní mezery nevadí)
await expect(lokator).toContainText('Přihláš');  // část textu
await expect(lokator).toHaveValue('tester');
await expect(lokator).toHaveCount(8);
await expect(lokator).toBeChecked();
await expect(lokator).toBeEnabled();
await expect(lokator).toBeFocused();             // kurzor je v tomto poli (ukázala M7)
await expect(lokator).not.toBeVisible();
```

## Dialog, karta, iframe a soubory · [M10](#/lekce/m10-l05)

```ts
// dialog: handler před kliknutím; bez něj Playwright dialog zruší
page.once('dialog', (dialog) => dialog.accept());          // nebo dialog.dismiss()
await page.getByRole('button', { name: 'Vyprázdnit košík' }).click();

// nová karta: čekání před kliknutím, await až po něm (stažení stejně, událost 'download')
const cekani = page.waitForEvent('popup');
await page.getByRole('link', { name: 'obchodními podmínkami' }).click();
const podminky = await cekani;

// iframe
const vyber = page.frameLocator('iframe[title="Výběr výdejního místa"]');
await vyber.getByRole('button', { name: 'Vybrat Brno, Regresní 8' }).click();

// nahrání souboru
await page.getByLabel('Příloha').setInputFiles('cesta/k/souboru.png');
```
