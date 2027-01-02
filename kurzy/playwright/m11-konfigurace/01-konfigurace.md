---
id: m11-l01
nazev: playwright.config.ts do detailu
cas: 60
cil: |
  Po této lekci:
  - umíš vysvětlit každou volbu našeho `playwright.config.ts` a říct, co by se stalo jinak,
  - víš, v jakém pořadí se nastavení vrství a kam až dosáhne přepínač v terminálu,
  - zapneš Firefox a WebKit a spustíš jen vybraný projekt,
  - napíšeš test, který emuluje mobilní telefon a ověří skutečné změny rozložení e-shopu.
pojmy:
  - pojem: Projekt (v configu)
    anglicky: project
    vysvetleni: |
      Pojmenovaná sada nastavení v poli `projects` v `playwright.config.ts`, typicky pro
      prohlížeč nebo zařízení. Každý test se spustí jednou v každém projektu. Jeden projekt
      vybereš přepínačem `--project`.
  - pojem: Emulace zařízení
    anglicky: device emulation
    vysvetleni: |
      Nastavení prohlížeče na počítači tak, aby se choval jako určité zařízení: velikost
      viewportu, hustota pixelů, user agent, dotykové ovládání. Hotové profily jsou v objektu
      `devices`. Skutečný telefon to není.
  - pojem: Worker
    anglicky: worker
    vysvetleni: |
      Samostatný proces s vlastním prohlížečem, ve kterém Playwright spouští testy. Víc
      workerů znamená víc testů najednou. Počet určuje volba `workers` nebo přepínač
      `--workers`.
  - pojem: Retries
    anglicky: retries
    vysvetleni: |
      Kolikrát Playwright spustí selhaný test znovu. Test, který napoprvé selže a potom
      projde, report označí jako flaky. Retries takový test neopraví.
kviz:
  - otazka: |
      Na začátku souboru je `test.use({ ...devices['iPhone 13'] })`. Běh
      `npx playwright test --project=chromium` na počítači jen s Chromiem spadne s hláškou
      `Executable doesn't exist at …\webkit-2388\Playwright.exe`, v hlavičce výsledku přitom
      stojí `[chromium]`. Co se stalo?
    moznosti:
      - text: Profil iPhonu nese `defaultBrowserType` s hodnotou `webkit`, takže test chtěl WebKit.
        spravne: true
        proc: |
          Ano. Popis zařízení není jen velikost okna a `test.use` přebíjí projekt.
          `[chromium]` je název projektu, ne prohlížeče. Pomůže `Pixel 7`, nebo
          `npx playwright install webkit`.
      - text: Přepínač `--project=chromium` nastavení z `test.use` vyřadí, a test proto neví, který prohlížeč spustit.
        proc: |
          Ne. `--project` jen vybírá projekt. Nastavení ze souboru platí dál, a právě proto
          se prohlížeč změnil.
      - text: iPhone lze emulovat jen na macOS, na Windows pro něj Playwright žádný prohlížeč nemá.
        proc: |
          Ne. WebKit pro Windows existuje a dá se nainstalovat. Hláška říká jen to, že na
          disku chybí.
      - text: Název projektu ukazuje, že běželo Chromium, takže chyba vznikla při stahování profilu zařízení.
        proc: |
          Ne. Profily zařízení jsou součástí balíčku a nestahují se. Název projektu o použitém
          prohlížeči nic nezaručuje.
  - otazka: |
      Na CI běží testy s `retries: 2`. Test košíku první pokus selhal, druhý prošel a report
      ho vede jako flaky. Běh je zelený. Jak to vyhodnotíš?
    moznosti:
      - text: Je to v pořádku. Opakování slouží k tomu, aby test nakonec prošel, a to se stalo.
        proc: |
          Ne. Opakování jen zabránilo tomu, aby běh zčervenal. Důvod prvního selhání nikam
          nezmizel.
      - text: Retries je potřeba na CI vypnout, protože každé opakování schovává chybu v aplikaci.
        proc: |
          Ne. Selhání schované není, report ho ukazuje jako flaky. Bez opakování by jeden
          nestabilní test blokoval celý tým.
      - text: Je to nález k vyšetření. Příčina může být v testu i v aplikaci a zelený běh ji jen nezastavil.
        spravne: true
        proc: |
          Ano. Jak na flaky test, ukázala [M6](#/lekce/m06-l03/flaky-testy). Config kurzu navíc nechal
          trace z neúspěšného pokusu, takže je z čeho vyjít.
      - text: Flaky vzniklo tím, že na CI běží jen jeden worker a testy se v něm ovlivňují.
        proc: |
          Ne. Jeden worker souběh omezuje. A každý test dostává vlastní context
          (jak ukázala [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)).
  - otazka: |
      Config má `trace: 'retain-on-failure'`. V souboru je `test.use({ trace: 'off' })`. Test
      z tohoto souboru spadne při běhu s `--trace=on`, ale trace v `test-results` chybí. Proč?
    moznosti:
      - text: "`--trace=on` ukládá trace jen u testů, které při opakování nakonec prošly."
        proc: |
          Ne. `on` nahrává každý běh a záznam vždy ponechá. Na výsledku nezáleží.
      - text: Přepínač v terminálu má nižší prioritu než config, takže rozhodl `retain-on-failure`.
        proc: |
          Ne. Kdyby rozhodl config, trace by po selhání vznikl. Přepínač hodnotu z configu
          přepisuje.
      - text: Trace vzniká jen tehdy, když config zapne aspoň jedno opakování.
        proc: |
          Ne. To platí pro `on-first-retry`. Režimy `on` a `retain-on-failure` opakování
          nepotřebují.
      - text: Nastavení ze souboru je konkrétnější a přepínač v terminálu ho nepřebije.
        spravne: true
        proc: |
          Ano. Přepínač mění hodnotu z configu, ale `test.use` v souboru platí dál.
  - otazka: |
      Učebnice právě ověřuje cvičení s bugem `kosik-soucet`. Ve stejnou chvíli proklikáváš
      e-shop ve svém prohlížeči a košík počítá správně. Proč?
    moznosti:
      - text: Učebnice si na dobu ověření spouští druhou kopii e-shopu s upraveným kódem.
        proc: |
          Ne. Server je jeden, na portu 3000, a jeho kód se nemění.
      - text: Bug vyvolává hlavička `x-eshop-bug`, kterou posílá jen prohlížeč spuštěný testem.
        spravne: true
        proc: |
          Ano. Config z proměnné `ESHOP_BUG` udělá `extraHTTPHeaders`. Server se rozhoduje
          u každého požadavku zvlášť a tvůj prohlížeč hlavičku neposílá.
      - text: Server si bug pamatuje v session cookie prohlížeče, který ho jako první zapnul.
        proc: |
          Ne. Cookie slouží k přihlášení (to vysvětlila [M2](#/lekce/m02-l03/cookie-a-session)). Stav bug módu se z testu
          na serveru neukládá.
      - text: Proměnná prostředí platí jen pro testovací soubor, který ji při spuštění přečetl.
        proc: |
          Ne. Platí pro celý proces a jeho potomky. Rozhodující je, že tvůj prohlížeč ji
          vůbec nevidí.
  - otazka: |
      Kvůli jedné sadě přidá kolega `storageState` s přihlášeným testerem do `use` celého
      configu. Co je to za riziko?
    moznosti:
      - text: Žádné. Playwright stav použije jen v testech, které se jinak samy přihlašují.
        proc: |
          Ne. Playwright neodhaduje, který test přihlášení chce. Stav dostane každý context.
      - text: Stav se uplatní jen v prvním workeru, takže část testů bude náhodně odhlášená.
        proc: |
          Ne. Volba z `use` platí pro contexty ve všech workerech stejně.
      - text: Přihlášené budou i testy, které mají začínat odhlášené, a bez souboru se stavem spadnou všechny.
        spravne: true
        proc: |
          Ano. Proto patří `storageState` k projektu nebo souboru, který ho potřebuje, a
          soubor předem vytvoří setup projekt (ten představila [M10](#/lekce/m10-l04/setup-projekt-a-dependencies)).
      - text: Uloženou session by po prvním testu smazal Playwright, protože contexty jsou izolované.
        proc: |
          Ne. Izolace znamená, že každý test dostane vlastní context. Do každého se ale nahraje
          tentýž stav.
  - otazka: |
      Mobilní test otevře domovskou stránku a ověří, že jsou vidět všechny čtyři odkazy
      menu. Po zakomentování `test.use` s `Pixel 7` zůstane zelený. Co to znamená?
    moznosti:
      - text: E-shop má stejné rozložení na mobilu i na desktopu, takže emulace nic nemění.
        proc: |
          Ne. Menu se na úzkém okně přesouvá pod logo. Tenhle test se na to jen neptá.
      - text: Emulace se zapíná v configu, takže `test.use` v souboru nemá na test vliv.
        proc: |
          Ne. `test.use` nastavení souboru mění. Jiný test by rozdíl poznal.
      - text: Playwright si zařízení z posledního běhu pamatuje, takže test dál běžel jako mobil.
        proc: |
          Ne. Každý test dostává nový context podle aktuálního nastavení.
      - text: Test mobilní chování neověřuje, protože jeho očekávání platí i na desktopu.
        spravne: true
        proc: |
          Ano. Ověřit je potřeba to, co se liší, tady polohu menu vůči logu.
cviceni:
  - id: m11-c01
    nazev: E-shop na mobilu
    soubor: cviceni/m11/01-mobil.spec.ts
    reseni: reseni/m11/01-mobil.spec.ts
    bug: refaktor-css
---

{{grafika m11-l01-kresba | V konfiguraci Playwrightu si nastavíš, v jakém prohlížeči testy poběží, kolik jich poběží najednou a kolikrát se selhaný test zopakuje.}}

`playwright.config.ts` od začátku kurzu dělá práci za tebe: doplňuje adresu e-shopu, zapíná
bug mód a po selhání nechává trace. V téhle lekci ho projdeš volbu po volbě, přidáš další
prohlížeče a napíšeš test, který běží jako telefon.

:::proc
Test říká, co ověřit. Config říká, kde, v čem a za jakých podmínek: který server, který
prohlížeč, kolik testů najednou a co se uloží po selhání. Testy se díky tomu nemusí měnit,
když se mění prostředí. Bez znalosti configu se těžko vysvětluje, proč test lokálně prochází
a na CI ne (CI nastavíš v [M12](#/lekce/m12-l01/co-se-na-ci-chova-jinak)).

Schází se tu timeouty z [M6](#/lekce/m06-l03/hierarchie-timeoutu), izolace z [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili), trace
z [M8](#/lekce/m08-l02/volba-trace) a uložené přihlášení z [M10](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou). Na configu stojí i
[vizuální testy](#/lekce/m11-l02), protože vzhled závisí na prohlížeči a systému.
:::

:::tester Z manuálního testování už znáš
Config je popis testovacího prostředí a matice kompatibility, jaké patří do test plánu:
adresa prostředí, prohlížeče, zařízení, pravidla pro opakování. Pole `projects` odpovídá
řádkům matice a test case se provede pro každý řádek znovu. Rozdíl je v tom, že tohle čte
nástroj, a uplatní to pokaždé stejně.
:::

## Config je program a má vrstvy

`playwright.config.ts` je modul v TypeScriptu (moduly vysvětlila [M4](#/lekce/m04-l05/export-a-import)). Exportuje objekt a
`defineConfig` mu dává typ, takže editor napovídá a podtrhne překlep. Protože jde o kód, smí
počítat a číst proměnné prostředí. Vyhodnocuje se při každém spuštění, v hlavním procesu i
ve workerech.

Volby jsou dvojího druhu. Nahoře stojí volby test runneru (`timeout`, `retries`), pod `use`
nastavení prohlížeče a jeho contextu. Hodnoty z `use` jde upřesnit na dalších dvou místech a
platí ta nejkonkrétnější:

```mermaid
flowchart LR
  A["config: use"] --> B["projekt: projects[].use"]
  B --> C["soubor nebo describe: test.use()"]
```

Přepínače v terminálu (`--retries`, `--workers`, `--trace`) mění hodnoty z configu pro jeden
běh. To, co soubor nastaví přes `test.use`, ale nepřebijí: soubor s
`test.use({ trace: 'off' })` nevytvořil trace ani s `--trace=on` (vyzkoušeno ve verzi 1.65.2).

Některé volby v `describe` nastavit nejde, protože by vyžadovaly nový worker: `trace`,
`video`, `screenshot`, `browserName`, `defaultBrowserType`, `headless`, `channel`,
`launchOptions` a `connectOptions`. Patří na nejvyšší úroveň souboru nebo do configu, jinak
se soubor nenačte s chybou `Cannot use({ trace }) in a describe group`.

## Náš config volba po volbě

Otevři `playwright.config.ts` vedle lekce. Jdeme shora.

### Kde jsou testy

```ts
testDir: 'kurzy/playwright',
testIgnore: ['**/node_modules/**', ...(process.env.KURZ_RESENI ? [] : ['**/reseni/**'])],
```

- **`testDir`** je složka, kterou Playwright prohledává. Za test bere soubory s `.spec` nebo
  `.test` před příponou. Page object `LoginPage.ts` se proto jako test nespustí.
- **`testIgnore`** vyřadí balíčky a vzorová řešení. Tři tečky (*spread*) rozbalí obsah pole na
  místo, kde stojí: bez proměnné `KURZ_RESENI` tím přibude vzor `**/reseni/**`, s ní nic.
  Učebnice si proměnnou nastaví sama.

Argument za slovem `test` je filtr cesty, jak ukázala [M1](#/lekce/m01-l02/anatomie-prikazu).

### Čas

```ts
timeout: 30 * 1000,
expect: { timeout: 5000 },
```

Hierarchii limitů vyložila [M6](#/lekce/m06-l03/hierarchie-timeoutu). Obě čísla jsou výchozí hodnoty a v configu
stojí proto, aby byla vidět. Plošně je nezvyšuj: pomalá aplikace by se schovala a skutečná
chyba by se hlásila později. Výjimku dej jednomu testu (`test.slow()`) nebo jedné aserci
(`{ timeout: 10_000 }`).

### Souběh a chování na CI

```ts
fullyParallel: true,
forbidOnly: !!process.env.CI,
retries: process.env.CI ? 2 : 0,
workers: process.env.CI ? 1 : undefined,
```

**Worker** je samostatný proces s vlastním prohlížečem. `undefined` u `workers` znamená
výchozí počet, tedy polovinu logických jader procesoru. `fullyParallel` rozděluje mezi
workery i testy z jednoho souboru, proto musí být izolované, včetně dat na serveru
(to rozebrala [M7](#/lekce/m07-l02/pevna-a-jedinecna)).

**Retries** říkají, kolikrát pustit selhaný test znovu. Lokálně nula, protože chceš vidět
každé selhání hned. Na CI dvakrát: test, který projde až při opakování, dostane v reportu
označení *flaky* a běh neshodí. Není to oprava, je to nález k vyšetření.

`forbidOnly` na CI shodí běh, ve kterém zůstalo `test.only`. Zápis `!!` udělá z hodnoty
proměnné `true` nebo `false`. Co tyhle volby na CI změní v praxi, shrnuje
[M12](#/lekce/m12-l01/co-se-na-ci-chova-jinak).

### Výstup a reporty

```ts
reporter: [['list'], ['html', { open: 'never' }]],
```

Dva reportery najednou: `list` píše průběh do terminálu, `html` skládá report do
`playwright-report/` (HTML report popsala [M8](#/lekce/m08-l01/html-report)). `open: 'never'` brání tomu, aby se report po
selhání sám otevřel v prohlížeči. Otevřeš ho příkazem `npx playwright show-report`.

Do reportu jde přidat i vlastní obsah:

- **`test.step()`** pojmenuje úsek testu a report ho ukáže jako jeden krok, podobně jako krok
  test casu.
- **`testInfo.attach()`** přiloží k testu soubor nebo data, například snímek nebo odpověď API.
  Objekt `testInfo` je druhý parametr testovací funkce.

```ts
import { test, expect } from '@playwright/test';

test('detail produktu', async ({ page }, testInfo) => {
  await test.step('otevřít detail', async () => {
    await page.goto('/product.html?id=6');
    await expect(page.getByRole('heading', { name: 'Bug Mug', level: 1 })).toBeVisible();
  });

  await testInfo.attach('detail produktu', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
});
```

### Sdílené nastavení: `use`

```ts
use: {
  baseURL: 'http://localhost:3000',
  extraHTTPHeaders: bug ? { 'x-eshop-bug': bug } : undefined,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  trace: 'retain-on-failure',
},
```

- **`baseURL`** doplní relativní adresy v `page.goto`, `toHaveURL` i ve fixture `request`.
  Jiné prostředí znamená změnu jednoho řádku.
- **`screenshot`, `video`, `trace`** určují, co po testu zůstane. `retain-on-failure` nahrává
  každý běh a záznam ponechá jen u selhaného.
- **`extraHTTPHeaders`** přidá k požadavkům hlavičky. Na tom stojí bug mód.

S opakováním na CI ukazuje dokumentace Playwrightu často `trace: 'on-first-retry'`: nahrává
se jen první opakování, takže testy, které projdou napoprvé, nic nestojí
(trace probrala [M8](#/lekce/m08-l02/volba-trace)). Naše `'retain-on-failure'` nahrává všechno, ale má záznam i prvního
selhání a funguje i lokálně. Tam je opakování nula a `'on-first-retry'` by nevytvořil nic.

### Kam patří `storageState`

Uložené přihlášení z [M10](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou) je také volba `use`. V `use` celého configu by ho
dostal každý test, i ten, který má začínat odhlášený, a bez souboru na disku by testy padaly
na `Error reading storage state`. Dokumentace ho ukazuje u projektu, který závisí na
[setup projektu](#/lekce/m10-l04/setup-projekt-a-dependencies). Ten představila M10, tady je jeho zápis:

```ts
projects: [
  { name: 'setup', testMatch: /.*\.setup\.ts/ }, // jen soubory končící na .setup.ts
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/tester.json' },
    dependencies: ['setup'], // setup projekt soubor se stavem nejdřív vytvoří
  },
],
```

Samotné přihlášení je obyčejný test v souboru, který leží pod `testDir`:

```ts
// auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('přihlášení testera', async ({ request }) => {
  const odpoved = await request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  await expect(odpoved).toBeOK();
  await request.storageState({ path: 'playwright/.auth/tester.json' });
});
```

- Setup se spustí i tehdy, když pouštíš jediný soubor z projektu `chromium`. S volbou
  `--no-deps` se závislosti vynechají a testy vezmou soubor, který na disku zbyl. UI Mode setup ve výchozím stavu nespouští: povol
  ho ve filtru projektů a pusť ho, když přihlášení vyprší.
- Další role znamená další přípravný test a další soubor. V testech ji vybereš přes `test.use`.
- Stav z `use` dostane i fixture `request`, takže test, který čeká pro nepřihlášeného 401, by selhal.

Složku `playwright/.auth` nejdřív přidej do `.gitignore`, jak ukázala
[M10](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou). Společný config kurzu setup projekt nemá, protože by zasáhl i dřívější cvičení.

### Jazyk a časové pásmo

Volby `locale` a `timezoneId` nastaví prohlížeči jazyk a pásmo, v `use` nebo v souboru:

```ts
test.use({ locale: 'de-DE', timezoneId: 'Asia/Tokyo' });
```

V našem e-shopu se tím na obrazovce nic nezmění: text sedmi porovnaných stránek byl pro tři
různé kombinace stejný. Ceny formátuje kód s pevným `'cs-CZ'` a datum se nikde neukazuje.
Změní se to, co si stránka může přečíst: `navigator.language`, hlavička `Accept-Language`
(náš server ji ignoruje) a výchozí zápis dat a čísel. Projevilo by se to u aplikace, která
podle prohlížeče vybírá překlad nebo formát. Volby platí pro prohlížeč, ne pro Node.js, ve
kterém běží test.

### Bug mód pod kapotou

Na začátku configu je `const bug = process.env.ESHOP_BUG;`. S proměnnou se z ní stane
hlavička, bez ní zůstane `extraHTTPHeaders` prázdné.

```mermaid
sequenceDiagram
  participant T as Terminál
  participant C as Config
  participant B as Prohlížeč testu
  participant S as E-shop
  T->>C: ESHOP_BUG=kosik-soucet
  C->>B: hlavička x-eshop-bug
  B->>S: GET /api/cart s hlavičkou
  S-->>B: chybný součet
```

Prohlížeč hlavičku přidá ke každému požadavku, i k těm, které posílá JavaScript stránky.
Dostane ji i fixture `request`, takže bug mód funguje v API testech. Server se u každého
požadavku podívá, co přišlo (`activeBug` v `kurzy/playwright/eshop/bugs.js`), a bez hlavičky
použije globální přepínač z učebnice. Bug tedy patří požadavkům, ne serveru: učebnice může
ověřovat s chybou a ty zároveň proklikáváš zdravý e-shop.

### E-shop pro testy: `webServer`

```ts
webServer: {
  command: 'npm run eshop',
  url: 'http://localhost:3000',
  reuseExistingServer: !process.env.CI,
  timeout: 20 * 1000,
},
```

Playwright zkontroluje `url`. Když na ní nic neběží, spustí `command` a nejvýš `timeout`
čeká, až začne odpovídat. Lokálně použije e-shop, který už běží, takže jeho data v paměti se
mezi běhy hromadí. Na CI chce volný port a spustí vlastní, aby netestoval cizí nebo starou
verzi. Proto lokální pokus s nastaveným `CI` při běžícím e-shopu skončí hláškou
`http://localhost:3000 is already used`.

## Proměnné prostředí

Config čte `CI`, `ESHOP_BUG` a `KURZ_RESENI` přes `process.env`
(proměnné prostředí zavedla [M1](#/lekce/m01-l02/promenne-prostredi)). Stejně se v praxi předává adresa prostředí, třeba
`baseURL: process.env.BASE_URL ?? 'http://localhost:3000'` (náš config to nedělá). Hesla a API
klíče do repozitáře nepatří. Pokud je budeš mít v souboru `.env`: dokumentace ho do configu
načítá balíčkem `dotenv`, který v projektu není. Než soubor vytvoříš, přidej `.env` do
`.gitignore`, teď tam zapsaný není. Na CI se tajné údaje zadávají jako *secrets*
(nastavíš je v [M12](#/lekce/m12-l01/kde-najdes-vysledek)).

## Projekty a prohlížeče

```ts
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
],
```

**Projekt** je pojmenovaná sada nastavení. Každý test se spustí jednou v každém projektu a
výsledek má jeho název v hlavičce, například `[chromium]`. `devices['Desktop Chrome']` je
hotový objekt s viewportem 1280 × 720, user agentem a položkou `defaultBrowserType`, která
rozhoduje o spuštěném prohlížeči. Tři tečky jeho vlastnosti rozbalí do `use`. Projekt nemusí
znamenat prohlížeč, může to být i setup nebo prostředí.

Playwright umí Chromium, Firefox a WebKit, každý ve vlastním sestavení
(jak ukázala [M1](#/lekce/m01-l01/prohlizece-playwrightu)). Firefox a WebKit jsou v configu zakomentované: odkomentuj je a
nainstaluj příkazem `npx playwright install firefox webkit`.

- **WebKit není Safari.** Vychází z nejnovějších zdrojů WebKitu, ale značkové Safari
  Playwright ovládat neumí. Nejblíž je WebKit spuštěný na macOS.
- **Jeden projekt** vybereš přes `--project=webkit`, přepínač jde opakovat. Učebnice ověřuje
  cvičení vždy v `chromium`.
- **Cena:** tři prohlížeče znamenají trojnásobek běhů. Rozhoduj podle rizika, například na
  pull request jen Chromium a celou matici před releasem.

## Emulace zařízení

**Emulace** nastaví prohlížeč na počítači tak, aby se tvářil jako zařízení. Profil
`devices['Pixel 7']` mění tohle:

| Volba | Hodnota | Co ovlivní |
|---|---|---|
| `viewport` | 412 × 839 | která CSS pravidla podle šířky platí |
| `deviceScaleFactor` | 2.625 | hustotu pixelů, tedy ostrost a velikost snímků |
| `isMobile` | `true` | prohlížeč respektuje `meta viewport` |
| `hasTouch` | `true` | dotykové události, funguje `tap()` |
| `userAgent` | Android, Mobile Safari | weby podle něj mohou poslat jiný obsah, náš e-shop ne |
| `defaultBrowserType` | `chromium` | který prohlížeč se spustí |

Nedostaneš výkon skutečného telefonu, mobilní síť, klávesnici na displeji ani chyby
konkrétního mobilního prohlížeče. Emulace dobře pokryje rozložení a ovládání, zbytek patří na
skutečné zařízení.

### Past: iPhone znamená WebKit

`devices['iPhone 13']` má `defaultBrowserType: 'webkit'`, a když ho dáš do `test.use`, změní
prohlížeč **i v projektu `chromium`**. Volbu prohlížeče navíc nejde nastavit uvnitř
`test.describe`, protože vyžaduje nový worker:

```text
Cannot use({ defaultBrowserType }) in a describe group, because it forces a new worker.
```

Řešení jsou tři: `test.use` na nejvyšší úrovni souboru, samostatný projekt v configu, nebo
tuhle položku z profilu vyjmout:

```ts
// destrukturalizace: jedna vlastnost stranou, zbytek do pixel
const { defaultBrowserType, ...pixel } = devices['Pixel 7'];

test.describe('mobil', () => {
  test.use(pixel); // prohlížeč zůstane podle projektu
});
```

:::kapota Mobilní soubor a víc projektů
Soubor s `test.use({ ...devices['Pixel 7'] })` na nejvyšší úrovni poběží po zapnutí
`firefox` a `webkit` ve všech třech projektech, a pokaždé v Chromiu. Ve větší sadě je proto
přehlednější samostatný projekt pro mobilní soubory. `testIgnore` v projektu globální
seznam nedoplní, ale **nahradí**, takže v něm globální vzory zopakuj:

```ts
const ignorovane = ['**/node_modules/**', ...(process.env.KURZ_RESENI ? [] : ['**/reseni/**'])];
const mobilni = /mobil.*\.spec\.ts/;

export default defineConfig({
  testIgnore: ignorovane,
  // ostatní volby beze změny
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: [...ignorovane, mobilni] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: [...ignorovane, mobilni] },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: [...ignorovane, mobilni] },
    { name: 'mobil', use: { ...devices['Pixel 7'] }, testMatch: mobilni },
  ],
});
```

Se samotným `testIgnore: mobilni` by desktopové projekty spouštěly i vzorová řešení. `mobil`
vlastní `testIgnore` nemá, takže převezme globální. V configu kurzu tuhle úpravu
nenechávej: učebnice ověřuje v `chromium` a soubor cvičení m11-c01 by v něm nenašla.
:::

### Co se v e-shopu na mobilu mění

Test „na mobilu to funguje“ nemá očekávaný výsledek. Nejdřív zjisti, co se má stát. V
`kurzy/playwright/eshop/public/css/styles.css` jsou pravidla `@media (max-width: …)` pro
několik šířek: hlavička se láme od 900 px, detail produktu od 768 px. Změřeno na Desktop
Chrome a Pixel 7:

| Kde | Šířka 1280 | Šířka 412 |
|---|---|---|
| Hlavička na úvodní stránce | logo a menu v jednom řádku | menu až pod logem |
| Menu na úvodní stránce | 4 odkazy | stále 4 viditelné odkazy, žádný „hamburger“ |
| `/products.html` | 2 karty vedle sebe | 1 karta na řádek |
| Detail produktu | obrázek vlevo od informací | obrázek nad informacemi |
| Nadpis na úvodní stránce | 80 px | 44 px |

To je tvůj testovací základ. Test ověřuje, co je vidět a co je pod čím, ne hodnoty CSS.

Polohu prvku vrací `boundingBox()`: obdélník `{ x, y, width, height }` vůči viewportu, `y`
roste dolů. „B je pod A“ znamená `B.y >= A.y + A.height`. Když prvek není vidět, vrací
`null`. Není to web-first aserce, hodnotu přečte jednou (jak ukázala [M6](#/lekce/m06-l02/anti-pattern-precist-a-porovnat)), takže nejdřív
počkej:

```ts
const logo = page.getByRole('link', { name: 'Domovská stránka' });
await expect(logo).toBeVisible();       // počkat
const box = await logo.boundingBox();   // změřit
```

:::zkus Najdi responzivní chybu
1. V Chromu se přihlas (`tester` / `test123`) a dej do košíku zboží.
2. Otevři DevTools (`F12`), zapni panel zařízení (`Ctrl+Shift+M`) a zvol *Pixel 7*.
3. Prohlédni si košík a pokladnu (`/checkout.html`).

Co je špatně a jak by zněl bug report? A chytil by to některý test, který kontroluje jen
texty?

:::odpoved
Košík i pokladna mají i v úzkém okně dva sloupce a souhrn v nich drží pevnou šířku. Položky
košíku i pole pokladny se smrsknou na úzký pruh a stránka je širší než displej (pokladna
585 px při okně 412 px), takže se souhrn objednávky nevejde.

Aserce na text částky by prošla, protože prvek i text na stránce jsou. Chybu zachytí test
rozložení, vizuální test nebo explorace.
:::
:::

## Spuštění jen části sady

Filtr cesty, `--grep` a tagy ([M7 · tagy](#/lekce/m07-l01/tagy-sady-testu)), `--workers`
([M7 · izolace](#/lekce/m07-l02/zavisle-testy)) a `--repeat-each` ([M6](#/lekce/m06-l03/jak-je-rozpoznat-repeat-each)) už znáš. K nim
patří `--project` z této lekce. Když je rozbité celé prostředí, nemá smysl čekat na desítky
stejných selhání: volba `maxFailures` nebo přepínač `--max-failures=5` běh po daném počtu
ukončí.

Jak v týmu zacházet s testy vypnutými přes `test.skip` a `test.fixme`, aby nezapadly, je
otázka, na kterou odpovídá [M12 · Testy v týmu](#/lekce/m12-l02/flaky-testy-v-tymu).

## Cvičení

**Část A: test, ověřuje ho učebnice.** V `cviceni/m11/01-mobil.spec.ts` zapni pro celý soubor
emulaci Pixel 7, doplň čtyři testy a smaž v nich řádky s `throw`. Testy hlídají, že menu je vidět a leží pod logem, produkty jsou v jednom
sloupci, na detailu je obrázek nad názvem a menu jde ovládat klepnutím. První test je hotový
a hlídá, že soubor opravdu běží jako mobil. Učebnice spustí soubor i s bugem `refaktor-css`,
který přejmenuje CSS třídy, takže lokátory stav na rolích, textech a `data-testid`. Nakonec
`test.use` dočasně zakomentuj: všech pět testů má zčervenat.

{{cviceni m11-c01}}

**Část B: ruční, neověřuje se.** Ve svém `playwright.config.ts`:

1. Odkomentuj projekty `firefox` a `webkit` i s jejich závorkami.
2. Spusť `npx playwright install firefox webkit`.
3. Spusť `npx playwright test cviceni/m06 --list` a porovnej počet testů s dřívějškem.
4. Spusť `npx playwright test cviceni/m06`, potom jen
   `npx playwright test cviceni/m06 --project=webkit`.
5. Zapiš si počet testů, čas a selhání. Spadne-li něco jen v jednom prohlížeči, zjisti, jestli
   je chyba v testu, nebo v aplikaci (nástroje k tomu dala [M8](#/lekce/m08-l02/ktery-nastroj-kdy)).

Jestli projekty necháš zapnuté, je na tobě. Rozhodnutí si připrav zdůvodnit na checkpointu.

:::omyly
- **`Executable doesn't exist at …`**: projekt nebo profil chce prohlížeč, který není
  nainstalovaný. Často jde o profil iPhonu a chybějící WebKit.
- **`Cannot use({ defaultBrowserType }) in a describe group`**: celý profil zařízení je
  v `test.describe`.
- **`The page does not support tap. Use hasTouch context option…`**: `tap()` běží bez dotyku,
  typicky chybí `test.use` s mobilním profilem.
- **`boundingBox()` vrací `null`**: prvek v tu chvíli nebyl vidět. Před měřením dej web-first
  aserci.
- **Mobilní test projde i na desktopu**: ověřuje něco, co platí všude, například jen
  viditelnost.
- **Změna v configu se neprojeví**: hodnotu přebíjí projekt nebo `test.use` v souboru.
- **`http://localhost:3000 is already used`**: v terminálu zůstala nastavená proměnná `CI`
  a e-shop už běží.
:::

:::shrnuti
- Config je kód. Volby runneru stojí nahoře, nastavení prohlížeče pod `use`.
- Pořadí je config, projekt, `test.use`. Přepínač v terminálu mění hodnoty z configu, `test.use`
  nepřebije.
- Proměnná `CI` zapíná opakování, jeden worker, `forbidOnly` a vlastní server.
- Bug mód: `ESHOP_BUG`, `extraHTTPHeaders`, hlavička u každého požadavku testu.
- `storageState` dávej projektu nebo souboru, který ho potřebuje, ne celé sadě.
- Projekt je jeden řádek matice. Firefox a WebKit se musí nainstalovat.
- Emulace mění viewport, dotyk, user agent i prohlížeč. Skutečné zařízení nenahradí.
- Mobilní test ověřuje, co se liší od desktopu, a musí bez emulace zčervenat.
:::

:::zdroje
- [Test configuration](https://playwright.dev/docs/test-configuration), [TestConfig](https://playwright.dev/docs/api/class-testconfig), [Configuration (use)](https://playwright.dev/docs/test-use-options) a [Web server](https://playwright.dev/docs/test-webserver) – volby configu, jejich výchozí hodnoty, vrstvy a `webServer` (stav k prosinci 2026).
- [Projects](https://playwright.dev/docs/test-projects), [Emulation](https://playwright.dev/docs/emulation) a [Browsers](https://playwright.dev/docs/browsers) – projekty, profily zařízení, `locale`, `timezoneId`, WebKit (stav k prosinci 2026).
- [test.step](https://playwright.dev/docs/api/class-test#test-step), [testInfo.attach](https://playwright.dev/docs/api/class-testinfo#test-info-attach) a [boundingBox](https://playwright.dev/docs/api/class-locator#locator-bounding-box) – kroky a přílohy v reportu, měření prvku (stav k prosinci 2026).
- [Authentication](https://playwright.dev/docs/auth) a [soubory .env](https://playwright.dev/docs/test-parameterize#env-files) – `storageState` se setup projektem, načtení proměnných ze souboru (stav k prosinci 2026).
:::
