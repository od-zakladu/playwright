---
id: m10-l04
nazev: Sdílené přihlášení
cas: 60
cil: |
  Po této lekci:
  - uložíš přihlášení jako `storageState`, znovu ho načteš a víš, že soubor nepatří do Gitu,
  - přečteš řádek po řádku worker fixture, která přihlásí uživatele jednou pro víc testů,
  - poznáš, kdy sdílené přihlášení testy navzájem rozbije,
  - víš, k čemu je setup projekt a kde ho nastavíš.
pojmy:
  - pojem: storageState
    vysvetleni: |
      Uložený stav prohlížeče, hlavně cookies a `localStorage`, jako objekt nebo soubor JSON.
      Nový kontext, který ho dostane, začne s uloženým přihlášením.
  - pojem: Setup projekt
    vysvetleni: |
      Projekt v `playwright.config.ts`, který spouští přípravné testy, typicky přihlášení
      a uložení stavu. Jiné projekty na něm závisí přes `dependencies`, takže začnou až po něm.
kviz:
  - otazka: |
      Dva testy košíku načítají stejný uložený stav testera. Každý přidá jednu položku a ověří
      počítadlo „1“. Každý zvlášť projde, v jednom běhu jeden z nich ukáže „2“. Proč?
    moznosti:
      - text: Browser context se mezi testy se sdíleným stavem nezahazuje, takže košík zůstane.
        proc: |
          Kontext je pro každý test nový. Košík ale není v prohlížeči, drží ho server.
      - text: Oba testy mají stejnou session, takže na serveru pracují se stejným košíkem.
        spravne: true
        proc: |
          Ano. E-shop drží košík podle `sessionId`. Izolace z [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili) platí pro
          prohlížeč, ne pro data na serveru.
      - text: Počítadlo se čte dřív, než stránka stihne načíst aktuální košík ze serveru.
        proc: |
          `toHaveText` čeká a opakuje. Hodnota „2“ je skutečný stav košíku na serveru.
  - otazka: |
      Šest testů administrace stojí na worker fixture, která přihlásí admina. Běží ve dvou
      workerech a všechny projdou. Kolikrát se admin přihlásí?
    moznosti:
      - text: Jednou, protože worker fixture se připraví jednou a výsledek platí pro celý běh.
        proc: |
          Rozsah `worker` znamená jednou za worker, ne jednou za běh. Workery jsou oddělené
          procesy a fixture si nepředávají.
      - text: Dvakrát, protože si ji připraví každý worker zvlášť a uloží do svého souboru.
        spravne: true
        proc: |
          Ano. Rozdíl mezi rozsahem `test` a `worker` zavedla
          [M9](#/lekce/m09-l03/rozsah-test-nebo-worker). Proto má soubor v názvu `workerIndex`.
      - text: Šestkrát, protože každý test má vlastní kontext a ten začíná bez přihlášení.
        proc: |
          Kontext je opravdu nový pro každý test. Stav si ale načte ze souboru, znovu se
          přihlašovat nemusí.
  - otazka: |
      Kolega si před deseti minutami uložil přihlášení do souboru a teď ho testy načítají přes
      `test.use({ storageState: … })`. Mezitím se restartoval e-shop. Co se stane?
    moznosti:
      - text: Testy budou přihlášené, protože cookie v souboru má platnost ještě do konce hodiny.
        proc: |
          Expirace je údaj v cookie. O tom, jestli session existuje, rozhoduje server.
      - text: Testy poběží jako nepřihlášené, protože server po restartu uloženou session nezná.
        spravne: true
        proc: |
          Ano. E-shop drží session jen v paměti. Proto se stav vytváří na začátku každého běhu,
          ve fixture nebo v setup projektu.
      - text: Playwright soubor odmítne načíst, protože pozná, že session na serveru zanikla.
        proc: |
          Playwright o serveru nic neví. Soubor načte a chybu uvidíš až na nepřihlášené stránce.
  - otazka: |
      Jeden z testů, které sdílejí uložený stav, na konci klikne na „Odhlásit“. Ostatní běží
      po něm se stejným souborem. Co uvidí?
    moznosti:
      - text: Nic se nezmění, odhlášení smaže cookie jen v kontextu toho jednoho testu.
        proc: |
          Cookie v ostatních kontextech zůstane, jenže server při odhlášení smazal session,
          na kterou ukazuje.
      - text: Budou nepřihlášené, protože server smazal session, na kterou soubor ukazuje.
        spravne: true
        proc: |
          Ano. Soubor se nezměnil, ale cookie v něm už nic neotevírá. Test odhlášení má mít
          vlastní přihlášení.
      - text: Budou přihlášené, protože Playwright jim při načtení souboru session obnoví.
        proc: |
          Playwright jen nastaví cookies. Novou session může založit jen nové přihlášení.
  - otazka: |
      Config má setup projekt, který přihlásí testera i admina, a projekt `chromium`
      s `dependencies: ['setup']`. Admin dostal nové heslo, takže jeho přihlášení v setupu selže.
      Jak dopadnou testy projektu `chromium`?
    moznosti:
      - text: Poběží všechny, jen testy, které potřebují admina, selžou na chybějícím přihlášení.
        proc: |
          Závislost je na celém projektu, ne na jednotlivých souborech se stavem.
      - text: Nespustí se žádný z nich, a to ani testy, kterým stačí přihlášený tester.
        spravne: true
        proc: |
          Ano. Když selže test v závislosti, závislý projekt se nespustí. Výpis je uvede jako
          `did not run`.
      - text: Poběží všechny bez přihlášení, protože Playwright nenajde čerstvý uložený stav.
        proc: |
          Playwright přihlášení potichu nevynechá. Selhání závislosti běh závislých testů zastaví.
cviceni:
  - id: m10-c04
    nazev: Sdílené přihlášení admina
    soubor: cviceni/m10/04-sdilene-prihlaseni.spec.ts
    reseni: reseni/m10/04-sdilene-prihlaseni.spec.ts
    bug: login-libovolne-heslo
---

{{grafika m10-l04-kresba | Ulož si přihlášení jednou a použij ho jako propustku pro několik testů, které jen čtou.}}

V [hybridních testech](#/lekce/m10-l02/fixture-z-m9-tentokrat-pres-api) se každý test přihlašoval sám, jen rychleji než formulářem. V téhle
lekci se přihlásíš jednou, výsledek uložíš a rozdáš dalším testům. A uvidíš, kdy to udělat nesmíš.

:::proc
Přihlášení přes API je u nás jeden rychlý požadavek. Jinde to tak jednoduché není: přihlášení
trvá několik sekund, vede přes externí službu nebo má omezený počet pokusů. Když ho stovka testů
opakuje stokrát, zdržuje a občas selže. Proto ho větší sady dělají jednou.

Zároveň se v nové podobě vrátí [izolace z M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili). Browser context odděluje data
v prohlížeči, ale ne data na serveru. Kdo sdílí přihlášení, sdílí i všechno, co má server
k té session uložené.
:::

:::tester
Sdílené přihlášení znáš jako společný testovací účet. Na prohlížení stránek stačí jeden pro celý
tým. Jakmile ale dva testeři pod stejným účtem plní košík nebo mění profil, začnou si navzájem
přepisovat data a hlásit chyby, které v aplikaci nejsou.
:::

## `storageState`: přihlášení uložené stranou

Po přihlášení drží prohlížeč cookie a podle ní tě server pozná. Playwright umí cookies
z prohlížeče vypsat, uložit a jinému prohlížeči zase nahrát. Uložený stav se jmenuje
**`storageState`** a po přihlášení do našeho e-shopu vypadá takhle:

```json
{
  "cookies": [
    {
      "name": "sessionId",
      "value": "session_1798401345513_i7t7fxnii",
      "domain": "localhost",
      "path": "/",
      "expires": 1798404945.514,
      "httpOnly": true,
      "secure": false,
      "sameSite": "Lax"
    }
  ],
  "origins": []
}
```

V `origins` by byl obsah `localStorage`, ten náš e-shop nepoužívá. Důležitý je tedy jediný údaj:
`sessionId`. Heslo v souboru není.

Stav se **ukládá** jedním voláním po přihlášení. Umí ho vydat kontext stránky i API klient:

```ts
await page.context().storageState({ path: 'playwright/.auth/tester.json' });
await request.storageState({ path: 'playwright/.auth/tester.json' });
```

**Načítá** se dřív, než test začne, protože s ním prohlížeč už startuje:

```ts
// všechny testy v souboru (nebo v describe) začnou přihlášené
test.use({ storageState: 'playwright/.auth/tester.json' });

// a takhle výslovně nepřihlášené
test.use({ storageState: { cookies: [], origins: [] } });
```

`test.use` přepíše volbu z configu pro celý soubor, nebo jen pro `describe`, ve kterém stojí.
Všechny volby a jejich pořadí projde [M11](#/lekce/m11-l01), tady ti stačí `storageState`.

Relativní cesta se počítá od složky, ze které testy spouštíš. Spouštěj je z kořene projektu.

:::pozor Soubor se stavem je tajemství
Cookie v souboru je platná vstupenka: kdo ji má, je přihlášený jako testovací účet.
Dokumentace Playwrightu doporučuje složku `playwright/.auth` a zápis v `.gitignore`.

`.gitignore` v kořeni projektu ji zatím neobsahuje: pravidla pro `test-results/` nebo
`kurzy/playwright/ukazky/.auth/` se na ni nevztahují. Než do `playwright/.auth/` cokoli uložíš,
přidej do něj řádek `playwright/.auth/` a ověř ho příkazem:

```powershell
git check-ignore -v playwright/.auth/tester.json
```

Když vypíše řádek z `.gitignore`, Git soubor ignoruje. Když nevypíše nic, neignoruje.
:::

## Worker fixture, která přihlásí testera

Kdo ale soubor vytvoří, a to dřív než první test? Hodí se fixture s rozsahem `worker`, kterou
zavedla [M9](#/lekce/m09-l03/rozsah-test-nebo-worker): připraví se jednou a používá ji víc testů. Takhle vypadá celá,
hned po ukázce ji projdeme po řádcích:

```ts
import { test, expect } from '@playwright/test';
import path from 'node:path';

const testerTest = test.extend<{}, { testerStav: string }>({
  testerStav: [async ({ playwright }, use, workerInfo) => {
    const soubor = path.join(
      workerInfo.project.outputDir, '.auth', `tester-${workerInfo.workerIndex}.json`);
    const api = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });
    const odpoved = await api.post('/api/login', {
      data: { username: 'tester', password: 'test123' },
    });
    await expect(odpoved).toBeOK();
    await api.storageState({ path: soubor });
    await api.dispose();
    await use(soubor);
  }, { scope: 'worker' }],

  // každý test z testerTest začne s uloženým stavem
  storageState: async ({ testerStav }, use) => {
    await use(testerStav);
  },
});

testerTest('tester vidí svůj pozdrav', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
});
```

### Obal: co vzniká a pro koho

- **`const testerTest = test.extend…`** vytvoří novou variantu funkce `test`. Testy zapsané jako
  `testerTest(…)` začnou přihlášené. Obyčejný `test` v tomtéž souboru zůstane nepřihlášený.
- **`<{}, { testerStav: string }>`** jsou typy pro TypeScript. První závorka popisuje nové fixtures
  pro jeden test a je prázdná, žádná nepřibývá. Druhá popisuje worker fixtures: jednu,
  `testerStav`, a jejím obsahem je text, cesta k souboru.
- **`testerStav: [ funkce, { scope: 'worker' } ]`** je dvojice v hranatých závorkách. Nejdřív
  co se má udělat, potom nastavení: jednou za worker.

### Tělo `testerStav`: přihlásit, uložit, předat

1. **`{ playwright }, use, workerInfo`** jsou tři věci, které funkce dostane. `playwright` umí
   vyrobit API klienta, `use` předá výsledek testům a `workerInfo` nese údaje o běžícím workeru.
2. **`path.join(…)`** složí z částí cestu k souboru a doplní správná lomítka. `path` je
   součást Node.js, proto se importuje z `node:path` a nic se neinstaluje. Vyjde třeba
   `…/test-results/.auth/tester-0.json`.
   - `workerInfo.project.outputDir` je výstupní složka testů. Je v `.gitignore` a na začátku běhu
     se maže, jak popisuje [M8](#/lekce/m08-l01/odkud-se-prilohy-berou), takže tu starý stav nezůstane.
   - `workerInfo.workerIndex` je číslo workeru. Každý má svůj soubor a nepřepíšou si ho. Když test
     spadne, Playwright spustí nový worker s novým číslem. Ten se přihlásí znovu, takže soubor
     `tester-1.json` najdeš i při jednom workeru.
3. **`playwright.request.newContext(…)`** vytvoří samostatného API klienta. Fixture `request` tu
   použít nejde, patří jednomu testu. Adresu e-shopu mu předáváš z configu:
   `workerInfo.project.use.baseURL`.
4. **`api.post` a `toBeOK`** znáš z [hybridního testu](#/lekce/m10-l02/hybridni-test). Když přihlášení selže, spadne každý
   test, který stav chce, a hláška ukáže sem.
5. **`api.storageState({ path: soubor })`** uloží stav, **`api.dispose()`** klienta zavře.
6. **`use(soubor)`** předá testům cestu k souboru.

### Přepsaný `storageState`: rozdat stav testům

Poslední část má jméno, které v Playwrightu už existuje. `storageState` je vestavěná volba, a když
stejně pojmenuješ vlastní fixture, nahradíš ji. Kapota v [M9](#/lekce/m09-l03/beforeeach-nebo-fixture) o přepisování vestavěných fixtures
už mluvila. Tady si nová `storageState` vyžádá `testerStav` a jeho cestu předá dál:

```mermaid
flowchart LR
  A["testerStav: jednou za worker"] --> F[("tester-0.json")]
  F --> S["storageState: pro každý test"]
  S --> K["nový kontext už s cookie"]
```

V testu pak o přihlášení není ani řádek. Rovnou otevře stránku a hledá pozdrav.

:::kapota Proč se baseURL předává ručně
Volby z `use` doplňuje Playwright do nových kontextů sám, a to i do `newContext()` volaného
z testu. K tomu ale nejdřív potřebuje znát všechny volby, mezi nimi `storageState`. Naše
worker fixture stojí v řetězu před ním, protože `storageState` čeká na `testerStav`. Chystá se
tedy dřív, než je doplňování zapnuté. Bez `baseURL` skončí `api.post('/api/login')` chybou
`apiRequestContext.post: Invalid URL` a nepřidá se ani hlavička bug módu.

Je to vnitřní chování verze 1.65.2, ne slíbené rozhraní. Co worker fixture z configu
potřebuje, to jí proto předej výslovně.
:::

## Hranice sdíleného přihlášení: stav na serveru

Uložený stav sdílí cookie, a tím i session. E-shop má na session navázaný košík a na uživatele
objednávky. Testy se stejným souborem tak pracují se stejnými daty:

```mermaid
sequenceDiagram
  participant A as Test A
  participant S as Server
  participant B as Test B
  A->>S: přidá hrnek
  B->>S: přidá plakát
  S-->>B: v košíku jsou 2 kusy, test čekal 1
```

Testy v jednom workeru běží za sebou, ale košík po předchozím testu zůstane. Výsledek pak
závisí na pořadí, a to je přesně závislost mezi testy z [M7](#/lekce/m07-l02/zavisle-testy). Totéž platí pro
odhlášení: jeden test klikne na „Odhlásit“, server session smaže a ostatní mají v souboru
cookie, která už nic neotevírá.

| Podle čeho rozhodnout | Sdílený stav stačí | Vlastní přihlášení pro test |
|---|---|---|
| Co testy dělají | jen čtou: stránky, oprávnění rolí, navigace | mění košík, profil nebo se odhlašují |
| Přihlášení samotné | je drahé nebo nejde přes API | je to jeden rychlý požadavek, jako u nás |

Když testy mění data vázaná na uživatele, u nás objednávky, nestačí ani nová session.
Dokumentace pro ten případ popisuje samostatný účet pro každý paralelní worker.

:::zkus Dva kontexty, jeden košík
Do dočasného souboru `kurzy/playwright/cviceni/m10/zkus-stav.spec.ts` napiš test
s parametry `page` a `browser`. Přihlas se přes `page.request`, stav si vezmi přes
`await page.context().storageState()` a předej ho do `browser.newContext({ storageState: stav })`.
Potom v prvním kontextu přidej přes API hrnek a v druhém otevři `/cart.html`. Než test
spustíš, odhadni počítadlo. Soubor nakonec smaž.

:::odpoved
Druhý kontext ukáže **1**, přestože sám nic nepřidal. Má stejnou cookie, takže server ho má
za tutéž session.

```ts
import { test, expect } from '@playwright/test';

test('dva kontexty, jeden košík', async ({ page, browser }) => {
  const prihlaseni = await page.request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  await expect(prihlaseni).toBeOK();
  const stav = await page.context().storageState();

  const druhy = await browser.newContext({ storageState: stav });
  const pridani = await page.request.post('/api/cart/add', { data: { productId: 6 } });
  await expect(pridani).toBeOK();

  const stranka = await druhy.newPage();
  await stranka.goto('/cart.html');
  await expect(stranka.getByTestId('cart-count')).toHaveText('1');
  await druhy.close();
});
```
:::
:::

## Setup projekt a `dependencies`

Worker fixture má výhodu, že celá leží v souboru s testy. Když ale přihlášení potřebuje většina
sady, dokumentace doporučuje jiné místo: **setup projekt**. Je to samostatná skupina testů
v configu, která se jen přihlásí a uloží stav. Ostatní projekty na ni počkají, protože ji mají
zapsanou v `dependencies`:

```mermaid
flowchart LR
  S["projekt setup"] --> F[("playwright/.auth")]
  F --> C["projekt chromium"]
```

Zatím si z toho odnes tři věci:

- **Pořadí hlídá Playwright.** Setup proběhne před testy v každém běhu z příkazové řádky, takže
  je stav čerstvý a restart e-shopu nevadí. Výjimkou je UI Mode: ten setup projekt ve výchozím
  stavu nespouští, musíš ho v něm povolit a pustit.
- **Když setup selže, závislé testy se nespustí.** Výpis je uvede jako `did not run`. Hledej
  tedy chybu v přihlášení, ne v nich.
- **Je to změna společného configu.** U nás by zasáhla i dřívější cvičení, proto v něm setup
  projekt není.

Jak se projekt zapíše a jak vypadá soubor s přihlášením, ukáže M11 v oddílu
[Kam patří `storageState`](#/lekce/m11-l01/kam-patri-storagestate), až budeš config znát volbu po volbě.

## Ukázka v projektu

Soubor `kurzy/playwright/ukazky/advanced/auth-state.spec.ts` si spusť a projdi:

```powershell
npx playwright test ukazky/advanced/auth-state.spec.ts
```

Dobrý je blok, který se v `beforeEach` přihlašuje přes `page.request`. Zbytek čti kriticky:
`waitForTimeout(500)` (proč vadí, ukázala [M6](#/lekce/m06-l03/waitfortimeout-hard-wait)), adresa s `localhost:3000` natvrdo, lokátor
`.product-card` (křehké lokátory rozebrala [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy)) a první test, který stav uloží, ale žádný další ho
nenačte.

## Cvičení: sdílené přihlášení admina

Ve `cviceni/m10/04-sdilene-prihlaseni.spec.ts` je připravená worker fixture, které chybí to
hlavní, a tři prázdné testy.

Jak začít:

- Ve fixture doplň dva kroky: přihlášení admina a uložení stavu. Dokud stav neuložíš, testy
  s `adminTest` budou padat.
- Dva testy s `adminTest` jen čtou: jeden domovskou stránku, druhý statistiky přes API. Proto
  smí přihlášení sdílet.
- Třetí test je obyčejný `test` a zkouší přihlásit admina se špatným heslem. Server má odpovědět
  401 a statistiky pak nevydat. Pozor na status: tenhle endpoint vrací 403 každému, kdo není
  admin, tedy i nepřihlášenému. 401, o kterém mluvily [API testy](#/lekce/m10-l01), tu nepřijde.
- V každém testu nakonec smaž řádek `throw new Error(…)`.

Proč ten třetí? Testy se sdíleným stavem přihlášení obcházejí, a kontrolu hesla tak nehlídá žádný
z nich. Ověření v učebnici spustí soubor i s bugem, ve kterém server pustí dovnitř každé heslo.
Oba testy s `adminTest` přitom zůstanou zelené.

{{cviceni m10-c04}}

:::omyly
- **`Error reading storage state from …`** a `ENOENT`. Soubor neexistuje: stav se neuložil, nebo
  má cesta překlep.
- **Testy s `test.use` běží nepřihlášené a bez chyby.** Cestu nebo stav jim dává proměnná, kterou
  naplní až `beforeAll`. `test.use` se ale vyhodnotí už při načtení souboru, a to je prázdná.
- **Test, který čeká pro nepřihlášeného 401, dostane 200.** Uložený stav platí i pro fixture
  `request`. Nech ho na obyčejném `test`, nebo mu nastav prázdný stav.
- **`worker fixture "adminStav" cannot depend on a test fixture "request"`.** Místo `playwright`
  je v závorce `request` nebo `page`. Ty patří jednomu testu.
:::

:::shrnuti
- `storageState` jsou cookies a `localStorage` v JSON. Soubor je tajemství a patří do ignorované
  složky.
- Worker fixture se přihlásí jednou za worker a přepsaná `storageState` stav rozdá testům.
- Sdílený stav znamená sdílenou session na serveru. Patří k testům, které jen čtou.
- Setup projekt dělá totéž pro celou sadu, na úrovni configu.
- Samotné přihlášení pak potřebuje vlastní test.
:::

:::zdroje
- [Playwright: Authentication](https://playwright.dev/docs/auth) – `storageState`, složka
  `playwright/.auth`, setup projekt, účet pro každý worker (stav k prosinci 2026).
- [Playwright: BrowserContext](https://playwright.dev/docs/api/class-browsercontext#browser-context-storage-state)
  – metoda `storageState` a co uložený stav obsahuje (stav k prosinci 2026).
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures) a
  [WorkerInfo](https://playwright.dev/docs/api/class-workerinfo) – worker fixtures, přepsání
  vestavěné fixture, `workerIndex` a `project` (stav k prosinci 2026).
- [Node.js: path.join](https://nodejs.org/api/path.html#pathjoinpaths) – skládání cesty z částí
  (stav k prosinci 2026).
- [Playwright: Projects](https://playwright.dev/docs/test-projects) – `dependencies` a chování
  při selhání setupu (stav k prosinci 2026).
:::
