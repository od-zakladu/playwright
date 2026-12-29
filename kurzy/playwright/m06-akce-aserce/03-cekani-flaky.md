---
id: m06-l03
nazev: Čekání, timeouty a flaky testy
cas: 70
cil: |
  Po této lekci:
  - víš, na co Playwright čeká sám a na co ne,
  - znáš hierarchii timeoutů (test, aserce, akce, navigace), víš, kde se nastavují, a poznáš je podle hlášky,
  - umíš správně použít `waitForURL`, `waitForResponse` a `waitForLoadState` a víš, proč nepoužívat `waitForTimeout`,
  - znáš typické příčiny flaky testů, umíš je vyvolat přes `--repeat-each` a víš, proč retries nejsou oprava,
  - přepíšeš test s pevným čekáním tak, aby prošel na rychlém i pomalém serveru.
pojmy:
  - pojem: Auto-waiting
    vysvetleni: |
      Vestavěné čekání Playwrightu na stav: navigace čeká na událost `load`, akce na
      actionability prvku, web-first aserce opakuje kontrolu. Čekání skončí, jakmile stav
      nastane, nebo vyprší limit.
  - pojem: Timeout
    vysvetleni: |
      Nejdelší doba, po kterou Playwright na něco čeká, než to vzdá. V našem configu má test
      30 s a aserce 5 s. Akce a navigace vlastní limit nemají, ukončí je limit testu.
  - pojem: Hard wait
    anglicky: hard wait, pevné čekání
    vysvetleni: |
      Čekání na uplynutí času místo na stav, v Playwrightu `page.waitForTimeout(ms)`. Buď je
      moc krátké a test občas padá, nebo moc dlouhé a sada je zbytečně pomalá.
  - pojem: waitForResponse
    vysvetleni: |
      `page.waitForResponse(podmínka)` vrátí Promise, který se splní, až prohlížeč dostane
      odpovídající odpověď ze serveru. Zachytí jen odpovědi, které přijdou po jeho zavolání,
      proto se registruje před akcí.
kviz:
  - otazka: |
      Po kliknutí na „Exportovat“ test čeká asercí
      `await expect(page.getByText('Export hotový')).toBeVisible()`. Export na testovacím serveru
      trvá asi 8 sekund a aserce padá s `Timeout: 5000ms`. Limit testu je 30 s. Co upravit?
    moznosti:
      - text: Přidat do testu `test.slow()`, ať dostane trojnásobek času.
        proc: |
          `test.slow()` ztrojnásobí limit testu. Aserce má vlastní limit 5 s, ten zůstane a
          spadne stejně.
      - text: "Nastavit v configu `expect: { timeout: 30_000 }` pro celý projekt."
        proc: |
          Export by prošel, ale každá skutečná chyba v sadě by se hlásila mnohem později.
          Kvůli jedné pomalé operaci se pravidla pro všechny nemění.
      - text: Vložit před aserci `await page.waitForTimeout(8000)`, tak dlouho export trvá.
        proc: |
          Pauza čeká na čas, ne na stav. Když export skončí za 3 s, test stejně stojí 8 s, a
          když se protáhne přes 13 s, spadne i tak.
      - text: "Dát `{ timeout: 10_000 }` jen téhle aserci a připsat důvod."
        spravne: true
        proc: |
          Ano. Delší čekání dostane jen pomalá operace. Aserce skončí, jakmile se text
          objeví, a ostatní selhání se dál hlásí po 5 s.
  - otazka: |
      Test po přidání řazení obsahuje `selectOption`, potom aserci na první kartu a až za ní
      `await page.waitForResponse(...)` pro tentýž požadavek. Jak dopadne?
    moznosti:
      - text: Projde, protože Playwright si odpovědi ze sítě pamatuje od začátku testu a najde ji zpětně.
        proc: |
          Nepamatuje. `waitForResponse` poslouchá od chvíle, kdy ho zavoláš.
      - text: Skončí po 5 sekundách chybou aserce, protože odpověď ještě nedorazila.
        proc: |
          Aserce na kartu projde, protože odpověď dorazila a stránka ji vykreslila. Čeká se
          až na dalším řádku, a to není aserce.
      - text: Čeká na odpověď, která už byla, a skončí na limitu testu.
        spravne: true
        proc: |
          Ano. V našem běhu spadl s `page.waitForResponse: Test timeout of 30000ms exceeded.`
          Promise se ukládá před akcí a `await` patří až za ni.
      - text: Projde okamžitě, protože bez nové odpovědi nemá na co čekat a řádek se přeskočí.
        proc: |
          Čekání nic nepřeskakuje. Skončí jen odpovědí, nebo limitem.
  - otazka: |
      Test spadl s hláškou `Test timeout of 30000ms exceeded.` a pod ní
      `Error: locator.click: Test timeout of 30000ms exceeded.` Co z toho vyplývá?
    moznosti:
      - text: Klik se provedl, ale server na něj odpovídal 30 sekund, takže je aplikace příliš pomalá.
        proc: |
          Klik se neprovedl. Playwright 30 s čekal, až bude mít na co kliknout.
      - text: Selhala aserce po kliknutí, protože překročila limit pěti sekund.
        proc: |
          Hláška jmenuje `locator.click`. Aserce by hlásila `expect(…) failed` a `Timeout: 5000ms`.
      - text: Limit akce je v configu nastavený na 30 sekund a je potřeba ho prodloužit.
        proc: |
          Náš config limit akce nenastavuje. Delší čekání prvek, který chybí, nepřivolá.
      - text: Akce nemá vlastní limit, čekala na prvek, až ji ukončil limit testu.
        spravne: true
        proc: |
          Ano. Na co přesně čekala, řekne call log: `waiting for …` bez nalezeného prvku,
          `element is not enabled` nebo `intercepts pointer events`.
  - otazka: |
      Kolega spustil nový test s `--repeat-each=30`, pokaždé prošel. V celé sadě přesto občas
      spadne na `waitForResponse`. Jaký je nejlepší další krok?
    moznosti:
      - text: Nechat ho být, protože třicet zelených běhů stačí a chyba je v CI.
        proc: |
          Závod se projeví jen při určitém načasování. Samotný test běžel v jiných podmínkách
          než celá sada.
      - text: Opakovat celou složku s více workery a ověřit, kdy se začíná čekat.
        spravne: true
        proc: |
          Ano. Celý soubor nebo složka s více workery mění načasování. V našem pokusu prošel
          jeden test 30krát, mezi osmi souběžnými občas padal.
      - text: Přidat mu `test.slow()`, aby měl v sadě na odpověď serveru trojnásobek času.
        proc: |
          Když odpověď přišla dřív, než se začalo poslouchat, nepřijde ani za 90 sekund.
      - text: Zapnout v configu `retries`, ať se občasné selhání v sadě samo srovná.
        proc: |
          Selhání se jen schová a test dál závodí.
  - otazka: |
      Report z CI ukazuje `1 flaky`: test objednávky napoprvé spadl a na druhý pokus prošel.
      Co s tím?
    moznosti:
      - text: Nic, běh je zelený a od toho retries jsou.
        proc: |
          Běh skončil úspěšně, ale výsledek testu závisí na náhodě. Příčina zůstala.
      - text: Zjistit příčinu z trace prvního pokusu a opravit ji.
        spravne: true
        proc: |
          Ano. Retries jsou tady detektor. Příčina může být v testu i v aplikaci, a pak patří
          do bug reportu.
      - text: Zvýšit limit testu, aby napoprvé prošel a druhý pokus nebyl potřeba.
        proc: |
          Bez znalosti příčiny je to hádání. Trace prvního pokusu ukáže, na co se čekalo.
      - text: Test smazat, protože nestabilní test ubírá důvěru celé sadě a nic nehlídá.
        proc: |
          Důvěru ubírá, ale smazáním zmizí i kontrola. Když oprava nejde hned, patří do
          karantény se záznamem v ticketu (karanténu rozebere [M12](#/lekce/m12-l02/flaky-testy-v-tymu)).
  - otazka: |
      Po kliknutí na „Přihlásit se“ test udělá `await page.waitForLoadState()` a potom
      `expect(page.url()).toBe('http://localhost:3000/')`. Selže, protože adresa je stále
      `/login.html`. Proč?
    moznosti:
      - text: Čekalo se na stránku, která už načtená byla, takže čekání hned skončilo.
        spravne: true
        proc: |
          Ano. Přesměrování přijde až asi za sekundu. Obyčejné `expect` nad `page.url()` se
          neopakuje. Patří sem `await expect(page).toHaveURL('/')`.
      - text: Před `page.url()` chybí `await`, takže se do aserce dostala Promise místo adresy.
        proc: |
          `page.url()` vrací řetězec hned a `await` nepotřebuje (důvod vysvětlila [M4](#/lekce/m04-l04/kam-await-patri)).
      - text: "`waitForLoadState` čeká jen na HTML, a proto se nedočkal obrázků na domovské stránce."
        proc: |
          Výchozí stav je `load`, tedy i se zdroji. Týká se ale stránky, která je právě otevřená.
      - text: E-shop sám nepřesměruje, adresu změní až obnovení stránky.
        proc: |
          Přesměruje sám, v našem běhu asi za sekundu po kliknutí.
cviceni:
  - id: m06-c03
    nazev: Pomalý katalog bez pevného čekání
    soubor: cviceni/m06/03-pomale-produkty.spec.ts
    reseni: reseni/m06/03-pomale-produkty.spec.ts
    bug: pomale-produkty
---

{{grafika m06-l03-kresba | Flaky test připomíná hod mincí. I bez změny kódu jednou projde a jindy spadne.}}

Test desetkrát projde, pojedenácté spadne a nikdo nic nezměnil. Takovým testům se přestane
věřit a s nimi celé sadě. Nejčastěji za tím je čekání: test se podívá na stránku dřív, než je
hotová, nebo čeká na něco, co už proběhlo.

:::proc
Potřebné díly už znáš:

- e-shop si data stahuje JavaScriptem až po načtení stránky ([M2](#/lekce/m02-l03/jak-stranka-produktu-nacte-data)),
- akce a aserce vracejí Promise, na který se čeká ([M4](#/lekce/m04-l04/await-a-async)),
- akce čekají na actionability ([lekce 1](#/lekce/m06-l01/actionability-co-probehne-pred-akci)),
- web-first aserce opakují kontrolu ([lekce 2](#/lekce/m06-l02/jak-funguje-auto-retry)).

Tady se spojí v jeden obraz a přibudou timeouty, explicitní čekání a příčiny nestability. Na
ten navazuje izolace testů v [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili), Trace Viewer v [M8](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika) a
nastavení retries v [M11](#/lekce/m11-l01/soubeh-a-chovani-na-ci).
:::

:::tester
Chyby, které „nejdou zopakovat“, dobře znáš. Do bug reportu jde „reprodukovatelnost 3 z 10“ a
hledají se podmínky, za kterých se chyba ukáže. Flaky test si žádá stejný postup: opakovat, najít
podmínku, odstranit příčinu. A do test casu nepíšeš „počkej dvě sekundy“, ale „počkej, až se
zobrazí seznam produktů“.
:::

## Kde Playwright čeká sám

**Auto-waiting** je čekání zabudované do tří míst:

| Kde | Na co čeká | Jaký limit ho ukončí |
|---|---|---|
| `page.goto(url)` | událost `load`: stránka i její styly, skripty a obrázky | navigace |
| akce (`click`, `fill`) | právě jeden prvek, který projde [kontrolami](#/lekce/m06-l01/actionability-co-probehne-pred-akci) | akce |
| [web-first aserce](#/lekce/m06-l02/jak-funguje-auto-retry) | splněná podmínka | aserce |

Všude jde o opakované pokusy, takže čekání skončí krátce po tom, co stav nastane, ať je to za
5 milisekund, nebo za 4 sekundy.

Na data, která si stránka stáhne sama po načtení, navigace nečeká:

```mermaid
sequenceDiagram
  participant T as Test
  participant B as Prohlížeč
  participant S as E-shop
  T->>B: goto /products.html
  B->>S: stránka, styly a skripty
  S-->>B: odpovědi
  B-->>T: load, goto skončil
  Note over T: test pokračuje
  B->>S: GET /api/products
  S-->>B: 8 produktů
  Note over B: skript vykreslí karty
```

Po `goto` proto na stránce může být jen kolečko „Načítání produktů…“. Řádek
`await page.getByRole('article').count()` pak podle rychlosti serveru vrátí 0, nebo 8. Aserce
`await expect(page.getByRole('article')).toHaveCount(8)` počká na karty v obou případech.

## Hierarchie timeoutů

**Timeout** je nejdelší doba čekání. Playwright jich má několik a čtyři potřebuješ znát:

| Timeout | Kde v configu | Náš projekt | Co hlídá |
|---|---|---|---|
| test | `timeout` | 30 s | celý test včetně `beforeEach` a fixtures |
| aserce | `expect: { timeout }` | 5 s | jednu web-first aserci |
| akce | `use: { actionTimeout }` | 0, bez limitu | jednu akci |
| navigace | `use: { navigationTimeout }` | 0, bez limitu | `goto`, `waitForURL` |

30 a 5 sekund jsou výchozí hodnoty Playwrightu a náš `playwright.config.ts` je uvádí výslovně
(stav k prosinci 2026). Volba `webServer.timeout` (u nás 20 s) je něco jiného: tak dlouho se čeká na
spuštění e-shopu před testy.

„Bez limitu“ neznamená navždy. Akce i navigace běží uvnitř testu, takže je nejpozději ukončí jeho limit.
Proto v [M5](#/lekce/m05-l01/demonstrace-vyvojari-prejmenovali-css-tridy) klik s chybným lokátorem čekal o tolik déle než aserce. Limit akce
nebo navigace v configu nastavit jde, dokumentace to ale řadí mezi pokročilá nastavení: kdo ho
hledá kvůli flaky testům, hledá nejspíš na špatném místě.

### Hlášky: který limit vypršel

**Limit testu** u akce, která nenašla tlačítko „Objednat“:

```text
Test timeout of 30000ms exceeded.

Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Objednat' })
```

**Limit aserce**, když počítadlo na `/about.html` zůstane na nule:

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('counter')
Expected: "1"
Received: "0"
Timeout:  5000ms
```

**Limit akce nebo navigace**, nastavený v configu nebo přímo u volání:

```text
TimeoutError: locator.click: Timeout 2000ms exceeded.
TimeoutError: page.goto: Timeout 500ms exceeded.
```

Aserce má limit oddělený od testu, test ji ale přesto může ukončit dřív. S limitem testu 3 s
končí call log pětisekundové aserce řádkem `- Test timeout of 3000ms exceeded.`

### Kde se limit mění

```ts
// playwright.config.ts: pro celý projekt
export default defineConfig({
  timeout: 30_000,
  expect: { timeout: 5_000 },
});
```

```ts
// jen pro jedno místo
await expect(page.getByTestId('slow-data')).toContainText('Data', { timeout: 10_000 });
await page.getByTestId('delayed-btn').click({ timeout: 10_000 });

test('dlouhý scénář', async ({ page }) => {
  test.slow();                 // trojnásobek limitu testu
  // nebo přesná hodnota: test.setTimeout(60_000);
});
```

:::pozor Delší limit je poslední možnost
Nejdřív přečti hlášku a call log. Když lokátor nic nenajde nebo aplikace ukazuje jinou
hodnotu, delší čekání jen oddálí selhání. Když je operace opravdu pomalá, třeba generování
exportu, prodluž limit **u té jedné aserce** a napiš k ní proč. Globální prodloužení zpomalí
každé selhání v celé sadě.
:::

## Explicitní čekání

Většině testů stačí akce a web-first aserce. Explicitní čekání přichází na řadu, když záleží na
adrese nebo na samotné odpovědi serveru.

### waitForURL

```ts
await page.getByRole('button', { name: 'Přihlásit se' }).click();
await page.waitForURL('/');
```

E-shop po přihlášení ukáže hlášku a asi za sekundu přesměruje. `waitForURL` počká na adresu a
ve výchozím nastavení i na `load` nové stránky. Relativní cestu doplní z `baseURL`. Když chceš
přesměrování hlavně **ověřit**, napiš `await expect(page).toHaveURL('/')`, případně aserci na
pozdrav „Ahoj, Test Analytik!“.

### waitForResponse

**waitForResponse** čeká na odpověď serveru. Hodí se, když ověřuješ její status nebo data.

```ts
// 1. začni poslouchat: bez await, jen ulož Promise
const odpoved = page.waitForResponse((r) => r.url().includes('sort=price-asc'));
// 2. proveď akci, která požadavek pošle
await page.getByLabel('Řadit podle').selectOption('Cena: nejnižší');
// 3. teprve teď počkej
const r = await odpoved;
expect(r.status()).toBe(200);
```

Na pořadí záleží. Zachytí se jen odpovědi, které přijdou **po** zavolání. Když mezi
`selectOption` a `waitForResponse` stojí aserce na nově seřazenou kartu, odpověď už určitě
proběhla a test spadne:

```text
Test timeout of 30000ms exceeded.

Error: page.waitForResponse: Test timeout of 30000ms exceeded.
```

Page API pro `waitForResponse` uvádí výchozích 30 s. V test runneru ale tuhle výchozí hodnotu
nahradí `actionTimeout` z configu, který nastavuje totéž co `page.setDefaultTimeout()`. U nás je
0, tedy bez limitu, proto čekání ukončil až limit testu. Zrádnější je varianta, kde
`waitForResponse` stojí hned za akcí: většinou stihne začít včas, jen občas ne.

Totéž správně jde zapsat přes `Promise.all` z [M4](#/lekce/m04-l04/promise-all-na-vic-veci-najednou). Obě operace se spustí
najednou a čekání je zaregistrované dřív, než prohlížeč akci provede:

```ts
const [r] = await Promise.all([
  page.waitForResponse((r) => r.url().includes('sort=price-asc')),
  page.getByLabel('Řadit podle').selectOption('Cena: nejnižší'),
]);
```

Doručená odpověď ještě není překreslená stránka. Co vidí uživatel, ověř vždy web-first asercí.

### waitForLoadState

`page.waitForLoadState()` čeká, až **aktuální** dokument dosáhne stavu `load`. Když už ho
dosáhl, skončí okamžitě. Po kliknutí na „Přihlásit se“ proto v našem běhu doběhl za pár
milisekund a adresa byla pořád `/login.html`, protože přesměrování teprve mělo přijít.

Varianta `waitForLoadState('networkidle')` čeká na 500 ms bez síťového provozu a dokumentace ji
výslovně nedoporučuje. Ticho na síti neznamená, že stránka ukazuje, co potřebuješ. Počkej
asercí na konkrétní stav.

### waitForTimeout: hard wait

**Hard wait** čeká na čas:

```ts
await page.getByTestId('slow-load-btn').click();
await page.waitForTimeout(1000);   // záměrně špatně
expect(await page.getByTestId('slow-data').textContent()).toContain('Data načtena');
```

Data přijdou za 2 sekundy, takže test spadne s `Received string: ""`. S pauzou 3 sekundy
projde a pokaždé bude stát o sekundu déle, než musí, dokud se server jednou nezdrží víc.
Dokumentace říká, že testy čekající na čas jsou ze své podstaty nestabilní, a `waitForTimeout`
nechává jen pro ladění.

## Flaky testy

Flaky test střídá zelenou a červenou nad stejným kódem. Příčina je v něčem, co se mezi běhy
liší:

| Příčina | Příklad | Náprava |
|---|---|---|
| **časování** | `count()` hned po `goto`, `waitForResponse` po akci | web-first aserce, Promise před akcí |
| **data** | registrace pevného jména: poprvé projde, podruhé „Uživatelské jméno již existuje“ | unikátní data (naučí [M7](#/lekce/m07-l02/pevna-a-jedinecna)) |
| **pořadí testů** | test košíku počítá se zbožím od předchozího testu | každý test si stav připraví sám |
| **sdílený stav** | souběžné testy mění stejný účet nebo objednávky | oddělená data pro každý test |
| **animace** | klik na prvek, který se ještě hýbe | actionability čeká, až se prvek zastaví; ověřuj výsledek |
| **prchavý prvek** | hláška „Přihlášení úspěšné!“ po přesměrování zmizí | ověřuj trvalý výsledek |

Akce, která posílá požadavek, a hned za ní `goto` patří k časování také. Když jsme požadavek
na přidání do košíku uměle zpozdili a test hned odešel do košíku, zboží v něm nebylo. Proto se
v [cvičení s košíkem](#/lekce/m06-l02/cviceni-kosik-pocita-spravne) z lekce 2 čeká na počítadlo v hlavičce.

### Jak je rozpoznat: --repeat-each

```powershell
# každý test v souboru 5krát
npx playwright test cviceni/m06/03-pomale-produkty.spec.ts --repeat-each=5

# pomalý server přes bug mód
$env:ESHOP_BUG="pomale-produkty"; npx playwright test cviceni/m06/03-pomale-produkty.spec.ts
Remove-Item Env:ESHOP_BUG
```

Zelená série nic nezaručuje. Test s `waitForResponse` hned za akcí (s limitem 3 s, ať nestojí
půl minuty) u nás samotný prošel 30krát z 30. Osm jeho kopií v jednom souboru, pětkrát
opakovaných s 8 workery, padalo v sedmi spuštěních nulakrát až čtyřikrát ze 40. Čísla jsou
z jednoho počítače. Ve vlastní sadě proto opakuj i celou složku, ne jen jeden test, a víckrát.

U selhání otevři trace. Náš config ho ukládá při neúspěchu (`trace: 'retain-on-failure'`) a čte
se v [M8](#/lekce/m08-l02/volba-trace).

### Proč retries nejsou řešení

**Retries** spustí spadlý test znovu. Náš config je zapíná jen na CI (2 pokusy navíc), lokálně
jsou vypnuté a zkusíš je přepínačem `--retries=2`. Stejný závod pak v souhrnu vypadá takhle:

```text
  3 flaky
  37 passed (10.8s)
```

Playwright za *flaky* označí test, který napoprvé spadl a při opakování prošel. Jako informace
je to cenné, jako oprava k ničemu:

- závod v testu zůstal a příště může prohrát i všechny pokusy,
- sada je pomalejší,
- nestabilní nemusí být test, ale aplikace. Uživatel na stejný závod narazí také.

Přepínač `--fail-on-flaky-tests` takový běh označí jako neúspěšný. Flaky test oprav. Když to
hned nejde, patří do karantény s ticketem (tu rozebere [M12](#/lekce/m12-l02/flaky-testy-v-tymu)).

## Dynamické prvky na /about.html

Sekce „Dynamické prvky“ na stránce [O nás](http://localhost:3000/about.html) se dá projít celá
bez jediné pauzy:

```ts
test('dynamické prvky bez pevného čekání', async ({ page }) => {
  await page.goto('/about.html');

  // odpověď za 2 s, aserce počká
  await page.getByTestId('slow-load-btn').click();
  await expect(page.getByTestId('slow-data')).toContainText('Data načtena po 2000ms');

  // tlačítko se povolí asi po 3 s, akce počká
  await page.getByRole('button', { name: 'Nyní aktivní!' }).click();
  await expect(page.getByText('Tlačítko bylo kliknuto!')).toBeVisible();

  await page.getByRole('button', { name: 'Zobrazit' }).click();
  await expect(page.getByTestId('toggle-content')).toBeVisible();
  await page.getByRole('button', { name: 'Skrýt' }).click();
  await expect(page.getByTestId('toggle-content')).toBeHidden();
});
```

U pomalých dat používáme `data-testid`, protože tlačítko během načítání změní nápis na
„Načítání...“.

Jedno čekání ale Playwright neudělá: nepozná, jestli skript už tlačítku přidal obsluhu
kliknutí. Stránka O nás ji přidává až po dvou dotazech na server. Na lokálním serveru to klik
hned po `goto` stíhá. Když ale odpověď `/api/me` o sekundu zdržíme (`page.route`, probírá ho
[M10](#/lekce/m10-l03/page-route-kdo-na-pozadavek-odpovi)), klik na „+“ se provede bez chyby a počítadlo zůstane na 0. Dokumentace
tomu říká špatná *hydratace* a opravu vidí v aplikaci: prvky mají být zakázané, dokud
nefungují. Tady tedy flaky výsledek ukazuje na slabinu stránky, kterou stojí za to nahlásit.

:::zkus Vyrob si flaky test
Ulož do `cviceni/m06/pokus.spec.ts` a spusť `npx playwright test cviceni/m06/pokus.spec.ts --repeat-each=5`:

```ts
import { test, expect } from '@playwright/test';

for (let i = 1; i <= 8; i++) {
  test(`pozdní čekání ${i}`, async ({ page }) => {
    await page.goto('/products.html');
    await expect(page.getByRole('article')).toHaveCount(8);
    await page.getByLabel('Řadit podle').selectOption('Cena: nejnižší');
    await page.waitForResponse((r) => r.url().includes('sort=price-asc'), { timeout: 3000 });
  });
}
```

Spusť to několikrát, potom ještě s `--workers=1`. Čím se běhy liší?

Potom závod vynuť: mezi `selectOption` a `waitForResponse` vlož aserci na první seřazenou kartu,
spusť soubor bez dalších přepínačů a vysvětli výsledek. Nakonec test oprav a soubor smaž.

```ts
    await page.getByLabel('Řadit podle').selectOption('Cena: nejnižší');
    await expect(page.getByRole('article').getByRole('heading').first())
      .toHaveText('Selenium vs Playwright Poster');   // vložená aserce
    await page.waitForResponse((r) => r.url().includes('sort=price-asc'), { timeout: 3000 });
```

:::odpoved
Bez vložené aserce může část testů spadnout s
`TimeoutError: page.waitForResponse: Timeout 3000ms exceeded while waiting for event "response"`.
U nás to bylo 0 až 4 ze 40, na jiném stroji nemusí spadnout žádný. S jedním workerem je menší
zátěž a u nás neselhal ani jeden z 80 běhů. Chyba v kódu přitom zůstává, zelený běh ji
nevyvrací.

S vloženou asercí spadne všech osm testů. Aserce projde, až když je odpověď doručená a
vykreslená, takže `waitForResponse` začne poslouchat pozdě. Oprava: Promise z
`waitForResponse` ulož před `selectOption` a `await` napiš až za něj.
:::
:::

## Cvičení: pomalý katalog bez pevného čekání

V `cviceni/m06/03-pomale-produkty.spec.ts` jsou dva testy katalogu od kolegy. Používají
`waitForTimeout(1000)` a potom stav stránky jednou přečtou. Na zdravém e-shopu projdou, s bugem
`pomale-produkty` (odpověď za 2,5 s) spadnou oba. Přepiš je tak, aby prošly v obou případech.

Jak začít:

- Nejdřív kostru spusť zdravě a s bugem a porovnej `Expected` a `Received`.
- Každé jednorázové čtení nahraď web-first asercí nad lokátorem. `toHaveText` umí i pole textů.
- `waitForTimeout` smaž bez náhrady, aserce čeká sama.
- Limit neprodlužuj, 2,5 s se do 5 s vejde.
- Ověř v učebnici. Tentokrát bug nemá test shodit: změna je jen v rychlosti, takže správný test
  zůstane zelený.

{{cviceni m06-c03}}

:::omyly
- **Delší pauza nebo delší limit jako oprava.** Závod zůstane, sada zpomalí.
- **`await page.waitForResponse(…)` až po akci.** Rychlá odpověď proběhne dřív, než se začne
  poslouchat.
- **`waitForLoadState` po kliknutí jako čekání na přesměrování.** Stará stránka už načtená je.
- **Test vyzkoušený jen samostatně.** Některé závody se ukážou až v celé sadě.
- **„Prošlo na druhý pokus, hotovo.“** Flaky výsledek je nález, ne úspěch.
- **`Test timeout` u akce čtený jako pomalý server.** Akce nejspíš neměla s čím pracovat.
  Rozhodne call log.
:::

:::kapota locator.waitFor() a waitForSelector()
`await lokátor.waitFor({ state: 'visible' })` počká, až bude prvek ve stavu `visible`, `hidden`,
`attached` nebo `detached`, a nic neověří. Hodí se třeba v pomocné funkci, která pak z prvku
čte. V testu bývá lepší aserce: čeká stejně a při selhání řekne, co čekala.
`page.waitForSelector()` je starší obdoba se selektorem místo lokátoru. Uvidíš ji
v `ukazky/basic/04-cekani.spec.ts`.
:::

:::shrnuti
- Playwright čeká sám na `load`, na actionability a na podmínku web-first aserce. Na data
  stažená skriptem čekej asercí.
- Test má 30 s, aserce 5 s. Akce a navigace vlastní limit nemají. Hláška říká, co vypršelo,
  call log na co se čekalo.
- Limit prodlužuj jen u konkrétní pomalé operace.
- `waitForResponse` se registruje před akcí. `waitForURL` čeká na adresu, `waitForLoadState`
  jen na aktuální dokument.
- `waitForTimeout` do testů nepatří.
- Flaky testy hledej opakováním, zátěží a pomalým serverem. Retries je jen odhalí, neopraví.
:::

:::zdroje
- Playwright: [Timeouts](https://playwright.dev/docs/test-timeouts),
  [Retries](https://playwright.dev/docs/test-retries) a
  [Command line](https://playwright.dev/docs/test-cli): limity testu, aserce, akce a navigace,
  kategorie flaky, `--repeat-each` a `--fail-on-flaky-tests` (stav k prosinci 2026).
- Playwright: [Page API](https://playwright.dev/docs/api/class-page),
  [Navigations](https://playwright.dev/docs/navigations) a
  [Auto-waiting](https://playwright.dev/docs/actionability): `waitForURL`, `waitForResponse` a
  jeho výchozí limit, `setDefaultTimeout`, `waitForLoadState`, `waitForTimeout`, událost
  `load` a hydratace (stav k prosinci 2026).
- Playwright: [TestOptions](https://playwright.dev/docs/api/class-testoptions),
  [TestConfig](https://playwright.dev/docs/api/class-testconfig) a
  [Test](https://playwright.dev/docs/api/class-test): `actionTimeout`, `trace`, `webServer`,
  `test.slow` a `test.setTimeout` (stav k prosinci 2026).
- Playwright: [Best Practices](https://playwright.dev/docs/best-practices): izolace testů a
  web-first aserce (stav k prosinci 2026).
:::
