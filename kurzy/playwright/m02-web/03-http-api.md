---
id: m02-l03
nazev: HTTP, API a cookies
cas: 60
cil: |
  Po této lekci:
  - víš, z čeho se skládá požadavek a odpověď: metoda, status kód, hlavičky, tělo, JSON,
  - víš, jak e-shop načítá data přes API a co se děje při přihlášení (`/api/login`, cookie `sessionId`, `/api/me`),
  - umíš v panelu Network najít požadavek, přečíst jeho detail a rozhodnout, jestli je chyba ve frontendu, nebo v backendu,
  - víš, proč automatizovaný test začíná nepřihlášený.
pojmy:
  - pojem: HTTP request / response
    anglicky: HTTP request / response
    vysvetleni: |
      Jedna výměna mezi klientem a serverem. **Request** (požadavek) má metodu, adresu,
      hlavičky a někdy tělo. **Response** (odpověď) má status kód, hlavičky a obvykle tělo.
  - pojem: Status kód
    anglicky: status code
    vysvetleni: |
      Trojmístné číslo v odpovědi, které říká, jak požadavek dopadl: 2xx úspěch, 3xx je
      potřeba další krok (třeba použít uloženou kopii), 4xx problém na straně požadavku,
      5xx chyba serveru.
  - pojem: API / endpoint
    anglicky: API / endpoint
    vysvetleni: |
      **API** je rozhraní, přes které s programem pracuje jiný program. **Endpoint** je jedna
      jeho operace: metoda a adresa, například `POST /api/login`.
  - pojem: JSON
    anglicky: JavaScript Object Notation
    vysvetleni: |
      Textový formát pro přenos dat, například `{"name": "Bug Mug", "price": 299}`.
  - pojem: Cookie
    anglicky: cookie
    vysvetleni: |
      Malý kus dat, který server pošle prohlížeči hlavičkou `Set-Cookie`. Prohlížeč ho uloží
      a přikládá k dalším požadavkům na stejný server v hlavičce `Cookie`.
  - pojem: Session
    anglicky: session
    vysvetleni: |
      Záznam o přihlášení uložený **na serveru**. Prohlížeč má v cookie jen jeho identifikátor
      a server podle něj pozná, kdo se ptá.
kviz:
  - otazka: |
      Po přihlášení jako `tester` je v hlavičce pozdrav. Mezitím se restartoval
      e-shop a po obnovení stránky vidíš `GET /api/cart` se stavem 401. Požadavek přitom nese
      hlavičku `Cookie` se `sessionId`. Co se stalo?
    moznosti:
      - text: Košík je po restartu prázdný a prázdný košík server hlásí stavem 401.
        proc: |
          Prázdný košík přihlášeného uživatele vrací `200` se seznamem bez položek. `401` se týká
          přihlášení, ne obsahu košíku.
      - text: Nic neobvyklého, `GET /api/cart` vrací 401 při každém načtení stránky.
        proc: |
          Vrací ji nepřihlášenému. Po přihlášení s platnou session odpovídá `200`, takže změna
          si zaslouží vysvětlení.
      - text: Server po restartu nemá session s tímto ID, protože ji držel jen v paměti.
        spravne: true
        proc: |
          Ano. Cookie v prohlížeči zůstala, záznam na serveru zmizel. ID, ke kterému nic není,
          je pro server stejné jako žádné. Pomůže nové přihlášení.
      - text: Prohlížeč cookie poslal poškozenou, protože ji restart serveru změnil.
        proc: |
          Server nemá jak na dálku přepsat uloženou cookie bez nové odpovědi. Hodnota je stejná,
          jen na serveru k ní už nic není.
  - otazka: |
      Po nasazení nové verze vrátí `GET /api/products/999` status 200 s tělem
      `{"success":true,"product":null}`. Takový produkt neexistuje. Jak to vyhodnotíš?
    moznosti:
      - text: Bez nálezu. Server odpověděl `200` a `success` je `true`, takže požadavek uspěl.
        proc: |
          Status i příznak tvrdí úspěch, ale žádný produkt nepřišel. Test, který hlídá jen „je to
          `200`“, tuhle chybu nechá projít.
      - text: Chyba frontendu, protože stránka dostala `null` a s tím si musí poradit.
        proc: |
          Stránka by si s `null` poradit měla, ale špatný už je sám stav odpovědi. Ta vznikla
          v backendu.
      - text: Nález by to byl jen u stavu 5xx, ostatní kódy server volí podle vlastního uvážení.
        proc: |
          Význam kódů určuje standard HTTP. `404` říká, že server pro adresu nic nenašel, a klient
          se na to smí spoléhat.
      - text: Chyba backendu. Na neexistující produkt má server odpovědět `404`.
        spravne: true
        proc: |
          Ano. Status neodpovídá tomu, co se stalo. Přesně tuhle chybu umí předvést bug
          `produkt-404` v [Bug módu](#/bugy).
  - otazka: |
      Sada má dva testy. První se přihlásí jako `tester`. Druhý rovnou otevře košík a čeká
      obsah přihlášeného uživatele. Druhý selže, přestože první prošel těsně před ním. Proč?
    moznosti:
      - text: Cookie `sessionId` stihla mezi testy vypršet, protože platí jen velmi krátce.
        proc: |
          Platí hodinu (`Max-Age=3600`). Problém není čas, ale to, že druhý test cookie vůbec nemá.
      - text: Server po skončení prvního testu jeho session smazal a uživatele odhlásil.
        proc: |
          Server o testech neví a session maže při odhlášení nebo restartu. Ta první na něm dál je.
      - text: Každý test dostává nový browser context, v němž žádné cookies z dřívějška nejsou.
        spravne: true
        proc: |
          Ano. Každý test se musí přihlásit vlastními kroky nebo si přihlášení načíst. Je to
          záměr, aby na sobě testy nezávisely.
      - text: Druhý test musí před otevřením košíku počkat, než se cookie zapíše na disk.
        proc: |
          Čekání nepomůže. Cookie z prvního testu se do prostředí druhého nepřenáší vůbec.
  - otazka: |
      Při zkoumání přihlášení smažeš v DevTools cookie `sessionId` a obnovíš stránku. V hlavičce
      je zase „Přihlásit“. Co platí o session na serveru?
    moznosti:
      - text: Zanikla v okamžiku smazání, prohlížeč o tom server sám informoval.
        proc: |
          Smazání cookie žádný požadavek neposílá. Server se o něm nedozví.
      - text: Byla celá uložená v té cookie, takže se smazala spolu s ní.
        proc: |
          V cookie je jen identifikátor. Jméno, role a košík leží na serveru.
      - text: Dál existuje, prohlížeč jen přestal posílat její identifikátor.
        spravne: true
        proc: |
          Ano. Kdo má staré ID, může ho poslat znovu a server ho pozná. Session ukončí až
          odhlášení (`POST /api/logout`) nebo v tomhle e-shopu restart serveru.
      - text: Server ji smaže při první odpovědi `401`, kterou na to pošle.
        proc: |
          Požadavek bez cookie žádnou session neoznačuje, takže server nemá, co by smazal.
  - otazka: |
      V [M1](#/lekce/m01-l02/promenne-prostredi) se bug zapínal příkazem `$env:ESHOP_BUG="nadpis-preklep"`. E-shop
      proměnnou `ESHOP_BUG` nečte a často už běží z jiného terminálu. Jak se o bugu dozví?
    moznosti:
      - text: Playwright před spuštěním testů přepíše soubory e-shopu chybnou verzí.
        proc: |
          Soubory na disku se nemění. Proto běh s bugem neovlivní, co vidíš v běžném prohlížeči.
      - text: Test nejdřív pošle přihlašovací požadavek, ve kterém je bug uveden v těle.
        proc: |
          Bug se netýká přihlášení. Informaci musí nést každý požadavek, ne jen jeden.
      - text: Server si při startu testů přečte proměnnou z terminálu, ze kterého běží testy.
        proc: |
          Server proměnnou nečte, rozhoduje se podle hlavičky požadavku a globálního Bug módu.
          Navíc běžící proces nevidí pozdější změny proměnných v cizím terminálu.
      - text: Playwright přidává ke každému požadavku hlavičku `x-eshop-bug` se jménem bugu.
        spravne: true
        proc: |
          Ano. Proměnnou přečte `playwright.config.ts` a nastaví `extraHTTPHeaders`. Server se
          u každého požadavku podívá do hlavičky.
cviceni:
  - id: m02-c03
    nazev: Přihlášení a košík v panelu Network
    overeni: rucni
---

{{grafika m02-l03-kresba | V šatně ti podle čísla na lístku najdou kabát. Stejně tak server podle ID v cookie najde záznam o tvém přihlášení.}}

[Lekce 1](#/lekce/m02-l01/zdroj-stranky-a-dom) ukázala, že karty produktů nejsou v HTML od serveru a do DOM je doplní
skript. Data si k tomu musí vyžádat. Tahle lekce ukazuje, jak taková výměna mezi prohlížečem a
serverem vypadá a jak ji sledovat v panelu **Network**.

:::proc
Stránka je jen polovina aplikace. Druhá běží na serveru: drží produkty, ověřuje heslo a pamatuje
si košík. Test, který kliká ve stránce, spouští obě. Znalost HTTP se hodí ve čtyřech situacích:

- **čekání:** data přijdou se zpožděním, takže test někdy čeká na konkrétní odpověď
  (to řeší [M6](#/lekce/m06-l03/waitforresponse)),
- **přihlášení:** je to cookie v prohlížeči, a proto každý test začíná bez něj
  (proč, rozebírá [M7](#/lekce/m07-l02/co-ma-test-pro-sebe-a-co-sdili)),
- **API testy a mockování:** stejné adresy jde testovat přímo nebo jejich odpovědi podvrhnout
  (obojí se naučíš v [M10](#/lekce/m10-l01)),
- **ladění:** spadlý test má často vysvětlení v tom, co server odpověděl
  (jak ji tam najít, ukáže [M8](#/lekce/m08-l02/network-co-server-opravdu-poslal)).
:::

:::tester
Otázka „je to chyba frontendu, nebo backendu?“ padá u spousty bug reportů. Panel Network na ni
dává odpověď s důkazem: ukazuje, co stránka odeslala a co dostala zpátky. Report s metodou,
adresou, stavem a tělem odpovědi se řeší rychleji než věta „nefunguje přihlášení“.
:::

## Požadavek a odpověď

Komunikace na webu má dvě strany. **Klient** (prohlížeč, v testech i Playwright) pošle
**požadavek** (*request*) a **server** pošle **odpověď** (*response*). Pravidla té výměny určuje
protokol **HTTP**.

V e-shopu je serverem program `kurzy/playwright/eshop/server.js`, kterému se říká **backend**.
Soubory v `eshop/public/` jsou **frontend**: server je jen pošle, ale běží až v prohlížeči.

Přihlášení jako HTTP, zkráceně:

```http
POST /api/login HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{"username":"tester","password":"test123"}
```

A odpověď serveru:

```http
HTTP/1.1 200 OK
Set-Cookie: sessionId=session_1798390957585_5fwbw2172; Max-Age=3600; Path=/; Expires=Sun, 27 Dec 2026 18:02:37 GMT; HttpOnly
Content-Type: application/json; charset=utf-8

{"success":true,"user":{"username":"tester","name":"Test Analytik","role":"user"},"sessionId":"session_1798390957585_5fwbw2172"}
```

| Část | V požadavku | V odpovědi |
|---|---|---|
| První řádek | **metoda** a cesta (`POST /api/login`) | **status kód** (`200 OK`) |
| **Hlavičky** (*headers*) | údaje o požadavku: typ těla, cookies | údaje o odpovědi: typ těla, `Set-Cookie` |
| **Tělo** (*body*) | data, která posíláš | data, která dostáváš |

Ne každý požadavek má tělo. `GET` ho obvykle nemá, všechno potřebné je v adrese.

### Metody: co se má stát

| Metoda | Význam | V e-shopu |
|---|---|---|
| `GET` | pošli mi data | `GET /api/products`, `GET /api/me` |
| `POST` | zpracuj, co ti posílám | `POST /api/login`, `POST /api/cart/add` |
| `PUT` | nastav tento obsah | `PUT /api/cart/6` (množství v košíku) |
| `DELETE` | odstraň | `DELETE /api/cart/6` (odebrání z košíku) |

Adresa může za otazníkem nést parametry (*query string*):
`/api/products?category=knihy&sort=price-asc`. Takhle stránka produktů posílá serveru filtry.

### Status kódy: jak to dopadlo

| Skupina | Význam | Příklady z e-shopu |
|---|---|---|
| **2xx** | povedlo se | `200`: přihlášení, seznam produktů |
| **3xx** | je potřeba další krok | `304 Not Modified`: uložená kopie pořád platí, použij ji |
| **4xx** | problém na straně požadavku | `400`: zpráva z kontaktu kratší než 10 znaků. `401`: chybí platné přihlášení nebo je špatné heslo. `403`: `tester` chce `/api/admin/stats`. `404`: produkt 999 neexistuje |
| **5xx** | server platný požadavek nezvládl | `500`: chyba uvnitř serveru |

:::pozor 4xx není automaticky bug
`401` po špatném hesle je správné chování, `404` u neexistujícího produktu také. Bug je, když
status **neodpovídá situaci**: `200` pro neexistující produkt, `200` pro špatné heslo, nebo `401`
hned po úspěšném přihlášení. Otázka nezní „je odpověď `200`?“, ale „odpovídá tomu, co se mělo
stát?“.
:::

### Hlavičky

Hlavičky mají tvar `název: hodnota`. V téhle lekci potřebuješ `Content-Type` (co je v těle),
`Set-Cookie` (server žádá o uložení cookie) a `Cookie` (prohlížeč ji posílá zpátky).

Aplikace si může zavést i vlastní hlavičku. E-shop má `x-eshop-bug` a přes ni funguje bug mód
z [M1](#/lekce/m01-l02/cesta-bugu-z-terminalu-do-e-shopu). `playwright.config.ts` přečte proměnnou `ESHOP_BUG`:

```ts
// hlavička se přidá ke každému požadavku z testu, jen když je proměnná nastavená
extraHTTPHeaders: bug ? { 'x-eshop-bug': bug } : undefined,
```

Server se u požadavku podívá do hlavičky a podle ní předvede chybu. Proto ji vidí jen ten běh,
který ji posílá.

## API a JSON: data místo stránek

**API** (*Application Programming Interface*) je rozhraní, přes které s programem pracuje jiný
program. E-shop má na adresách `/api/...` rozhraní, které místo stránek vrací data. Jedné
operaci, tedy metodě a adrese, se říká **endpoint**.

Data putují ve formátu **JSON**. Takhle odpoví `GET /api/products/6`:

```json
{
  "success": true,
  "product": {
    "id": 6,
    "name": "Bug Mug",
    "price": 299,
    "category": "doplňky",
    "image": "/images/products/bug-mug.webp",
    "stock": 100,
    "description": "Hrnek \"It's not a bug, it's a feature\""
  }
}
```

Čtení je přímočaré: `{ }` je objekt s dvojicemi `"klíč": hodnota`, `[ ]` je seznam a hodnotou
bývá text v uvozovkách, číslo, `true`, `false` nebo `null`. JSON vychází ze zápisu objektů
v JavaScriptu, v [M4](#/lekce/m04-l02/json-vs-objekt) se k němu kurz vrátí.

### Jak stránka produktů načte data

Skript stránky posílá požadavky funkcí prohlížeče `fetch`:

```text
fetch('/api/products?' + params.toString())
```

Server vrátí JSON se seznamem a skript z něj vyrobí karty v DOM. Nová volba kategorie znamená
nový požadavek a nové karty. U pole „Hledat“ skript čeká, až psaní na 300 ms ustane, a teprve
pak požadavek pošle. Této technice se říká *debounce*.

```mermaid
sequenceDiagram
  participant B as Prohlížeč
  participant S as Server
  B->>S: GET /api/products?category=knihy
  S-->>B: 200 a JSON se 2 produkty
  Note over B: skript překreslí karty v DOM
```

Mezi kliknutím a novým obsahem je proto vždy prodleva. Člověk ji sotva postřehne, test ano.

:::zkus
1. Otevři [detail hrnku](http://localhost:3000/product.html?id=6), potom DevTools (`F12`) se
   záložkou **Network** a stránku obnov (`F5`). Klikni na požadavek `6` a na záložku
   **Preview**.
2. Do adresního řádku napiš `localhost:3000/api/products/999`. Jaký je status a co je v těle?

:::odpoved
1. Stránka detailu poslala `GET /api/products/6`. V Preview je stejný JSON jako výše.
2. `404` a `{"success":false,"message":"Produkt nenalezen"}`. API jde zavolat i bez stránky.
   Takový požadavek má jiný typ než `fetch`, takže filtr **Fetch/XHR** ho skryje.
:::
:::

## Přihlášení krok za krokem

HTTP je **bezstavový** protokol: každý požadavek musí dávat smysl sám o sobě a server si z něj
nevyvodí, kdo se ptal před chvílí. Přihlášení proto e-shop drží pomocí session a cookie.

```mermaid
sequenceDiagram
  participant B as Prohlížeč
  participant S as Server
  B->>S: POST /api/login se jménem a heslem
  Note over S: ověří heslo a založí session
  S-->>B: 200 a Set-Cookie sessionId
  Note over B: uloží cookie a po 1 s přejde na /
  B->>S: GET /api/me s hlavičkou Cookie
  S-->>B: 200 a údaje o uživateli
```

1. Skript přihlašovací stránky pošle **`POST /api/login`** se jménem a heslem v těle.
2. Server heslo ověří, založí **session** (záznam ve své paměti) a její ID pošle v hlavičce
   `Set-Cookie: sessionId=…; Max-Age=3600; Path=/; Expires=…; HttpOnly`.
3. Prohlížeč **cookie** uloží a od té chvíle ji přikládá ke každému požadavku na server.
4. Stránka ukáže „Přihlášení úspěšné!“ a po 1 s přejde na `/`.
5. Domovská stránka zavolá **`GET /api/me`**. Server podle ID z cookie najde session a vrátí
   uživatele. Skript napíše do hlavičky „Ahoj, Test Analytik!“.

Při špatném hesle server vrátí `401` s tělem
`{"success":false,"message":"Neplatné přihlašovací údaje"}` a žádnou cookie. Hlášku na stránce
skript vzal z pole `message`.

### Cookie a session

| | Cookie | Session |
|---|---|---|
| Kde je | v prohlížeči | na serveru, v e-shopu v paměti |
| Co obsahuje | jen ID | kdo je přihlášený a jeho košík |
| Kdy zaniká | po vypršení (1 hodina) nebo odhlášení | při odhlášení nebo restartu serveru |

`sessionId` funguje jako číslo tiketu: samo nic neříká, všechno podstatné je v systému. Kdo ho
ale zná, může se za uživatele vydávat. Cookie proto má příznak **`HttpOnly`**: JavaScript stránky
ji nepřečte, `document.cookie` v Console vrátí prázdný řetězec. Prohlížeč ji serveru posílá dál.
Uložené cookies ukazuje panel **Application** (v části Storage položka Cookies).

Smazání cookie v prohlížeči session na serveru neukončí. Server o něm neví a staré ID by přijal
dál.

### Dvě 401 u nepřihlášeného

Na domovské stránce i na produktech vidí nepřihlášený návštěvník v Console dvě chyby `401`.
Skript se totiž při každém načtení ptá na dvě věci:

- `GET /api/me`: kdo je přihlášený? Podle odpovědi ukáže buď pozdrav, nebo odkazy „Přihlásit“
  a „Registrace“.
- `GET /api/cart`: kolik je v košíku? Když to nezjistí, nechá počítadlo na nule.

Bez cookie server nemá koho najít a na obojí správně odpoví `401`. Konzole přesto každou odpověď
4xx vypíše červeně. Seznam produktů přihlášení nevyžaduje, proto `GET /api/products` vrací `200`.
Stejná `401` **po přihlášení** by už chyba byla.

### Proč test začíná nepřihlášený

Playwright dává každému testu nový **browser context**: izolované prostředí podobné novému
anonymnímu oknu, s vlastními cookies a úložištěm. Přihlášení z jednoho testu se do druhého
nedostane. Je to záměr: test jde spustit samostatně a selhání jiného testu ho neshodí.

Přihlášení si tedy každý test musí zařídit. Jak ho jednou uložit a znovu načíst
(`storageState`), ukáže [M10](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou).

## Panel Network

Panel **Network** zaznamenává požadavky stránky, dokud jsou DevTools otevřené. Otevři ho proto
**před** akcí, kterou chceš sledovat, nebo stránku obnov. Nahoře nastav:

- **Preserve log:** seznam se nesmaže, když stránka přejde jinam. Bez něj po přihlášení zmizí
  samotný požadavek `login`.
- **Disable cache:** prohlížeč nepoužije uložené kopie. Bez toho se místo `200` může objevit
  `304`.
- **Fetch/XHR:** jen požadavky, které posílá JavaScript. Obrázky, styly a samotná stránka se
  skryjí.

V seznamu je ve sloupci **Name** konec adresy (`login`, `me`, `cart`, `products`) a ve sloupci
**Status** kód. Klik na řádek otevře detail:

| Záložka | Co v ní najdeš |
|---|---|
| **Headers** | oddíl **General** s adresou, metodou a stavem, dále **Response Headers** a **Request Headers** |
| **Payload** | data, která požadavek nesl: tělo nebo parametry z adresy |
| **Preview** | odpověď naformátovaná, JSON jako rozbalovací strom |
| **Response** | tělo odpovědi jako text |
| **Cookies** | cookies poslané s požadavkem |

### Frontend, nebo backend?

Panel Network ukazuje hranici mezi oběma. Postup:

1. **Odešel požadavek vůbec?** Když ne, zastavilo to něco ve stránce: skript nebo kontrola
   formuláře.
2. **Odešlo v něm to správné?** Zkontroluj metodu, adresu a Payload. Chyba tady je na straně
   frontendu.
3. **Odpovídá status a tělo situaci?** Když ne, jde o backend.
4. **Odpověď je správná, ale stránka ukazuje něco jiného?** Frontend s ní zachází špatně.

Příklad: s bugem `login-bez-hlasky` po špatném hesle stránka neukáže nic. V Network je
`POST /api/login` se stavem `401` a se zprávou v těle. Server odpověděl správně, hlášku
nezobrazila stránka.

## Cvičení: přihlášení a košík v panelu Network

{{cviceni m02-c03}}

Cvičení je ruční a na všechny otázky stačí panel Network. Zkontroluj, že je [Bug mód](#/bugy)
vypnutý. Na [domovské stránce](http://localhost:3000) se odhlas, pokud je v hlavičce pozdrav.
Pak otevři [přihlášení](http://localhost:3000/login.html), DevTools, **Network**, zapni
**Preserve log**, **Disable cache** a **Fetch/XHR**. Odpovědi si piš do poznámek pod lekcí,
porovnej je s řešením a na kartě klikni na **Hotovo**.

1. **Špatné heslo.** Zadej `tester` a heslo `spatne`. Jaká je metoda, adresa a status požadavku?
   Co je v Payload a co v Preview? Přišla cookie?
2. **Správné heslo.** Zadej `test123`. Jaký status má druhý `login`? Najdi v Response Headers
   `Set-Cookie`: jak se cookie jmenuje, jak dlouho platí a co znamená příznak `HttpOnly`?
3. **Po přesměrování.** Které tři požadavky následují? Co má `me` v Preview a v Request Headers?
   Porovnej hlavičku `Cookie` s krokem 2.
4. **Košík.** Na [produktech](http://localhost:3000/products.html) přidej do košíku **Bug Mug**.
   Co odešlo (metoda, adresa, Payload) a co server odpověděl? Který požadavek následuje hned
   potom a co vrací?
5. **Filtry.** Vyber kategorii **Doplňky** a potom do pole „Hledat“ plynule napiš `mug`. Jaké
   parametry mají požadavky `products` a kolik jich při psaní odešlo?
6. **Odhlášení.** Klikni na **Odhlásit**. Který požadavek odešel, co dělá `Set-Cookie` v jeho
   odpovědi a jaký status má následující `me`?

:::odpoved
1. `POST` na `/api/login`, `401`. Payload: `username` je `tester`, `password` je `spatne`.
   Preview: `success` je `false`, `message` je „Neplatné přihlašovací údaje“. Hlavička
   `Set-Cookie` v odpovědi není.
2. `200`. Cookie `sessionId`, `Max-Age=3600`, tedy 1 hodina, `Path=/` (platí pro celý web).
   Kvůli `HttpOnly` ji skript stránky nepřečte.
3. `me`, `cart` a `products`. `me` vrací `200` a uživatele `tester` se jménem „Test Analytik“.
   V Request Headers je `Cookie: sessionId=…` se stejnou hodnotou, jakou poslal `Set-Cookie`.
4. `POST /api/cart/add` s `{"productId":6,"quantity":1}`. Odpověď:
   `{"success":true,"message":"Bug Mug přidán do košíku","itemCount":1}`. Hned potom `GET
   /api/cart`, podle kterého se obnoví počítadlo: jedna položka, `itemCount` 1, `total` 299.
5. Po výběru kategorie `category=doplňky` (v adrese zakódované jako `dopl%C5%88ky`, Payload ho
   ukazuje čitelně). Po napsání `mug` odejde jeden požadavek se `search=mug` i kategorií a
   v Preview je `total` 1. Při pauze delší než 300 ms mezi písmeny jich bude víc.
6. `POST /api/logout`, `200`. `Set-Cookie: sessionId=; Path=/; Expires=Thu, 01 Jan 1970
   00:00:00 GMT` nastaví prázdnou cookie s datem v minulosti, takže ji prohlížeč zahodí. `me`
   potom vrací `401`.
:::

:::kapota Nález, který je vidět jen v síti
Odpověď `POST /api/login` posílá `sessionId` nejen v cookie, ale i v těle JSON. Ochrana
`HttpOnly` tím slábne: skript stránky, který tělo odpovědi čte, ID dostane. Ve skutečném projektu
by to patřilo do bezpečnostního review.

Heslo je v Payload čitelné. U přihlášení to tak funguje, obsah po cestě chrání HTTPS. Cvičný
e-shop běží jen lokálně přes HTTP.
:::

:::omyly
- **Sdílený záznam s heslem.** Payload a `Cookie` v bug reportu prozradí heslo nebo platnou
  session. U skutečných účtů je před odesláním začerni.
:::

:::shrnuti
- **Požadavek** nese metodu, adresu, hlavičky a někdy tělo. **Odpověď** status kód, hlavičky
  a tělo.
- Status musí **odpovídat situaci**, 4xx samo o sobě bug není.
- **Endpoint** je metoda a adresa. Data putují jako **JSON**, stránka si je bere přes `fetch`.
- Přihlášení: `POST /api/login`, `Set-Cookie`, potom `Cookie` v každém dalším požadavku.
- **Cookie** je ID v prohlížeči, **session** záznam na serveru.
- Každý test má vlastní browser context, takže začíná bez cookies.
- V Network zapni **Preserve log**, **Disable cache** a **Fetch/XHR**.
:::

:::zdroje
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) a
  [RFC 6265: HTTP State Management](https://www.rfc-editor.org/rfc/rfc6265.html)
  – bezstavovost, metody, status kódy, `Set-Cookie`, `HttpOnly` a identifikátor session (stav
  k prosinci 2026).
- [MDN: HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies),
  [Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch),
  [Working with JSON](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON)
  a [API](https://developer.mozilla.org/en-US/docs/Glossary/API)
  – cookies, `fetch`, JSON a význam zkratky API (stav k prosinci 2026).
- [Chrome DevTools: Network features reference](https://developer.chrome.com/docs/devtools/network/reference?hl=en)
  a [Cookies](https://developer.chrome.com/docs/devtools/application/cookies?hl=en)
  – panel Network, Preserve log, Disable cache, filtr, záložky detailu a přehled cookies (stav
  k prosinci 2026).
- [Playwright: Isolation](https://playwright.dev/docs/browser-contexts),
  [Authentication](https://playwright.dev/docs/auth) a
  [Network](https://playwright.dev/docs/network)
  – nový context pro každý test, uložené přihlášení a práce se sítí v testech (stav k prosinci
  2026).
:::
