---
id: m06-l01
nazev: "Akce: jak Playwright kliká a píše"
cas: 60
cil: |
  Po této lekci:
  - víš, kterou akci použít (`click`, `fill`, `pressSequentially`, `press`, `check`, `selectOption` a další),
  - rozumíš kontrolám actionability a víš, které akce které kontroly dělají,
  - umíš z call logu poznat, která kontrola akci zastavila,
  - víš, co vypne `force: true` a proč zelený test s ním nemusí nic znamenat,
  - napíšeš pozitivní i negativní test formuláře s hraničními hodnotami.
pojmy:
  - pojem: Akce
    anglicky: action
    vysvetleni: |
      Metoda lokátoru, která s prvkem něco udělá jako uživatel: `click()`, `fill()`,
      `check()`, `selectOption()`, `press()`. Vrací Promise, proto před ní stojí `await`.
  - pojem: Actionability
    vysvetleni: |
      Kontroly, které Playwright před akcí opakuje, dokud neprojdou nebo nevyprší limit.
      Ptají se třeba, jestli je prvek vidět, nehýbe se, není zakázaný a nic ho nepřekrývá.
      Které z nich proběhnou, závisí na akci.
  - pojem: fill vs. pressSequentially
    tvary: ["pressSequentially"]
    vysvetleni: |
      `fill('text')` nahradí obsah pole celým textem najednou a vyvolá událost `input`.
      `pressSequentially('text')` píše po znacích a vyvolá i události klávesnice
      (u znaků mimo americkou klávesnici, třeba `ž`, jen `beforeinput` a `input`).
      Výchozí volba je `fill`.
kviz:
  - otazka: |
      Na `/about.html` je tlačítko, které je první 3 sekundy zakázané (`disabled`). Test hned po
      `page.goto('/about.html')` zavolá `await page.getByTestId('delayed-btn').click()`.
      Co se stane?
    moznosti:
      - text: Akce počká, až bude tlačítko povolené, a teprve potom na něj klikne.
        spravne: true
        proc: |
          Kontrola *enabled* se opakuje, dokud neprojde nebo nevyprší limit. Tlačítko se
          povolí asi za 3 sekundy, do limitu testu 30 s se to vejde.
      - text: Kliknutí se provede hned na zakázané tlačítko, takže stránka nijak nezareaguje.
        proc: |
          Takhle by to dopadlo s `{ force: true }`. Bez něj Playwright na zakázaný prvek
          neklikne.
      - text: Akce okamžitě selže s hláškou, že prvek není povolený.
        proc: |
          Hláška `element is not enabled` se objeví v call logu až tehdy, když limit vyprší.
          Do té doby Playwright kontrolu opakuje.
      - text: Akce počká pevně 5 sekund, stejně jako aserce, a pak klikne bez ohledu na stav.
        proc: |
          Pět sekund je limit aserce `expect`, ne pevná pauza před akcí. Akce klikne, jakmile
          kontroly projdou, a na nepřipravený prvek neklikne vůbec.
  - otazka: |
      Klik na zakázané tlačítko padá na `element is not enabled`. Kolega řádek „opraví“ na
      `click({ force: true })` a test zezelená. Po kliknutí se nic neověřuje. Co se nejspíš děje?
    moznosti:
      - text: "`force` tlačítko před kliknutím povolí, takže aplikace reaguje jako obvykle."
        proc: |
          `force` stránku nemění. Jen přeskočí kontroly na straně Playwrightu.
      - text: Kliknutí proběhne naprázdno, protože prohlížeč zakázané tlačítko ignoruje.
        spravne: true
        proc: |
          Test neohlásí chybu a toast „Tlačítko bylo kliknuto!“ se neobjeví. Zelená tady
          neříká nic o tom, jestli se akce stala.
      - text: "`force` jen zkrátí čekání, klik proběhne až po povolení tlačítka."
        proc: |
          Je to naopak: s `force` se na povolení nečeká vůbec. V běhu proti e-shopu klik
          proběhl za pár milisekund a tlačítko zůstalo zakázané.
  - otazka: |
      Pod polem Zpráva je počítadlo „0 / 10 min. znaků“, které se přepočítá při události
      `input`. Test udělá `await page.getByLabel('Zpráva').fill('Dobrý den')`. Kolega tvrdí, že
      je nutný `pressSequentially`, jinak počítadlo zůstane na nule. Jak to je?
    moznosti:
      - text: "`fill` nastaví hodnotu bez událostí, počítadlo proto opravdu zůstane na nule."
        proc: |
          `fill` po vyplnění vyvolá událost `input`. Chybí jen události jednotlivých kláves
          (`keydown`, `keyup`).
      - text: "`fill` vyvolá `input`, takže počítadlo ukáže „9 / 10 min. znaků“."
        spravne: true
        proc: |
          „Dobrý den“ má 9 znaků. `pressSequentially` by byl potřeba u stránky, která
          poslouchá stisky kláves, ne jen změnu hodnoty.
      - text: Počítadlo se přepočítá teprve tehdy, když po `fill` pole ztratí fokus.
        proc: |
          Po opuštění pole se vyvolává událost `change`. Počítadlo poslouchá `input`, ten
          přijde hned.
  - otazka: |
      Checkbox „Zapamatovat přihlášení“ na `/login.html` už je z předchozího kroku
      zaškrtnutý. Test v jednom běhu použije `check()`, ve druhém `click()`. Jaký bude stav?
    moznosti:
      - text: Po `check()` zůstane zaškrtnutý, po `click()` bude odškrtnutý.
        spravne: true
        proc: |
          `check()` popisuje cílový stav, `click()` jen klikne a stav přepne.
      - text: Po obou zůstane zaškrtnutý, protože zaškrtávací pole jde jen zaškrtnout.
        proc: |
          Kliknutí na zaškrtnutý checkbox ho odškrtne, stejně jako u uživatele.
      - text: "`check()` skončí chybou, protože nemá co změnit, `click()` pole odškrtne."
        proc: |
          Na už zaškrtnutém poli `check()` neskončí chybou, prostě se hned vrátí.
  - otazka: |
      Pole Jméno je zakázané. Jeden test na ně zavolá `fill('Eva')`, druhý
      `pressSequentially('Eva')`, oba bez dalšího ověření. Co uvidíš?
    moznosti:
      - text: "`fill` selže po vypršení limitu, `pressSequentially` projde a nic nezapíše."
        spravne: true
        proc: |
          Druhý test je nebezpečnější: je zelený, i když se nic nestalo. Proto výsledek psaní
          ověřuj.
      - text: Oba testy skončí chybou `element is not enabled`, protože kontroly platí pro každou akci.
        proc: |
          Sada kontrol se liší podle akce. `pressSequentially` v tabulce žádnou nemá.
      - text: Oba testy projdou a do pole se nic nezapíše, psaní do zakázaného pole nevadí.
        proc: |
          `fill` kontrolu *enabled* dělá, takže čeká a nakonec selže.
      - text: "`fill` zakázané pole povolí a vyplní, `pressSequentially` čeká na povolení."
        proc: |
          Akce stav stránky neobcházejí ani neopravují. `fill` čeká, `pressSequentially`
          nečeká.
  - otazka: |
      Na katalogu je osm tlačítek, jejichž jméno obsahuje „do košíku“. Test zavolá
      `await page.getByRole('button', { name: 'Do košíku' }).click()`. Všechna tlačítka jsou
      vidět a povolená. Co se stane?
    moznosti:
      - text: Klikne se na první tlačítko, protože kontrolami actionability projde jako první.
        proc: |
          Kontroly se dělají až na jednom konkrétním prvku. K nim se tenhle lokátor nedostane.
      - text: Playwright čeká, jestli na stránce nezůstane jen jedno tlačítko, a až pak klikne.
        proc: |
          Na prvek, který ještě není, akce čeká. Když jich je víc, nečeká a ohlásí chybu.
      - text: Akce hned skončí chybou `strict mode violation`, protože lokátor našel osm prvků.
        spravne: true
        proc: |
          Akce potřebuje právě jeden prvek ([strict mode](#/lekce/m05-l03/strict-mode-popis-sedi-na-vic-prvku) znáš z M5). Čekáním se počet
          nespraví, chyba přijde okamžitě.
cviceni:
  - id: m06-c01
    nazev: Kontaktní formulář
    soubor: cviceni/m06/01-kontaktni-formular.spec.ts
    reseni: reseni/m06/01-kontaktni-formular.spec.ts
    bug: kontakt-kratka-zprava
---

{{grafika m06-l01-kresba | Když zavoláš `click()`, Playwright počká, až poklop přestane překážet v místě kliknutí. Pokud do té doby vyprší časový limit, akce selže.}}

Prvek už umíš [najít](#/lekce/m05-l01/hierarchie-lokatoru). Teď s ním budeš něco dělat: klikat, psát, zaškrtávat a
vybírat. Zápis akcí je krátký. Důležitější je, co Playwright udělá **před** akcí a kdy neudělá
nic.

:::proc
Modul M6 rozebírá tři části každého kroku testu: **akci** (tahle lekce), **ověření**
([lekce 2](#/lekce/m06-l02)) a **čekání** ([lekce 3](#/lekce/m06-l03)).

Z [anatomie testu](#/lekce/m03-l03/akce-lokator-a-co-s-nim) víš, že akce se volá na lokátoru, patří před ni `await` a že
Playwright před kliknutím čeká na několik kontrol. Proč akce vrací Promise, vysvětluje
[M4 · async/await](#/lekce/m04-l04/promise-prislib-budouci-hodnoty). Tady jde o to, které kontroly to jsou, u kterých akcí platí
a jak z chybového výpisu poznáš, která neprošla. Tuhle dovednost využiješ pokaždé, když test
spadne, a naplno v [M8](#/lekce/m08-l01/call-log-denik-toho-co-se-delo).
:::

:::tester
Při ručním testování kontroluješ připravenost bez přemýšlení. Na šedé tlačítko neklikáš a
počkáš, až se rozsvítí. Když se stránka ještě skládá a prvky poskakují, počkáš. Cookie lištu
přes formulář nejdřív zavřeš. **Actionability** je stejná úvaha sepsaná jako pravidla, která
Playwright uplatní sám.
:::

## Akce se volá na lokátoru

Každá akce začíná tím, že Playwright vyhodnotí lokátor, a teprve potom s nalezeným prvkem něco
udělá. Tohle jsou akce, které budeš potřebovat nejčastěji:

| Akce | Co dělá | Kde ji zkusit v e-shopu |
|---|---|---|
| `click()` | klikne myší | tlačítko „Odeslat zprávu“ na `/contact.html` |
| `dblclick()` | dvojklik | tlačítko „+“ u počítadla na `/about.html` |
| `fill(text)` | nahradí obsah pole textem | pole „Heslo“ na `/login.html` |
| `clear()` | vyprázdní pole | pole „Zpráva“ na `/contact.html` |
| `pressSequentially(text)` | píše po znacích | vyhledávání na `/products.html` |
| `press(klávesa)` | stiskne klávesu nebo kombinaci | `Enter` v poli „Heslo“ |
| `check()`, `uncheck()` | zaškrtne nebo odškrtne | „Zapamatovat přihlášení“ na `/login.html` |
| `selectOption(volba)` | vybere volbu v seznamu `<select>` | „Řadit podle“ na `/products.html` |
| `hover()` | najede myší nad prvek | karta produktu |
| `focus()`, `blur()` | dá prvku fokus nebo ho zruší | libovolné pole formuláře |
| `setInputFiles(cesta)` | vybere soubor v `<input type="file">` | „Příloha“ na `/contact.html` |

### click a dblclick

```ts
await page.getByRole('button', { name: 'Odeslat zprávu' }).click();
```

`click()` pracuje s myší: posune stránku, aby byl prvek vidět, a klikne doprostřed něj. Proto
narazí na stejné překážky jako uživatel, třeba na okno, které tlačítko zakrývá. Pravé tlačítko
nebo klávesu drženou při kliknutí přidáš volbami `button` a `modifiers`.

`dblclick()` je dvojklik. Na počítadle na `/about.html` to znamená dvě kliknutí, takže po
`page.getByTestId('increment-btn').dblclick()` ukazuje počítadlo 2.

### fill, clear a pressSequentially

```ts
const zprava = page.getByLabel('Zpráva');
await zprava.fill('Dobrý den');            // celý text najednou
await zprava.clear();                      // prázdné pole
await zprava.pressSequentially('Ahoj!');   // A, h, o, j, ! jeden po druhém
```

Obě cesty vedou k textu v poli, ale stránka při nich dostane jiné **události**, tedy zprávy,
na které může její skript reagovat:

| | `fill` | `pressSequentially` |
|---|---|---|
| Původní obsah pole | nahradí | nechá a vkládá tam, kde stojí kurzor |
| Události | `focus`, `beforeinput`, `input` jednou za celý text | `keydown`, `keypress`, `beforeinput`, `input`, `keyup` pro **každý** znak (výjimka je pod tabulkou) |
| Kdy | vyplnění pole, tedy skoro vždy | stránka obsluhuje klávesnici: našeptávač, maska data |

Výjimkou jsou znaky mimo americkou klávesnici, třeba `ě` nebo `ž`. U nich
`pressSequentially()` vyvolá jen `beforeinput` a `input`, události kláves nepřijdou.

Počítadlo znaků pod polem Zpráva poslouchá událost `input`, takže mu `fill` stačí. Po
`fill('Dobrý den')` ukáže „9 / 10 min. znaků“.

Rozdíl je v e-shopu vidět na vyhledávání v katalogu. To používá *debounce* 300 ms:
požadavek pošle, až 300 ms nepřijde další událost `input`.

Porovnej dva pokusy, každý na čerstvě otevřené stránce. Buď se text vloží najednou:

```ts
await page.goto('/products.html');
await page.getByLabel('Vyhledat produkt').fill('hub');
// jeden požadavek: search=hub
```

Nebo se píše po znacích:

```ts
await page.goto('/products.html');
await page.getByLabel('Vyhledat produkt').pressSequentially('hub', { delay: 500 });
// tři požadavky: search=h, search=hu, search=hub
```

Řádek s `fill` doběhne dřív, než stránka požadavek pošle. Test, který by hned za ním skončil,
ho vůbec neuvidí.

Volba `delay` je pauza mezi znaky v milisekundách. Bez ní by všechna písmena přišla v rychlém
sledu a požadavek by byl zase jen jeden. Pomalé psaní má smysl ve chvíli, kdy testuješ právě
chování mezi stisky, třeba že se neúplný dotaz nerozbije.

:::kapota Metoda type() v návodech
Ve starších návodech najdeš `type()`. API Playwrightu ji vede jako zastaralou (*deprecated*):
pro běžné vyplnění odkazuje na `fill()`, pro psaní po znacích na `pressSequentially()`, která
přibyla ve verzi 1.38. Když `type()` navrhne AI asistent, vychází ze starší podoby knihovny.
Podobně starší je zápis `page.fill(selektor, text)`. V kurzu voláme akce na lokátoru.
:::

### press: klávesy a zkratky

```ts
await page.getByLabel('Heslo').press('Enter');        // odešle přihlášení
await page.getByLabel('Jméno').press('Tab');          // fokus skočí na další pole
await page.getByLabel('Zpráva').press('Control+A');   // označí celý text
```

`press()` dá prvku fokus a stiskne jednu klávesu. Klávesy se jmenují anglicky (`Enter`, `Tab`,
`Escape`, `Backspace`, `ArrowDown`), kombinace spojuje `+`. Jeden znak rozlišuje velikost:
`press('a')` napíše „a“, `press('Shift+A')` napíše „A“.

Odeslání formuláře Enterem je samostatný test case. Uživatelé ho používají běžně a kliknutí na
tlačítko ho nepokryje. Přihlášení v e-shopu Enterem funguje.

### check a uncheck

```ts
await page.getByLabel('Zapamatovat přihlášení').check();
```

`click()` checkbox **přepne**, takže výsledek závisí na tom, jak byl nastavený předtím.
`check()` popisuje cíl: pole má být zaškrtnuté. Když už je, metoda se hned vrátí. Když ne,
klikne a ověří, že se stav opravdu změnil. `uncheck()` funguje obráceně a `check()` jde použít
i na přepínače (*radio*), třeba způsob platby v pokladně.

### selectOption

```ts
await page.getByLabel('Předmět').selectOption('Reklamace');   // podle viditelného textu
await page.getByLabel('Předmět').selectOption('complaint');   // podle atributu value
```

Řetězec se porovná s hodnotou (`value`) i s popiskem volby, v HTML formuláře totiž stojí
`<option value="complaint">Reklamace</option>`. **Piš viditelný text.** Test se pak čte jako test
case a nezávisí na vnitřních kódech. Na samotné volby neklikej: Playwright je nepovažuje za
viditelné, takže `click()` na volbu skončí na `element is not visible`.

### hover, focus a soubory

`hover()` najede myší nad prvek. Používá se u nabídek a nápověd, které se ukazují až po najetí.
E-shop žádnou takovou nemá, na kartě produktu se při najetí jen prolne druhá fotka. `focus()` a
`blur()` se hodí u aplikací, které pole kontrolují při opuštění. `setInputFiles()` vybere
soubor k nahrání, v e-shopu třeba přílohu zprávy na stránce Kontakt. Vyzkoušíš si to v M10
v lekci o [dialozích, kartách a souborech](#/lekce/m10-l05/nahrani-setinputfiles).

## Actionability: co proběhne před akcí

Co [anatomie testu](#/lekce/m03-l03/akce-lokator-a-co-s-nim) shrnula jednou větou, vypadá podrobně takhle. Akce se o
provedení pokouší, dokud kontroly neprojdou nebo nevyprší limit:

```mermaid
flowchart TD
  A["Vyhodnotit lokátor<br/>v aktuální stránce"] --> C{"Kolik prvků?"}
  C -- "víc než jeden" --> X["Chyba hned:<br/>strict mode violation"]
  C -- "žádný" --> W["Počkat a zkusit znovu"]
  C -- "právě jeden" --> D{"Kontroly<br/>pro tuhle akci"}
  D -- "neprošly" --> W
  D -- "prošly" --> G["Provést akci"]
  W --> A
```

Smyčka se vrací až k vyhodnocení lokátoru. Když stránka prvek mezitím překreslí, Playwright
pracuje s novým, protože, jak vysvětlila M5, [lokátor je popis, ne uchopený prvek](#/lekce/m05-l01/lokator-je-popis-ne-prvek). Stejně tak akce
počká na prvek, který se teprve objeví.

Jednotlivé kontroly podle dokumentace:

| Kontrola | Prošla, když | Typická překážka |
|---|---|---|
| **Visible** | prvek má nenulovou velikost a nemá `visibility: hidden` | `display: none`, sbalená část stránky |
| **Stable** | dva snímky po sobě má stejnou polohu a velikost | animace, vysouvací panel |
| **Receives events** | v místě kliknutí je opravdu on, ne prvek nad ním | cookie lišta, dialog, překryv při načítání |
| **Enabled** | není zakázaný atributem `disabled` ani `aria-disabled="true"` | tlačítko čeká na data |
| **Editable** | je povolený a nemá `readonly` | pole jen pro čtení |
| **Not inert** | neleží v části stránky s atributem `inert` | část stránky, kterou aplikace dočasně vypnula |

Prvek s `opacity: 0` je podle těchhle pravidel viditelný, protože má velikost. Kontrola *Not
inert* platí od verze 1.65.

**Každá akce dělá jinou sadu:**

| Akce | Visible | Stable | Receives events | Enabled | Editable | Not inert |
|---|---|---|---|---|---|---|
| `click`, `dblclick`, `check`, `uncheck` | ✓ | ✓ | ✓ | ✓ | | ✓ |
| `hover` | ✓ | ✓ | ✓ | | | |
| `fill`, `clear` | ✓ | | | ✓ | ✓ | ✓ |
| `selectOption` | ✓ | | | ✓ | | ✓ |
| `press`, `pressSequentially`, `focus`, `blur`, `setInputFiles` | | | | | | |

Poslední řádek má praktický důsledek. Tyto akce potřebují jen najít právě jeden prvek. Na
zakázaném tlačítku `press('Enter')` proběhne bez chyby a nestane se nic. Totéž
`pressSequentially()` v poli jen pro čtení: test pokračuje a pole zůstane prázdné. Že se akce
povedla, poznáš až z [ověření](#/lekce/m06-l02) výsledku, o kterém je další lekce.

## Čtení call logu

Když kontrola neprojde včas, chybová hláška obsahuje **call log**, záznam pokusů. Akce v našem
projektu nemá vlastní limit, takže čeká do limitu testu, tedy 30 s
([jak takové selhání vypadá](#/lekce/m03-l02/jak-cist-padajici-test) ukázala M3). V ukázkách je `{ timeout: 1500 }`, aby chyba
přišla rychle. Do testů ho jen tak nepřidávej.

```ts
await page.goto('/about.html');
await page.getByTestId('delayed-btn').click({ timeout: 1500 });
```

```text
TimeoutError: locator.click: Timeout 1500ms exceeded.
Call log:
  - waiting for getByTestId('delayed-btn')
    - locator resolved to <button disabled id="delayed-btn" …>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    …
```

Výpis je zkrácený. Čti ho odshora: lokátor prvek **našel**, čekalo se na tři vlastnosti a
chyběla ta s řádkem `element is not enabled`. Bez zkráceného limitu by stejný test prošel,
protože tlačítko se asi po 3 sekundách povolí a přejmenuje na „Nyní aktivní!“.

Další řádky, které potkáš:

- `element is not visible`: prvek ve stránce je, ale skrytý. Takový je obsah přepínače
  (`data-testid="toggle-content"`), dokud neklikneš na „Zobrazit“.
- `element is outside of the viewport`: prvek leží mimo zobrazitelnou plochu a posunutím se k
  němu dostat nedá, například kvůli stylu `left: -9999px`.
- `intercepts pointer events`: nad prvkem leží jiný a klik by dostal on.

Poslední případ e-shop sám nemá, ve skutečných aplikacích je ale běžný. Vyvolat ho můžeš tak,
že na `/contact.html` vložíš přes celou stránku vlastní prvek:

```ts
await page.goto('/contact.html');
// Jen pro pokus: napodobenina cookie lišty přes celou stránku.
await page.evaluate(() => {
  const lista = document.createElement('div');
  lista.textContent = 'Souhlasíte s cookies?';
  lista.style.cssText = 'position:fixed;inset:0;z-index:2000';
  document.body.append(lista);
});
await page.getByRole('button', { name: 'Odeslat zprávu' }).click({ timeout: 1500 });
```

```text
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div>Souhlasíte s cookies?</div> intercepts pointer events
    - retrying click action
```

Čti to doslova: tlačítko je v pořádku, jen na něm něco leží, a hláška říká co. V testu udělej to,
co by udělal uživatel, tedy lištu zavři. Když zavřít nejde, je to bug aplikace.

:::pozor force: true neopraví příčinu
Volba `{ force: true }` dělá z kliknutí nebo vyplnění *vynucenou akci*: vypne kontroly, které pro
provedení nejsou nezbytné. Na překryvu je vidět, co to znamená: klik na „Odeslat zprávu“ pod
lištou projde bez chyby, ale dostane ho **lišta**. Na zpožděném tlačítku se zakázaný klik ztratí a toast se neobjeví.
`fill(…, { force: true })` v zakázaném poli taky projde a pole zůstane prázdné.

Všechno ale vypnout nejde. Na `display: none` skončí `click({ force: true })` hned chybou
`Element is not visible`, protože není kam kliknout. `check()` si i s `force` ověří výsledek a
ohlásí `Clicking the checkbox did not change its state`. Strict mode platí pořád.

Když se zdá, že `force` potřebuješ, hledej příčinu: špatný prvek v lokátoru, čekání na špatnou
věc, nebo bug. Dokumentace připouští případ, kdy aplikace záměrně překryje prvek jiným, ale
upozorňuje, že zvenku je to k nerozeznání od bugu.
:::

:::kapota Proč nekliknout skriptem
Kliknout jde i přes `lokátor.dispatchEvent('click')`, které událost vyrobí přímo v JavaScriptu
stránky. Obejde to překrytí i viditelnost, takže test projde tam, kde uživatel neuspěje. Událost
vyrobená skriptem má navíc příznak `isTrusted` nastavený na `false` a stránka ji tím může
odlišit od skutečného kliknutí. Dokumentace Playwrightu tuhle cestu nabízí jen pro případ, kdy
ti nejde o test za skutečných podmínek.
:::

:::zkus Kolik kusů bude v košíku?
Na detailu Bug Mug (`/product.html?id=6`) je pole množství s hodnotou `1`. Nejdřív tipni, co v
něm bude po `pressSequentially('2')` a co po `fill('2')`. Pak to ověř v dočasném souboru
`cviceni/m06/pokus.spec.ts` a soubor po pokusu smaž. Pro pole použij
`getByTestId('product-quantity')`. Proč tu nestačí `getByLabel('Množství')`, víš z
[M5](#/lekce/m05-l02/getbylabel-pole-formulare).

:::odpoved
```ts
import { test, expect } from '@playwright/test';

test('množství na detailu', async ({ page }) => {
  await page.goto('/product.html?id=6');
  const mnozstvi = page.getByTestId('product-quantity');
  await expect(mnozstvi).toHaveValue('1');

  await mnozstvi.pressSequentially('2');
  await expect(mnozstvi).toHaveValue('21');   // kurzor stál na začátku

  await mnozstvi.fill('2');
  await expect(mnozstvi).toHaveValue('2');    // fill obsah nahradil
});
```

`pressSequentially` původní hodnotu nemaže a píše tam, kde je kurzor, tady před jedničku. Místo
2 kusů je v poli 21.
:::
:::

## Cvičení: kontaktní formulář

V souboru `cviceni/m06/01-kontaktni-formular.spec.ts` napiš dva testy pravidla „zpráva musí mít
alespoň 10 znaků“. Použij **hraniční hodnoty**, které znáš z praxe: „Dobrý den!“ má 10 znaků a
musí projít, „Dobrý den“ má 9 a projít nesmí.

Jak začít:

- Potřebuješ `fill`, `selectOption`, `check` a `click`. Ruční čekání před nimi nepiš.
- Popisky polí končí hvězdičkou („Jméno *“). `getByLabel('Jméno')` je přesto najde, protože mu
  [stačí část popisku](#/lekce/m05-l02/getbylabel-pole-formulare) (vysvětlila to M5).
- Pozor na negativní ověření. `toBeHidden()` na hlášku o úspěchu projde hned po kliknutí, i
  kdyby odpověď serveru teprve byla na cestě. Ověř proto hlavně to, co po odmítnutí **je** vidět:
  hlášku u pole a tlačítko s původním textem. Během odesílání se totiž přepíše na
  „Odesílání...“.
- Se zapnutým bugem „Kontaktní formulář přijme příliš krátkou zprávu“ musí negativní test
  spadnout.

{{cviceni m06-c01}}

:::omyly
- **`click()` místo `check()`.** Projde, dokud je pole na začátku nezaškrtnuté. Jinak ho
  odškrtne a test selže o několik kroků později.
- **`fill` na prvek, do kterého se nepíše.** Hláška začíná
  `locator.fill: Error: Element is not an <input>, <textarea>, <select> or [contenteditable]`.
  Lokátor míří na tlačítko nebo text místo na pole.
- **Volba, která v seznamu není.** `selectOption` s překlepem čeká a v call logu opakuje
  `did not find some options`. Porovnej text volby v HTML.
- **`press` nebo `pressSequentially` bez ověření výsledku.** Na zakázaném prvku projdou a nic
  neudělají.
- **`force: true` jako oprava timeoutu.** Test zezelená a akce se nemusí stát. Najdi v call logu
  kontrolu, která neprošla.
- **`waitForTimeout` před akcí.** Akce čeká na své kontroly. Pevná pauza jen prodlouží běh, víc o
  tom řekne [lekce 3](#/lekce/m06-l03/waitfortimeout-hard-wait).
- **Chybějící `await`.** Test pokračuje dřív, než akce doběhne
  (jak ukázala [M4 · async/await](#/lekce/m04-l04/co-se-stane-kdyz-await-chybi)).
:::

:::shrnuti
- Akce se volá na lokátoru a potřebuje právě jeden prvek. Víc prvků znamená okamžitou chybu.
- `fill` je výchozí pro pole. `pressSequentially` patří tam, kde stránka obsluhuje klávesnici.
- `check()` a `selectOption()` s viditelným textem popisují výsledek, ne postup klikání.
- Actionability se liší podle akce: `click` kontroluje nejvíc, `press` a `pressSequentially`
  nic.
- Call log řekne, co neprošlo: `not enabled`, `not visible`, `intercepts pointer events`.
- `force: true` kontroly přeskočí, příčinu ale neodstraní.
- Po akci ověř její viditelný výsledek.
:::

:::zdroje
- [Playwright: Auto-waiting](https://playwright.dev/docs/actionability) – kontroly actionability,
  tabulka podle akcí a co vypíná `force` (stav k prosinci 2026).
- [Playwright: Actions](https://playwright.dev/docs/input) – vyplňování, klávesy, kliknutí,
  vynucené a skriptové kliknutí (stav k prosinci 2026).
- [Playwright: Locator API](https://playwright.dev/docs/api/class-locator) – `fill`,
  `pressSequentially`, `check`, `selectOption`, `type` a limity akcí (stav k prosinci 2026);
  [Keyboard API](https://playwright.dev/docs/api/class-keyboard) – znaky mimo americkou
  klávesnici (stav k lednu 2027).
- [Playwright: Release notes](https://playwright.dev/docs/release-notes) – kontrola *inert* od
  verze 1.65 (stav k prosinci 2026).
- [MDN: Event.isTrusted](https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted) –
  rozdíl mezi událostí od uživatele a od skriptu (stav k prosinci 2026).
:::
