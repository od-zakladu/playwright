---
id: m08-l02
nazev: Trace Viewer a krokování
cas: 75
cil: |
  Po této lekci:
  - víš, co trace obsahuje, kdy vzniká a kde ho najít,
  - projdeš v Trace Vieweru test po krocích a porovnáš, co dělala stránka a co odpověděl server,
  - zastavíš běžící test v debug módu, přes `page.pause()` nebo breakpointem ve VS Code,
  - zvolíš podle situace trace, Inspector, debugger, nebo `console.log`.
pojmy:
  - pojem: Trace
    anglicky: trace
    vysvetleni: |
      Záznam průběhu testu uložený v souboru `trace.zip`: akce, snapshoty stránky, síť,
      konzole a zdrojový kód testu.
  - pojem: Trace Viewer
    anglicky: Trace Viewer
    vysvetleni: |
      Nástroj Playwrightu, který trace zobrazí. Otevře se z HTML reportu, příkazem
      `npx playwright show-trace` nebo na trace.playwright.dev.
  - pojem: Playwright Inspector
    anglicky: Playwright Inspector
    vysvetleni: |
      Okno pro ladění běžícího testu. Otevře se v debug módu a při `page.pause()`; dá se
      v něm test krokovat a zkoušet lokátory.
  - pojem: Breakpoint
    anglicky: breakpoint
    vysvetleni: |
      Značka u řádku kódu, na které se program při ladění zastaví, aby šly prohlédnout
      hodnoty proměnných.
kviz:
  - otazka: |
      Test prošel zeleně, ale potřebuješ si projít, co přesně na stránce dělal. V `test-results/`
      žádný `trace.zip` není a config má `trace: 'retain-on-failure'`. Co uděláš?
    moznosti:
      - text: Spustím test znovu s `--trace on`, protože hodnota `on` nechá záznam i u úspěšného testu.
        spravne: true
        proc: |
          Ano. Přepínač přebije config jen pro tenhle běh. S `retain-on-failure` se záznam
          úspěšného testu po doběhnutí zahodí.
      - text: Otevřu HTML report, ve kterém má trace u sebe uložený každý test bez ohledu na výsledek.
        proc: |
          Report obsahuje jen to, co běh uložil. U úspěšného testu tady žádný trace nezůstal.
      - text: Spustím test s `--debug`, protože jen debug mód po sobě nechává úplný záznam běhu.
        proc: |
          `--debug` otevře Inspector a krokuje živý test. Ukládání trace řídí volba `trace`
          a přepínač `--trace`.
      - text: Zvýším timeout testu, aby Playwright stihl záznam dopsat před koncem běhu.
        proc: |
          Záznam se nezahodil kvůli času, ale proto, že test prošel.
  - otazka: |
      Test košíku se dvěma kusy za 799 Kč čeká „1 598 Kč“ (doprava je zdarma), stránka ukazuje
      „1 697 Kč“. V trace v záložce Network vidíš, že `GET /api/cart` vrátil `"total": 1598`.
      Kde budeš hledat chybu?
    moznosti:
      - text: Na serveru, protože špatná cena na stránce znamená, že API poslalo špatná data.
        proc: |
          Odpověď obsahuje 1598, tedy správnou cenu zboží. Server poslal to, co měl.
      - text: V zobrazení. Server poslal cenu správně, ale stránka z ní spočítala jinou.
        spravne: true
        proc: |
          Ano. Rozdíl 99 Kč je doprava, která se u takového nákupu účtovat nemá. Vznikl až mezi
          odpovědí a tím, co stránka vykreslila. To patří do bug reportu i s odpovědí serveru.
      - text: V lokátoru, protože v Network je jiné číslo než to, které test z celé stránky přečetl.
        proc: |
          `total` v API a „Celkem“ na stránce nejsou stejná hodnota: na stránce je navíc
          doprava, pokud se účtuje. Lokátor přečetl cenu, která tam opravdu je.
      - text: V čekání testu, protože aserce přečetla cenu dřív, než odpověď se správnou částkou dorazila.
        proc: |
          Web-first aserce se opakuje až do limitu. Kdyby šlo o časování, hodnota by se
          během čekání změnila.
  - otazka: |
      V trace vybereš kliknutí na „Odeslat zprávu“ a na snapshotu After ještě žádné potvrzení
      není. Test přitom na dalším řádku aserci na potvrzení splnil. Co to znamená?
    moznosti:
      - text: Trace je poškozený, protože After musí ukazovat všechno, co kliknutí na stránce vyvolalo.
        proc: |
          After je stav hned po akci. Na odpověď serveru, která přijde později, nečeká.
      - text: Aserce je falešně zelená a potvrzení se na stránce neobjevilo ani později.
        proc: |
          Než to prohlásíš, podívej se na snapshoty dalšího kroku. Web-first aserce prošla
          proto, že potvrzení během čekání našla.
      - text: Snapshot After vznikl dřív, než stránka stihla zareagovat. Výsledek ukáže další krok.
        spravne: true
        proc: |
          Ano. Reakce stránky bývá asynchronní. Projdi snapshoty následující akce nebo
          aserce a požadavek v Network.
      - text: Playwright kliknul mimo tlačítko a formulář se odeslal až díky následující aserci.
        proc: |
          Aserce nic neklikne ani neodešle, jen čte stav stránky.
  - otazka: |
      V týmu se do repozitáře dostal test, ve kterém zůstalo `await page.pause()`. CI ho pouští
      bez okna prohlížeče a nic nehlásí. Proč ho z kódu stejně odstranit?
    moznosti:
      - text: Na CI se test pokaždé zdrží do vypršení limitu a teprve potom pokračuje dál.
        proc: |
          Bez okna se test nezastaví, takže na pauze nečeká. Limit testu navíc od toho řádku
          neplatí, takže ani nemá co vypršet.
      - text: Řádek se při běhu bez okna změní na pevné čekání a sada se tím zpomaluje.
        proc: |
          `page.pause()` žádné pevné čekání nedělá. Bez okna prostě nezastaví.
      - text: Komu test poběží s oknem prohlížeče, tomu se nečekaně zastaví.
        spravne: true
        proc: |
          Ano. A ani bez okna není ta pauza neškodná: od jejího řádku neplatí limit testu, takže
          zaseknutá akce může běh držet bez omezení. Do sady nepatří, stejně jako `test.only`
          ([anti-patterny](#/lekce/m07-l03/test-only-v-commitu) z M7).
      - text: Playwright pak u celého souboru přestane ukládat trace a screenshoty.
        proc: |
          Pauza nastavení `trace` ani `screenshot` nemění.
  - otazka: |
      Test vytvořený pro každý řádek dat (to ukázala [M7](#/lekce/m07-l02/parametrizovane-testy)) vybírá ve třetím případu špatnou očekávanou cenu.
      Potřebuješ vidět, jakou hodnotu mají proměnné ve tvém kódu. Po čem sáhneš?
    moznosti:
      - text: Po Trace Vieweru, protože zaznamenává i všechny proměnné testu u každé akce.
        proc: |
          Trace zaznamenává akce Playwrightu, stránku, síť a konzoli. Proměnné tvého kódu
          v něm nejsou, pokud je nevypíšeš.
      - text: Po breakpointu ve VS Code a sekci Variables, případně po `console.log` s daným případem.
        spravne: true
        proc: |
          Ano. Na logiku v TypeScriptu je debugger editoru nebo výpis. Trace a Inspector
          odpovídají hlavně na otázku, co se dělo v prohlížeči.
      - text: Po HTML reportu, kde jsou u každého testu vypsané hodnoty použité v jeho datech.
        proc: |
          Report ukazuje kroky a přílohy. Hodnoty z kódu se tam dostanou jen přes název
          testu nebo výpis.
      - text: Po Pick locatoru v Inspectoru, který ukáže hodnotu vybrané proměnné na stránce.
        proc: |
          Pick locator navrhuje lokátor prvku na stránce. S proměnnými v kódu nepracuje.
  - otazka: |
      Trace padlého testu přihlášení chceš přiložit k ticketu, který uvidí i lidé mimo firmu.
      Co je potřeba zvážit? (propojení s M2)
    moznosti:
      - text: Nic zvláštního, protože hesla v něm Playwright nahrazuje hvězdičkami stejně jako formulář.
        proc: |
          Hvězdičky jsou jen ve vykresleném políčku. V záznamu akce i v těle požadavku je
          heslo čitelné.
      - text: Stačí smazat z archivu snímky obrazovky, ostatní soubory obsahují jen názvy kroků.
        proc: |
          Ostatní soubory obsahují požadavky, odpovědi, hlavičky i zdrojový kód testu.
      - text: Jsou v něm hesla, cookies se session i kód testu. Ven jen s testovacími daty.
        spravne: true
        proc: |
          Ano. Jsou to tytéž údaje, které ukazují DevTools u přihlášení: heslo v těle
          `POST /api/login` a `Set-Cookie: sessionId` v odpovědi (to popsala lekce [HTTP a API](#/lekce/m02-l03/prihlaseni-krok-za-krokem) v M2).
      - text: Soubor nejde otevřít jinde než na počítači, kde vznikl, takže nikomu cizímu nepomůže.
        proc: |
          `trace.zip` otevře kdokoli přes `show-trace` nebo trace.playwright.dev.
cviceni:
  - id: m08-c02
    nazev: Záhada prázdného košíku
    soubor: cviceni/m08/02-zahada.spec.ts
    reseni: reseni/m08/02-zahada.spec.ts
    bug: kosik-soucet
---

{{grafika m08-l02-kresba | V Trace Vieweru si projdi záznam testu políčko po políčku. Hledej první krok, ve kterém se výsledek liší od toho, co čekáš.}}

Chybová hláška ukazuje místo, kde se problém projevil, a to nemusí být místo, kde vznikl.
Tahle lekce přidává dva způsoby, jak se dostat k příčině: trace, ze kterého projdeš proběhlý
test zpětně, a krokování, při kterém běžící test zastavíš.

:::proc
[Minulá lekce](#/lekce/m08-l01) dovedla diagnózu k otázce, co Playwright na stránce viděl.
Screenshot a error context ukazují stav v okamžiku selhání. U horších případů potřebuješ
průběh: co se stalo o tři kroky dřív, jaký požadavek stránka poslala a co dostala zpátky.

S kroky a snapshoty seznámil už [UI Mode](#/lekce/m03-l02/time-travel). Trace je tentýž druh záznamu uložený
v souboru, takže ho otevřeš i po běhu, na jiném počítači a u testu, který spadl na CI,
které nastavíš v [M12](#/lekce/m12-l01/kde-najdes-vysledek). Síťovou část přečteš díky lekci [HTTP a API](#/lekce/m02-l03/panel-network) z M2.
:::

:::tester
Představ si bug report, u kterého je záznam obrazovky, export síťové komunikace, výpis
konzole a seznam kroků s časy, a k tomu se dá stránka v kterémkoli kroku prozkoumat. Trace je
takový report, sestavený automaticky. Krokování zase odpovídá ruční reprodukci, při které po
každém kroku porovnáš stav s očekáváním.
:::

## Trace: co v něm je a kdy vzniká

Obsah odpovídá [záznamu běhu v UI Mode](#/lekce/m03-l02/zaznam-behu), který probrala M3: časová osa se snímky, Actions,
snapshoty Before, Action a After a záložky Locator, Source, Call, Log, Errors, Console,
Network a Attachments. Vedle seznamu akcí je ještě záložka **Metadata** s prohlížečem, velikostí
okna a dobou běhu.

### Volba `trace`

Z [minulé lekce](#/lekce/m08-l01/odkud-se-prilohy-berou) víš, že Playwright sám trace nenahrává a náš config ho má na
`'retain-on-failure'`. Tohle jsou všechny hodnoty volby (stav k prosinci 2026, Playwright 1.65):

| Hodnota | Nahrává | Soubor zůstane |
|---|---|---|
| `'off'` | nic | nikdy |
| `'on'` | každý běh | vždy; kvůli zátěži se trvale nedoporučuje |
| `'retain-on-failure'` | každý běh | jen u běhů, které selhaly |
| `'retain-on-first-failure'` | jen první běh testu | když selhal |
| `'on-first-retry'` | jen první opakování | vždy |
| `'on-all-retries'` | každé opakování | vždy |
| `'retain-on-failure-and-retries'` | každý běh | po selhání a u všech opakování |

Opakování (*retry*) znamená, že Playwright padlý test pustí znovu. V našem projektu je lokálně
vypnuté, takže `'on-first-retry'` by na tvém počítači nevytvořil nic. Na CI, kde opakování
zapnutá bývají, ho dokumentace doporučuje (opakování nastavíš v [M11](#/lekce/m11-l01/soubeh-a-chovani-na-ci)).

Config kvůli jednomu běhu neměň. Přepínač `--trace` ho přebije:

```powershell
npx playwright test ukazky/basic/01-prvni-test.spec.ts --trace on
```

### Kde trace najít a jak ho otevřít

Po selhání leží v `test-results/`, ve složce pojmenované podle testu, jako `trace.zip`.
Otevřeš ho třemi způsoby:

1. **Z HTML reportu.** `npx playwright show-report`, rozklikni test a v části *Traces* otevři
   záznam.
2. **Příkazem.** List reporter vypíše hotový příkaz pod hláškou selhání:

```powershell
npx playwright show-trace test-results\<slozka-testu>\trace.zip
```

3. **Na [trace.playwright.dev](https://trace.playwright.dev).** Soubor tam přetáhneš nebo
   vybereš tlačítkem *Select file*. Podle dokumentace se celý zpracuje v tvém prohlížeči a nikam
   se neposílá. Hodí se pro trace stažený z CI.

Trace k bug reportu si zkopíruj hned, další běh `test-results/` smaže
(na to upozornila [minulá lekce](#/lekce/m08-l01/odkud-se-prilohy-berou)).

:::pozor Trace je citlivý soubor
Uvnitř jsou těla požadavků (i heslo z přihlašovacího formuláře v čitelné podobě), hlavičky
s cookie `sessionId` a zdrojový kód testu. V e-shopu jsou to testovací účty. V práci to můžou
být skutečné přístupy, takže trace neposílej do veřejných ticketů.
:::

:::kapota Co je uvnitř trace.zip
Je to obyčejný ZIP. Po rozbalení záznamu z verze 1.65 v něm jsou mimo jiné soubory `*.trace`
(kroky testu a akce v prohlížeči se snapshoty, konzolí a logem), `*.network` (požadavky) a složky
`resources/` (těla odpovědí, styly, obrázky), `screencast/` (snímky) a `src/` (zdrojový kód).
Soubory `*.trace` a `*.network` jsou text, na každém řádku jeden záznam ve formátu JSON. Jde o vnitřní formát, který se mezi verzemi
může měnit, takže na něm nic nestav. Zkusit si to můžeš v PowerShellu:

```powershell
Expand-Archive trace.zip -DestinationPath $env:TEMP\trace-rozbaleny
```
:::

## Prohlídka padlého testu

Ukázkový test (v projektu není) otevře produkty, seřadí je od nejlevnějšího a ověří, co je
první:

```ts
import { test, expect } from '@playwright/test';

test('řazení od nejlevnějšího dá na první místo plakát', async ({ page }) => {
  await page.goto('/products.html');
  await page.getByLabel('Řadit podle').selectOption('price-asc');
  // .first() je tu záměrně: ověřuje se právě pořadí
  await expect(page.getByTestId('product-card').first().getByRole('heading'))
    .toHaveText('Selenium vs Playwright Poster');
});
```

S bugem `razeni-ceny` spadne. Zkrácená hláška:

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('product-card').first().getByRole('heading')
Expected: "Selenium vs Playwright Poster"
Received: "Testing Laptop"
Timeout:  5000ms
```

Z ní plyne, že první je notebook. Neplyne z ní, kdo to pokazil: test, stránka, nebo server.

### Seznam akcí a snapshoty

Snímek ukazuje trace tohoto testu s vybraným padlým krokem. Na jednom místě je vidět, kde test
skončil a co bylo na stránce.

![Trace Viewer: v Actions je červeně krok Expect toHaveText, snapshot stránky Produkty ukazuje jako první kartu Testing Laptop, záložka Errors dole uvádí očekávaný plakát a přijatý Testing Laptop.](obrazky/m08-trace-viewer.png)

Kromě přípravy a úklidu (`Before Hooks`, `After Hooks`) jsou v Actions tři kroky: `Navigate`,
`Select option` a neúspěšný `Expect "toHaveText"`. Kliknutí
na krok přepne celé okno do jeho okamžiku. Pohledy **Before**, **Action** a **After** nad
snapshotem popsala lekce o [UI Mode](#/lekce/m03-l02/time-travel).

U `Select option` porovnej Before a After, u `Expect` se podívej, jaké zboží je na prvním
místě. Snapshot je živý DOM, ne obrázek, takže v něm jde zkoušet lokátory (záložka
**Locator** jako v [UI Mode](#/lekce/m03-l02/pick-locator-nad-snapshotem) z M3).

Pozor na časování. After je stav hned po akci, a pokud na ni stránka reaguje až po odpovědi
serveru, změna v něm ještě být nemusí. Potom se podívej na snapshoty následujícího kroku.

### Network: co server opravdu poslal

V záložce Network jsou dva požadavky na produkty: první při načtení stránky, druhý po volbě
řazení, `GET /api/products?sort=price-asc` se statusem 200. Klikni na něj a otevři tělo
odpovědi (záložka **Response**):

![Záložka Network v Trace Vieweru: vybraný požadavek products se sort price-asc a vedle něj tělo odpovědi, kde je jako první produkt Testing Laptop.](obrazky/m08-trace-network.png)

Tělo začíná takhle (zkráceno):

```json
{"success":true,"products":[
  {"name":"Testing Laptop","price":25999},
  {"name":"Mechanická klávesnice","price":2499},
  {"name":"USB-C Hub","price":899}
]}
```

Tím je jasno. Stránka poslala správný parametr `sort=price-asc` a vykreslila produkty tak, jak
přišly. Server je ale seřadil od nejdražšího. Chyba je v API, ne v testu ani ve stránce,
a odpověď z trace patří přímo do bug reportu.

Stejná úvaha platí obecně:

| Co vidíš v Network | Kde hledat příčinu |
|---|---|
| požadavek vůbec neodešel | akce v testu, nebo stránka na ni nereaguje |
| odešel se špatnými daty | data testu, nebo formulář stránky |
| status nebo tělo odpovědi neodpovídá zadání | server |
| odpověď je správná, stránka ukazuje něco jiného | zobrazení ve stránce |

Poklikání na akci v Actions zúží Network i Console jen na to, co se dělo během ní; tlačítko
*Show all* vrátí všechno.

### Console a Source

V Console uvidíš u tohoto testu dva červené řádky `Failed to load resource` se statusem 401
pro `/api/me` a `/api/cart`. S řazením nesouvisí: stránka se ptá, kdo je přihlášený, a server
nepřihlášenému návštěvníkovi správně odpoví 401. Červená barva sama bug neznamená, rozhoduje,
jestli odpověď odpovídá situaci.

Záložka Source zvýrazní řádek testu, který patří k vybrané akci, a Log ukáže totéž, co Call
log z [minulé lekce](#/lekce/m08-l01/call-log-denik-toho-co-se-delo), jen ke každé akci, i k té úspěšné.

:::tip Hledej první rozchod s očekáváním
Jdi od první akce a u každé se ptej: odpovídá stav po ní tomu, co další krok předpokládá?
První záporná odpověď ukazuje k příčině. Řádek se selháním bývá až za ní.
:::

## Debug mód a Playwright Inspector

Trace je záznam. Když potřebuješ na stránce ručně klikat, otevřít DevTools nebo zkoušet
lokátory na živé aplikaci, spusť test v debug módu:

```powershell
npx playwright test cviceni/m08/01-rozbite-testy.spec.ts -g "počítadlo" --debug
```

`--debug` nastaví viditelný prohlížeč, jeden worker, timeout 0 (tedy bez limitu) a zastavení
po prvním selhání. Otevře se **Playwright Inspector** a běh se zastaví před první akcí.

V Inspectoru vidíš kód testu se zvýrazněnou akcí a její prvek je zvýrazněný i v prohlížeči.
Lištou nahoře běh pustíš, pozastavíš nebo posuneš o jednu akci. Inspector ukazuje i log kontrol
actionability, takže u zastaveného kliknutí zjistíš, na co Playwright čeká. Tlačítkem **Pick
Locator** si necháš navrhnout lokátor prvku a v poli vedle ho můžeš upravit, prohlížeč
ukazuje, co mu odpovídá.

Laď vždy jeden test. Vybereš ho názvem (`-g`) nebo řádkem, na kterém začíná
(`soubor.spec.ts:76`).

### `page.pause()`

U dlouhého testu nechceš krokovat od začátku. Vlož zastávku tam, kde tě stav zajímá:

```ts
await page.getByLabel('Řadit podle').selectOption('price-asc');
await page.pause(); // dočasná zastávka, před commitem smazat
```

Spusť test s `--debug` a v Inspectoru stiskni **Resume**. Test doběhne k pauze a tam počká.
Další Resume ho pustí dál.

`page.pause()` potřebuje prohlížeč s oknem (`--debug` nebo `--headed`). Při běžném běhu bez
okna se test nezastaví, takže zapomenutá pauza snadno zůstane bez povšimnutí.

Ani bez okna ale není neškodná: od toho řádku přestane platit limit testu (ověřeno ve verzi
1.65), takže zaseknutá akce může běh držet bez omezení. Aserce mají dál svůj vlastní limit,
akcím ho ale náš config nedává (to popsala M6 v lekci [čekání a timeouty](#/lekce/m06-l03/hierarchie-timeoutu)).

## Breakpoint ve VS Code a `console.log`

Trace i Inspector odpovídají na otázku, co se dělo v prohlížeči. Hodnoty ve tvém kódu, třeba
který řádek dat se zrovna zpracovává, ukáže debugger editoru.

Spuštění **Debug Test** popsala [UI Mode a VS Code](#/lekce/m03-l02/spousteni-a-ladeni-ve-vs-code): běh se zastaví na řádku
s červenou tečkou, tedy na **breakpointu**. V zastaveném běhu pak pracuješ takhle:

- v sekci **Variables** vidíš hodnoty proměnných, ukážou se i po najetí myší v kódu,
- **Watch** sleduje zvolený výraz a **Debug Console** vyhodnotí to, co do ní napíšeš, například
  `pripad.ocekavano`,
- <kbd>F10</kbd> provede řádek (*Step Over*), <kbd>F11</kbd> vstoupí do volané funkce
  (*Step Into*) a <kbd>Shift</kbd>+<kbd>F11</kbd> z ní vystoupí,
- <kbd>F5</kbd> pokračuje k dalšímu breakpointu a <kbd>Shift</kbd>+<kbd>F5</kbd> ladění ukončí.

Nejjednodušší pomůcka je výpis. U testů vytvářených z dat ([izolace a data](#/lekce/m07-l02/parametrizovane-testy)
z M7) ukáže, s čím konkrétní test pracoval:

```ts
for (const pripad of PRIPADY) {
  test(`hledání "${pripad.dotaz}"`, async ({ page }) => {
    console.log('Případ:', pripad);
    // ...kroky testu
  });
}
```

S `--workers=1` se v terminálu objeví výpis u svého testu:

```text
Případ: { dotaz: 'playwright', ocekavano: 2 }
  ✓  1 [chromium] › ... › hledání "playwright" (1.4s)
Případ: { dotaz: 'mug', ocekavano: 1 }
  ✓  2 [chromium] › ... › hledání "mug" (1.4s)
```

Najdeš ho i v HTML reportu u testu jako `stdout` a v Console v trace. Po vyřešení problému
výpis smaž, v sadě o stovkách testů jen zahlcuje výstup.

## Který nástroj kdy

| Potřebuju zjistit | Sáhnu po |
|---|---|
| co selhalo a na kterém řádku | hlášce v terminálu |
| jak stránka vypadala při selhání | screenshotu a error context |
| co se dělo dřív a co odpověděl server, i u běhu z CI | trace |
| jak se chová živá stránka v určitém kroku | `--debug`, případně `page.pause()` |
| jakou hodnotu má proměnná | breakpointu ve VS Code nebo `console.log` |
| rychlou zkoušku při psaní testu | UI Mode (`--ui`) |

```mermaid
flowchart TD
  H["Hláška a screenshot"] -->|"nestačí"| T["Trace: kroky, síť, konzole"]
  T -->|"potřebuju zasáhnout do stránky"| D["Debug mód"]
  T -->|"potřebuju hodnoty z kódu"| V["Breakpoint nebo console.log"]
```

Začínej tím, co už po běhu máš. Trace vzniká sám a nemusíš kvůli němu test pouštět znovu,
což se cení hlavně u selhání, které se opakuje jen občas.

:::zkus Projdi si ukázku
1. Ulož ukázkový test z této lekce jako `kurzy/playwright/cviceni/m08/ukazka.spec.ts`.
2. Spusť ho s bugem a otevři trace z reportu:

```powershell
$env:ESHOP_BUG="razeni-ceny"; npx playwright test cviceni/m08/ukazka.spec.ts
Remove-Item Env:ESHOP_BUG
npx playwright show-report
```

3. Najdi v Network požadavek po volbě řazení a přečti první produkt v odpovědi.
4. Spusť test bez bugu s `--debug` a projdi ho po jedné akci.
5. Soubor nakonec smaž.

:::odpoved
Odpověď na `GET /api/products?sort=price-asc` začíná produktem Testing Laptop. Na zdravém
e-shopu test projde, takže při krokování uvidíš po volbě řazení na prvním místě plakát.
:::
:::

## Cvičení: záhada prázdného košíku

Test nákupu v `cviceni/m08/02-zahada.spec.ts` padá na počítadle košíku a hláška zároveň tvrdí,
že počítadlo neexistuje. Autor testu chce hlásit bug. Zjisti, co se stalo doopravdy.

Drž se pořadí **nejdřív trace, potom kód**. Spusť test, otevři trace a jdi od první akce.
U každé porovnej snapshoty Before a After a projdi Network i Console. Příčinu a své rozhodnutí
o bugu napiš do komentáře nad test. Pak test oprav tak, aby prošel a aby při stejné chybě
spadl hned v místě, kde chyba vzniká. Opravený test musí dál spadnout s bugem `kosik-soucet`,
takže aserci na cenu neodstraňuj.

{{cviceni m08-c02}}

:::omyly
- **Hledání příčiny na řádku se selháním.** Hláška ukazuje, kde se to projevilo. V trace jdi
  od začátku.
- **Žádný `trace.zip` po zeleném běhu.** S `retain-on-failure` je to v pořádku, použij
  `--trace on`.
- **Úsudek jen z After.** Reakce stránky mohla přijít později, zkontroluj následující krok
  a Network.
- **`page.pause()` „nefunguje“.** Test běží bez okna. Použij `--debug`.
- **`--debug` na celou sadu.** Krokování po jednom testu trvá věčnost. Zúž běh přes `-g` nebo
  `soubor:řádek`.
- **Ladicí kód v commitu.** `page.pause()`, `test.only` a pomocné výpisy před commitem smaž.
:::

:::shrnuti
- Trace je `trace.zip` s akcemi, snapshoty, sítí, konzolí a kódem testu; projekt ho ukládá jen
  u padlých testů, `--trace on` vždy.
- Otevřeš ho z HTML reportu, příkazem `npx playwright show-trace` nebo na
  trace.playwright.dev. Obsahuje hesla a cookies.
- V trace postupuj od první akce a hledej první rozchod s očekáváním.
- Network rozliší, jestli pochybil server, data testu, nebo zobrazení.
- `--debug` otevře Inspector a krokuje; `page.pause()` zastaví na místě jen s oknem, ale limit
  testu vypne i bez něj.
- Na hodnoty v kódu je breakpoint ve VS Code nebo `console.log`.
:::

:::zdroje
- [Trace viewer](https://playwright.dev/docs/trace-viewer), [TestOptions: trace](https://playwright.dev/docs/api/class-testoptions#test-options-trace) a [Recording options](https://playwright.dev/docs/test-use-options) – obsah a otevření trace, snapshoty, síť, hodnoty volby `trace` (stav k prosinci 2026)
- [Debugging Tests](https://playwright.dev/docs/debug), [Command line](https://playwright.dev/docs/test-cli) a [page.pause](https://playwright.dev/docs/api/class-page#page-pause) – Inspector, co nastaví `--debug`, pauza v testu, `Debug Test` (stav k prosinci 2026)
- [Debug code with Visual Studio Code](https://code.visualstudio.com/docs/debugtest/debugging) – breakpointy, Variables, Watch, Debug Console a klávesy (stav k prosinci 2026)
- Playwright 1.65, zdrojový kód [browserContext.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/playwright-core/src/server/browserContext.ts) a [index.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/playwright/src/index.ts) – zastavení před první akcí, pauza jen s oknem a vypnutí limitu testu (stav k prosinci 2026)
:::
