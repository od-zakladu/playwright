---
id: m10-l03
nazev: Mockování a odposlech sítě
cas: 70
cil: |
  Po této lekci:
  - zachytíš požadavek stránky přes `page.route` a odpovíš místo serveru, upravíš skutečnou odpověď nebo požadavek přerušíš,
  - napíšeš vzor adresy, který zachytí přesně to, co chceš,
  - ověříš chování UI při prázdném katalogu, chybě serveru a výpadku sítě,
  - přes `waitForResponse` ověříš, že stránka poslala na API správné parametry,
  - poznáš, kdy mock pomáhá a kdy test ověřuje jen sám sebe.
pojmy:
  - pojem: Mock
    vysvetleni: |
      Náhrada skutečné odpovědi nebo služby, kterou si test připraví sám. V této lekci je to
      odpověď API vrácená prohlížeči místo odpovědi serveru.
  - pojem: Route / interceptování
    anglicky: route / request interception
    vysvetleni: |
      Zachycení požadavku stránky dřív, než odejde po síti. `page.route(vzor, handler)`
      zaregistruje funkci, která o každém zachyceném požadavku rozhodne.
  - pojem: fulfill
    vysvetleni: |
      `route.fulfill()` odpoví na zachycený požadavek místo serveru. Zadáš status, hlavičky
      a tělo, nebo objekt v `json`.
kviz:
  - otazka: |
      Test nejdřív otevře stránku a potom podvrhne seznam. Co se stane?
      ```ts
      await page.goto('/products.html');
      await page.route('**/api/products*', (route) =>
        route.fulfill({ json: { success: true, products: [], total: 0 } }));
      await expect(page.getByRole('heading', { name: 'Žádné produkty nenalezeny' })).toBeVisible();
      ```
    moznosti:
      - text: Selže, protože si stránka vyžádala seznam během `goto`, před registrací.
        spravne: true
        proc: |
          Ano. Route platí pro požadavky odeslané po registraci, takže na stránce je 8
          skutečných produktů.
      - text: Projde, protože aserce čeká a route mezitím zachytí požadavek na seznam.
        proc: |
          Aserce opakuje jen kontrolu stránky. Nový požadavek tím nevznikne.
      - text: Skončí chybou na řádku s route, protože na načtenou stránku ji přidat nejde.
        proc: |
          Registrovat ji můžeš kdykoli. Uplatní se ale až na další požadavky, třeba po
          změně filtru.
  - otazka: |
      Route `page.route('**/api/products', …)` nezachytí na stránce Produkty žádný požadavek,
      i když je zaregistrovaná před `goto`. Proč?
    moznosti:
      - text: Stránka volá `/api/products?`, a vzor bez hvězdičky na konci tomu neodpovídá.
        spravne: true
        proc: |
          Ano. Glob musí odpovídat celé adrese a otazník na konci k ní patří, i když za ním
          žádný parametr není.
      - text: Vzor `**` nepokryje protokol a doménu, takže je potřeba napsat celou adresu serveru.
        proc: |
          `**` znamená cokoli včetně lomítek, takže `http://localhost:3000` pokryje.
      - text: Route bez upřesnění metody zachytává jen POST, a seznam se stahuje přes GET.
        proc: |
          Route zachytí každou metodu. Metodu si v handleru přečteš přes
          `route.request().method()`.
  - otazka: |
      Mock vrací status 500 a `{ success: false, message: 'Chyba serveru' }`. Test čeká na
      text „Nepodařilo se načíst produkty.“ a selže, stránka stále ukazuje „Načítání
      produktů...“. Co s tím?
    moznosti:
      - text: Přepsat mock na textové tělo, protože skutečný server by takovou odpověď neposlal.
        proc: |
          Tím nález jen obejdeš. Tvar `success: false` backend e-shopu pro chyby používá.
      - text: Upravit aserci, aby čekala na „Načítání produktů...“, protože tak se stránka chová.
        proc: |
          Test by pak chybu vydával za správné chování a po opravě by zčervenal.
      - text: Nahlásit chybu stránky a test nechat popisovat, co má uživatel vidět.
        spravne: true
        proc: |
          Ano. Stránka větev `success: false` neošetřuje. Do opravy lze test označit
          `test.fail()` s odkazem na chybu.
  - otazka: |
      Test na dotaz s parametrem `search` podvrhne dva produkty, napíše do pole Hledat
      „playwright“ a ověří, že karty jsou právě dvě. Hledání na serveru přestane ignorovat
      velikost písmen. Jak test dopadne?
    moznosti:
      - text: Zčervená, protože stránka pošle hledaný text na server a ten nic nenajde.
        proc: |
          Požadavek na server vůbec nedorazí, odpovídá na něj route.
      - text: Zůstane zelený, protože odpověď určuje mock, ne hledání na serveru.
        spravne: true
        proc: |
          Ano. Test ověřil, že stránka umí vykreslit podvržené produkty. O hledání na serveru neříká nic.
      - text: Zčervená na `route.fulfill`, protože Playwright porovná mock se skutečným API.
        proc: |
          Playwright nic neporovnává. Shodu mocku se skutečností musí hlídat jiný test, typicky
          API test.
  - otazka: |
      Test po výběru kategorie „Oblečení“ uložil odpověď přes `waitForResponse`, čekání začalo
      včas. Řádek `expect(odpoved.url()).toContain('category=oblečení')` přesto na zdravém
      e-shopu selže. Co s tím?
    moznosti:
      - text: Přečíst parametr přes `new URL(odpoved.url()).searchParams` a porovnat hodnotu.
        spravne: true
        proc: |
          Ano. `searchParams.get('category')` vrátí hodnotu dekódovanou, tedy `oblečení`.
          Kódování diakritiky v adrese ukázalo [M2](#/lekce/m02-l03/cviceni-prihlaseni-a-kosik-v-panelu-network).
      - text: Nahlásit chybu, stránka posílá na server jinou kategorii, než jakou uživatel vybral.
        proc: |
          Stránka posílá správnou kategorii. V adrese je jen zakódovaná jako
          `oble%C4%8Den%C3%AD`, takže hledaný text v ní doslova není.
      - text: Přečíst parametr z těla požadavku přes `odpoved.request().postDataJSON()`.
        proc: |
          Seznam se stahuje přes GET bez těla, takže `postDataJSON()` vrátí `null`. Kategorie
          je v adrese.
      - text: Místo adresy odpovědi porovnat `page.url()`, kam stránka vybranou kategorii propíše.
        proc: |
          Výběr v poli Kategorie adresu stránky nemění. Parametr má jen požadavek na
          `/api/products`.
  - otazka: |
      Které situace se hodí ověřit s mockem? (vyber všechny)
    vice: true
    moznosti:
      - text: Co uživatel uvidí, když server odpoví chybou nebo vypadne síť.
        spravne: true
        proc: |
          Ano. Na sdíleném prostředí takový stav na povel nevyrobíš.
      - text: Jestli stránka zvládne prázdný katalog a extrémně dlouhé názvy.
        spravne: true
        proc: |
          Ano. Jinak by se kvůli tomu musela měnit data všem.
      - text: Jak se chová objednávka, když platební služba třetí strany platbu odmítne.
        spravne: true
        proc: |
          Ano. Cizí službu neovládáš, takže její odpověď v testu nahradíš.
      - text: Jestli filtr kategorie na serveru vrací jen produkty z té kategorie a žádné cizí.
        proc: |
          Ne. Mock by nahradil právě tu část, kterou máš ověřit. Patří sem API test nebo test
          proti skutečnému serveru.
cviceni:
  - id: m10-c03
    nazev: Mockování a odposlech seznamu produktů
    soubor: cviceni/m10/03-mock-produkty.spec.ts
    reseni: reseni/m10/03-mock-produkty.spec.ts
    bug: razeni-ceny
---

{{grafika m10-l03-kresba | Za výlohou je jen trám. Když stránce místo serveru odpovíš ty, ověříš, jak na odpověď zareaguje, ale nezjistíš, co by vrátil server.}}

Co uvidí uživatel e-shopu, když je katalog prázdný, server spadne nebo vypadne síť? Na
testovacím prostředí tyhle stavy na povel nevyrobíš, a když ano, rozbiješ ho i ostatním. V téhle
lekci je vyrobíš jen pro prohlížeč svého testu.

:::proc
V [API testech](#/lekce/m10-l01) posílal požadavky test a v
[hybridních testech](#/lekce/m10-l02/hybridni-test) jimi připravoval stav. Teď jde o požadavky, které posílá
**stránka**: `products.html` si seznam stahuje z `/api/products`, jak je vidět v panelu Network
z [M2](#/lekce/m02-l03/panel-network).

Playwright se umí postavit mezi stránku a server. Požadavek pak může zodpovědět sám, změnit,
přerušit, nebo jen sledovat. Tím otevřeš stavy, ke kterým se přes UI ani API nedostaneš. Zároveň
tím část systému z testu vyřadíš, a proto je stejně důležité vědět, co takový test neověřuje.
:::

:::tester
Kdo zná Charles nebo Fiddler, tohle zná také: požadavek aplikace se zachytí a vrátí se jí
upravená odpověď, třeba chyba nebo prázdný seznam. Stejnou myšlenku má náhražka platební brány
v testovacím prostředí. Rozdíl je v tom, že tady je náhražka napsaná přímo v testu, platí jen
pro něj a při každém běhu je stejná.
:::

## `page.route`: kdo na požadavek odpoví

```ts
await page.route('**/api/products*', async (route) => {
  await route.fulfill({ json: { success: true, products: [], total: 0 } });
});
await page.goto('/products.html');
```

`page.route` dostane vzor adresy a funkci, takzvaný handler. Když stránka posílá požadavek,
jehož adresa vzoru odpovídá, Playwright ho **zadrží** a handleru předá objekt `route`. Ten má
rozhodnout o dalším osudu požadavku:

| Volání | Co se stane | Dorazí na server? |
|---|---|---|
| `route.fulfill()` | stránka dostane tvoji odpověď | ne |
| `route.fetch()` a `route.fulfill()` | skutečnou odpověď stáhneš, upravíš a předáš stránce | ano |
| `route.abort()` | požadavek selže jako při síťové chybě | ne |
| `route.continue()` | požadavek pokračuje, volitelně se změněnými hlavičkami nebo tělem | ano |

```mermaid
sequenceDiagram
  participant S as Stránka
  participant R as Handler
  participant E as E-shop
  S->>R: GET /api/products
  alt fulfill
    R-->>S: podvržená odpověď
  else fetch a fulfill
    R->>E: skutečný požadavek
    E-->>R: skutečná odpověď
    R-->>S: upravená odpověď
  else abort
    R-->>S: síťová chyba
  end
```

Z toho plynou dvě pravidla:

1. **Route zaregistruj před akcí, která požadavek vyvolá.** Seznam se stahuje hned při
   načtení, takže route patří před `page.goto`. Zaregistrovaná až potom zachytí jen další
   požadavky a na stránce mezitím je 8 skutečných produktů.
2. **Handler musí rozhodnout.** Když nezavolá `fulfill`, `continue` ani `abort`, požadavek
   zůstane viset a stránka ukazuje „Načítání produktů...“. Aserce pak ohlásí jen
   `Expected: 8, Received: 0`.

Route zachytává požadavky **stránky**. Volání přes `page.request` a fixture `request` jdou mimo
ni: i se zaregistrovaným prázdným katalogem vrátí obě `total: 8`. Platí jen v testu, který ji
zaregistroval, protože další test dostane [novou stránku](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili), jak ukázala M7.

### Vzory adres

Adresu popíšeš textem se zástupnými znaky (*glob*), regulárním výrazem nebo funkcí:

| Vzor | Co na e-shopu zachytí |
|---|---|
| `'**/api/products*'` | seznam s parametry i bez, detail `/api/products/1` ne |
| `'**/api/products'` | nic ze seznamu, stránka volá `/api/products?` |
| `'**/api/products/*'` | jen detail produktu |
| `(url) => url.pathname === '/api/products'` | seznam, porovnává se jen cesta |

V globu `*` zastupuje libovolné znaky **kromě** lomítka a `**` včetně lomítek. Otazník znamená
jen sám otazník. Vzor musí odpovídat celé adrese, ne její části. Relativní zápis
`'/api/products*'` funguje také, Playwright ho doplní z `baseURL`.

## `fulfill`: podvržená odpověď

```ts
// objekt: převede se na JSON a nastaví se Content-Type, status je 200
await route.fulfill({ json: { success: true, products: [], total: 0 } });

// cokoli jiného: status, typ obsahu a tělo jako text
await route.fulfill({ status: 500, contentType: 'text/plain', body: 'Internal Server Error' });
```

### Co stránka Produkty doopravdy udělá

Očekávaný výsledek neodhaduj. Buď ho dává specifikace, nebo si přečti, jak je stránka napsaná.
Funkce `loadProducts` v `kurzy/playwright/eshop/public/products.html` vypadá zjednodušeně takhle:

```js
try {
  const response = await fetch('/api/products?' + params.toString());
  const data = await response.json();   // tělo, které není JSON, vyhodí výjimku
  if (data.success) {
    // vykreslí počet a karty, u prázdného pole hlášku
  }
  // pro success: false tu nic není
} catch (error) {
  grid.innerHTML = '<p class="error">Nepodařilo se načíst produkty.</p>';
}
```

Čtyři podvržené odpovědi dopadnou takhle:

| Co route udělá | Co uživatel uvidí |
|---|---|
| prázdný seznam, `total: 0` | „Žádné produkty nenalezeny“, „Zkuste změnit filtry nebo vyhledávání“ a „0 produktů“ |
| status 500 s textovým tělem | „Nepodařilo se načíst produkty.“ |
| `abort()` | „Nepodařilo se načíst produkty.“ |
| status 500 s JSON `{ success: false, message }` | **věčné „Načítání produktů...“** a „0 produktů“ |

Poslední řádek je **nález**. E-shop v tomhle tvaru chyby posílá, třeba u neexistujícího
produktu. Skutečný seznam chybu běžně nevrací, takže by si toho při klikání nikdo nevšiml.
Stránka větev `success: false` neošetřuje a uživatel vidí načítání, které neskončí.

:::tip Test, který našel chybu
Test má popisovat chování, které **má** být, ne to rozbité. Dokud oprava není hotová, označ ho:

```ts
test('chyba serveru ve formátu API zobrazí hlášku', async ({ page }) => {
  test.fail(true, 'products.html neošetřuje success: false');
  await page.route('**/api/products*', (route) =>
    route.fulfill({ status: 500, json: { success: false, message: 'Chyba serveru' } }));
  await page.goto('/products.html');
  await expect(page.getByText('Nepodařilo se načíst produkty.')).toBeVisible();
});
```

`test.fail()` říká „tenhle test má selhat“. Dokud selhává, běh je v pořádku. Po opravě začne
procházet a Playwright ho ohlásí jako `Expected to fail, but passed.`, takže anotaci smažeš.
Pozor, spokojený je i tehdy, když test spadne na překlepu v textu aserce. Správnost testu si
proto nejdřív ověř bez anotace.
:::

Stejně vyrobíš i stav načítání. Handler, který odpověď chvíli podrží, ti dá čas ověřit
„Načítání produktů...“, které na rychlém serveru jen problikne.

## `route.fetch`: úprava skutečné odpovědi

Když potřebuješ změnit jedno pole, nevymýšlej celou odpověď:

```ts
await page.route('**/api/products*', async (route) => {
  const odpoved = await route.fetch();   // požadavek na server, stránka zatím čeká
  const data = await odpoved.json();
  data.products = data.products.map((p: { stock: number }) => ({ ...p, stock: 0 }));
  await route.fulfill({ response: odpoved, json: data });
});
await page.goto('/products.html');
await expect(page.getByRole('button', { disabled: true })).toHaveCount(8);
```

`response` převezme status a hlavičky skutečné odpovědi, `json` nahradí tělo. Zápis
`{ ...p, stock: 0 }` je kopie produktu s přepsaným skladem. Celý katalog je rázem vyprodaný a
data na serveru se nezměnila.

Proti čistému mocku je tu podstatná výhoda: **tvar odpovědi je skutečný**. Když backend pole
přidá nebo přejmenuje, test pracuje s novou verzí, ne s opisem starým půl roku.

## `abort`: výpadek sítě

```ts
await page.route('**/api/products*', (route) => route.abort());
await page.goto('/products.html');
await expect(page.getByText('Nepodařilo se načíst produkty.')).toBeVisible();
```

Stránka tentokrát nedostane žádný status ani tělo, `fetch` v ní skončí výjimkou. Místo odpovědi
vznikne událost `requestfailed`. Volitelný argument upřesní druh chyby, například
`route.abort('internetdisconnected')`. Stránka e-shopu druhy nerozlišuje a ukáže stejnou hlášku,
jiná aplikace ale může na odpojení reagovat jinak než na chybu serveru.

## Odposlech: co stránka poslala

Někdy nechceš nic podvrhovat, jen vědět, že UI zavolalo API správně. Použiješ
`waitForResponse`, které popsala [M6 · Čekání](#/lekce/m06-l03/waitforresponse), a z odpovědi přečteš adresu:

```ts
await page.goto('/products.html');
await expect(page.getByTestId('product-card')).toHaveCount(8);

const cekani = page.waitForResponse('**/api/products*');   // před akcí
await page.getByLabel('Kategorie').selectOption('Oblečení');
const odpoved = await cekani;

expect(new URL(odpoved.url()).searchParams.get('category')).toBe('oblečení');
await expect(page.getByTestId('product-card')).toHaveCount(1);
```

- **Parametry čti přes `URL`.** V adrese stojí `category=oble%C4%8Den%C3%AD`, takže hledání
  textu „oblečení“ by selhalo. `searchParams.get` vrátí hodnotu dekódovanou.
- **Nejdřív počkej na výchozí stav.** Jinak by čekání mohla splnit odpověď z načtení stránky.
- **UI ověř zvlášť.** Správný požadavek ještě neznamená správně vykreslené karty.

Obdoba `waitForRequest` čeká už na odeslání požadavku a hodí se, když na odpovědi nezáleží. U
požadavků s tělem z něj přečteš, co stránka poslala:

```ts
const cekani = page.waitForRequest('**/api/cart/add');
await page.getByRole('button', { name: 'Přidat Bug Mug do košíku' }).click();
expect((await cekani).postDataJSON()).toEqual({ productId: 6, quantity: 1 });
```

Pořadí je tu neúprosné. Požadavek odchází ještě během akce, takže `waitForRequest` napsané až za
`selectOption` u nás neprošlo ani jednou z deseti pokusů.

## Kdy mockovat

Mock se vyplatí, když potřebuješ stav, který jinak spolehlivě nevyrobíš:

- **chybové stavy**: chyba serveru, výpadek sítě, pomalá odpověď,
- **okrajová data**: prázdný seznam, stovky položek, dlouhé texty, vše vyprodané,
- **nedostupné nebo cizí služby**: platby, mapy, e-maily, služba, která ještě není hotová,
- **stálá data** pro vizuální testy, které ukáže [M11](#/lekce/m11-l02).

Cizí služby dokumentace Playwrightu doporučuje netestovat vůbec a jejich odpověď si zaručit
přes route: co neovládáš, to ti může test kdykoli shodit.

## Testuješ svůj mock, ne systém

Odpověď v mocku je tvoje představa o tom, co server vrací. Test ověřuje, co s ní udělá
frontend. O serveru neříká nic.

Tady je test hledání, který vypadá rozumně. Route zachytí jen dotaz s parametrem `search`,
úvodní seznam přijde ze serveru:

```ts
test('hledání „playwright“ najde dva produkty', async ({ page }) => {
  const kniha = { id: 1, name: 'Playwright Handbook', price: 599, category: 'knihy',
    image: '/images/products/playwright-handbook.webp', stock: 10, description: 'Průvodce' };
  const plakat = { ...kniha, id: 7, name: 'Selenium vs Playwright Poster', price: 199 };
  await page.route('**/api/products?search=*', (route) =>
    route.fulfill({ json: { success: true, products: [kniha, plakat], total: 2 } }));

  await page.goto('/products.html');
  await expect(page.getByTestId('product-card')).toHaveCount(8);
  await page.getByLabel('Vyhledat produkt').fill('playwright');
  await expect(page.getByTestId('product-card')).toHaveCount(2);
});
```

Spusť ho proti e-shopu s chybou, při které hledání rozlišuje velká a malá písmena
(`$env:ESHOP_BUG="vyhledavani-velikost-pismen"`, pak `Remove-Item Env:ESHOP_BUG`). Uživatel po
zadání „playwright“ nenajde nic, a test je **zelený**. Potom z testu smaž jen `page.route`:
tentýž test je s chybou červený (`Expected: 2`, `Received: 0`) a bez ní zelený. S mockem test
ověřil, že stránka hledání pošle a odpověď vykreslí. Co hledání vrací, neověřil.

Druhá past je mock, který nemá tvar skutečné odpovědi. Test „mock konkrétních dat“ v ukázce
`kurzy/playwright/ukazky/advanced/api-testing.spec.ts` vrací produkt bez popisu a skladu a bez
`total`. Prochází, protože ověřuje jen název a cenu. Na kartě přitom stojí **„undefined“**, nad
ní „produktů“ bez čísla a štítek „Skladem“ u zboží, o jehož skladu nic nepřišlo.

Jak se bránit:

1. **Vycházej ze skutečné odpovědi**, nejlépe přes `route.fetch()`.
2. **Tvar odpovědi hlídej API testem** (tomu se věnovala [první lekce modulu](#/lekce/m10-l01)). Když spadne, víš,
   že zastaraly i mocky.
3. **Každou důležitou cestu projdi aspoň jednou bez mocku.** Sada, kde je podvržené všechno,
   spojení frontendu s backendem neověří nikde.

:::zkus Dlouhý název
Přes `route.fetch()` přepiš název prvního produktu na text dlouhý přes 100 znaků. Zkus to dvakrát:
s mezerami a jako jedno slovo bez mezer. Okno nastav na šířku telefonu přes
`page.setViewportSize({ width: 390, height: 800 })`. Nejdřív odhadni, co se stane se stránkou.

:::odpoved
```ts
await page.route('**/api/products*', async (route) => {
  const odpoved = await route.fetch();
  const data = await odpoved.json();
  data.products[0].name = 'Nejneobhospodařovávatelnější'.repeat(5);
  // varianta s mezerami: 'Velmi dlouhý název '.repeat(10).trim()
  await route.fulfill({ response: odpoved, json: data });
});
await page.setViewportSize({ width: 390, height: 800 });
await page.goto('/products.html');
await expect(page.getByTestId('product-card')).toHaveCount(8);
console.log(await page.evaluate(() => document.documentElement.scrollWidth));
```

S mezerami se název zalomí a stránka zůstane široká 390 bodů. Jedno dlouhé slovo ji u nás
roztáhlo na 1665 bodů, takže se na telefonu posouvá do stran. Další nález, ke kterému vedla
data, jaká v katalogu nejsou.
:::
:::

:::kapota Když se route chová jinak, než čekáš
- Když adrese odpovídá víc rout, rozhoduje ta **zaregistrovaná naposled**. Přes
  `route.fallback()` může požadavek předat starší.
- `page.route` nezachytí první požadavek nově otevřeného okna (popupu). Na to je
  `context.route`, které platí pro všechny stránky kontextu. Jak test s novou kartou pracuje,
  ukáže [poslední lekce modulu](#/lekce/m10-l05/nova-karta-udalost-popup).
- Požadavky, které obslouží service worker, route neuvidí. Náš e-shop žádný nemá. Jinde pomůže
  volba `serviceWorkers: 'block'`.
- Zapnuté zachytávání vypíná HTTP cache prohlížeče.
:::

## Cvičení: mockování a odposlech seznamu produktů

Ve `cviceni/m10/03-mock-produkty.spec.ts` doplň čtyři testy: prázdný katalog, chybu serveru se
statusem 500 a textovým tělem a dva odposlechy bez mocku, výběr kategorie a řazení podle ceny.

Jak začít:

- U mocků dej `page.route` před `page.goto`.
- U prázdného katalogu ověř nejdřív hlášku. Počet 0 karet platí i před načtením seznamu,
  takže sám nic nedokazuje.
- U odposlechu počkej na 8 karet, ulož Promise a teprve potom vyber hodnotu.
- U řazení ověř parametr `sort=price-asc` i první kartu, nejlevnější je „Selenium vs Playwright
  Poster“.
- V každém testu nakonec smaž řádek `throw new Error(…)`.

Ověření v učebnici spustí soubor i s chybou `razeni-ceny`, kdy „Cena: nejnižší“ řadí od
nejdražšího. Aspoň jeden test musí zčervenat. Mocky i výběr kategorie zůstanou zelené, chybu
chytí jen test řazení proti skutečnému serveru. A chytí ji až první kartou: parametr stránka
posílá správně. Kdyby byl podvržený i seřazený seznam, test by o chybě nevěděl. Tady je
„testuješ svůj mock“ vidět v praxi.

{{cviceni m10-c03}}

:::omyly
- **Na stránce jsou skutečná data.** Route přišla až po `goto`, nebo vzor neodpovídá adrese.
  Zkontroluj hvězdičku na konci.
- **Stránka zůstala v načítání.** Handler nerozhodl, v `body` je objekt místo textu (TypeScript
  to v editoru podtrhne, test se ale spustí), nebo jde o nález se `success: false`.
- **`Error: Route is already handled!`** Handler rozhodl dvakrát, typicky po `fulfill` v
  podmínce chybí `return` a pokračuje se na `continue`.
- **`"route.fetch: Test ended." while running route callback.`** Test skončil, zatímco handler
  ještě stahoval. Na výsledek v UI počkej asercí.
- **`page.waitForRequest` vyprší.** Čekání začalo až po akci.
- **Mock „nefunguje“ na `page.request`.** Route zachytává jen požadavky stránky.
:::

:::shrnuti
- `page.route` zadrží požadavek stránky a handler rozhodne: `fulfill`, `fetch` s úpravou,
  `abort`, nebo `continue`.
- Route patří před akci, která požadavek vyvolá. Seznam produktů zachytí
  `'**/api/products*'`.
- Očekávané chování vezmi ze specifikace nebo z kódu stránky. U e-shopu odpověď se
  `success: false` nechá spinner běžet navždy.
- `waitForResponse` a `waitForRequest` se ukládají před akcí. Parametry čti přes `URL`.
- Mockuj chyby, okrajová data a cizí služby, ne to, co máš ověřit.
- Zelený test s mockem říká jen to, co stránka udělá s tvou odpovědí. Tvar hlídej API testem a
  důležité cesty projdi i bez mocku.
:::

:::zdroje
- [Playwright: Mock APIs](https://playwright.dev/docs/mock) – podvržení odpovědi a úprava
  skutečné přes `route.fetch` (stav k prosinci 2026).
- [Playwright: Network](https://playwright.dev/docs/network) – vzory adres, `abort`, události
  požadavků, service workers (stav k prosinci 2026).
- [Playwright: Route](https://playwright.dev/docs/api/class-route) a
  [Page](https://playwright.dev/docs/api/class-page#page-route) – `fulfill`, `fetch`, `abort`,
  pořadí rout, popupy, cache, `waitForRequest` a událost
  [requestfailed](https://playwright.dev/docs/api/class-page#page-event-request-failed)
  (stav k prosinci 2026).
- [Playwright: Test](https://playwright.dev/docs/api/class-test#test-fail) – chování
  `test.fail` (stav k prosinci 2026).
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices) – netestovat cizí
  služby, jejich odpověď zaručit přes route (stav k prosinci 2026).
:::
