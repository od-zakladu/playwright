---
id: m10-l01
nazev: API testy s request
cas: 65
cil: |
  Po této lekci:
  - víš, co ověřit přes API a co nechat prohlížeči,
  - pošleš `GET`, `POST`, `PUT` a `DELETE` přes fixture `request` a přečteš status, hlavičky a JSON,
  - ověříš strukturu i obsah odpovědi a vybereš mezi `toBeOK()` a `status()`,
  - rozumíš tomu, jak `request` zachází s přihlašovací cookie a s nastavením z configu,
  - napíšeš sadu API testů produktů, která chytí chybu „200 místo 404“.
pojmy:
  - pojem: API test
    vysvetleni: |
      Test, který posílá HTTP požadavky přímo serveru, bez stránky v prohlížeči, a ověřuje
      odpovědi: status, hlavičky a tělo. V testovací pyramidě leží pod E2E testy.
  - pojem: Fixture request
    vysvetleni: |
      Vestavěná fixture Playwrightu, která testu dá vlastního HTTP klienta. Přebírá z configu
      `baseURL` a `extraHTTPHeaders` a má vlastní cookies, oddělené od `page`.
  - pojem: APIRequestContext
    vysvetleni: |
      Objekt Playwrightu pro posílání HTTP požadavků (`get`, `post`, `put`, `delete`, `fetch`)
      s vlastním úložištěm cookies. Fixture `request` je jeho instance.
kviz:
  - otazka: |
      Kolega napsal:
      ```ts
      const odpoved = await request.get('/api/products/1');
      expect(odpoved.status).toBe(200);
      ```
      Produkt 1 existuje. Co test udělá?
    moznosti:
      - text: Projde, protože na existující produkt přijde stav 200.
        proc: |
          Server opravdu vrátí 200, jenže `odpoved.status` bez závorek není číslo. Je to
          metoda, která status teprve vrací.
      - text: "Selže s `Received: [Function status]`, protože s číslem 200 porovnává samotnou metodu."
        spravne: true
        proc: |
          Ano. `status()`, `ok()` a `headers()` jsou metody. TypeScript tady chybu nenahlásí,
          protože `toBe` přijme cokoli.
      - text: Selže, protože před `status` chybí `await`.
        proc: |
          `status()` je synchronní, status je známý hned s hlavičkami. `await` potřebují
          `json()` a `text()`, které čtou tělo.
  - otazka: |
      Test se přihlásí přes `request.post('/api/login', …)`, login vrátí 200. Pak otevře
      `page.goto('/products.html')` a čeká na text „Ahoj, Test Analytik!“. Co se stane?
    moznosti:
      - text: Projde. Obě fixtures patří stejnému testu, takže cookie z loginu uvidí i stránka.
        proc: |
          `request` i `page` sice žijí jen po dobu testu, ale každá má vlastní úložiště
          cookies. Sdílí je `page.request`, o kterém je [další lekce](#/lekce/m10-l02/page-request-api-se-stejnymi-cookies-jako-stranka).
      - text: Projde. E-shop si po úspěšném loginu pamatuje, že je z tohoto počítače někdo přihlášený.
        proc: |
          HTTP je bezstavový (jak ukázala [M2](#/lekce/m02-l03/cookie-a-session)). Server pozná uživatele jen podle
          cookie, kterou požadavek nese.
      - text: Selže. Cookie `sessionId` si uložil jen `request`, stránka je dál nepřihlášená.
        spravne: true
        proc: |
          Ano. Fixture `request` má vlastní cookies, oddělené od prohlížečového kontextu.
      - text: Selže. Cookie s příznakem `HttpOnly` nedokáže Playwright uložit ani poslat.
        proc: |
          `HttpOnly` brání jen JavaScriptu stránky cookie číst. Posílá se s požadavky dál a
          `request` s ní pracuje normálně.
  - otazka: |
      Test filtru projde všechny produkty z odpovědi na `category=elektronika` smyčkou a u
      každého ověří `category`. Po jedné úpravě serveru začne filtr vracet prázdné pole. Co udělá test?
    moznosti:
      - text: Selže, protože v poli není žádný produkt z elektroniky.
        proc: |
          Smyčka přes prázdné pole neproběhne ani jednou, takže se nezavolá žádný `expect`.
      - text: Selže na chybě za běhu, protože `for...of` nad prázdným polem nemá co procházet.
        proc: |
          Prázdné pole je pro `for...of` v pořádku, tělo smyčky se jen neprovede. Právě proto
          je ta past tichá.
      - text: Projde zeleně, protože smyčka neproběhne ani jednou a žádné ověření se nezavolá.
        spravne: true
        proc: |
          Ano. Proto k podmínce „všechny splňují“ patří i počet nebo seznam očekávaných id.
          Test, který nemůže selhat, nic nehlídá (na to upozornila [M7](#/lekce/m07-l03/test-bez-aserci)).
  - otazka: |
      Test neexistujícího produktu ověřuje jen `await expect(odpoved).not.toBeOK()`. Po nasazení
      začne server na takový požadavek padat a vrací 500. Co test ukáže?
    moznosti:
      - text: Zčervená, protože `toBeOK` u stavů 5xx vyhodí výjimku i v negované podobě.
        proc: |
          Negace jen obrátí podmínku. Pro 500 není status v rozsahu 2xx, takže negovaná
          aserce je splněná.
      - text: Zůstane zelený, protože 500 také není status z rozsahu 200 až 299.
        spravne: true
        proc: |
          Ano. `not.toBeOK()` říká jen „není 2xx“. Když čekáš 404, ověř 404:
          `expect(odpoved.status()).toBe(404)`.
      - text: Zčervená už samotný `request.get`, protože odpověď 500 považuje za chybu požadavku.
        proc: |
          Ve výchozím nastavení vrátí `request` odpověď s jakýmkoli statusem. Výjimku by
          vyhodil jen s volbou `failOnStatusCode: true`.
  - otazka: |
      Kontaktní formulář hlídá minimální délku zprávy v prohlížeči i na serveru. UI test
      „krátká zpráva ukáže chybu“ je zelený. Co tím o serveru víš?
    moznosti:
      - text: Nic. Kontrola v prohlížeči požadavek zastaví, server ověří až API test.
        spravne: true
        proc: |
          Ano. Server musí krátkou zprávu odmítnout i od klienta, který formulář obejde. To je
          pravidlo, které patří v pyramidě z [M0](#/lekce/m00-l02/testovaci-pyramida) o patro níž.
      - text: Server krátkou zprávu odmítá, jinak by se chybová hláška na stránce neukázala.
        proc: |
          Hlášku ukáže kontrola v prohlížeči sama. Na server při ní žádný požadavek neodejde.
      - text: Nic, a ověřit to jde jen ručně, protože automatický test formulář obejít nemůže.
        proc: |
          Obejít ho může právě API test: `request.post('/api/contact', …)` pošle data rovnou
          serveru.
  - otazka: |
      Sadu API testů spustíš s `$env:ESHOP_BUG="produkt-404"`. Testy prohlížeč vůbec
      neotevírají. Projeví se bug?
    moznosti:
      - text: Ne, bug mód se přepíná JavaScriptem stránky, a tu API test nenačítá.
        proc: |
          Bug mód je na serveru. Ten ho pozná podle hlavičky `x-eshop-bug` v požadavku
          (hlavičky popsala [M2](#/lekce/m02-l03/hlavicky)).
      - text: Ano, `request` přidává hlavičky z `extraHTTPHeaders` stejně jako stránka.
        spravne: true
        proc: |
          Ano. Díky tomu učebnice umí ověřit s bugem i cvičení, které prohlížeč nepoužívá.
      - text: Jen když hlavičku `x-eshop-bug` přidáš volbou `headers` ke každému požadavku.
        proc: |
          Ručně ji přidávat nemusíš, `request` ji dostane z `extraHTTPHeaders` v configu.
cviceni:
  - id: m10-c01
    nazev: API testy produktů
    soubor: cviceni/m10/01-api-produkty.spec.ts
    reseni: reseni/m10/01-api-produkty.spec.ts
    bug: produkt-404
---

{{grafika m10-l01-kresba | V API testu pošleš požadavek rovnou serveru, jako lístek zadním vchodem. Pak ověříš, co ti server vrátil.}}

Stránka e-shopu si data o produktech bere ze serveru přes API. Dosud testy chodily k serveru
oklikou přes prohlížeč. V téhle lekci ho budeš testovat napřímo: požadavek, odpověď a ověření,
bez jediné otevřené stránky.

:::proc
Připomeň si [testovací pyramidu](#/lekce/m00-l02/testovaci-pyramida) z M0: logiku ověřuj co nejníž, cestu uživatele
nahoře. E2E testy, které píšeš od modulu 3, potřebují prohlížeč, vykreslenou stránku, lokátory a
čekání. API test nic z toho nemá. Pošle požadavek a zkontroluje, co se vrátilo.

Získáš tím tři věci:

- **Rychlost.** V našem běhu trvala kontrola seznamu osmi produktů přes API asi 30 ms, spočítání
  osmi karet v prohlížeči asi 400 ms. Na jiném počítači vyjdou jiná čísla, rozdíl ale zůstane.
- **Stabilitu.** Posunuté tlačítko, pomalé vykreslení ani změna textu API test neshodí.
- **Dosah.** Pravidla serveru (validace, oprávnění, chybové kódy) ověříš přímo, i ta, ke kterým
  se přes formulář nedostaneš.

Metody, stavové kódy, hlavičky, JSON a cookie `sessionId` probrala
[M2 · HTTP, API a cookies](#/lekce/m02-l03), obyčejné aserce a `await` z M4 a fixtures z
[M9](#/lekce/m09-l03). Tady je jen poskládáš. Spojení API s prohlížečem přijde v
[další lekci](#/lekce/m10-l02).
:::

:::tester
Kdo zná Postman nebo Insomnii, dělá tu totéž: vybere metodu a adresu, přidá tělo, odešle a podívá
se na status a JSON. API test v Playwrightu je stejný postup zapsaný kódem, verzovaný v Gitu a
spouštěný s ostatními testy. A pokud tyhle nástroje neznáš, znáš panel Network z M2: tam šlo
požadavky jen sledovat, teď je budeš posílat z testu.
:::

## Fixture `request`

```ts
import { test, expect } from '@playwright/test';

test('GET /api/products vrátí 8 produktů', async ({ request }) => {
  const odpoved = await request.get('/api/products');

  await expect(odpoved).toBeOK();
  const telo = await odpoved.json();
  expect(telo.products).toHaveLength(8);
});
```

`request` je vestavěná fixture jako `page`. Místo karty prohlížeče ale dostaneš HTTP klienta,
objekt typu **`APIRequestContext`**. Požadavky odesílá přímo proces testu v Node.js, stránka se
nenačítá a žádný její skript neběží.

Co si fixture nese s sebou (ověřeno v našem projektu):

- **`baseURL` z configu.** Stačí psát `/api/products`, stejně jako u `page.goto`.
- **`extraHTTPHeaders` z configu.** Proto funguje bug mód: s nastavenou proměnnou `ESHOP_BUG`
  nese hlavičku `x-eshop-bug` i požadavek z `request`.
- **Vlastní cookies.** Když server pošle `Set-Cookie`, klient si cookie uloží a posílá ji dál.
  S cookies stránky (`page`) je ale nesdílí.
- **Úklid.** Každý test dostane nový `request`. Přihlášení z jednoho testu do dalšího nepřeteče,
  stejně jako u `page` (to ukázala [M7 · Izolace](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)).

```mermaid
flowchart LR
  P["page<br/>vlastní cookies"] -- "přes prohlížeč" --> S["E-shop<br/>localhost:3000"]
  R["request<br/>vlastní cookies"] -- "přímo z Node.js" --> S
```

## Požadavky: metody a volby

Každé metodě HTTP odpovídá metoda klienta: `get`, `post`, `put`, `delete`. Tenhle test projde
všechny čtyři nad katalogem a košíkem:

```ts
test('čtyři metody', async ({ request }) => {
  // params: Playwright hodnotu sám zakóduje do adresy
  const seznam = await request.get('/api/products', { params: { category: 'oblečení' } });
  await expect(seznam).toBeOK();

  // data: objekt se odešle jako JSON; košík bez přihlášení odpoví 401
  await request.post('/api/login', { data: { username: 'tester', password: 'test123' } });

  const pridani = await request.post('/api/cart/add', { data: { productId: 6, quantity: 2 } });
  const zmena = await request.put('/api/cart/6', { data: { quantity: 5 } });   // nové množství
  const odebrani = await request.delete('/api/cart/6');                        // odebrání položky

  expect((await pridani.json()).itemCount).toBe(2);
  expect((await zmena.json()).itemCount).toBe(5);
  expect((await odebrani.json()).itemCount).toBe(0);
});
```

| Volba | K čemu |
|---|---|
| `params` | parametry za otazníkem (`?klic=hodnota`) |
| `data` | tělo požadavku, objekt se převede na JSON a doplní se `Content-Type` |
| `form` | tělo jako odeslaný HTML formulář (`application/x-www-form-urlencoded`) |
| `headers` | hlavičky navíc jen pro tento požadavek |
| `failOnStatusCode` | `true` vyhodí výjimku u stavu mimo 2xx a 3xx |

Parametry neskládej do adresy ručně. Znaky jako `&` mají v adrese vlastní význam. Dotaz
`'/api/products?search=Bug&Mug'` se serveru rozpadne na `search=Bug` a další parametr `Mug` a
vrátí jeden produkt. `params: { search: 'Bug&Mug' }` pošle `search=Bug%26Mug` a nevrátí nic, což
je pravdivá odpověď na to, co hledáš.

Hlavičkou můžeš zkusit třeba neplatné přihlášení. Náš server přijímá identifikátor session i
v hlavičce `x-session-id`:

```ts
const odpoved = await request.get('/api/me', { headers: { 'x-session-id': 'neplatna' } });
// 401 {"success":false,"message":"Nepřihlášen"}
```

## Odpověď: co z ní přečíst

`get` a další metody vracejí objekt **`APIResponse`**:

```ts
const odpoved = await request.get('/api/products/999');

odpoved.status();                  // 404, číslo
odpoved.ok();                      // false, true je jen pro 200 až 299
odpoved.headers()['content-type']; // 'application/json; charset=utf-8'
await odpoved.json();              // { success: false, message: 'Produkt nenalezen' }
await odpoved.text();              // totéž jako prostý text
```

`status()`, `ok()` a `headers()` jsou synchronní, protože status a hlavičky už dorazily. `json()`
a `text()` čtou tělo, vracejí Promise a potřebují `await`. Názvy v `headers()` jsou malými
písmeny. Když tělo není JSON, `json()` vyhodí chybu, třeba u neexistující adresy, kde náš server
pošle HTML stránku.

### Hlavičky odpovědi

Hlavičky jsou obyčejný objekt, takže je ověříš stejnými asercemi jako tělo. Typ obsahu prozradí,
jestli přišla data, nebo třeba chybová stránka, a `set-cookie` po přihlášení ukáže, s jakými
příznaky server cookie posílá:

```ts
expect(odpoved.headers()['content-type']).toContain('application/json');

// po přihlášení má hlavička set-cookie tuhle podobu (hodnota se pokaždé liší)
// sessionId=session_…; Max-Age=3600; Path=/; Expires=…; HttpOnly
```

Příznak `HttpOnly` znamená, že JavaScript stránky cookie nepřečte. U session je to důležité a API
test je nejlevnější místo, kde to hlídat: z formuláře nic takového nepoznáš.

### `toBeOK()`, nebo `status()`

```ts
await expect(odpoved).toBeOK();      // status 200 až 299
expect(odpoved.status()).toBe(404);  // přesně tenhle kód
```

`toBeOK()` je aserce přímo nad odpovědí a píše se před ni `await`. Vyplatí se hlavně při selhání,
protože vypíše požadavek, hlavičky i **tělo** odpovědi. Pro `GET /api/products/999` vypadá
hláška takhle (zkráceno):

```text
Error: expect(response).toBeOK() failed

Call log:
→ GET http://localhost:3000/api/products/999
  …
← 404 Not Found
  x-powered-by: Express
  content-type: application/json; charset=utf-8
  …

Response text:
{"success":false,"message":"Produkt nenalezen"}
```

Pro [diagnostiku](#/lekce/m08-l01), jak ji popsala M8, je to mnohem víc než holé porovnání s číslem 200. Když ale čekáš
konkrétní kód (400, 401, 404), ověř ho přes `status()`. `toBeOK()` by selhal vždy a
`not.toBeOK()` prošel i při pádu serveru se stavem 500.

:::pozor Odpověď není lokátor
Aserce nad JSON (`toBe`, `toEqual`, `toMatchObject`) se neopakují a ani nemusí. Tělo, které
dorazilo, se už nezmění. Pravidlo z [M6 · Web-first aserce](#/lekce/m06-l02/anti-pattern-precist-a-porovnat) „nečti jednou a
neporovnávej“ platí pro stránku, která se teprve vykresluje, ne pro uzavřenou HTTP odpověď.
:::

## Co v API testu ověřovat

Techniky návrhu testů platí i tady, jen se díváš na jiné výstupy.

1. **Status kód.** Správná třída i přesné číslo. Frontend se podle něj rozhoduje, co ukázat.
2. **Tvar odpovědi.** Jaká pole přijdou a jakého typu. Na téhle „smlouvě“ frontend stojí:
   cena poslaná jako text by rozbila formátování.

   ```ts
   for (const produkt of telo.products) {
     expect(produkt).toMatchObject({
       id: expect.any(Number),
       name: expect.any(String),
       price: expect.any(Number),
       category: expect.any(String),
     });
   }
   ```

   `toMatchObject` ověří jen uvedená pole, další v objektu nevadí. `expect.any(Number)` znamená
   „jakékoli číslo“.
3. **Obsah a pravidla.** Filtr vrací jen svou kategorii **a** nic v něm nechybí. Detail má
   správnou cenu.
4. **Negativní scénáře.** Neexistující zdroj (404), chybějící přihlášení (401), chybějící
   oprávnění (403), neplatná data (400). Třídy ekvivalence a hranice z
   [M7](#/lekce/m07-l03/hodnoty-z-tabulky-do-kodu) tu fungují doslova.

:::pozor Past prázdné smyčky
`for (const p of telo.products) expect(p.category).toBe('elektronika')` projde i pro
**prázdné** pole, protože se nezavolá ani jeden `expect`. Vždy k tomu přidej počet nebo
očekávané hodnoty (`toHaveLength`, `toEqual([3, 4, 8])`). Stejně tak smyčka s tvarem produktů
potřebuje vedle sebe kontrolu, že jich je osm.
:::

### Co API test neověří

Zelený API test říká, že server odpovídá správně. Neříká nic o tom, co s odpovědí udělá stránka:
jestli cenu správně naformátuje, chybovou hlášku vůbec ukáže nebo tlačítko pošle správný
požadavek. Na to zůstávají testy v prohlížeči. Rozděl si to stejně jako v
[pyramidě](#/lekce/m00-l02/testovaci-pyramida) z M0: všechny kombinace pravidla přes API, a k tomu jeden E2E test, že se
pravidlo dostane až k uživateli. U kontaktního formuláře tedy hranice délky zprávy (9 a 10 znaků)
ověří API a v prohlížeči stačí jednou zkontrolovat, že se hláška objeví.

## Přihlášení přes API

`POST /api/login` s platnými údaji vrátí status 200, tělo s uživatelem a hlavičku
`Set-Cookie: sessionId=…; HttpOnly`. `request` si cookie uloží a pošle ji s dalšími požadavky,
takže nic přenášet nemusíš:

```ts
test('košík vyžaduje přihlášení', async ({ request }) => {
  const bezPrihlaseni = await request.get('/api/cart');
  expect(bezPrihlaseni.status()).toBe(401);

  const prihlaseni = await request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  await expect(prihlaseni).toBeOK();
  expect(prihlaseni.headers()['set-cookie']).toContain('HttpOnly');

  // cookie sessionId se tentokrát pošle sama
  const kosik = await request.get('/api/cart');
  await expect(kosik).toBeOK();
  expect(await kosik.json()).toMatchObject({ success: true, cart: [], itemCount: 0, total: 0 });
});
```

Dvě vlastnosti stojí za zapamatování. Zaprvé, každé přihlášení v e-shopu založí **novou session s
prázdným košíkem**, takže si dva testy přihlášené jako `tester` košík nepřepisují. Zadruhé,
`page` o tomhle přihlášení neví. Přihlášený `request` a nepřihlášená stránka můžou žít v jednom
testu vedle sebe. Když chceš cookies sdílet, použij `page.request`, o kterém je
[další lekce](#/lekce/m10-l02/page-request-api-se-stejnymi-cookies-jako-stranka).

:::kapota Co API test najde a UI ne
Pošli serveru množství jako text místo čísla:

```ts
await request.post('/api/login', { data: { username: 'tester', password: 'test123' } });
await request.post('/api/cart/add', { data: { productId: 6, quantity: 3 } });
await request.post('/api/cart/add', { data: { productId: 6, quantity: '2' } });
const telo = await (await request.get('/api/cart')).json();
// telo.cart[0].quantity → "32"
// telo.itemCount        → "032"
// telo.total            → 9568  (299 × 32)
```

Server typ nekontroluje a `3 + '2'` je v JavaScriptu spojení textů, ne součet. Přijme i
`quantity: -1`: zboží se záporným množstvím celkovou cenu sníží. Z formuláře e-shopu na to
nenarazíš, protože posílá čísla a záporné množství sám upraví na 1. Jiný klient (mobilní
aplikace, integrace, útočník) ale může poslat cokoli. Z toho je bug report s přesnými kroky:
„API nevaliduje množství“.
:::

:::zkus
Do dočasného souboru `kurzy/playwright/cviceni/m10/zkus-api.spec.ts` napiš test a po pokusu ho
smaž:

1. Přihlas se jako `tester`, přidej 2× produkt 5 (QA T-Shirt) a ověř `itemCount` 2 a
   `total` 998 z `GET /api/cart`.
2. Zkus přidat produkt 999 a potom 500 kusů produktu 6. Jaké statusy a zprávy dostaneš?
3. Jako `tester` i jako `admin` zavolej `GET /api/admin/stats`. Čím se odpovědi liší?

:::odpoved
1. `itemCount: 2`, `total: 998`, protože 2 × 499.
2. Produkt 999: **404** a `'Produkt nenalezen'`. 500 kusů: **400** a
   `'Nedostatečné množství na skladě'`.
3. `tester`: **403** a `'Přístup odepřen'`. `admin` (heslo `admin123`): **200** a objekt
   `stats` s počty uživatelů, produktů a objednávek.
:::
:::

## Cvičení: API testy produktů

Katalog má mít pod dohledem sada, která proběhne za vteřinu. Ve
`cviceni/m10/01-api-produkty.spec.ts` napiš čtyři testy, každý jeden test case: seznam a jeho
tvar, filtr kategorie, detail produktu a neexistující produkt. Očekávané hodnoty jsou ve
specifikaci v hlavičce souboru.

Jak začít:

- `request` si vyžádej v parametrech testu, stejně jako `page`.
- Kategorii předej přes `params`.
- U filtru ověř obě strany: že nepřišlo nic cizího a že nic nechybí (`total` a seznam id).
- U neexistujícího produktu si rozmysli, která aserce na status se hodí.
- V každém testu smaž poslední řádek `throw new Error(…)`, až ho doplníš.

Ověření v učebnici spustí testy i s bugem „API vrací 200 pro neexistující produkt“. Server pak na
neexistující produkt odpoví **200** a `{"success":true,"product":null}`. Aspoň jeden tvůj test to
musí poznat.

{{cviceni m10-c01}}

:::omyly
- **`Received: [Function status]`.** Chybí závorky: `odpoved.status()`.
- **`Property 'products' does not exist on type 'Promise<any>'`.** Chybí `await` před
  `odpoved.json()`. Za běhu je pak `telo.products` `undefined`.
- **`SyntaxError: Unexpected token '<'`** při `json()`. Server poslal HTML, většinou proto, že
  adresa je špatně. Přečti `status()` a `text()`.
- **Test 404 padá i na zdravém e-shopu.** Ověřuješ ho přes `toBeOK()`, ale 404 není 2xx.
- **Test projde i s bugem `produkt-404`.** Ověřuje jen, že produkt nepřišel
  (`expect(telo.product).toBeFalsy()`). S bugem přijde `product: null` a test je spokojený.
  Ověř status 404 a `success: false`.
- **Přihlášení v `beforeAll`, v testu 401.** Hook a test dostanou každý svůj `request`, cookie se
  nepřenese. Přihlas se v testu nebo v `beforeEach`.
- **`await` chybí před `toBeOK()`.** Test na aserci nečeká a pokračuje. Selhání pak přijde
  v nepředvídatelném okamžiku, někdy s další chybou
  `apiRequestContext.get: Request context disposed.`
:::

:::shrnuti
- API test posílá požadavky přímo serveru. Je rychlý a stabilní a dosáhne na pravidla, která
  formulář skryje.
- Fixture `request` je `APIRequestContext`: bere `baseURL` a `extraHTTPHeaders` z configu a má
  vlastní cookies, oddělené od `page`.
- `get`, `post`, `put`, `delete`; parametry přes `params`, tělo přes `data`.
- `status()`, `ok()`, `headers()` hned, `json()` a `text()` s `await`.
- `toBeOK()` pro úspěch (při selhání vypíše tělo), `status()` pro konkrétní kód.
- Ověřuj status, tvar, obsah i negativní scénáře. Smyčka přes prázdné pole neověří nic.
- Přihlášení přes `POST /api/login` si `request` zapamatuje. Každé přihlášení = nový košík.
:::

:::zdroje
- [Playwright: API testing](https://playwright.dev/docs/api-testing) – fixture `request`,
  `baseURL` a `extraHTTPHeaders`, požadavky bez načtení stránky (stav k prosinci 2026).
- [Playwright: APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext) –
  metody, `params`, `data`, `failOnStatusCode`, úložiště cookies (stav k prosinci 2026).
- [Playwright: APIResponse](https://playwright.dev/docs/api/class-apiresponse) – `status`, `ok`,
  `headers`, `json`, `text` (stav k prosinci 2026).
- [Playwright: Assertions](https://playwright.dev/docs/test-assertions) – `toBeOK` a obyčejné
  aserce (stav k prosinci 2026).
- [MDN: HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies) a
  [MDN: HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status) –
  cookie, `HttpOnly`, význam stavových kódů (stav k prosinci 2026).
:::
