# QA-142: Automatizovaná regresní sada pro QA E-Shop

| | |
|---|---|
| **Typ** | Story (QA) |
| **Priorita** | High |
| **Reviewer / PO** | team lead (v kurzu lektor) |
| **Sprint** | podle tvého tempa (doporučeno 3 až 4 týdny po 3 až 5 hodinách) |
| **Návaznosti** | lekce M14 · Zadání: regresní sada pro QA E-Shop |

---

## Kontext

QA E-Shop (`http://localhost:3000`) se dnes před každým releasem regresně testuje ručně.
Trvá to dva dny a přesto se na produkci opakovaně dostaly chyby v košíku, přihlášení
a vyhledávání. Tým chce **automatizovanou regresní sadu**, která poběží při každém
pull requestu v CI a pokryje kritické toky zákazníka i hlavní API.

Sada musí být udržovatelná. Frontend tým plánuje refaktoring CSS a backend občas zpomalí.
Testy proto nesmí padat kvůli změnám, které uživatel nevidí.

## Cíl

Sada testů ve složce `kurzy/playwright/projekt/` (dál jen `projekt/`), která:
1. chytí regrese v chování ze scope (simuluje je bug mód e-shopu),
2. přežije změny, které funkčnost nemění (refaktoring CSS, pomalejší API),
3. je čitelná pro kolegy (POM, fixtures, srozumitelné názvy) a běží v CI.

## Scope

**V scope:**

| Oblast | Co minimálně pokrýt |
|---|---|
| Domovská stránka | nadpis, navigace do hlavních sekcí |
| Přihlášení / odhlášení | úspěšné přihlášení (pozdrav v hlavičce), odhlášení, negativní scénáře (špatné heslo, neexistující uživatel, prázdná pole) včetně chybové hlášky a toho, že uživatel zůstane nepřihlášený |
| Produkty | výpis, vyhledávání (včetně velikosti písmen), filtr kategorie, cenové filtry, řazení (oba směry, název) |
| Detail produktu | zobrazení údajů, výběr množství, přidání do košíku |
| Košík | počítadlo v hlavičce (kusy), celková cena včetně dopravy pod a nad 1 000 Kč, změna množství, odebrání |
| Checkout | pokladna s ověřeným souhrnem a částkou (doprava, dobírka +50 Kč), validace formuláře, dokončení objednávky až po stránku potvrzení s číslem objednávky |
| Kontakt | úspěšné odeslání, validace (zejména minimální délka zprávy) |
| Registrace | úspěšná registrace a následné přihlášení, validace |
| API | produkty (seznam, filtr, detail, neexistující produkt vrací 404), přihlášení, košík |

**Mimo scope:**
- vizuální testy a testy rozložení na mobilu (jsou v M11, sem nepatří kvůli CI na Linuxu),
- admin API (`/api/admin/*`) a stránka `/admin.html`, která neexistuje,
- stránky Moje objednávky (`/orders.html`) a Obchodní podmínky (`/terms.html`),
- výkonnostní a bezpečnostní testy nad rámec negativních scénářů přihlášení,
- cross-browser (sada běží v Chromiu, Firefox a WebKit jsou volitelný bonus).

## Akceptační kritéria

**Pokrytí chyb (ověřuje učebnice, cvičení m14-c01 až m14-c15):**
- [ ] **AC1** Na zdravém e-shopu projdou všechny testy ve složce `projekt/`.
- [ ] **AC2** Sada chytí **všech 10 známých chyb** typu *chyba* z bug módu a **3 skryté
      chyby**, které předem neznáš: s každou z nich aspoň jeden test zčervená.
- [ ] **AC3** Sada **přežije obě změny** typu *stabilita* (`pomale-produkty`, `refaktor-css`):
      všechny testy zůstanou zelené.

**Kvalita (posoudí reviewer):**
- [ ] **AC4** Page Object Model pro stránky, se kterými testy pracují (`projekt/pages/`),
      a vlastní fixtures (Page Objecty, přihlášený uživatel).
- [ ] **AC5** Žádné pevné čekání (`waitForTimeout`), žádné `page.$`, žádné CSS třídy
      v lokátorech, žádné podmínky (`if`) ani `try/catch` kolem asercí.
- [ ] **AC6** Testy jsou izolované: projdou v libovolném pořadí, paralelně
      (`fullyParallel`) a opakovaně (`--repeat-each=3`). Unikátní data tam, kde je to potřeba.
- [ ] **AC7** Data-driven testy tam, kde jde o varianty téhož chování (vyhledávání, validace,
      negativní přihlášení).
- [ ] **AC8** API testy pro produkty a aspoň jeden hybridní test (příprava stavu přes API,
      ověření v UI).
- [ ] **AC9** Názvy testů popisují chování. Tagy aspoň `@smoke` (5 až 10 nejdůležitějších
      testů) a `@regrese`.
- [ ] **AC10** CI: workflow ve tvém repozitáři spouští i `playwright/projekt/` a je zelené.
- [ ] **AC11** `projekt/README.md` doplněný o sekci *Řešení* (viz níže).

## Známé problémy

- Rozložení košíku a pokladny na mobilu je rozbité (mobilní emulaci ukázala M11). Mimo scope.
- Část nadpisů a voleb v pokladně a na stránce kontaktu je bez diakritiky („Dodaci adresa“,
  „Zpusob platby“, „Dobirka“, „Kontaktni udaje“).
- Odkaz „Admin“, který v hlavičce uvidí přihlášený `admin`, vede na stránku, která neexistuje.
- `total` objednávky vrácené z API je jen hodnota zboží, bez dopravy a dobírky. Stejnou částku
  ukazují Moje objednávky.
- Pokud při práci narazíš na chybu aplikace, která není v bug módu, nahlas ji (bug report do
  poznámek nebo do README) a test, který na ní stojí, dej do karantény
  (`test.fixme('QA-…: …', …)`) s odkazem na ticket. Nemazat, nezměkčovat.

## Technické poznámky

- Struktura (doporučená, ne povinná):
  ```text
  projekt/
    README.md
    fixtures.ts   vlastní test.extend (export const test, expect)
    data/         testovací data
    pages/        Page Objecty
    tests/        *.spec.ts podle oblastí (prihlaseni, produkty, kosik, …)
  ```
- Ověření v učebnici spouští **všechny testy složky `projekt/`** v Chromiu, na zdravém
  e-shopu i s bugem. Stejnou sadu spustíš příkazem `npx playwright test projekt`.
- V terminálu a v CI je `projekt` regulární výraz porovnávaný s **celou cestou** souboru
  (bez ohledu na velikost písmen). Když slovo „projekt“ stojí i v názvu nadřazené složky
  nebo repozitáře, použij `npx playwright test playwright/projekt/`.
- Checkbox souhlasu s obchodními podmínkami má v popisku odkaz. Zaškrtávej ho podle role
  (`getByRole('checkbox', { name: /Souhlasím/ }).check()`), ne klikáním na text.
- Přihlášení v testech, které netestují přihlašovací formulář, dělej přes API (fixtures
  probrala M9, přihlášení přes API M10).
- Pokud použiješ setup projekt se `storageState` (představila ho M10, zápis
  ukázala M11), musí být v `dependencies` projektu
  `chromium`, jinak ho ověření nespustí.

## Definition of Done

- [ ] Všechna akceptační kritéria splněná, cvičení m14-c01 až m14-c15 v učebnici zelená.
- [ ] Vlastní review podle kontrolního seznamu z M12 (projdi každý soubor).
- [ ] Sebehodnocení podle rubriky v lekci M14 · Odevzdání a co dál.
- [ ] Commity průběžně, poslední pushnutý, CI zelené.
- [ ] Obhajoba projektu (checkpoint M14).

---

## Řešení (doplň po dokončení)

### Testovací plán
<!-- Co je pokryté, v jakém pořadí a proč (riziko a četnost). Co vědomě pokryté není. -->

### Struktura a architektura
<!-- Page Objecty, fixtures, data. Proč takhle. -->

### Jak sadu spustit
<!-- Příkazy: celá sada, smoke, s bugem. -->

### Pokrytí bugů
<!-- Tabulka: bug a testy, které ho chytí. -->

### Známá omezení a další kroky
<!-- Karanténa, co by přišlo na řadu s víc časem. -->
