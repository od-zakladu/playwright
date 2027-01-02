---
id: m10-l02
nazev: Hybridní testy
cas: 50
cil: |
  Po této lekci:
  - připravíš stav testu přes API a výsledek ověříš v UI,
  - víš, které požadavky sdílejí cookies se stránkou a které ne,
  - požadavek pro přípravu najdeš v panelu Network a jeho odpověď v testu ověříš,
  - přepíšeš fixture s přihlášením z formuláře na API, aniž se změní testy nad ní,
  - rozhodneš, co připravit přes API a co musí zůstat v UI.
pojmy:
  - pojem: Hybridní test
    vysvetleni: |
      Test, který předpoklady připraví přes API (přihlášení, naplnění košíku) a v UI ověří
      jen to, co je jeho předmětem. Je rychlejší a stabilnější než test, který vše
      proklikává.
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
      Hybridní test košíku hlásí `element(s) not found` u ceny. Přihlášení i přidání zboží posílá
      přes `page.request` a jejich odpovědi neověřuje. Co z hlášky víš?
    moznosti:
      - text: Lokátor ceny je zastaralý, protože jinak by hláška ukázala špatnou částku.
        proc: |
          Možné to je, ale z hlášky to neplyne. Stejně vypadá i nepřihlášená stránka košíku,
          na které žádná cena není.
      - text: Server ještě nestihl zboží do košíku uložit, takže je potřeba delší timeout.
        proc: |
          `await` na požadavku čeká na odpověď serveru. Když přišla, je hotovo a delší čekání nic
          nezmění.
      - text: Jen to, že cena na stránce není. Selhat mohla i příprava, a tu test neověřil.
        spravne: true
        proc: |
          Ano. Doplň `await expect(odpoved).toBeOK()` za každý přípravný krok. Příště test spadne
          u toho, který selhal, i s odpovědí serveru.
  - otazka: |
      Test se přihlásí přes fixture `request`, dostane status 200 a otevře `/cart.html` přes
      `page.goto`. Stránka ukazuje výzvu k přihlášení. Proč?
    moznosti:
      - text: Cookie dostal klient `request`, který ji má u sebe. Kontext stránky je bez ní.
        spravne: true
        proc: |
          Ano. Server pozná uživatele podle cookie v požadavku, jak ukázala
          [M2](#/lekce/m02-l03/cookie-a-session). Stránka žádnou neposlala. Pomůže `page.request`.
      - text: Přihlášení přes API je jiné než přes formulář a pro stránky v prohlížeči neplatí.
        proc: |
          Formulář posílá na server tentýž požadavek. Rozdíl je jen v tom, kam se uloží cookie
          z odpovědi.
      - text: Cookie se do stránky dostane se zpožděním, takže před `goto` chybí krátké čekání.
        proc: |
          Fixture `request` se stránkou cookies nesdílí vůbec, čekáním se to nezmění.
  - otazka: |
      Sada má dvacet testů košíku a všechny do něj přidávají zboží přes `page.request`. Po úpravě
      frontendu přestane fungovat tlačítko „Do košíku“. Jak sada dopadne?
    moznosti:
      - text: Zčervená celá, protože bez funkčního tlačítka není v košíku co zobrazit.
        proc: |
          Zboží do košíku vkládá požadavek z testu. Na tlačítko při tom nikdo neklikne.
      - text: Zčervenají testy, které po přidání kontrolují počítadlo u ikony košíku.
        proc: |
          Počítadlo ukazuje stav košíku na serveru, a ten je v pořádku. Tlačítko s ním nesouvisí.
      - text: Zůstane zelená. Chybu by našel až test, který zboží přidá přes stránku.
        spravne: true
        proc: |
          Ano. Proto má každá cesta přes UI, kterou v ostatních testech obcházíš, mít aspoň jeden
          vlastní test.
cviceni:
  - id: m10-c02
    nazev: Hybridní test košíku
    soubor: cviceni/m10/02-hybrid-kosik.spec.ts
    reseni: reseni/m10/02-hybrid-kosik.spec.ts
    bug: kosik-pocitadlo
---

{{grafika m10-l02-kresba | Přes API vložíš do košíku tři hrnky zadním vchodem. V prohlížeči pak ověříš, že košík ukazuje správnou cenu včetně dopravy.}}

Test košíku z [M9](#/lekce/m09-l03/cviceni-fixtures-pro-page-objecty-a-prihlaseni) se před každým ověřením přihlašuje formulářem, přestože
formulář není to, co testuje. V téhle lekci přípravu přesuneš na API a v prohlížeči necháš jen
to, co má test opravdu hlídat.

:::proc
Spojují se tu dvě věci, které už znáš: požadavky z [minulé lekce](#/lekce/m10-l01) a fixtures
z [M9](#/lekce/m09-l03/vlastni-fixture-test-extend-a-use). Řeší dva problémy větší sady:

1. **Čas.** Přihlášení formulářem trvalo v našem běhu asi 1,5 s, z toho vteřinu e-shop jen
   čeká před přesměrováním. Přihlášení přes API trvalo desítky milisekund. U dvou set testů
   je rozdíl v řádu minut při každém běhu.
2. **Zaměření.** Každý klik navíc je další místo, kde test spadne z důvodu, který s testovaným
   chováním nesouvisí. Test košíku nemá zčervenat kvůli úpravě přihlašovacího formuláře.
:::

:::tester
Při ručním testu objednávky se čtyřiceti položkami nikdo nechce čtyřicetkrát klikat na
„Do košíku“. Data se připraví zkratkou: skriptem, administrací, importem nebo na požádání
u vývojáře. Ručně se prochází až to, co je předmětem test casu. Hybridní test dělá totéž,
jen je zkratka napsaná přímo v něm, takže ji každý vidí a při každém běhu je stejná.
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

Z toho plyne jednoduchá pomůcka:

| Co test potřebuje | Čím požadavek poslat |
|---|---|
| ověřit samotné API, stránka v testu není | `request` |
| připravit stav, který pak uvidí stránka | `page.request` |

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

V prohlížeči se odehraje jediná věc: otevření košíku. Košík je přitom na začátku prázdný i bez
úklidu, protože každé přihlášení k e-shopu založí novou session s novým košíkem.

### Kde vzít adresu a data požadavku

Adresu `/api/cart/add` ani názvy `productId` a `quantity` nemusíš hádat. Když k API není
dokumentace, ukáže je sama stránka v panelu [Network](#/lekce/m02-l03/panel-network), se kterým tě seznámila M2:

1. Přihlas se do e-shopu a otevři detail hrnku na `/product.html?id=6`.
2. Otevři DevTools, záložku **Network** a filtr **Fetch/XHR**.
3. Klikni na „Přidat do košíku“ a najdi požadavek `add`.
4. V **Headers** přečti metodu a adresu, v **Payload** odeslaná data.

Uvidíš `POST` na `/api/cart/add` a tělo `{"productId":6,"quantity":1}`. Do testu ho přepíšeš
takhle: metoda se změní na `page.request.post`, z adresy zůstane část za `localhost:3000` a tělo
patří do `data`. Hybridní test tak serveru pošle totéž co tlačítko, jen bez klikání.

### Když příprava selže

Změň v ukázce heslo na `spatne` a vynech oba řádky s `toBeOK()`. Server přihlášení odmítne, test
ale pokračuje dál. Spadne až na posledním řádku, po pěti sekundách čekání:

```text
Error: expect(locator).toHaveText(expected) failed
Locator: getByTestId('cart-total')
Expected: "996 Kč"
Error: element(s) not found
```

Hláška ukazuje na košík, i když je s ním všechno v pořádku. S `toBeOK()` test skončí hned
u přihlášení a příčinu řekne rovnou:

```text
Error: expect(response).toBeOK() failed
→ POST http://localhost:3000/api/login
← 401 Unauthorized
Response text:
{"success":false,"message":"Neplatné přihlašovací údaje"}
```

`page.request` totiž odpověď 401 nebo 500 nepovažuje za chybu testu. Vrátí ji jako každou jinou
a je na testu, co s ní udělá. Proto platí: **za každým přípravným požadavkem je `toBeOK()`.**

:::zkus Půl přípravy jiným klientem
Do dočasného souboru `kurzy/playwright/cviceni/m10/zkus-hybrid.spec.ts` opiš test se třemi hrnky.
Do parametrů přidej `request` a přihlášení pošli přes něj: `request.post('/api/login', …)`. Zbytek
nech přes `page.request`. Než test spustíš, odhadni, na kterém řádku spadne a s jakým statusem.
Soubor nakonec smaž.

:::odpoved
Spadne na `await expect(pridani).toBeOK()`. Přihlášení projde se statusem 200, ale cookie
`sessionId` si nechá klient `request`. Přidání do košíku jde přes `page.request`, a tedy bez ní.
Server odpoví `401 Unauthorized` a `{"success":false,"message":"Vyžadováno přihlášení"}`.

Kdyby v testu `toBeOK()` nebylo, spadl by zase až na ceně a rozdíl mezi oběma klienty by nebyl
vidět.
:::
:::

## Co připravit přes API a co nechat v UI

Vezmi si test case tak, jak je napsaný pro ruční testování, a u každého řádku se zeptej: **je
tohle to, co test hlídá, nebo jen cesta k tomu?**

| Řádek test casu | Role v testu | Kudy |
|---|---|---|
| Předpoklad: uživatel `tester` je přihlášený | cesta | API |
| Předpoklad: v košíku jsou 3 hrnky | cesta | API |
| Krok: otevři košík | předmět | UI |
| Očekávaný výsledek: Celkem 996 Kč včetně dopravy | předmět | UI |

Je to stejné rozdělení jako při [převodu test casu](#/lekce/m07-l01/od-radku-test-casu-k-radku-kodu) v M7: předpoklady se stávají přípravou. Nové
je jen to, že příprava nemusí vést přes stránku. Pozor na dvě chyby, každá jde opačným směrem.

**Do API se přesune i ověření.** Kdyby test četl cenu přes `GET /api/cart`, byl by z něj API test.
Zobrazení košíku by nehlídal nikdo, a chyba ve výpisu ceny na stránce by prošla.

**Přes API jdou úplně všechny testy.** Když do košíku přidává každý test požadavkem, tlačítko
„Do košíku“ neprověří žádný. Totéž platí pro přihlašovací formulář. Nech proto na celou cestu
uživatele jeden nebo dva E2E testy a ostatní pusť zkratkou. Je to
[testovací pyramida](#/lekce/m00-l02/testovaci-pyramida) z M0 v praxi.

A ještě jeden důsledek: příprava přes API zná adresy a tvar dat. Když je vývojář změní, zčervenají
všechny testy, které je používají. Proto se vyplatí mít přípravu na jednom místě, a k tomu slouží
fixture.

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

Každý test se tu pořád přihlašuje sám, jen rychleji. Jde to i jinak: přihlásit se jednou a stav
rozdat více testům. Má to svá pravidla a věnuje se tomu lekce
[Sdílené přihlášení](#/lekce/m10-l04) později v tomhle modulu.

## Cvičení: hybridní test košíku

Test case zní: přihlášený uživatel `tester` má v košíku 2× Bug Mug a 1× plakát, otevře košík
a vidí počítadlo **3** a Celkem **896 Kč**. Kostra je ve `cviceni/m10/02-hybrid-kosik.spec.ts`.

Jak začít:

- Předpoklady připrav přes `page.request`: přihlášení a dvě přidání do košíku. Hrnek má id 6,
  plakát id 7.
- Každou ze tří odpovědí ověř přes `toBeOK()`.
- Teprve potom otevři `/cart.html` a ověř počítadlo i cenu.
- Nakonec smaž řádek `throw new Error(…)`.

Dva druhy zboží a tři kusy nejsou náhoda. Učebnice při ověření spustí test i s bugem, ve kterém
počítadlo počítá druhy místo kusů. Na jednom kusu od každého druhu by se to nepoznalo.

{{cviceni m10-c02}}

:::omyly
- **Přidání do košíku vrací 404 a `Produkt nenalezen`, přestože produkt existuje.** Zkontroluj název
  klíče v `data`. Server čte `productId`, na `id` nereaguje.
- **Přidání vrací 400 a `Neplatné množství`.** Množství odešlo jako text: `quantity: '2'`. V záložce Payload
  je číslo bez uvozovek, stejně ho napiš i do testu.
- **Přidání vrací 400 a `Nedostatečné množství na skladě`.** Test chce víc kusů, než e-shop má.
  Sklad každého produktu vypíše `GET /api/products`.
- **`Fixture { request } from beforeAll cannot be reused in a test.`** Klient z `beforeAll`
  se do testu nepřenáší. Přípravu, kterou potřebuje každý test, dej do `beforeEach`. Jak přihlášení
  připravit jednou pro víc testů, ukáže [sdílené přihlášení](#/lekce/m10-l04) později v tomhle modulu.
:::

:::shrnuti
- Hybridní test: předpoklady přes API, předmět testu v UI. Každý přípravný požadavek ověř
  `toBeOK()`, jinak test spadne na nesprávném místě.
- `page.request` a `context.request` sdílejí cookies se stránkou. Fixture `request` má vlastní.
- Po API přihlášení stránku otevři, nebo znovu načti.
- Adresu a data požadavku přečteš v panelu Network.
- Cesta, kterou testy obcházejí přes API, potřebuje aspoň jeden test přes UI.
- Přípravu drž ve fixture, ať se mění na jednom místě.
:::

:::zdroje
- [Playwright: API testing](https://playwright.dev/docs/api-testing) a
  [Page: request](https://playwright.dev/docs/api/class-page#page-request) – `page.request`,
  `context.request` a samostatný klient, sdílení cookies (stav k prosinci 2026).
- [Playwright: APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext) – metody
  a volba `failOnStatusCode`: ve výchozím stavu se odpověď vrátí pro každý status (stav k prosinci
  2026).
- [Playwright: Fixtures](https://playwright.dev/docs/test-fixtures) – příprava a úklid ve vlastní
  fixture (stav k prosinci 2026).
- [Chrome DevTools: Network features reference](https://developer.chrome.com/docs/devtools/network/reference?hl=en)
  – detail požadavku a záložka Payload (stav k prosinci 2026).
:::
