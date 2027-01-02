---
id: m03-l01
nazev: "Codegen: nahraj svůj první test"
cas: 60
cil: |
  Po této lekci:
  - spustíš Codegen z terminálu a víš, kde ho najdeš ve VS Code,
  - nahraješ cestu e-shopem a **přidáš do ní aserce** z lišty nástrojů,
  - přečteš vygenerovaný kód a ukážeš v něm akci, lokátor a aserci,
  - poznáš, ve kterých místech nahranému kódu nevěřit bez kontroly.
pojmy:
  - pojem: Codegen
    anglicky: code generator
    vysvetleni: |
      Nástroj Playwrightu, který sleduje, co děláš v prohlížeči, a průběžně z toho píše kód
      testu. Spouští se příkazem `npx playwright codegen <adresa>` nebo z VS Code.
  - pojem: Aserce
    anglicky: assertion
    vysvetleni: |
      Ověření očekávaného výsledku v testu, například že je vidět určitý nadpis. Když neplatí,
      test selže. V kódu začíná `await expect(…)`.
  - pojem: Lokátor
    anglicky: locator
    vysvetleni: |
      Popis, podle kterého Playwright na stránce najde prvek, například
      `page.getByRole('button', { name: 'Přihlásit se' })`. Podrobně je probere M5.
kviz:
  - otazka: |
      Kolega nahraje v Codegenu přihlášení a přidání zboží do košíku. Žádnou aserci nepřidá a
      test je zelený. Co takový test ověřuje?
    moznosti:
      - text: Že se zboží do košíku přidalo a že košík ukazuje správnou cenu.
        proc: |
          Ne. V kódu není jediný `expect`, obsah košíku ani cenu nic neporovnává. Chyba ve
          výpočtu ceny by mu unikla.
      - text: Jen to, že prvky šlo najít a že s nimi šlo provést nahrané akce.
        spravne: true
        proc: |
          Ano. Akce selže, když prvek nenajde nebo s ním nejde pracovat. O výsledku kroků
          neříká nic. Je to test case bez očekávaných výsledků.
      - text: Že se po každém kliknutí otevřela stejná stránka jako při nahrávání.
        proc: |
          Ne. Kliknutí se zapíše jako `.click()` a o tom, co má následovat, v něm nic není.
      - text: Že během průchodu stránky nezapsaly do konzole prohlížeče žádnou chybu.
        proc: |
          Ne. Chyby v konzoli test sám od sebe nekontroluje. Muselo by to v něm být napsané.
  - otazka: |
      Na domovské stránce klikneš v menu na „Produkty“ a Codegen zapíše
      `page.getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Produkty' })`.
      Proč nestačilo jen `page.getByRole('link', { name: 'Produkty' })`?
    moznosti:
      - text: Codegen před každý odkaz zapisuje navigaci, aby byl z kódu vidět postup.
        proc: |
          Ne. Odkaz „Přihlásit“ v téže hlavičce zapíše jen jako `getByRole('link', …)`.
          Zužuje, když to k jednoznačnosti potřebuje.
      - text: Bez navigace by lokátor hledal odkaz i v dalších otevřených záložkách.
        proc: |
          Ne. Lokátor vytvořený z `page` hledá jen v té jedné stránce.
      - text: Odkaz se jménem „Produkty“ je na stránce dvakrát, v menu i v patičce.
        spravne: true
        proc: |
          Ano. Kratší lokátor najde dva prvky a kliknutí na něm skončí chybou
          `strict mode violation`. Proto Codegen hledání zúžil na hlavní navigaci.
      - text: Odkaz je v menu skrytý, dokud se nejdřív neotevře celá navigace.
        proc: |
          Ne. Menu e-shopu je v okně Codegenu vidět celé, nic se neotevírá.
  - otazka: |
      Na stránce produktů použiješ **Assert visibility** na nadpis „8 produktů“. Vznikne
      `await expect(page.getByRole('heading', { name: '8 produktů' })).toBeVisible();`.
      Co na tom stojí za rozmyšlenou?
    moznosti:
      - text: Aserce hlídá dnešní počet, takže spadne i po přidání nového zboží do nabídky.
        spravne: true
        proc: |
          Ano. Codegen zapsal stav, který právě viděl. Jestli je osmička požadavek, nebo
          shoda okolností v datech, musíš rozhodnout ty.
      - text: Nadpis je vidět, takže aserce je v pořádku a není na ní co řešit.
        proc: |
          Ne. Dnes projde. Otázka je, co hlídá a kdy spadne, přestože se nic nerozbilo.
      - text: Na nadpisy `toBeVisible` nestačí, ověřit se dají jen přes `toContainText`.
        proc: |
          Ne. `toBeVisible` funguje na kterýkoli prvek. Problém je v tom, co je ve jméně.
      - text: Codegen měl číslo nahradit hvězdičkou, aby aserce seděla na každý počet.
        proc: |
          Ne. Codegen neví, která část textu je proměnlivá. To je znalost o aplikaci.
  - otazka: |
      Pod řádek `import` v kostře cvičení vložíš **celý** kód zkopírovaný z Inspectoru, který
      začíná stejným řádkem. Co se stane po spuštění?
    moznosti:
      - text: Test projde, protože Playwright opakovaný řádek `import` přeskočí.
        proc: |
          Ne. Stejná jména zavedená v jednom souboru dvakrát jsou chyba, nic se nepřeskakuje.
      - text: Test se spustí dvakrát, jednou pro každý z obou řádků `import`.
        proc: |
          Ne. Řádek `import` žádný test nevytváří, a k testům se běh ani nedostane.
      - text: Test selže na první aserci, protože `expect` je teď nastavený dvakrát.
        proc: |
          Ne. Žádná aserce se neprovede. Chyba nastane dřív, při čtení souboru.
      - text: Soubor se nenačte a výpis ohlásí, že `test` už je jednou deklarovaný.
        spravne: true
        proc: |
          Ano. Výpis obsahuje `Identifier 'test' has already been declared` a pak
          `No tests found`. Smaž druhý `import`.
  - otazka: |
      Vývojáři přejmenují v e-shopu CSS třídy. Vzhled i texty zůstanou stejné. Nahraný test,
      který hledá prvky přes `getByRole`, pořád prochází. Čím to je? (Vzpomeň si na M2.)
    moznosti:
      - text: Playwright si při nahrání uložil kopii stránky a hledá prvky v ní.
        proc: |
          Ne. Test pracuje se stránkou, jaká je při běhu. Žádnou kopii z nahrávání nemá.
      - text: Codegen ke každému kroku zapíše náhradní selektor, po kterém test sáhne.
        proc: |
          Ne. V řádku kódu je jeden lokátor. Jiný nezkouší.
      - text: Role a přístupné jméno na CSS třídách nezávisí, a ty se nezměnily.
        spravne: true
        proc: |
          Ano. Stejný důvod jako v [M2 · lekci 2](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere): tlačítko „Přihlásit se“
          zůstane tlačítkem „Přihlásit se“, ať má jakoukoli třídu.
      - text: CSS třídy se v testech nikdy nepoužívají, Playwright je neumí číst.
        proc: |
          Ne. Umí, `page.locator('.btn-primary')` je platný zápis. Jen na něm tento test
          nestojí.
cviceni:
  - id: m03-c01
    nazev: Nahraj svůj první test
    soubor: cviceni/m03/01-codegen.spec.ts
    reseni: reseni/m03/01-codegen.spec.ts
    bug: nadpis-preklep
---

{{grafika m03-l01-kresba | Ty klikáš v prohlížeči a Codegen za tebou píše test. Kliknutí na tlačítko zapíše jako `.click()`.}}

Web máš prozkoumaný zevnitř, od DOM po HTTP, a teď vznikne tvůj první vlastní test. Nebudeš
ho psát: proklikáš e-shop a Playwright z tvých kroků průběžně sestaví kód. Na tobě zůstane to
podstatné, totiž říct, co má po těch krocích platit.

:::proc
Modul M3 záměrně předbíhá teorii. Než se v M4 pustíš do TypeScriptu, je dobré vidět, že test
jde spustit, že chytí chybu a z čeho se skládá. **Codegen** (*code generator*) k tomu stačí:
za pár minut máš spustitelný kód a na něm ukázku akce, lokátoru a aserce.

Navazuje to na [první běh testů](#/lekce/m01-l04/prvni-spusteni), kde už test existoval a šlo o jeho
spuštění a čtení, a na [M2 · lekci 2](#/lekce/m02-l02/role-co-prvek-je): v nahraném kódu potkáš role a
přístupná jména. Po této lekci přijde [UI Mode](#/lekce/m03-l02) a
[anatomie testu](#/lekce/m03-l03/test-radek-po-radku), kde se kód testu rozebere řádek po řádku.
:::

:::tester
Nahrávání se podobá tomu, když si při reprodukci bugu zapisuješ kroky. **Kroky ale ještě
nejsou test case.** Chybí očekávané výsledky a ty z klikání vyčíst nejdou, protože správné
chování neurčuje aplikace, ale zadání. Codegen tohle rozdělení zviditelňuje: kroky zapisuje
automaticky, očekávané výsledky mu musíš ukázat zvláštním nástrojem.
:::

## Spuštění a dvě okna

Codegen nečte `playwright.config.ts` a e-shop si sám nespustí. Na portu 3000 proto už musí
něco odpovídat, ať e-shop běží spolu s učebnicí, nebo ze samostatného `npm run eshop`.
V dalším terminálu pak z kořene projektu zadej:

```powershell
npx playwright codegen http://localhost:3000
```

Totéž udělá zkratka `npm run codegen` (to jsou [npm skripty](#/lekce/m01-l02/npm-skripty) z `package.json`, které už znáš).
Otevřou se **dvě okna**:

1. **Prohlížeč** s e-shopem, ve kterém klikáš. V jeho okně je malá lišta s nástroji.
2. **Playwright Inspector**, okno s kódem, který přibývá po každém tvém kroku. Na začátku je v
   něm kostra testu a řádek s `page.goto`.

Terminál mezitím drží běžící příkaz. Ukončíš ho zavřením oken nebo <kbd>Ctrl</kbd>+<kbd>C</kbd>.
Prohlížeč Codegenu startuje bez uložených cookies, takže přihlášení z tvého běžného
prohlížeče v něm není (cookies a session vysvětlila lekce [M2 · cookies a session](#/lekce/m02-l03/cookie-a-session)). Když scénář přihlášení
potřebuje, patří do nahrávky.

### Co je v lištách

Takhle vypadá prohlížeč Codegenu po pár krocích na stránce Produkty. Lišta nahoře je součástí
okna, zvýraznění s lokátorem ukazuje, jak Codegen prvek pod kurzorem zapíše.

![Stránka Produkty v prohlížeči Codegenu: nahoře přes menu malá lišta s ikonami nástrojů, pole Hledat je zvýrazněné a pod ním bublina s lokátorem getByRole searchbox se jménem Vyhledat produkt.](obrazky/m03-codegen-prohlizec.png)

A tohle je druhé okno, Inspector, se stejnými nástroji a kódem z předchozích kroků.

![Playwright Inspector: v horní liště tlačítko Record, ikona Pick locator, čtyři ikony asercí a Copy, pod lištou nahraný test s řádky goto, selectOption kategorie, click a fill do vyhledávacího pole.](obrazky/m03-codegen-inspector.png)

| Nástroj | Co dělá |
|---|---|
| **Record** | Zapíná a vypíná nahrávání. Po spuštění je zapnuté. |
| **Pick locator** | Ukážeš na prvek a dostaneš jeho lokátor. |
| **Assert visibility** | Klik na prvek zapíše ověření „je vidět“. |
| **Assert text** | Klik na prvek zapíše ověření „obsahuje text“. |
| **Assert value** | Klik na formulářové pole zapíše ověření jeho hodnoty. |
| **Assert snapshot** | Zapíše [[ARIA snapshot]] vybrané části stránky. |

V Inspectoru navíc najdeš tlačítka **Copy** (zkopíruje nahraný kód) a **Clear** (smaže ho a
nahrávání začne znovu).

## Nahrávání akcí

Zkus si nahrát přihlášení: klikni na „Přihlásit“, vyplň `tester` a `test123`, zaškrtni
„Zapamatovat přihlášení“ a potvrď tlačítkem. Takový kód z toho vznikne:

```ts
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.getByRole('link', { name: 'Přihlásit' }).click();
  await page.getByRole('textbox', { name: 'Uživatelské jméno' }).click();
  await page.getByRole('textbox', { name: 'Uživatelské jméno' }).fill('tester');
  await page.getByRole('textbox', { name: 'Heslo' }).click();
  await page.getByRole('textbox', { name: 'Heslo' }).fill('test123');
  await page.getByRole('checkbox', { name: 'Zapamatovat přihlášení' }).check();
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
});
```

`getByRole` najde prvek podle **role** a **přístupného jména**, tedy dvou věcí, které znáš z
M2: textové pole „Heslo“, tlačítko „Přihlásit se“. Takovému popisu, jak prvek najít, se říká
**lokátor**. Pro teď ho stačí umět přečíst, pravidla přijdou v [M5](#/lekce/m05-l01/hierarchie-lokatoru).

| Co uděláš v prohlížeči | Co přibude v kódu |
|---|---|
| kliknutí | `.click()` |
| psaní do pole | `.fill('…')`, celý text najednou, ne po písmenech |
| zaškrtnutí políčka | `.check()` |
| výběr z rozbalovacího seznamu | `.selectOption('…')`, například `'knihy'` u pole Kategorie |
| klávesa Enter | `.press('Enter')` |

:::tip Klik před vyplněním
U obou polí je dvojice `click()` a `fill()`. Kliknutí do pole proběhlo, tak se zapsalo. Pro
test je zbytečné, protože `fill()` si pole najde a vyplní i bez něj. Nahrávka popisuje, co se
dělo, ne co je potřeba.
:::

## Nahrávání asercí

Kód nahoře projde, i kdyby se přihlášení nepovedlo a stránka jen ukázala chybovou hlášku: po
kliknutí na tlačítko už nic nezkoumá. K tomu slouží **aserce** (*assertion*), ověření
očekávaného výsledku. Když neplatí, test selže.

Pokračuj v nahrávce: počkej, až e-shop přejde na domovskou stránku, klikni v liště na
**Assert visibility** a pak na pozdrav v hlavičce. Přibude:

```ts
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
```

Po zapsání aserce nahrávání pokračuje dál. Tři nástroje, které budeš používat nejčastěji:

| Nástroj | Kdy | Příklad z e-shopu |
|---|---|---|
| Assert visibility | prvek se musí objevit | `await expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' })).toBeVisible();` |
| Assert text | na místě musí být daný text | `await expect(page.locator('h1')).toContainText('Vítejte v QA E-Shopu');` |
| Assert value | pole musí mít danou hodnotu | `await expect(page.getByRole('searchbox', { name: 'Vyhledat produkt' })).toHaveValue('mug');` |

U **Assert text** se po kliknutí na prvek otevře okénko *Assert that element contains text* s
jeho textem. Text můžeš zkrátit na podstatnou část a potvrdíš ho tlačítkem se zatržítkem.
Aserce se jmenuje `toContainText`, ověřuje tedy, že prvek text **obsahuje**, ne že se s ním
shoduje celý. Lokátor je tu `page.locator('h1')`, „nadpis první úrovně“: pro ověření textu
Codegen hledá lokátor, který ten text sám neobsahuje. Jinak by prvek hledal podle právě toho,
co má ověřit. U prázdného pole zapíše Assert value `toBeEmpty()`.

:::kapota Proč aserce nepadne hned
Aserce nad prvkem stránky svou podmínku opakuje, dokud neplatí nebo nevyprší limit, ve
výchozím nastavení i v našem configu 5 s. Proto nevadí, že pozdrav se objeví až chvíli po
načtení stránky, po odpovědi serveru. Podrobně to rozebere [M6 · web-first aserce](#/lekce/m06-l02/jak-funguje-auto-retry).
:::

## Výběr lokátoru bez nahrávání

Někdy nejde o kroky, jen o to, jak prvek zapsat. Klikni na **Pick locator** a přejížděj myší
po stránce: u zvýrazněného prvku se ukazuje navržený lokátor. Po kliknutí se objeví v
Inspectoru, odkud ho jde zkopírovat, nebo upravit a hned vyzkoušet.

:::zkus Tři prvky v hlavičce
Spusť Codegen, zapni **Pick locator** a zjisti lokátory pro logo, ikonu košíku a „Prohlédnout
produkty“. Než se podíváš na řešení, odhadni role podle
[M2 · lekce 2](#/lekce/m02-l02/role-co-prvek-je).

:::odpoved
- logo: `getByRole('link', { name: 'Domovská stránka' })`,
- košík: `getByRole('link', { name: 'Košík' })`,
- „Prohlédnout produkty“: `getByRole('button', { name: 'Prohlédnout produkty' })`.

Poslední je v HTML odkaz s `role="button"`, proto tlačítko, i když po kliknutí přejde na
jinou stránku.
:::
:::

## Přečti, co vzniklo

Takto vypadá nahrávka scénáře, který čeká i ve cvičení: domovská stránka, kontrola nadpisu,
menu Produkty, kontrola nadpisu.

```ts
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await expect(page.getByRole('heading', { name: 'Vítejte v QA E-Shopu' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Produkty' }).click();
  await expect(page.locator('h1')).toContainText('Produkty');
});
```

Čti to jako test case:

1. *Vezmi z Playwrightu `test` a `expect`.*
2. *Test se jmenuje „test“. Dostaneš stránku `page` a provedeš s ní následující.*
3. *Otevři domovskou stránku.*
4. ***Ověř**, že je vidět nadpis „Vítejte v QA E-Shopu“.*
5. *V hlavní navigaci klikni na odkaz „Produkty“.*
6. ***Ověř**, že nadpis první úrovně obsahuje „Produkty“.*

Řádek s akcí má tvar `await`, lokátor, akce. Řádek s ověřením má tvar `await expect(…)` s
lokátorem uvnitř a s asercí za tečkou. Slovo `await` čti zjednodušeně jako „počkej, než se to
dokončí, a teprve pak pokračuj“. Co přesně znamenají `test`, `page` a `await`, vysvětlí
[anatomie testu](#/lekce/m03-l03/test-radek-po-radku) a důkladně [M4](#/lekce/m04-l04/await-a-async).

## Kde nahrávce nevěřit

Codegen hledá lokátor, který najde **právě jeden** prvek, a dává přednost roli, textu a
`data-testid`. To bývá dobrý základ. Na našem e-shopu ale navrhne i tohle:

```ts
// tlačítko Detail na první kartě: „první ze všech“, po změně pořadí karet jiný produkt
page.getByRole('link', { name: 'Detail' }).first()
// cena: lokátor přestane platit přesně ve chvíli, kdy se cena změní
page.getByText('599 Kč')
// jméno tlačítka useknuté uprostřed věty, hledá se jen jeho začátek
page.getByRole('button', { name: 'Přidat Playwright Handbook do' })
```

Žádný z nich není zapsaný špatně a všechny dnes něco najdou. Otázka je, co popisují. Podobné
je to u asercí: **Assert visibility** na nadpis výsledků zapíše
`getByRole('heading', { name: '8 produktů' })` a test je od té chvíle svázaný s počtem zboží.

Po nahrání proto projdi kód a u každého řádku se zeptej:

- popisuje lokátor to, co mám na mysli, nebo jen to, co tam dnes shodou okolností je,
- ověřuje aserce požadavek, nebo jen stav testovacích dat,
- je krok potřeba (kliknutí do pole, omylem kliknutý prvek),
- říká název testu, co se ověřuje (`'test'` neříká nic).

Celá adresa `http://localhost:3000/` v `goto` funguje. Kratší `'/'` a odkud se bere začátek
adresy, ukáže lekce 3. A to nejdůležitější nakonec: **ověř, že test chytí chybu**. Zelený běh
na zdravé aplikaci to neukáže.

```mermaid
flowchart LR
  N["Nahrát"] --> P["Přečíst"]
  P --> U["Upravit"]
  U --> S["Spustit"]
  S --> B["Ověřit s bugem"]
```

:::kapota Podle čeho Codegen lokátor vybírá
Možným popisům prvku přiděluje skóre a bere nejlepší, který je jednoznačný. Nejlépe vychází
`data-testid`, po něm role se jménem, pak placeholder, label, alternativní text a viditelný
text. CSS selektor a pořadí prvku (`first`, `nth`) jsou až na konci. Proto na detailu produktu
dostaneš `getByTestId('add-to-cart-btn')`, přestože tlačítko má i roli a jméno. Doporučené
pořadí pro ručně psané testy je jiné a probírá ho [M5](#/lekce/m05-l01/hierarchie-lokatoru).
:::

## Nahrávání z VS Code

Rozšíření Playwright z [M1](#/lekce/m01-l01/rozsireni-pro-playwright) umí totéž bez terminálu. V Activity Bar otevři
**Testing** (ikona baňky). V části **Playwright** pod stromem testů najdeš:

- **Record new**: založí soubor `test-1.spec.ts`, otevře prohlížeč a zapisuje kroky rovnou do
  souboru. Ten vznikne ve složce s testy, u nás `kurzy/playwright/`. Až ho nebudeš potřebovat,
  smaž ho, jinak ho spustí každé `npx playwright test` bez filtru.
- **Record at cursor**: nahrané kroky vloží na místo kurzoru uvnitř už existujícího testu.
  Pokud prohlížeč ještě není otevřený, nejdřív zaškrtni **Show browser**, test spusť a teprve
  pak začni nahrávat.
- **Pick locator**: stejný výběr lokátoru jako v Codegenu.

Nahrávání ukončíš tlačítkem **Cancel** nebo zavřením prohlížeče. Aserce se přidávají ze
stejné lišty v prohlížeči.

## Cvičení: nahraj svůj první test

{{cviceni m03-c01}}

Kostra `cviceni/m03/01-codegen.spec.ts` obsahuje zadání, řádek `import` a připravený test s
kroky `TODO`. Do jeho složených závorek nahraj tento scénář:

1. otevři domovskou stránku,
2. ověř nadpis „Vítejte v QA E-Shopu“ (Assert visibility nebo Assert text),
3. v horním menu klikni na „Produkty“,
4. ověř nadpis „Produkty“.

:::tip Ověř nejdřív prázdnou kostru
Klikni na **Ověřit** ještě před nahráním. Na zdravém e-shopu prázdný test projde, ale s bugem
projde taky, a proto ho učebnice neuzná. Zelený test bez asercí nic nehlídá.
:::

Cesty jsou dvě:

- **VS Code:** zaškrtni **Show browser**, spusť prázdný test, postav kurzor na volný řádek pod
  poslední `TODO` a klikni na **Record at cursor**. V prohlížeči otevři `localhost:3000` a
  proveď kroky. Pokud po nahrání v testu chybí řádek `page.goto`, doplň na začátek testu ručně
  `await page.goto('/');`.
- **Terminál:** spusť `npx playwright codegen http://localhost:3000`, proveď kroky, v
  Inspectoru klikni na **Copy** a do testu vlož **jen řádky začínající `await`**. Řádek
  `import` i obal `test(…)` už v kostře jsou.

Soubor ulož a z kořene projektu spusť:

```powershell
npx playwright test cviceni/m03/01-codegen.spec.ts
```

Po zeleném běhu klikni na kartě na **Ověřit**. Učebnice spustí test na zdravém e-shopu a
potom s bugem `nadpis-preklep`, který rozbije nadpis domovské stránky. Druhý běh musí
selhat. Totéž si vyzkoušej ručně:

```powershell
$env:ESHOP_BUG="nadpis-preklep"; npx playwright test cviceni/m03/01-codegen.spec.ts
Remove-Item Env:ESHOP_BUG
```

S asercí přes Assert visibility stojí ve výpisu tohle (zkráceno):

```text
    Locator: getByRole('heading', { name: 'Vítejte v QA E-Shopu' })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found
```

Nadpis s překlepem má jiné jméno, takže lokátor nenašel nic. Potom aserci na domovský nadpis
dočasně smaž a ověř cvičení znovu: akce projdou a test se zapnutým bugem zůstane zelený, takže
ho kontrola neuzná. Přesně to je rozdíl mezi nahranými kroky a testem. Aserci vrať.

:::omyly
- **`Identifier 'test' has already been declared`** a pod tím `No tests found`. V souboru jsou
  dva řádky `import`. Jeden smaž. Skončí-li `import` uvnitř testu, hláška zní
  `'import' and 'export' may only appear at the top level`.
- **`Playwright Test did not expect test() to be called here.`** Do připraveného testu se
  vložil celý blok `test(…)` z Inspectoru. Testy se do sebe nevnořují, nech jen řádky s
  `await`.
- **`SyntaxError: await is only valid in async functions and the top level bodies of
  modules`** nebo **`ReferenceError: await is not defined`**. Řádky s `await`
  stojí mimo test. Musí být mezi složenými závorkami `{ … }` testu.
- **`strict mode violation: … resolved to 2 elements`** po ruční úpravě. Zkrácený lokátor
  odpovídá dvěma prvkům, typicky odkazu „Produkty“ v menu a v patičce.
- **Ověření hlásí, že test s bugem pořád prošel.** Chybí aserce na nadpis domovské stránky,
  nebo míří na jiný prvek. Kliknutí samo bug nechytí.
- **`net::ERR_CONNECTION_REFUSED`** hned po spuštění Codegenu. E-shop neběží, spusť
  `npm run eshop`.
:::

:::shrnuti
- `npx playwright codegen http://localhost:3000` otevře prohlížeč a Playwright Inspector.
  E-shop už musí běžet.
- Akce se zapisují automaticky (`click`, `fill`, `check`, `selectOption`, `press`), aserce
  přidáváš z lišty: visibility, text, value.
- Řádek testu čti jako `await`, lokátor, akce, nebo `await expect(lokátor)` a aserce.
- Bez asercí test jen proklikává a chybu ve výsledku nechytí.
- U nahraných lokátorů hlídej `.first()`, ceny, počty a useknutá jména.
- Z VS Code: **Record new** do nového souboru, **Record at cursor** do existujícího testu.
- Po nahrání kód přečti, uprav, spusť a ověř s bugem.
:::

:::zdroje
- Playwright: [Test generator](https://playwright.dev/docs/codegen),
  [Generating tests](https://playwright.dev/docs/codegen-intro),
  [VS Code](https://playwright.dev/docs/getting-started-vscode) a
  [ARIA snapshots](https://playwright.dev/docs/aria-snapshots) – dvě okna, akce, aserce, Pick
  locator, Assert snapshot, panel Testing, Show browser, Record new a Record at cursor (stav
  k prosinci 2026).
- Playwright: [Locators](https://playwright.dev/docs/locators) a
  [Assertions](https://playwright.dev/docs/test-assertions) – vyhledání podle role a jména,
  opakování ověření a výchozí limit (stav k prosinci 2026).
- Playwright 1.65, zdrojový kód
  [selectorGenerator.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/injected/src/selectorGenerator.ts)
  a [recorder.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/injected/src/recorder/recorder.ts)
  – pořadí lokátorů, lokátor bez textu u ověření textu a okénko Assert text (stav k prosinci
  2026).
- Rozšíření pro VS Code, zdrojový kód
  [extension.ts](https://raw.githubusercontent.com/microsoft/playwright-vscode/main/src/extension.ts)
  – kam Record new ukládá soubor (stav k prosinci 2026).
:::
