---
id: m06-l02
nazev: Web-first aserce
cas: 60
cil: |
  Po této lekci:
  - víš, proč `await expect(lokátor).toHaveText()` čeká a `expect(text).toBe()` ne,
  - rozumíš auto-retry a umíš z call logu poznat, na co aserce čekala,
  - umíš vybrat aserci pro běžné situace a použít `.not`, vlastní zprávu a soft aserce,
  - poznáš anti-pattern `expect(await lokátor.textContent()).toBe(…)` a umíš ho přepsat,
  - napíšeš test, který chytí chybu ve výpočtu ceny košíku.
pojmy:
  - pojem: Web-first aserce
    anglicky: web-first assertion
    vysvetleni: |
      Ověření stavu stránky, které se opakuje, dokud podmínka neplatí nebo nevyprší limit
      (u nás 5 s). Píše se `await expect(lokátor).toHave…()`, případně nad `page`.
  - pojem: Auto-retry
    vysvetleni: |
      Opakování web-first aserce: Playwright znovu vyhodnotí lokátor a zkontroluje
      podmínku. Nesplněný pokus ještě není chyba. Chyba je až podmínka, která neplatí ani
      po vypršení limitu.
  - pojem: Soft aserce
    anglicky: soft assertion
    vysvetleni: |
      `expect.soft(…)`: ověření, jehož selhání test neukončí. Test pokračuje dalšími kroky
      a na konci je neúspěšný se seznamem všech nesplněných ověření.
kviz:
  - otazka: |
      Kolegyně napsala po `page.goto('/products.html')` řádek
      `expect(await page.getByRole('article').count()).toBe(8)`. Na jejím notebooku test
      prochází, v CI občas skončí s `Received: 0`. Proč?
    moznosti:
      - text: V CI se katalog načítá déle než 5 s, takže aserce vyčerpá svůj limit.
        proc: |
          Tahle aserce žádný limit nemá. Dostala hotové číslo, takže se rozhodla okamžitě.
          V hlášce by proto ani nebyl řádek s `Timeout`.
      - text: "`count()` spočítá karty jednou, i když je katalog ještě nenačetl."
        spravne: true
        proc: |
          Katalog se plní z API až po načtení stránky. `count()` udělá snímek v jednom
          okamžiku (to vysvětlila [M5](#/lekce/m05-l03/prace-se-seznamem)) a `toBe` porovná číslo, které se už nezmění.
          Oprava je `await expect(page.getByRole('article')).toHaveCount(8)`.
      - text: Před `expect` chybí `await`, takže se porovnává nedokončená Promise.
        proc: |
          `await` stojí správně u `count()`, do `expect` přichází číslo. Obyčejná aserce
          vlastní `await` nepotřebuje.
      - text: V CI běží testy paralelně a sousední test katalog na chvíli vyprázdní.
        proc: |
          Katalog v e-shopu testy nemění. Příčina je v okamžiku, kdy se karty počítají.
  - otazka: |
      Košík je vykreslený a ukazuje celkem 996 Kč. Aserce
      `expect(await page.getByTestId('cart-total').textContent()).toBe('996 Kč')`
      přesto selže a výpis hlásí `Expected: "996 Kč"` i `Received: "996 Kč"`. Co se děje?
    moznosti:
      - text: E-shop píše před „Kč“ nezlomitelnou mezeru a `toBe` porovnává znak po znaku.
        spravne: true
        proc: |
          Oba řetězce vypadají stejně, ale liší se v jednom znaku. `toHaveText` s řetězcem
          bílé znaky sjednotí, proto s obyčejnou mezerou projde.
      - text: "`textContent()` vrací číslo 996, a to se textu „996 Kč“ nikdy nerovná."
        proc: |
          Vrací řetězec. Kdyby to bylo číslo, výpis by ho ukázal bez uvozovek a bez „Kč“.
      - text: Stránka se mezi čtením a porovnáním překreslila a hodnota se změnila.
        proc: |
          Po přečtení je text uložený v paměti testu a překreslení stránky ho nezmění.
          Zastaralá hodnota by se navíc ve výpisu lišila viditelně.
      - text: Prvek je pro test skrytý, takže `toBe` porovnání automaticky odmítne.
        proc: |
          `toBe` o prvku nic neví, dostane jen řetězec. Viditelnost by ověřovala
          `toBeVisible()`.
  - otazka: |
      Které z těchto řádků se při neúspěchu automaticky opakují? (vyber všechny)
    vice: true
    moznosti:
      - text: "`expect(ceny).toEqual([...ceny].sort((a, b) => a - b))`"
        proc: |
          Ne. `ceny` je obyčejné pole v paměti, takové probírala [M4](#/lekce/m04-l02/pole). Ať čekáš jakkoli
          dlouho, jeho obsah se nezmění.
      - text: "`await expect(page).toHaveURL('/cart.html')`"
        spravne: true
        proc: |
          Ano. Aserce nad `page` jsou web-first stejně jako aserce nad lokátorem.
      - text: "`expect(await page.getByRole('article').count()).toBe(8)`"
        proc: |
          Ne. Do `expect` vstupuje hotové číslo. Opakovat by se muselo `count()`, a o tom
          aserce nic neví.
      - text: "`await expect(page.getByRole('article')).toHaveCount(8)`"
        spravne: true
        proc: |
          Ano. Aserce dostala lokátor, takže karty počítá znovu, dokud jich není osm.
  - otazka: |
      Negativní test kontaktního formuláře pošle krátkou zprávu a ověří jen
      `await expect(page.getByText('Zpráva odeslána!')).toBeHidden()`. Se zapnutým bugem,
      který krátkou zprávu přijme, je test pořád zelený. Proč?
    moznosti:
      - text: "`toBeHidden` se na rozdíl od `toBeVisible` neopakuje, takže stav přečte jen jednou."
        proc: |
          Opakuje se taky. Potíž je, že podmínka platí hned při prvním pokusu, takže není
          co opakovat.
      - text: Potvrzení je skryté od začátku, takže aserce projde dřív, než přijde odpověď.
        spravne: true
        proc: |
          Ano. Nejdřív ověř něco, co se musí objevit (hlášku „Zpráva musí mít alespoň
          10 znaků“), a teprve potom, že potvrzení vidět není.
      - text: Po vypršení limitu 5 s aserce `toBeHidden` projde, ať prvek na stránce je, nebo není.
        proc: |
          Po vypršení limitu nesplněná aserce selže, nikdy neprojde. Tahle skončila hned.
      - text: Bug změnil text potvrzení, takže lokátor nic nenašel a aserce prošla naprázdno.
        proc: |
          Takový případ by `toBeHidden` opravdu prošel, ale tenhle bug text nemění. Jen
          pustí formulář k odeslání.
  - otazka: |
      Test po přihlášení otevře detail produktu a ověří název, cenu a dostupnost. Kde dává
      `expect.soft` smysl?
    moznosti:
      - text: U všech ověření včetně přihlášení, aby test pokaždé doběhl až na poslední řádek.
        proc: |
          Když se nepovede přihlášení, další kroky nemají na čem stát. Jejich chyby jen
          zakryjí tu první.
      - text: Jen u přihlášení, protože je to nejčastější místo, na kterém takový test spadne.
        proc: |
          Přihlášení je předpoklad. Ten patří do běžné aserce, která test zastaví.
      - text: Nikde, protože soft aserce nechá test projít, i když se ověření nesplní.
        proc: |
          Neprojde. Test s nesplněnou soft asercí je na konci označený jako neúspěšný.
      - text: U názvu, ceny a dostupnosti. Nezávisí na sobě a chceš vidět všechny odchylky.
        spravne: true
        proc: |
          Ano. Výpis pak ukáže všechny nesrovnalosti najednou. Přihlášení nech jako běžnou
          aserci.
cviceni:
  - id: m06-c02
    nazev: Košík počítá správně
    soubor: cviceni/m06/02-kosik-soucet.spec.ts
    reseni: reseni/m06/02-kosik-soucet.spec.ts
    bug: kosik-soucet
---

{{grafika m06-l02-kresba | Když čekáš na fajfku, web-first aserce kontroluje stránku znovu a znovu. Skončí, jakmile se fajfka objeví nebo vyprší časový limit.}}

Lekce o [akcích](#/lekce/m06-l01) skončila radou: po akci ověř její viditelný výsledek. Tahle je
o tom ověření. Právě na něm se rozhoduje, jestli test projde, nebo spadne, a jestli se jeho barvě
dá věřit.

:::proc
Webová stránka se mění **asynchronně**: data přicházejí ze serveru a skript je dokresluje
později. Ověření, které se podívá jednou, může přijít o chvíli dřív, než je stránka hotová.
Web-first aserce to řeší tím, že se dívá opakovaně.

Z [anatomie testu](#/lekce/m03-l03/aserce-expect) znáš `toBeVisible`, `toContainText`, `toHaveTitle` a
`toHaveURL` i to, že aserce nad stránkou čeká. Z [M4](#/lekce/m04-l01/testy-bez-prohlizece) obyčejné aserce nad
hodnotami a z [M4 · async/await](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi), proč záleží na `await`. V
[M5](#/lekce/m05-l03/prace-se-seznamem) se ukázalo, že `count()` a `allTextContents()` udělají jen snímek. Tady
jde o mechanismus, o celou základní sadu a o to, co vlastně ověřovat.
:::

:::tester
Při ručním testu košíku nehodnotíš cenu v první milisekundě. Počkáš, až zmizí načítání a číslo
se ustálí, a teprve pak ho porovnáš s očekávaným výsledkem z test casu. Jeden pohled moc brzy
by skončil v Jiře chybou, která neexistuje. **Web-first aserce** dělá
totéž: dívá se, dokud stránka neukáže očekávaný stav, nebo dokud nevyprší rozumná doba.
:::

## Dvě rodiny asercí

Obě začínají slovem `expect`, chovají se ale zásadně jinak.

| | Obyčejná aserce | Web-first aserce |
|---|---|---|
| Zápis | `expect(hodnota).toBe(…)` | `await expect(lokátor).toHaveText(…)` |
| Co dostane | hotovou hodnotu: číslo, text, pole | **lokátor** nebo **page**, tedy popis, kde se dívat |
| Kolikrát kontroluje | jednou | opakovaně až do limitu |
| `await` před `expect` | nepatří tam | patří tam vždy |
| Příklady | `toBe`, `toEqual`, `toContain` | `toHaveText`, `toBeVisible`, `toHaveCount` |

Rozhoduje to, **co stojí v závorce za `expect`**. Na hotové hodnotě není co opakovat: číslo `0`
zůstane `0`, ať se čeká jakkoli dlouho. Opakovat se musí čtení ze stránky, a to umí jen aserce,
která ví, kde číst.

Pozor na podobná jména. `toContain` patří k hodnotám (řetězec nebo pole), `toContainText` k
lokátorům. Obyčejné aserce nejsou horší: cenu spočítanou v testu nebo odpověď z API ověříš právě
jimi. Na text, který se na stránce teprve objeví, ale nestačí.

## Jak funguje auto-retry

Aserce nedostane text, dostane [lokátor](#/lekce/m05-l01/lokator-je-popis-ne-prvek), o kterém byla řeč v M5. Při každém pokusu ho vyhodnotí znovu
v aktuální stránce, takže jí nevadí, že skript prvek mezitím překreslil.

```mermaid
flowchart TD
  A["Spustit aserci"] --> B["Vyhodnotit lokátor<br/>v aktuální stránce"]
  B --> D{"Platí podmínka?"}
  D -- "ano" --> OK["Aserce prošla,<br/>test pokračuje"]
  D -- "ne" --> E{"Vypršel limit?"}
  E -- "ne" --> W["Krátce počkat"]
  W --> B
  E -- "ano" --> F["Selhání s hodnotami<br/>Expected a Received"]
```

Dvě věci z toho plynou. Nesplněný pokus znamená jen „ještě ne“. A splněná podmínka aserci ukončí
hned, takže na rychlém počítači nestojí skoro nic a na pomalém počká, jak dlouho je potřeba.

Akce z [minulé lekce](#/lekce/m06-l01/actionability-co-probehne-pred-akci) čekají na to, aby šlo s prvkem něco udělat. Aserce čeká na
to, co o stránce tvrdíš. Výchozí limit je **5 sekund** (dokumentace i náš
`playwright.config.ts`: `expect: { timeout: 5000 }`, stav k prosinci 2026). Je to jiný limit než
30 s na celý test. Pro jednu aserci ho jde změnit volbou, třeba
`toHaveText('…', { timeout: 10_000 })`. Kdy to dělat a kdy ne, patří do
[lekce 3](#/lekce/m06-l03/kde-se-limit-meni).

Opakování je vidět ve výpisu. Tahle aserce na detailu Bug Mug čeká cenu, která tam nikdy nebude:

```ts
await page.goto('/product.html?id=6');
await expect(page.getByTestId('product-detail-price')).toHaveText('249 Kč');
```

```text
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('product-detail-price')
Expected: "249 Kč"
Received: "299 Kč"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('product-detail-price') with timeout 5000ms
  - waiting for getByTestId('product-detail-price')
    14 × locator resolved to <span …>299 Kč</span>
       - unexpected value "299 Kč"
```

Výpis je mírně zkrácený. Řádek `14 ×` říká, že Playwright prvek čtrnáctkrát našel a pokaždé v něm
byla stejná hodnota. To vypadá na skutečný rozdíl, ne na časování. Kdyby hodnota mezi pokusy
přeskakovala, call log by ukázal postupně několik různých textů a otázka by zněla spíš, na co se
čeká.

## Katalog web-first asercí

Před každým příkladem stojí v testu `await`. Všechny prošly proti e-shopu ve stavu stránky,
kterého se týkají.

| Aserce | Ověřuje | Příklad |
|---|---|---|
| `toBeVisible()` | prvek existuje a je vidět | `expect(page.getByText('Ahoj, Test Analytik!')).toBeVisible()` |
| `toBeHidden()` | prvek není vidět **nebo neexistuje** | `expect(page.getByTestId('toggle-content')).toBeHidden()` |
| `toHaveText(t)` | **celý** text prvku | `expect(page.getByTestId('cart-total')).toHaveText('996 Kč')` |
| `toContainText(t)` | text prvku **obsahuje** `t` | `expect(page.getByTestId('slow-data')).toContainText('Data načtena')` |
| `toHaveValue(v)` | hodnotu pole nebo seznamu | `expect(page.getByRole('spinbutton', { name: 'Množství' })).toHaveValue('3')` |
| `toHaveCount(n)` | počet nalezených prvků | `expect(page.getByRole('article')).toHaveCount(8)` |
| `toHaveURL(u)` | adresu stránky | `expect(page).toHaveURL('/')` |
| `toHaveTitle(t)` | titulek v záložce | `expect(page).toHaveTitle('QA E-Shop \| Playwright Learning')` |
| `toBeChecked()` | zaškrtnutí | `expect(page.getByLabel('Souhlasím')).toBeChecked()` |
| `toBeEnabled()` | povolený prvek, opak je `toBeDisabled()` | `expect(page.getByTestId('delayed-btn')).toBeEnabled()` |
| `toHaveAttribute(a, v)` | hodnotu atributu | `expect(page.getByTestId('toggle-btn')).toHaveAttribute('aria-expanded', 'true')` |

Na některých detailech závisí, jestli test ověří to, co si myslíš.

**Text celý, nebo část.** U pomalých dat na `/about.html` je ve stejném prvku štítek „OK“ i
zpráva. `toHaveText('Data načtena po 2000ms')` proto selže s
`Received: "OK Data načtena po 2000ms"`, kdežto `toContainText` projde. Celý text je přísnější,
tedy výchozí volba. Část ověřuj, když zbytek do testu nepatří, třeba náhodné číslo objednávky.

**Řetězec, nebo regulární výraz.** Řetězec v `toHaveText` a `toContainText` Playwright před
porovnáním upraví: víc mezer a zalomení řádků na obou stranách sjednotí. Regulární výraz se
porovnává s textem tak, jak je. V e-shopu je to vidět na cenách, před „Kč“ totiž stojí
*nezlomitelná mezera*, znak, který vypadá jako mezera, ale není to ona:

```ts
await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');       // projde
await expect(page.getByTestId('cart-total')).toHaveText(/996 Kč/);       // selže
await expect(page.getByTestId('cart-total')).toHaveText(/^996\sKč$/);    // projde, \s ji pokryje
```

**Viditelnost není hodnota.** Počítadlo košíku v hlavičce je při nule kusů skryté stylem.
`toBeVisible()` na něm proto u prázdného košíku selže, přestože prvek v DOM je a
`toHaveText('0')` projde. Počet ověřuj textem.

**Adresa.** `toHaveURL('/')` porovnává celou adresu a relativní cestu doplní z `baseURL`. Pro
část adresy použij regulární výraz, `toHaveURL(/cart/)`. O přesné shodě titulku a o `toHaveTitle`
s výrazem byla řeč v [anatomii testu](#/lekce/m03-l03/aserce-expect), o poli textů v `toHaveText([…])` v
[M5](#/lekce/m05-l03/prace-se-seznamem).

## Anti-pattern: přečíst a porovnat

Tohle se objevuje v návodech a v cizích testech:

```ts
// ŠPATNĚ, záměrná ukázka anti-patternu; každý řádek patří na jinou stránku
expect(await page.getByRole('article').count()).toBe(8);
expect(await page.getByTestId('cart-total').textContent()).toBe('996 Kč');
expect(await page.getByText('Zpráva odeslána!').isVisible()).toBe(true);
```

Všechny tři řádky dělají totéž: **jednou** přečtou stav stránky a výsledek předají obyčejné
aserci. `await` je uvnitř závorky, takže čeká jen na přečtení, ne na správný stav. Dopadnout to
může třemi špatnými způsoby.

**Projde náhodou.** První řádek hned po `page.goto('/products.html')` na zdravém e-shopu
většinou projde, protože server odpoví rychle. V pěti samostatných bězích prošel pětkrát, v běhu
společně s dalšími testy ale jednou napočítal nula karet. Se zapnutým bugem `pomale-produkty`,
který odpověď zdrží o 2,5 s, padá hned:

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: 8
Received: 0
```

**Přečte starou hodnotu.** V košíku se dvěma hrnky stojí „697 Kč“. Po kliknutí na „+“ pošle
stránka změnu na server a košík překreslí až po odpovědi:

```ts
await page.getByRole('button', { name: 'Zvýšit množství' }).click();
const hned = await page.getByTestId('cart-total').textContent();     // v našem běhu '697 Kč'
await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');   // počká na překreslení
```

**Selže i na hotové stránce.** `textContent()` vrátí text včetně nezlomitelné mezery a `toBe`
nic neupravuje. Výpis pak vypadá jako nesmysl:

```text
Expected: "996 Kč"
Received: "996 Kč"
```

Všimni si, co v těchto výpisech chybí: řádek `Timeout: 5000ms` ani call log tam nejsou. Hlavička
`expect(received)` místo `expect(locator)` prozradí, že se nic neopakovalo. Test, jehož
výsledek závisí na rychlosti serveru, je učebnicový [flaky test](#/lekce/m00-l02/flaky-testy-cena-planych-poplachu), pojem z M0.

Oprava je ve všech třech případech stejná, lokátor patří do `expect`:

```ts
await expect(page.getByRole('article')).toHaveCount(8);
await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');
await expect(page.getByText('Zpráva odeslána!')).toBeVisible();
```

Číst hodnoty ze stránky je v pořádku, když z nich potřebuješ počítat, jako u
[ověření řazení](#/lekce/m05-l03/3-porovnej-se-serazenou-kopii) z M5. I tehdy nejdřív web-first asercí počkej na správný stav.

## Negace: .not

Před kteroukoli z asercí v katalogu jde napsat `.not`:

```ts
await expect(page.getByTestId('delayed-btn')).not.toBeDisabled();   // na /about.html
await expect(page.getByRole('article')).not.toHaveCount(0);          // v katalogu
```

Negace se opakuje taky, jen čeká na opačný stav. První řádek na `/about.html` v našem běhu počkal
asi 3,4 s, než se tlačítko povolilo. `not.toBeVisible()` a `toBeHidden()` říkají totéž.

:::pozor Negativní aserce projde, když podmínka platí hned
Potvrzení „Zpráva odeslána!“ je v kontaktním formuláři od začátku, jen skryté. `toBeHidden()`
hned po kliknutí proto projde při prvním pokusu. Ověřili jsme to s bugem
`kontakt-kratka-zprava`: test, který pošle devět znaků a ověří jen skryté potvrzení, je **zelený**,
ačkoli aplikace zprávu přijala.

Před negativní ověření dej **synchronizační bod**, tedy pozitivní aserci na to, co se musí
objevit, až aplikace akci zpracuje:

```ts
await page.getByRole('button', { name: 'Odeslat zprávu' }).click();
await expect(page.getByText('Zpráva musí mít alespoň 10 znaků')).toBeVisible();
await expect(page.getByText('Zpráva odeslána!')).toBeHidden();
```

S bugem tenhle test spadne na druhém řádku. Stejná past platí pro `toHaveCount(0)`;
na [prázdný katalog před načtením](#/lekce/m05-l03/3-porovnej-se-serazenou-kopii) upozornila už M5. A ještě jedna: překlep v lokátoru.
`toBeHidden()` na text, který ve stránce vůbec není, projde.
:::

Ne každá negace se k chybějícímu prvku chová stejně. `not.toHaveText('chyba')` na lokátoru, který
nic nenajde, selže s `element(s) not found`, protože text není kde číst.

## Vlastní zpráva

Druhý argument `expect` je popis, který se ukáže ve výpisu a v reportu:

```ts
await expect(page.getByRole('heading', { level: 1 }), 'hlavní nadpis vítá zákazníka')
  .toHaveText('Vítejte v QA Eshopu');   // záměrně špatný text
```

```text
Error: hlavní nadpis vítá zákazníka

expect(locator).toHaveText(expected) failed

Locator:  getByRole('heading', { level: 1 })
Expected: "Vítejte v QA Eshopu"
Received: "Vítejte v QA E-Shopu"
```

Piš, **co má platit z pohledu uživatele nebo zadání**, podobně jako titulek bug reportu:
„Celkem zahrnuje dopravu“, ne „cart-total je správně“. Vyplatí se tam, kde z lokátoru a hodnoty
není poznat, proč má být výsledek právě takový. Ke každé aserci ji nepřidávej.

## Soft aserce

Běžná aserce při selhání test **ukončí** a další kroky se neprovedou. Většinou je to správně:
bez přihlášení nemá smysl zkoušet košík. Někdy ale stojí vedle sebe několik nezávislých údajů a
chceš znát všechny odchylky najednou. Na to je `expect.soft`:

```ts
await page.goto('/product.html?id=6');
// Očekávání podle zastaralého ceníku, aby bylo co sledovat.
await expect.soft(page.getByTestId('product-detail-name')).toHaveText('Bug Mug');
await expect.soft(page.getByTestId('product-detail-price')).toHaveText('249 Kč');
await expect.soft(page.getByTestId('product-detail-stock')).toHaveText('Vyprodáno');
await expect(page.getByTestId('add-to-cart-btn')).toBeEnabled();
```

Název projde, cena i dostupnost selžou, test doběhne k poslední aserci a teprve pak je označený
jako neúspěšný. Ve výpisu najdeš dvě chyby pod sebou a v jejich call logu `Expect "soft
toHaveText"`. Soft aserce je pořád web-first: opakuje se a potřebuje `await`.

Je to stejná úvaha jako u kompletního bug reportu. Když na souhrnu objednávky najdeš špatnou
cenu, projdeš i zbytek obrazovky, protože z celého obrázku jde příčina poznat líp.

| Soft aserce ano | Soft aserce ne |
|---|---|
| nezávislé údaje na jedné obrazovce | předpoklad dalších kroků: přihlášení, otevření stránky |
| mezivýsledky, které pomohou s diagnózou | hlavní podmínka, bez které pokračování nedává smysl |
| | jako způsob, jak červený test „donutit doběhnout“ |

Pokud před dalším drahým krokem chceš pokračovat jen tehdy, když zatím všechno sedí, zapiš
`expect(test.info().errors).toHaveLength(0);`. `test.info().errors` je seznam dosavadních chyb
běžícího testu.

:::kapota Když žádná hotová aserce nestačí
Web-first aserce pokrývají stav prvků a stránky. Na jinou hodnotu, která se mění, má Playwright
`expect.poll`: opakovaně volá tvou funkci a výsledek porovná obyčejnou asercí. Například počet
kusů, které o košíku hlásí server:

```ts
await expect.poll(async () => {
  const odpoved = await page.request.get('/api/cart');
  return (await odpoved.json()).itemCount;
}).toBe(3);
```

Celý blok kódu s několika kroky opakuje `await expect(async () => { … }).toPass()`. Pozor,
`toPass` má výchozí limit 0, tedy žádný vlastní, a nastavení `expect.timeout` nepřebírá. API
požadavky a jejich ověřování probírá [M10](#/lekce/m10-l01). Dokud jde výsledek ověřit na
stránce, ověřuj ho tam.
:::

## Co vlastně ověřovat

Aserce je **očekávaný výsledek** test casu zapsaný kódem. Drž se těchto zásad:

- **Ověřuj to, co uživatel vidí.** Celkovou cenu v košíku, ne to, že odešel požadavek na
  `/api/cart`. Text potvrzení, ne CSS třídu `.success`. Dokumentace k tomu radí nestavět testy na
  detailech implementace, o kterých uživatel neví.
- **Ověřuj to, kde je riziko.** Test košíku, který zkontroluje jen název zboží, chybu ve výpočtu
  nikdy nenajde.
- **Rozlišuj synchronizaci a výsledek.** `toHaveText('3')` na počítadle před přechodem do košíku
  znamená „počkej, až server přidání zpracuje“. Očekávaný výsledek testu přijde až potom.
- **Jedna přesná aserce je lepší než několik slabých.** `toHaveText('996 Kč')` hlídá mnohem víc
  než `toBeVisible()` na stejném prvku. Kolik asercí do testu patří, rozebere
  [M7](#/lekce/m07-l01/jeden-test-jedno-chovani).
- **Očekávanou hodnotu odvoď ze zadání**, ne z obrazovky.

:::zkus Aserce na /about.html
Do dočasného souboru `cviceni/m06/pokus.spec.ts` napiš test pro `/about.html` a po pokusu ho
smaž:

1. Ověř, že tlačítko `data-testid="delayed-btn"` je nejdřív zakázané a potom povolené.
2. Ověř, že skrytý obsah (`toggle-content`) není vidět, klikni na „Zobrazit“ a ověř, že vidět je
   a tlačítko má `aria-expanded="true"`.
3. Klikni na „Načíst data“ a ověř zprávu o načtení. Odpověď přijde za 2 s. Proč není potřeba
   limit prodlužovat?

:::odpoved
```ts
import { test, expect } from '@playwright/test';

test('dynamické prvky', async ({ page }) => {
  await page.goto('/about.html');

  const zpozdene = page.getByTestId('delayed-btn');
  await expect(zpozdene).toBeDisabled();
  await expect(zpozdene).toBeEnabled(); // asi 3 s od načtení

  const obsah = page.getByTestId('toggle-content');
  await expect(obsah).toBeHidden();
  await page.getByRole('button', { name: 'Zobrazit' }).click();
  await expect(obsah).toBeVisible();
  await expect(page.getByTestId('toggle-btn')).toHaveAttribute('aria-expanded', 'true');

  await page.getByRole('button', { name: 'Načíst data' }).click();
  await expect(page.getByTestId('slow-data')).toContainText('Data načtena po 2000ms');
});
```

Limit 5 s platí pro každou aserci zvlášť a začíná běžet až jejím spuštěním. Dvě sekundy se do něj
vejdou s rezervou.
:::
:::

## Cvičení: košík počítá správně

Účetní hlásí, že některé objednávky vycházejí levněji, než mají: za tři hrnky se platí jako za
jeden. V `cviceni/m06/02-kosik-soucet.spec.ts` napiš test, který přidá do košíku 3× Bug Mug a
ověří cenu. Přihlášení účtem `tester` je v souboru už napsané.

Než začneš psát, spočítej očekávaný výsledek **ze specifikace**: 3 × 299 Kč = 897 Kč za zboží.
Doprava je zdarma od 1 000 Kč, na to tři hrnky nestačí, takže se přičte 99 Kč. **Celkem 996 Kč.**
Číslo opsané z obrazovky by test naučilo souhlasit právě s chybou, kterou má chytit.

Jak začít:

- Množství nastav na detailu produktu přes `fill`. Pole má roli `spinbutton`. Proč tady nestačí
  `getByLabel`, víš z [M5](#/lekce/m05-l02/getbylabel-pole-formulare).
- Po „Přidat do košíku“ si udělej synchronizační bod na počítadle v hlavičce
  (`data-testid="cart-count"`). Bez něj by se košík mohl načíst dřív, než server zboží přidá.
- Mezivýsledky (množství u položky, „Položky (3)“, „Do dopravy zdarma zbývá 103 Kč“) ověř soft
  asercemi, celkovou cenu (`cart-total`) běžnou.
- Ověř v učebnici. S bugem „Košík špatně sčítá cenu“ musí test spadnout. Přečti si, které aserce
  selhaly a které prošly, a zkus z toho říct, kde chyba je.

{{cviceni m06-c02}}

:::omyly
- **Čtení uvnitř `expect`.** `expect(await lokátor.textContent()).toBe(…)`, totéž s `count()` a
  `isVisible()`. Hláška začíná `expect(received)`. Předej aserci lokátor.
- **Chybějící `await` před web-first asercí.** Test na výsledek nečeká. Jak se to projeví, ukazuje
  [M4 · async/await](#/lekce/m04-l04/aserce-overi-jiny-okamzik).
- **`await` před obyčejnou asercí.** Nic neopraví a vypadá to, jako by se čekalo.
- **Negativní aserce jako jediné ověření.** `toBeHidden()`, `not.toBeVisible()` a `toHaveCount(0)`
  projdou hned, když podmínka platí od začátku, i s překlepem v lokátoru.
- **Regulární výraz s obyčejnou mezerou na ceně.** `toHaveText(/996 Kč/)` hlásí „Expected pattern“
  a „Received string“, které vypadají shodně. Použij řetězec, nebo `\s`.
- **Aserce na jeden prvek nad seznamem.** `toBeVisible()` na lokátor s osmi tlačítky skončí
  [strict mode violation](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku) (chybu popsala M5). Lokátor zúži, nebo ověř počet.
- **Delší limit jako první oprava.** Nejdřív přečti `Received`. Když aplikace ukazuje jinou
  hodnotu, delší čekání ji nezmění.
:::

:::shrnuti
- Lokátor nebo `page` v `expect` znamená web-first aserci s `await`. Hotová hodnota znamená
  obyčejnou aserci, která porovná jednou.
- Auto-retry opakuje kontrolu do 5 s a skončí hned, jak podmínka platí.
- `toHaveText` ověřuje celý text, `toContainText` část. Řetězec sjednotí mezery, regulární výraz
  ne.
- `expect(await …textContent()).toBe(…)` porovná jeden snímek: výsledek závisí na načasování a
  u ceny s nezlomitelnou mezerou selže vždy.
- `.not` se opakuje taky, ale před negativní ověření patří synchronizační bod.
- Vlastní zpráva popisuje očekávání, `expect.soft` sbírá nezávislé odchylky.
- Ověřuj výsledek viditelný uživateli a hodnotu ber ze zadání.
:::

:::zdroje
- [Playwright: Assertions](https://playwright.dev/docs/test-assertions) – auto-retrying a
  obyčejné aserce, `.not`, zpráva, soft, `poll` a `toPass` (stav k prosinci 2026).
- [Playwright: LocatorAssertions](https://playwright.dev/docs/api/class-locatorassertions) –
  `toHaveText`, úprava mezer a regulární výrazy, `toBeHidden` (stav k prosinci 2026).
- [Playwright: PageAssertions](https://playwright.dev/docs/api/class-pageassertions) –
  `toHaveURL` s `baseURL`, `toHaveTitle` (stav k prosinci 2026).
- [Playwright: Best Practices](https://playwright.dev/docs/best-practices) – web-first místo
  ručních asercí, chování viditelné uživateli (stav k prosinci 2026).
- [Playwright: Timeouts](https://playwright.dev/docs/test-timeouts) – limit aserce a limit testu
  (stav k prosinci 2026).
:::
