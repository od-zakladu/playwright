---
id: m05-l03
nazev: Filtrování, řetězení a více prvků
cas: 70
cil: |
  Po této lekci:
  - rozumíš strict mode: proč akce skončí chybou, když lokátor najde víc prvků, a umíš tu hlášku přečíst,
  - umíš lokátor zúžit řetězením a filtrem (`hasText`, `has`, `hasNot`, `hasNotText`),
  - víš, kdy jsou `first()`, `last()` a `nth()` v pořádku a kdy problém jen schovávají,
  - umíš pracovat se seznamem prvků (`toHaveCount`, `count()`, `allTextContents()`) a ověřit pořadí cen.
pojmy:
  - pojem: Strict mode
    vysvetleni: |
      Pravidlo Playwrightu pro operace, které potřebují jeden konkrétní prvek (kliknutí, vyplnění,
      přečtení textu, `toBeVisible`): lokátor musí popisovat **právě jeden**. Když jich najde víc,
      operace skončí chybou `strict mode violation` a nevybere si za tebe.
  - pojem: Řetězení lokátorů
    anglicky: locator chaining
    vysvetleni: |
      Volání lokátoru na jiném lokátoru, například
      `page.getByRole('navigation').getByRole('link', { name: 'Produkty' })`. Druhý krok hledá jen
      uvnitř prvků, které našel první.
  - pojem: Filtr lokátoru
    anglicky: locator filter
    vysvetleni: |
      Metoda `filter()`, která z nalezených prvků ponechá jen ty, které obsahují daný text
      (`hasText`) nebo prvek popsaný jiným lokátorem (`has`), případně je neobsahují
      (`hasNotText`, `hasNot`).
kviz:
  - otazka: |
      `page.getByRole('navigation').getByRole('link', { name: 'Produkty' }).click()` na domovské
      stránce funguje. Na detailu produktu tentýž řádek skončí `strict mode violation ...
      resolved to 2 elements`. Jak ho opravíš?
    moznosti:
      - text: "Vnější krok pojmenuji: `getByRole('navigation', { name: 'Hlavní navigace' })`."
        spravne: true
        proc: |
          Ano. Na detailu jsou dvě navigace, hlavní a drobečková. Nejednoznačný je první krok
          řetězu, takže se jménem upřesní ten.
      - text: "Řetěz nechám být a před `click()` doplním `first()`, ať se vezme první z obou nálezů."
        proc: |
          Klikne se, ale jen proto, že hlavní navigace stojí v HTML před drobečkovou. Lokátor tím
          neříká, kterou navigaci myslíš.
      - text: "Do vnitřního kroku přidám `exact: true`, aby se jméno odkazu porovnalo celé, a ne jen jeho část."
        proc: |
          Oba nalezené odkazy se jmenují přesně „Produkty“, každý v jiné navigaci. `exact` pomáhá
          proti části textu, ne proti dvěma stejným jménům.
      - text: "Zvětším timeout kliknutí, ať má druhá navigace čas ze stránky zmizet."
        proc: |
          Strict mode na timeout nečeká, chyba přijde hned. A drobečková navigace na detailu
          zůstává.
  - otazka: |
      Test má přidat do košíku knihu Playwright Handbook:

      ```ts
      await page.getByRole('article')
        .filter({ hasText: 'Playwright' })
        .getByRole('button', { name: 'Do košíku' })
        .click();
      ```

      Co se v katalogu stane?
    moznosti:
      - text: Klikne na knihu, protože je v katalogu dřív než ostatní karty se slovem Playwright.
        proc: |
          Akce si z více shod první nevybírá. To by udělalo jen výslovné `first()`.
      - text: Klikne na knihu, protože `hasText` hledá jen v nadpisu karty.
        proc: |
          `hasText` hledá v textu celé karty včetně popisu a štítků. Na nadpis se omezí až `has`
          s lokátorem nadpisu.
      - text: Skončí na strict mode, protože slovo Playwright mají v textu dvě karty.
        spravne: true
        proc: |
          Ano. Druhá je plakát Selenium vs Playwright Poster. Filtr musí obsahovat to, čím se
          hledaná karta liší, například `hasText: 'Playwright Handbook'`.
      - text: Skončí na timeoutu, protože tlačítko se jmenuje jinak než jeho nápis.
        proc: |
          Jméno „Přidat Playwright Handbook do košíku“ text „do košíku“ obsahuje a část jména bez
          `exact` stačí.
  - otazka: |
      Při revizi kódu narazíš na čtyři řádky, které vybírají prvek podle pozice. Který je v
      pořádku?
    moznosti:
      - text: "`karty.nth(5)` v testu, který přidává do košíku Bug Mug."
        proc: |
          Šestá karta je Bug Mug jen při výchozím řazení a dnešním sortimentu. Zboží má jméno,
          patří do lokátoru.
      - text: "`karty.first()` v testu, který po seřazení ověřuje nejlevnější zboží."
        spravne: true
        proc: |
          Ano. Tady je pozice přímo předmětem ověření: na prvním místě musí být nejlevnější
          produkt.
      - text: "`getByRole('link', { name: 'Produkty' }).first()` v testu hlavní nabídky."
        proc: |
          `first()` tu jen umlčuje strict mode. Test nabídky má říct, že chce odkaz v navigaci.
      - text: "`getByRole('button', { name: 'Do košíku' }).first()` v testu košíku pro knihu."
        proc: |
          Kniha je první jen náhodou. Po přeřazení se do košíku dostane jiné zboží a test si toho
          u samotného kliknutí nevšimne.
  - otazka: |
      Po výběru „Cena: nejnižší“ test udělá `await expect(karty).toHaveCount(8)`, potom přečte
      ceny přes `allTextContents()` a porovná je se seřazenou kopií. Občas selže, přestože
      řazení funguje. Proč?
    moznosti:
      - text: Aserce `toHaveCount` počká na odpověď serveru, ale `allTextContents()` ji zahodí.
        proc: |
          `toHaveCount` o požadavcích na server nic neví, sleduje jen počet prvků.
      - text: Metoda `allTextContents()` vrací ceny v náhodném pořadí, ne v tom, v jakém stojí na stránce.
        proc: |
          Vrací texty v pořadí prvků v dokumentu. Problém je v okamžiku, kdy čte.
      - text: Osm karet je na stránce už před řazením, takže se může přečíst ještě starý seznam.
        spravne: true
        proc: |
          Ano. Aserce na počet platí hned a na nic nepočká. Synchronizační bod musí být něco,
          co začne platit až po změně, třeba název první karty.
      - text: Porovnávací funkce `(a, b) => a - b` neumí ceny s mezerou mezi tisíci.
        proc: |
          Porovnává už čísla. Mezery musí odstranit převod textu na číslo, a kdyby to nedělal,
          selhalo by to jinak a pokaždé.
  - otazka: |
      Kolega napsal pomocnou funkci `naCislo` jako `return Number(text)`. Ceny vypadají jako
      „599 Kč“ (převod textu na číslo vysvětlila [M4](#/lekce/m04-l01/operatory)). Test potom ověří `toHaveLength(8)` a shodu se seřazenou
      kopií. Jak dopadne?
    moznosti:
      - text: Spadne na `toHaveLength`, protože nepřevedené hodnoty se do pole nedostanou.
        proc: |
          `map` vrací pole stejné délky. Z každé ceny vznikne `NaN`, ale vznikne.
      - text: Spadne s typovou chybou, protože `Number` nepřijme text s písmeny.
        proc: |
          `Number('599 Kč')` je platné volání, jen vrátí `NaN`. Žádná chyba nevznikne.
      - text: Projde jen se správným řazením, protože texty z karet se porovnají stejně spolehlivě jako čísla.
        proc: |
          Po `Number` už v poli žádný text ani použitelné číslo není, jen `NaN`.
      - text: Projde i s rozbitým řazením, v poli je osm hodnot `NaN` a `toEqual` je bere jako shodné.
        spravne: true
        proc: |
          Ano. Porovnávací funkce vrací `NaN`, pořadí se nezmění a `NaN` proti `NaN` `toEqual`
          uzná. Proto ověř, že každá cena je větší než 0.
  - otazka: |
      Lokátor `karty` popisuje všech osm karet. Které z těchto řádků proběhnou bez
      `strict mode violation`? (vyber všechny)
    vice: true
    moznosti:
      - text: "`await karty.count()`"
        spravne: true
        proc: Ano. Zjistit počet nalezených prvků je smyslem této metody.
      - text: "`await karty.textContent()`"
        proc: |
          Ne. `textContent()` čte text jednoho prvku a osm shod skončí chybou.
      - text: "`await expect(karty).toHaveCount(8)`"
        spravne: true
        proc: Ano. Aserce na počet pracuje se všemi nalezenými prvky.
      - text: "`await expect(karty.getByRole('heading')).toHaveText('Bug Mug')`"
        proc: |
          Ne. Jeden očekávaný text znamená jeden prvek. Nadpisů je osm a lokátor se nezúží podle
          toho, co čekáš.
      - text: "`await karty.getByRole('heading').allTextContents()`"
        spravne: true
        proc: Ano. Vrátí pole textů všech nalezených nadpisů.
cviceni:
  - id: m05-c03
    nazev: Řazení podle ceny
    soubor: cviceni/m05/03-razeni.spec.ts
    reseni: reseni/m05/03-razeni.spec.ts
    bug: razeni-ceny
---

{{grafika m05-l03-kresba | Když karty v katalogu vyfiltruješ podle textu „Bug Mug“, z osmi ti zůstane jediná – ta s hrnkem.}}

Katalog má osm karet a v každé odkaz „Detail“ a tlačítko „Do košíku“. Odkaz „Produkty“ je v
navigaci i v patičce. V této lekci se naučíš mířit na jeden prvek mezi podobnými a pracovat s
celým seznamem najednou. Na konci napíšeš test, který ověří řazení podle ceny na všech osmi
cenách.

:::proc
V [lekci 1](#/lekce/m05-l01) a [lekci 2](#/lekce/m05-l02) šlo o to, jak prvek popsat rolí,
jménem nebo popiskem. Jakmile stejný popis sedí na víc prvků, potřebuješ dvě další dovednosti:
**zúžit** lokátor na ten správný a **pracovat se seznamem**, tedy s počtem, texty a pořadím.

Stavíš na [polích a metodě `map`](#/lekce/m04-l02/map-filter-find), na [funkcích](#/lekce/m04-l03) a na
[`await`](#/lekce/m04-l04/await-a-async). Rozdíl mezi operacemi, které čekají, a jednorázovým čtením pak
rozvine [M6 · Web-first aserce](#/lekce/m06-l02/anti-pattern-precist-a-porovnat).
:::

:::tester
Krok test casu nezní „klikni na šesté tlačítko Do košíku“. Zní „v kartě produktu **Bug Mug**
klikni na **Do košíku**“. Nejdřív určíš **kontext** (kartu), potom **prvek v něm**. Přesně to
dělá řetězení a filtrování.

Ověření řazení znáš taky. Při ručním testu projdeš celý seznam a hlídáš, že žádná cena není
menší než ta před ní. Pohled na první položku nestačí.
:::

## Strict mode: popis sedí na víc prvků

Se zúžením odkazu na navigaci už máš zkušenost z [Codegenu](#/lekce/m03-l01/vyber-lokatoru-bez-nahravani),
[UI Mode](#/lekce/m03-l02/pick-locator-nad-snapshotem) a [M3 · anatomie testu](#/lekce/m03-l03/test-radek-po-radku), kde je řetěz s „Hlavní
navigace“. Tady je celý mechanismus. Na domovské stránce je odkaz „Produkty“
dvakrát, v hlavní navigaci a v patičce:

```ts
await page.goto('/');
await page.getByRole('link', { name: 'Produkty' }).click();
```

Playwright 1.65 skončí touto chybou:

```text
Error: locator.click: Error: strict mode violation: getByRole('link', { name: 'Produkty' }) resolved to 2 elements:
    1) <a class="nav-link" href="/products.html">Produkty</a> aka getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Produkty' })
    2) <a href="/products.html">Produkty</a> aka getByRole('contentinfo').getByRole('link', { name: 'Produkty' })

Call log:
  - waiting for getByRole('link', { name: 'Produkty' })
```

Čti ji odshora:

- **`strict mode violation`** říká, že operace chtěla jeden prvek a popis jich sedí víc.
- **`resolved to 2 elements`** udává, kolik jich je.
- **Očíslované řádky** ukazují HTML každého nálezu a za slovem `aka` lokátor, který by mířil
  jen na něj. Patička má roli `contentinfo`.

Chyba přijde **hned**, na žádný timeout se nečeká. Delší limit proto nic neopraví.

Návrh za `aka` ber jako nápovědu, čím se prvky liší, ne jako hotovou opravu. Při kliknutí na
odkaz „Detail“ v katalogu vypadají šestý a sedmý nález takhle (výňatek z osmi):

```text
    6) <a href="/product.html?id=6" class="btn btn-secondary btn-small">↵                                    Detail↵     …</a> aka getByRole('link', { name: 'Detail' }).nth(5)
    7) <a href="/product.html?id=7" class="btn btn-secondary btn-small">↵                                    Detail↵     …</a> aka locator('article:nth-child(7) > .product-actions > .btn.btn-secondary')
```

Playwright tu nabízí pořadí a CSS cestu, tedy přesně ty vazby, které [lekce 1](#/lekce/m05-l01/hierarchie-lokatoru)
označila za křehké.

### Nula, jeden, víc prvků

Pravidlo říká dokumentace jednou větou: lokátory jsou striktní, takže operace, která potřebuje
cílový prvek, skončí výjimkou, když se najde víc než jeden. Operace nad celým seznamem fungují
dál.

| Operace | Žádný prvek | Víc prvků |
|---|---|---|
| `click()`, `fill()`, `textContent()` | čeká, až se objeví, nakonec timeout | strict mode violation |
| `isVisible()` | hned vrátí `false` | strict mode violation |
| `toBeVisible()`, `toHaveText('…')` | zkouší 5 s, pak `element(s) not found` | strict mode violation |
| `toHaveCount(n)` | čeká, až bude prvků `n` | čeká, až bude prvků `n` |
| `count()` | hned vrátí `0` | vrátí jejich počet |
| `allTextContents()` | hned vrátí `[]` | vrátí texty všech |

Platí to i pro aserce. `toBeVisible()` na osmi tlačítkách „Do košíku“ neznamená „aspoň jedno je
vidět“, skončí stejnou chybou.

### Proč je to dobře

Kdyby Playwright tiše vzal první shodu, test by mohl klikat na jiný prvek, než myslíš, a přesto
projít. Chyba místo toho ukáže, že popis je neúplný, stejně jako krok „klikni na tlačítko“ na
obrazovce s osmi tlačítky.

## Řetězení: hledej uvnitř

Lokátor má stejné metody `getBy…` jako `page`. Zavolané na lokátoru hledají jen **uvnitř**
toho, co našel:

```ts
await page.getByRole('navigation').getByRole('link', { name: 'Produkty' }).click();
```

```mermaid
flowchart LR
  A["page"] --> B["navigace"]
  B --> C["odkaz Produkty uvnitř ní"]
  C --> D["1 prvek"]
```

Celý řetěz je pořád jeden [líný lokátor](#/lekce/m05-l01/lokator-je-popis-ne-prvek), jak ho popsala lekce 1. Vyhodnotí se až při akci.

Řetěz podle oblastí, které vnímá uživatel: navigace, karta, formulář. Řetěz `div` v `div` by byl
stejně křehký jako dlouhý CSS selektor.

:::pozor I první krok může najít víc prvků
Na detailu produktu jsou dvě navigace, hlavní a drobečková („Navigační cesta“). Řetěz z ukázky
tam skončí strict mode violation se dvěma nálezy. Vnější krok proto pojmenuj:

```ts
// /product.html?id=6
await page.getByRole('navigation', { name: 'Hlavní navigace' })
  .getByRole('link', { name: 'Produkty' })
  .click();
```

Bez řetězení najde `getByRole('link', { name: 'Produkty' })` na detailu dokonce tři odkazy,
protože část jména má i „Zpět na produkty“ (porovnávání jména ukázala [lekce 2](#/lekce/m05-l02/kdyz-cast-textu-zradi)).
:::

## Filtry: „karta, ve které je…“

Karta produktu má roli `article`, ale [žádné přístupné jméno](#/lekce/m05-l02/level-checked-a-dalsi-volby) (to ukázala lekce 2), takže ji nejde
vybrat volbou `name`. Vybereš ji podle **obsahu** metodou `filter()`:

```ts
await page.goto('/products.html');
const karty = page.getByRole('article');
const bugMug = karty.filter({ hasText: 'Bug Mug' });

await bugMug.getByRole('button', { name: 'Do košíku' }).click();
// nepřihlášený zákazník dostane výzvu, podle ní poznáš, že klik proběhl
await expect(page.getByText('Pro přidání do košíku se přihlaste')).toBeVisible();
```

To je krok „v kartě Bug Mug klikni na Do košíku“ přepsaný do kódu. V katalogu je osm tlačítek s
tímto nápisem, uvnitř vyfiltrované karty zbude jedno.

| Filtr | Ponechá karty, které | Příklad | Na katalogu |
|---|---|---|---|
| `hasText` s řetězcem | mají někde uvnitř daný text | `{ hasText: 'Bug Mug' }` | 1 |
| `hasText` s regulárním výrazem | mají text odpovídající vzoru | `{ hasText: /Posledních \d+ ks/ }` | 2 |
| `has` | obsahují prvek podle lokátoru | `{ has: page.getByRole('heading', { name: 'Bug Mug' }) }` | 1 |
| `hasNotText` | daný text nemají | `{ hasNotText: 'Skladem' }` | 2 |
| `hasNot` | takový prvek neobsahují | `{ hasNot: page.getByText('Skladem') }` | 2 |

Řetězec v `hasText` a `hasNotText` se hledá jako část textu a bez ohledu na velikost písmen,
takže `'bug mug'` najde totéž. Dvě karty bez „Skladem“ jsou ty se štítkem „Posledních … ks“,
TypeScript Masterclass a Testing Laptop.

Filtry můžeš spojit v jednom volání (`{ hasText: 'Playwright', hasNotText: 'Poster' }`) nebo
zavolat `filter()` víckrát za sebou. Obojí tu nechá jedinou kartu, Playwright Handbook.

Dvě věci si ohlídej:

1. **`hasText` čte celou kartu**, tedy i popis, cenu a štítek skladu. `hasText: 'Playwright'`
   proto najde dvě karty. A vzor `/^Bug Mug$/` nenajde žádnou, protože text karty tímhle
   nezačíná ani nekončí.
2. **Lokátor uvnitř `has` se hledá od karty**, ne od začátku stránky. Zapisuje se přes `page`,
   ale vyhodnocuje se v každé kartě zvlášť. Nesmí proto hledat nic, co leží vně karty, ani kartu
   samotnou:

```ts
// nenajde nic: hledá article uvnitř article
karty.filter({ has: page.getByRole('article').getByRole('heading', { name: 'Bug Mug' }) });
```

`has` s nadpisem je přesnější než `hasText`, když myslíš „karta, která se tak **jmenuje**“, a ne
„karta, kde se ta slova někde vyskytnou“.

:::tip Někdy filtr nepotřebuješ
Tlačítko na kartě má vlastní jméno „Přidat Bug Mug do košíku“, takže
`getByRole('button', { name: 'Přidat Bug Mug do košíku' })` sedí na jediný prvek. Filtr se hodí
tam, kde takové jméno není: odkaz „Detail“ se ve všech kartách jmenuje stejně.

```ts
await karty.filter({ hasText: 'Bug Mug' }).getByRole('link', { name: 'Detail' }).click();
```
:::

## `first()`, `last()`, `nth()`: pozice místo popisu

```ts
karty.first();   // Playwright Handbook
karty.last();    // USB-C Hub
karty.nth(5);    // Bug Mug, počítá se od nuly jako u polí
```

Tyto metody vyberou z nalezených prvků jeden podle pořadí, takže strict mode přestane hlásit.
Dokumentace je proto uvádí jako výslovné vypnutí striktnosti a nedoporučuje je: po změně stránky
může Playwright kliknout na prvek, který není ten zamýšlený.

Rozumné jsou tehdy, když se prvky liší **jen pořadím**, nebo když je **pořadí předmětem testu**.
Po seřazení od nejlevnějšího má být první karta nejlevnější produkt, a přesně to chceš ověřit.

Naopak `getByRole('link', { name: 'Produkty' }).first()` dnes klikne do navigace jen proto, že
stojí v HTML před patičkou. A `karty.nth(5)` jako „Bug Mug“ přestane platit s prvním novým
produktem. Když píšeš `first()` jen kvůli chybě, zeptej se, čím se hledaný prvek liší od
ostatních, a to dej do lokátoru.

## Práce se seznamem

Někdy jeden prvek nestačí: kolik karet se zobrazilo, jaké mají názvy a v jakém pořadí. Nástroje
se liší hlavně v tom, jestli **čekají**.

| Zápis | Co dělá | Čeká? |
|---|---|---|
| `await expect(lokátor).toHaveCount(8)` | ověří počet prvků | ano |
| `await expect(lokátor).toHaveText(['A', 'B'])` | ověří počet, texty i pořadí | ano |
| `await lokátor.count()` | vrátí počet | ne |
| `await lokátor.allTextContents()` | vrátí pole textů | ne |
| `await lokátor.all()` | vrátí pole lokátorů pro cyklus `for...of` | ne |

Aserce z prvních dvou řádků opakují kontrolu, dokud neplatí nebo nevyprší 5 sekund. Metody v
ostatních řádcích udělají **snímek** stránky v jednom okamžiku. `await` před nimi znamená jen
počkání na odpověď z prohlížeče, ne na to, až se stránka dokreslí.

Katalog si produkty stahuje JavaScriptem až po načtení stránky
(to popsala lekce [HTTP a API](#/lekce/m02-l03/jak-stranka-produktu-nacte-data) z M2). Co se stane, je vidět s bugem „Pomalé načítání produktů“:

```ts
await page.goto('/products.html');
console.log(await page.getByRole('article').count());                  // 0
console.log(await page.getByTestId('product-price').allTextContents()); // []
```

Na zdravém e-shopu vypíšou stejné řádky jednou 8, jindy 0, podle toho, jestli katalog doběhne
dřív než `count()`. Z takového testu vzniká [flaky test](#/lekce/m00-l02/flaky-testy-cena-planych-poplachu), pojem z M0. Dokumentace proto k
oběma metodám radí použít raději aserci.

Když hodnoty přečíst potřebuješ, nejdřív web-first asercí počkej na **synchronizační bod**: stav,
který dokazuje, že stránka je tam, kde ji chceš mít.

```ts
await expect(page.getByRole('article')).toHaveCount(8);  // počká na katalog
const nazvy = await page.getByRole('article').getByRole('heading').allTextContents();
```

Pozor, synchronizační bod musí začít platit **až po změně**. Po výběru řazení se seznam stahuje
znovu, ale osm karet je na stránce pořád. `toHaveCount(8)` proto projde okamžitě a s pomalým
serverem přečteš ještě staré pořadí.

:::kapota textContent a innerText
`allTextContents()` vrací vlastnost DOM `textContent`, tedy veškerý text uvnitř prvku, i s
odsazením a zalomeními ze zdrojového HTML. `allInnerTexts()` vrací `innerText`, který bere v
úvahu styly a skrytý text vynechává. U karty Bug Mug začíná `textContent` řadou prázdných řádků
a mezer, `innerText` rovnou slovem „Skladem“. U ceny, kde je v prvku jen text, vyjde obojí
stejně. Aserce `toHaveText` s řetězcem bílé znaky srovná sama.
:::

## Ověření pořadí: řazení podle ceny

Volba „Cena: nejnižší“ v seznamu „Řadit podle“ má seřadit všech osm karet. Postup má tři kroky.

### 1. Počkej na překreslený seznam

```ts
await page.getByLabel('Řadit podle').selectOption('Cena: nejnižší');
await expect(page.getByRole('article').first().getByRole('heading'))
  .toHaveText('Selenium vs Playwright Poster');
```

Před výběrem je první Playwright Handbook, takže tahle aserce začne platit až po překreslení.
`first()` je tu na místě, protože jde o pořadí.

### 2. Převeď texty na čísla

Ceny jsou texty jako „2 499 Kč“. Mezery v nich nejsou obyčejné, ale **nezlomitelné** (znak
U+00A0), a to mezi tisíci i před „Kč“. `Number()` z takového textu udělá `NaN` a `parseInt()` se
zastaví u první mezery, takže z „25 999 Kč“ vrátí 25. Spolehlivé je zahodit všechno kromě
číslic ([regulární výrazy](#/lekce/m05-l02/regularni-vyrazy-minimum-pro-lokatory) ukázala lekce 2) v [pomocné funkci](#/lekce/m04-l03/deklarace-funkce), podobné těm z M4:

```ts
function naCislo(text: string): number {
  return Number(text.replace(/\D/g, ''));   // \D = cokoli kromě číslice
}

const texty = await page.getByTestId('product-price').allTextContents();
const ceny = texty.map(naCislo);
// [199, 299, 499, 599, 799, 899, 2499, 25999]
```

`naCislo` nemá `async`, protože s prohlížečem nemluví. `await` patří před čtení textů.

### 3. Porovnej se seřazenou kopií

```ts
expect(ceny).toHaveLength(8);
for (const cena of ceny) expect(cena).toBeGreaterThan(0);
expect(ceny).toEqual([...ceny].sort((a, b) => a - b));
```

- **Kopie `[...ceny]`** je nutná, protože `sort()` přeřadí přímo to pole, na kterém ho zavoláš.
  Bez kopie se pole porovnává samo se sebou a ověření projde vždy.
- **`(a, b) => a - b`** řadí čísla vzestupně, `b - a` sestupně. Bez funkce `sort()` porovnává
  prvky jako text: `[899, 25999, 199].sort()` vrátí `[199, 25999, 899]`.
- **Kontrola počtu** chrání před prázdným polem, které je „seřazené“ vždy.
- **Kontrola, že ceny jsou větší než 0,** chrání před rozbitým převodem. Pole samých `NaN`
  projde porovnáním se seřazenou kopií, i kdyby řazení nefungovalo.

:::pozor Proč nestačí první cena
Představ si, že server začne řadit ceny jako text. Pořadí bude 199, 2 499, 25 999, 299, 499 a
dál. První je pořád nejlevnější produkt, takže kontrola první karty projde. Porovnání celého
seznamu selže a v hlášce ukáže, které ceny stojí jinde:

```text
  Array [
    199,
+   2499,
+   25999,
    299,
```
:::

Pokud přesně znáš očekávaná data, jde to i kratší cestou:

```ts
await expect(page.getByTestId('product-price')).toHaveText([
  '199 Kč', '299 Kč', '499 Kč', '599 Kč', '799 Kč', '899 Kč', '2 499 Kč', '25 999 Kč',
]);
```

Tahle aserce čeká sama, takže synchronizační bod ani převod nepotřebuje. Spadne ale při každé
změně ceny nebo sortimentu. Porovnání se seřazenou kopií hlídá jen pravidlo „jdou popořadě“.

:::zkus Strict mode na vlastní oči
Vytvoř si soubor `cviceni/m05/pokus.spec.ts`:

```ts
import { test, expect } from '@playwright/test';

test('pokus', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Produkty' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Produkty');
});
```

1. Spusť ho příkazem `npx playwright test cviceni/m05/pokus.spec.ts` a přečti hlášku.
2. Oprav lokátor řetězením, aby klikal na odkaz v navigaci.
3. Zkus místo toho `first()`. Napiš jednou větou, co v tom zápisu chybí, i když test projde.
4. Soubor smaž.

:::odpoved
```ts
await page.getByRole('navigation').getByRole('link', { name: 'Produkty' }).click();
```

Na domovské stránce je jediná navigace, takže jméno tu není potřeba. Řetězení říká, **kde** odkaz
je. `first()` říká jen, kolikátý je, a spoléhá na pořadí v HTML.
:::
:::

## Cvičení: řazení podle ceny

V regresní sadě je ruční krok „seřaď a projdi očima, jestli ceny jdou popořadě“. V souboru
`cviceni/m05/03-razeni.spec.ts` ho automatizuj dvěma testy, pro „Cena: nejnižší“ a „Cena:
nejvyšší“. Každý vybere řazení, počká na správnou první kartu, přečte všechny ceny a ověří
jejich pořadí.

Jak začít:

1. Dopiš `naCislo`. Kostra ji zatím nechává vracet 0.
2. Rozmysli si, proč `beforeEach` čeká na osm karet ještě před výběrem řazení.
3. Napiš první test a spusť ho. Druhý se liší jen volbou, prvním produktem (Testing Laptop) a
   směrem porovnávací funkce.
4. Spusť soubor i s bugem „Řazení podle ceny je obráceně“. Aspoň jeden test musí spadnout.

```powershell
npx playwright test cviceni/m05/03-razeni.spec.ts

$env:ESHOP_BUG="razeni-ceny"
npx playwright test cviceni/m05/03-razeni.spec.ts
Remove-Item Env:ESHOP_BUG
```

S bugem se v hlášce dočteš, že na prvním místě stojí Testing Laptop místo plakátu.

{{cviceni m05-c03}}

:::omyly
- **Aserce na celou kartu s jedním názvem.** `toContainText` na kartě vypíše při selhání text
  celé karty i s odsazením. Ověř raději nadpis v ní přes `toHaveText`.
- **`count()` bez `await`.** Porovnává se slib, ne číslo: po `const pocet = karty.count();` skončí
  `expect(pocet).toBe(8)` hláškou `Received: Promise {}`. Doplň `await`, nebo rovnou použij
  `toHaveCount(8)`.
- **Cyklus přes `all()` hned po `goto`.** `all()` nečeká. Dokud katalog není načtený, vrátí
  prázdné pole, cyklus neproběhne ani jednou a test je zelený, i když nic neověřil. Před cyklus
  patří `await expect(karty).toHaveCount(8)`.
- **`toHaveText` s polem jen pro některé prvky.**
  `toHaveText(['Playwright Handbook', 'Bug Mug'])` na osmi nadpisech spadne, protože porovnává
  celý seznam, a v hlášce stojí šest nadpisů navíc se znaménkem `+`. Když stačí, že seznam
  obsahuje tyhle dva v tomto pořadí, použij `toContainText` se stejným polem.
:::

:::shrnuti
- **Strict mode:** operace pro jeden prvek skončí při více shodách chybou
  `strict mode violation`, a to hned. Hláška vypíše nálezy a návrhy za `aka`.
- **Řetězení** hledá uvnitř oblasti: navigace, karta, formulář. I vnější krok musí být
  jednoznačný.
- **Filtr** vybírá podle obsahu: `hasText`, `has`, `hasNotText`, `hasNot`. Lokátor v `has` se
  hledá uvnitř filtrovaného prvku.
- **`first()`, `last()`, `nth()`** jen když se prvky liší jen pořadím nebo je pořadí
  předmětem testu.
- **Čekají aserce.** `count()` a `allTextContents()` čtou okamžitý stav, proto před nimi stojí
  synchronizační bod.
- **Pořadí cen:** texty převést na čísla, zkontrolovat počet a hodnoty, porovnat se seřazenou
  kopií.
:::

:::zdroje
- [Playwright: Locators](https://playwright.dev/docs/locators) a
  [Locator API](https://playwright.dev/docs/api/class-locator)
  – striktnost, řetězení, filtry, seznamy a výběr podle pořadí (stav k prosinci 2026).
- [Playwright: Assertions](https://playwright.dev/docs/test-assertions),
  [toHaveText](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-have-text) a
  [Best Practices](https://playwright.dev/docs/best-practices)
  – které aserce se opakují a proč jim dát přednost (stav k prosinci 2026).
- [MDN: Array.prototype.sort()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
  a [String.prototype.replace()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replace)
  – řazení pole na místě, porovnávací funkce a nahrazení všech výskytů (stav k prosinci 2026).
- [MDN: parseInt()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt)
  a [Node.textContent](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)
  – kde končí převod na číslo a čím se `textContent` liší od `innerText` (stav k prosinci 2026).
:::
