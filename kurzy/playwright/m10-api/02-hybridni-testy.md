---
id: m10-l02
nazev: Hybridní testy a sdílené přihlášení
cas: 75
cil: |
  Po této lekci:
  - připravíš stav testu přes API a výsledek ověříš v UI,
  - víš, které požadavky sdílejí cookies se stránkou a které ne,
  - uložíš přihlášení jako `storageState`, znovu ho načteš a víš, že soubor nepatří do Gitu,
  - rozumíš setup projektu s `dependencies` a sdílené přihlášení postavíš i fixture, bez úpravy configu,
  - poznáš, kdy sdílené přihlášení testy navzájem rozbije.
pojmy:
  - pojem: Hybridní test
    vysvetleni: |
      Test, který předpoklady připraví přes API (přihlášení, naplnění košíku) a v UI ověří
      jen to, co je jeho předmětem. Je rychlejší a stabilnější než test, který vše
      proklikává.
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
      Test provede postupně tyhle tři kroky. Co se stane na posledním řádku?
      ```ts
      await page.goto('/');
      await page.request.post('/api/login', { data: { username: 'tester', password: 'test123' } });
      await expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible();
      ```
    moznosti:
      - text: Projde, protože cookie z přihlášení stránka dostane a pozdrav se hned doplní.
        proc: |
          Cookie v kontextu opravdu je. Stránka je ale vykreslená z doby před přihlášením
          a sama se na server znovu nezeptá.
      - text: Selže, protože stránka se načetla před přihlášením a sama se znovu nevykreslí.
        spravne: true
        proc: |
          Ano. E-shop zjišťuje uživatele při načtení stránky. Pomůže přihlásit se před
          `goto`, nebo stránku načíst znovu přes `page.reload()`.
      - text: Selže, protože `page.request` si cookie nechává u sebe a stránka ji nedostane.
        proc: |
          To platí pro fixture `request`. `page.request` ukládá cookies do kontextu, ve kterém
          běží i stránka.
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
  - otazka: |
      Kolega si včera uložil přihlášení do souboru a dnes ho testy načítají přes
      `test.use({ storageState: … })`. Mezitím se restartoval e-shop. Co se stane?
    moznosti:
      - text: Testy budou přihlášené, protože cookie v souboru má platnost ještě do konce hodiny.
        proc: |
          Expirace je údaj v cookie. O tom, jestli session existuje, rozhoduje server.
      - text: Testy poběží jako nepřihlášené, protože server po restartu uloženou session nezná.
        spravne: true
        proc: |
          Ano. E-shop drží session jen v paměti. Proto se stav vytváří na začátku každého běhu,
          v setup projektu nebo ve fixture.
      - text: Playwright soubor odmítne načíst, protože pozná, že session na serveru zanikla.
        proc: |
          Playwright o serveru nic neví. Soubor načte a chybu uvidíš až na nepřihlášené stránce.
  - otazka: |
      Fixture `prihlasenaStranka` z [M9](#/lekce/m09-l03/fixtures-pro-page-objecty-a-prihlaseneho-uzivatele) se přihlašovala vyplněním formuláře. Její setup
      přepíšeš na `page.request.post('/api/login', …)`. Testy si stránku otevírají samy. Co se
      v nich musí změnit?
    moznosti:
      - text: Nic. O tom, jak fixture přihlášení zařídí, testy nevědí a stránku si otevřou samy.
        spravne: true
        proc: |
          Ano. Způsob přípravy je schovaný ve fixture. Ztrácíš jen to, že formulář prověřoval
          každý test, takže na něj potřebuješ vlastní.
      - text: Na začátek každého testu patří `page.reload()`, jinak stránka o přihlášení neví.
        proc: |
          Reload je potřeba jen u stránky načtené před přihlášením. Fixture přihlásí dřív, než
          test cokoli otevře.
      - text: Místo `prihlasenaStranka` musí každý test vyžádat `request`, který cookie nese.
        proc: |
          Fixture `request` má vlastní cookies. Pro přihlášení stránky se nehodí.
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
cviceni:
  - id: m10-c02
    nazev: Hybridní test košíku a sdílené přihlášení
    soubor: cviceni/m10/02-hybrid-kosik.spec.ts
    reseni: reseni/m10/02-hybrid-kosik.spec.ts
    bug: kosik-pocitadlo
---

Test košíku z [M9](#/lekce/m09-l03/cviceni-fixtures-pro-page-objecty-a-prihlaseni) se před každým ověřením přihlašuje formulářem, přestože
formulář není to, co testuje. V téhle lekci přípravu přesuneš na API, přihlášení uložíš pro
další testy a uvidíš, kde má takové sdílení hranici.

:::proc
Spojují se tu dvě věci, které už znáš: požadavky z [minulé lekce](#/lekce/m10-l01) a fixtures
z [M9](#/lekce/m09-l03/vlastni-fixture-test-extend-a-use). Řeší dva problémy větší sady:

1. **Čas.** Přihlášení formulářem trvalo v našem běhu asi 1,5 s, z toho vteřinu e-shop jen
   čeká před přesměrováním. Přihlášení přes API trvalo desítky milisekund. U dvou set testů
   je rozdíl v řádu minut při každém běhu.
2. **Zaměření.** Každý klik navíc je další místo, kde test spadne z důvodu, který s testovaným
   chováním nesouvisí. Test košíku nemá zčervenat kvůli úpravě přihlašovacího formuláře.

Zároveň se v nové podobě vrátí [izolace z M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili). Browser context odděluje data
v prohlížeči, ale ne data na serveru. Kdo sdílí přihlášení, sdílí i všechno, co má server
k té session uložené.
:::

:::tester
Při ručním testu objednávky se čtyřiceti položkami nikdo nechce čtyřicetkrát klikat na
„Do košíku“. Data se připraví zkratkou: skriptem, administrací, importem nebo na požádání
u vývojáře. Ručně se prochází až to, co je předmětem test casu. Hybridní test dělá totéž.
A sdílené přihlášení znáš jako společný testovací účet: je pohodlný do chvíle, kdy si dva
testeři začnou navzájem přepisovat data.
:::

## `page.request`: API se stejnými cookies jako stránka

Fixture `request` z [minulé lekce](#/lekce/m10-l01/fixture-request) má vlastní cookies. Pro hybridní test
potřebuješ opak: přihlásit se přes API tak, aby to platilo i pro stránku. Na to je
**`page.request`**. Je to `APIRequestContext` patřící ke kontextu stránky, stejný objekt jako
`context.request`. Cookies kontextu posílá s požadavky a cookies z odpovědí do kontextu
ukládá.

```mermaid
flowchart LR
  P["page"] --> J[("Cookies kontextu")]
  A["page.request"] --> J
  R["fixture request"] --> V[("Vlastní cookies")]
```

Jak to vypadá při běhu proti našemu e-shopu:

- Po `page.request.post('/api/login', …)` má kontext cookie `sessionId`. Stránka, kterou pak
  otevřeš, pozdraví „Ahoj, Test Analytik!“.
- Funguje to i obráceně: po přihlášení formulářem vrátí `page.request.get('/api/me')`
  status 200.
- Po přihlášení přes fixture `request` má kontext stránky nula cookies a `/cart.html` ukáže
  výzvu k přihlášení.

`page.request` bere z configu `baseURL` i hlavičku bug módu, takže stačí relativní adresa.
Jeho požadavky uvidíš v [trace](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika) (ten probrala M8) mezi ostatními kroky testu, **včetně těla
požadavku**. U přihlášení je v něm heslo, takže platí varování z [M8](#/lekce/m08-l02/kde-trace-najit-a-jak-ho-otevrit).

Jedna věc se oproti formuláři liší. Po API přihlášení se v prohlížeči nic nestane, nová karta
je pořád prázdná (`about:blank`). Stránku si otevři přes `page.goto`. A pokud už otevřená
byla, o přihlášení se dozví až po novém načtení.

## Hybridní test

**Hybridní test** připraví předpoklady přes API a v prohlížeči ověří jen to, co je jeho
předmětem. Tady je předmětem zobrazení košíku:

```ts
import { test, expect } from '@playwright/test';

test('košík se 3 hrnky ukazuje cenu s dopravou', async ({ page }) => {
  // Arrange: přes API
  const prihlaseni = await page.request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  await expect(prihlaseni).toBeOK();

  const pridani = await page.request.post('/api/cart/add', {
    data: { productId: 6, quantity: 3 },
  });
  await expect(pridani).toBeOK();

  // Act a Assert: v UI to, co testujeme
  await page.goto('/cart.html');
  await expect(page.getByTestId('cart-total')).toHaveText('996 Kč'); // 3 × 299 + doprava 99
});
```

Z příkladu plynou tři zásady.

**Každý přípravný krok ověř.** Představ si v něm špatné heslo. Bez `toBeOK()` test doběhne
až na poslední řádek a ohlásí jen `element(s) not found` u ceny, což může znamenat cokoli.
S `toBeOK()` spadne hned u přihlášení a hláška obsahuje `← 401 Unauthorized`
i `{"success":false,"message":"Neplatné přihlašovací údaje"}`.

**API na předpoklady, UI na předmět testu.** Kdyby test ověřoval cenu přes `GET /api/cart`,
byl by to API test a zobrazení košíku by nikdo nehlídal.

**Cesta přes UI potřebuje vlastní test.** Když do košíku přidávají všechny testy přes API,
tlačítko „Do košíku“ neprověří žádný. Nech na celou cestu uživatele jeden nebo dva E2E testy
a ostatní pusť zkratkou. Je to [testovací pyramida](#/lekce/m00-l02/testovaci-pyramida) z M0 v praxi.

### Fixture z M9, tentokrát přes API

Příprava schovaná ve fixture se mění na jediném místě. V `fixtures.ts` z
[M9 · Fixtures](#/lekce/m09-l03/fixtures-pro-page-objecty-a-prihlaseneho-uzivatele) stačí přepsat `prihlasenaStranka`:

```ts
// nahoře v souboru: import { test as base, expect, type Page } from '@playwright/test';

prihlasenaStranka: async ({ page }, use) => {
  const odpoved = await page.request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  await expect(odpoved).toBeOK();

  await use(page);

  await page.request.post('/api/logout'); // teardown beze změny: odhlášení smaže session
},
```

Testy nad fixture se nezmění, protože si stránky otevírají samy. V našem běhu se test nákupu
se dvěma druhy zboží zkrátil z 1,5 s na méně než 0,5 s, a to jen touhle výměnou. Přihlašovací
formulář teď ale v těchto testech nikdo neprochází, takže mu nech vlastní test, třeba
negativní scénáře z [M7](#/lekce/m07-l03/negativni-test).

## `storageState`: přihlášení uložené stranou

I API přihlášení je jeden požadavek na test. A některé aplikace ho přes API jednoduše
nedovolí, typicky při přihlášení přes externí službu. Druhý přístup proto zní: **přihlásit se
jednou, stav prohlížeče uložit a dalším testům ho nahrát.**

Uložený stav se jmenuje **`storageState`**. Po přihlášení do našeho e-shopu vypadá takhle:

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

V `origins` by byl obsah `localStorage`, ten náš e-shop nepoužívá. Stav umí vydat kontext
prohlížeče i API klient a umí ho přijmout config, `test.use` nebo nový kontext:

```ts
// uložit do souboru (stačí jedno z toho)
await page.context().storageState({ path: 'playwright/.auth/tester.json' });
await request.storageState({ path: 'playwright/.auth/tester.json' });

// načíst: pro testy v souboru nebo v describe
test.use({ storageState: 'playwright/.auth/tester.json' });

// načíst: pro jeden ručně vytvořený kontext
const kontext = await browser.newContext({ storageState: 'playwright/.auth/tester.json' });

// začít výslovně nepřihlášený
test.use({ storageState: { cookies: [], origins: [] } });
```

`test.use` se vyhodnotí při načtení souboru. Proměnná, kterou naplní až `beforeAll`, je
v tu chvíli prázdná a testy poběží nepřihlášené, bez jakékoli chyby.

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

Relativní cesta se počítá od složky, ze které testy spouštíš. Spouštěj je z kořene projektu.

## Setup projekt a `dependencies`

Dokumentace pro sdílené přihlášení doporučuje **setup projekt**: samostatný projekt
v configu, jehož „testy“ se přihlásí a uloží stav. Ostatní projekty na něm závisí. Část
`projects` v configu by vypadala takhle (náš config takhle upravený není):

```ts
projects: [
  { name: 'setup', testMatch: /.*\.setup\.ts/ },
  {
    name: 'chromium',
    use: {
      ...devices['Desktop Chrome'],
      storageState: 'playwright/.auth/tester.json', // výchozí stav všech testů
    },
    dependencies: ['setup'],
  },
],
```

Setup soubor leží kdekoli pod `testDir`. Dvě role znamenají dva přípravné testy:

```ts
// auth.setup.ts
import { test as setup, expect } from '@playwright/test';

const ucty = [
  { soubor: 'playwright/.auth/tester.json', username: 'tester', password: 'test123' },
  { soubor: 'playwright/.auth/admin.json', username: 'admin', password: 'admin123' },
];

for (const { soubor, username, password } of ucty) {
  setup(`přihlášení: ${username}`, async ({ request }) => {
    const odpoved = await request.post('/api/login', { data: { username, password } });
    await expect(odpoved).toBeOK();
    await request.storageState({ path: soubor });
  });
}
```

Testy pak začínají jako tester. Kde potřebuješ jinou roli, řekneš to v souboru nebo
v `describe`:

```ts
test.describe('administrace', () => {
  test.use({ storageState: 'playwright/.auth/admin.json' });

  test('admin vidí odkaz do administrace', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
  });
});
```

```mermaid
flowchart LR
  S["projekt setup"] --> F[("playwright/.auth")]
  F --> C["projekt chromium"]
```

Co se při běhu děje:

- `testMatch` přidělí soubory `*.setup.ts` setup projektu. Ostatní je nespustí, protože
  nekončí na `.spec.ts`.
- `dependencies` určí pořadí. Když přihlášení v setupu selže, závislé testy se nespustí
  a výpis je uvede jako `did not run`.
- Setup se spustí i tehdy, když pouštíš jediný soubor. Stav je tak v každém běhu čerstvý
  a restart e-shopu nevadí. Volba `--no-deps` závislosti přeskočí a testy pak spoléhají na
  to, co na disku zbylo.
- `storageState` v `use` dostane i fixture `request`. Test z minulé lekce, který čeká pro
  nepřihlášeného 401, by v takovém projektu selhal.

Poslední bod ukazuje, proč do společného configu v kurzu nesaháme: změna by zasáhla všechny
testy projektu včetně dřívějších cvičení. Config volbu po volbě probere
[M11](#/lekce/m11-l01/nas-config-volba-po-volbe).

## Bez úpravy configu: worker fixture

Stejný výsledek jde postavit fixture s rozsahem `worker`, který zavedla
[M9](#/lekce/m09-l03/rozsah-test-nebo-worker). Nové je jen to, že přepsání vestavěné fixture, o kterém tam byla řeč,
použiješ na `storageState`:

```ts
import { test, expect } from '@playwright/test';
import path from 'node:path';

const adminTest = test.extend<{}, { adminStav: string }>({
  adminStav: [async ({ playwright }, use, workerInfo) => {
    const soubor = path.join(
      workerInfo.project.outputDir, '.auth', `admin-${workerInfo.workerIndex}.json`);
    const api = await playwright.request.newContext({ baseURL: workerInfo.project.use.baseURL });
    const odpoved = await api.post('/api/login', {
      data: { username: 'admin', password: 'admin123' },
    });
    await expect(odpoved).toBeOK();
    await api.storageState({ path: soubor });
    await api.dispose();
    await use(soubor);
  }, { scope: 'worker' }],

  // každý test z adminTest začne s uloženým stavem
  storageState: async ({ adminStav }, use) => {
    await use(adminStav);
  },
});

adminTest('admin vidí odkaz do administrace', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
});
```

Co dělají jednotlivé části:

- **`adminStav`** přihlásí admina jednou pro každý worker, který tyhle testy spouští, a předá
  cestu k souboru.
- **`playwright.request.newContext`** vytvoří samostatného API klienta. Fixture `request` tu
  použít nejde, patří jednomu testu.
- **`workerIndex`** dá každému workeru vlastní soubor, aby si je nepřepisovaly.
- **`outputDir`** je výstupní složka testů (`test-results`). Je v `.gitignore` a na začátku běhu
  se maže, jak popisuje [M8](#/lekce/m08-l01/odkud-se-prilohy-berou), takže tu starý stav nezůstane.
- **`storageState`** nahradí vestavěnou volbu. Obyčejný `test` v tomtéž souboru zůstane
  nepřihlášený.

:::kapota Proč se baseURL předává ručně
Volby z `use` doplňuje Playwright do nových kontextů sám, a to i do `newContext()` volaného
z testu. K tomu ale nejdřív potřebuje znát všechny volby, mezi nimi `storageState`. Naše
worker fixture stojí v řetězu před ním, protože `storageState` čeká na `adminStav`. Chystá se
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

### Ukázka v projektu

Soubor `kurzy/playwright/ukazky/advanced/auth-state.spec.ts` si spusť a projdi:

```powershell
npx playwright test ukazky/advanced/auth-state.spec.ts
```

Dobrý je blok, který se v `beforeEach` přihlašuje přes `page.request`. Zbytek čti kriticky:
`waitForTimeout(500)` (proč vadí, ukázala [M6](#/lekce/m06-l03/waitfortimeout-hard-wait)), adresa s `localhost:3000` natvrdo, lokátor
`.product-card` (křehké lokátory rozebrala [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy)) a první test, který stav uloží, ale žádný další ho
nenačte.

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

## Cvičení: hybridní košík a sdílené přihlášení

Ve `cviceni/m10/02-hybrid-kosik.spec.ts` jsou dvě části.

**Část A:** přes `page.request` se přihlas jako `tester` a vlož do košíku 2× Bug Mug a
1× plakát. V UI ověř počítadlo **3** a Celkem **896 Kč**. Dva druhy zboží a tři kusy nejsou
náhoda: kdyby e-shop počítal druhy místo kusů, pozná se to jen na takových datech.

**Část B:** doplň worker fixture, která přihlásí admina a uloží stav, a dva testy, které ho
použijí. Oba jen čtou, proto smí přihlášení sdílet.

Jak začít:

- Část A se skoro shoduje s ukázkou hybridního testu, liší se data a přibývá počítadlo.
- V části B chybí v kostře fixture jen přihlášení a uložení stavu.
- V každém testu nakonec smaž řádek `throw new Error(…)`.

Ověření v učebnici spustí soubor i s bugem, ve kterém počítadlo počítá druhy.

{{cviceni m10-c02}}

:::omyly
- **Košík ukáže výzvu k přihlášení a test hlásí `element(s) not found`.** Přihlášení selhalo
  a nikdo ho neověřil. Doplň `await expect(odpoved).toBeOK()`.
- **`Error reading storage state from …`** a `ENOENT`. Soubor neexistuje: fixture nebo setup
  ho neuložily, cesta má překlep, nebo běžíš s `--no-deps`.
- **`apiRequestContext.post: Invalid URL`** ve worker fixture, na které stojí `storageState`.
  Chybí `baseURL: workerInfo.project.use.baseURL`.
- **`Fixture { request } from beforeAll cannot be reused in a test.`** Klient z `beforeAll`
  se do testu nepřenáší. V hooku vytvoř vlastní přes `playwright.request.newContext()` a
  zavři ho v `afterAll`.
:::

:::shrnuti
- Hybridní test: předpoklady přes API, ověření v UI. Každý přípravný požadavek ověř
  `toBeOK()`.
- `page.request` a `context.request` sdílejí cookies se stránkou. Fixture `request` má vlastní.
- Po API přihlášení stránku otevři, nebo znovu načti.
- `storageState` jsou cookies a `localStorage` v JSON. Soubor patří do ignorované složky.
- Setup projekt s `dependencies` připraví stav před testy. Bez úpravy configu poslouží worker
  fixture s přepsanou fixture `storageState`.
- Sdílený stav znamená sdílenou session na serveru. Patří k testům, které jen čtou.
:::

:::zdroje
- [Playwright: Authentication](https://playwright.dev/docs/auth) – `storageState`, setup projekt,
  složka `playwright/.auth`, více rolí, účet pro každý worker (stav k prosinci 2026).
- [Playwright: API testing](https://playwright.dev/docs/api-testing) a
  [Page: request](https://playwright.dev/docs/api/class-page#page-request) – `page.request`,
  `context.request` a samostatný klient, sdílení cookies (stav k prosinci 2026).
- [Playwright: BrowserContext](https://playwright.dev/docs/api/class-browsercontext) – metoda
  `storageState` a co uložený stav obsahuje (stav k prosinci 2026).
- [Playwright: Projects](https://playwright.dev/docs/test-projects) – `dependencies`, pořadí
  běhu, `--no-deps` (stav k prosinci 2026).
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures) – worker fixtures a
  přepsání vestavěné fixture (stav k prosinci 2026).
:::
