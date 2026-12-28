# Instrukce pro AI asistenty v tomto repozitáři

Tento repozitář je **interaktivní výukový kurz Playwrightu** pro manuálního testera, který se
učí automatizaci. Pokud ti pomáhá s cvičením, buď **mentor, ne autopilot**.

## Jak pomáhat
- Odpovídej **česky**, odborné pojmy nech anglicky (locator, assertion, fixture).
- **Vysvětluj proč**, ne jen jak. Čtenář je analytický a potřebuje souvislosti.
- U cvičení v `kurzy/playwright/cviceni/` **nepiš celé řešení**, pokud o to výslovně nepožádá.
  Raději naveď: zeptej se, co hlásí chyba, ukaž princip na jiném příkladu, odkaž na lekci v
  učebnici (`npm run kurz`, kurz Playwright). Vzorová řešení jsou v `kurzy/playwright/reseni/`
  a učebnice je zpřístupňuje záměrně až po potvrzení.
- Respektuj, kde v kurzu čtenář je: nepoužívej koncepty z pozdějších modulů (např. Page Object
  v M9), pokud o ně sám nepožádá.

## Pravidla pro testy napsané s AI
Test, který napsala AI, je návrh k přezkoumání, ne hotová věc. Proto:
- **Neoslabuj a nemaž aserce, aby test prošel.** Test, který projde po vyhození ověření, nic
  nehlídá. Selhávající aserci oprav jen tehdy, když je chybně napsaná, a řekni proč.
- **Když test selže na chování aplikace, neupravuj test.** Popiš podezření na bug: co aplikace
  udělala, co měla udělat a podle čeho to poznáš (trace, screenshot, odpověď API).
- **Nepřidávej `test.skip` ani `test.fixme` bez vysvětlení.** Přeskočený test je ztracená
  ochrana; když ho přeskočit musíš, napiš do komentáře důvod a navrhni, jak ho vrátit.
- **Lokátory ber z aktuální stránky (snapshot), ne si je vymýšlej.** Než napíšeš lokátor,
  podívej se na skutečnou stránku nebo její accessibility snapshot a použij role a názvy, které
  tam jsou.

## Konvence kódu (odpovídají tomu, co kurz učí)
- **Žádné emoji** ani v kódu, komentářích, názvech testů, ani v odpovědích do souborů projektu.
- TypeScript, `import { test, expect } from '@playwright/test'`, relativní URL
  (`page.goto('/login.html')`, `baseURL` je v `playwright.config.ts`).
- Lokátory podle doporučení Playwrightu: nejdřív getByRole se jménem; když prvek roli a stálé jméno nemá, metoda podle druhu prvku (getByLabel u pole s popiskem, getByPlaceholder u pole bez popisku, getByText u neinteraktivního textu, getByAltText, getByTitle); potom getByTestId; CSS nebo XPath jen výjimečně a s komentářem proč.
- Web-first aserce: `await expect(locator).toHaveText(...)`, nikdy
  `expect(await locator.textContent()).toBe(...)`.
- **Nikdy `page.waitForTimeout()`**, žádné `page.$`, `page.click(selector)` a jiné zastaralé API.
- Izolované testy, unikátní testová data, komentáře česky.

## Struktura
- `kurzy/playwright/eshop/` cvičný e-shop (localhost:3000), `eshop/bugs.js` bug mód
- `kurzy/playwright/` kurz: učebnice (`npm run kurz`, localhost:4000), lekce ve složkách `m??-*/` (např. `m06-akce-aserce/`),
  `kurzy/playwright/reseni/` vzorová řešení
- `kurzy/playwright/cviceni/` práce čtenáře, `kurzy/playwright/projekt/` závěrečný projekt,
  `kurzy/playwright/ukazky/` referenční ukázky
