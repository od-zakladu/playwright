---
id: m04-cp
typ: checkpoint
nazev: "Checkpoint: TypeScript pro testery"
cas: 45
cil: |
  Ověřit, že rozumíš stavebním kamenům testu (hodnotám a typům, objektům a polím, funkcím
  a callbackům, `async` / `await` a modulům), že vysvětlíš, proč se zápis
  `test('…', async ({ page }) => { await … })` píše zrovna takhle, co se stane, když v něm
  `await` chybí, a že z chybové hlášky poznáš, kde hledat příčinu.
otazky:
  - |
    Rozeber vlastními slovy zápis `test('nadpis', async ({ page }) => { await page.goto('/'); })`. Co je funkce, co argument, co callback a co destrukturalizace, a kdo a kdy tu šipkovou funkci zavolá? Co by se stalo se zápisem `async (page) => …`?
  - |
    Proč Playwright spustí i test s typovou chybou? Co typová chyba znamená a proč ji přesto neignorovat? Uveď příklad, kdy typová kontrola řekne příčinu přesně, zatímco běh ukáže jen podivný výsledek.
  - |
    Test má cenu přečtenou jako text `'599'` a ověřuje `expect(cena + 99).toBe(698)`. Dostane `Received: "59999"`. Co se stalo, jak to poznáš přímo z hlášky a jak to opravíš? Co by po opravě vyšlo, kdyby přišel text `'599 Kč'`?
  - |
    Co by se stalo, kdyby v `cenaSDopravou` stálo `>` místo `>=`? Která hodnota to odhalí, proč ji nejde ověřit přes košík e-shopu a co tedy test té funkce o e-shopu dokazuje?
  - |
    Proč `expect(['Bug Mug']).toBe(['Bug Mug'])` selže a `toEqual` projde? Co z toho plyne pro porovnávání objektů a polí?
  - |
    Co vrací `find`, když nic nenajde, a jak se to projeví o řádek dál? Jak test napsat, aby v takovém případě selhal se srozumitelnou hláškou?
  - |
    Proč ovládání prohlížeče nemůže být synchronní? Popiš (nebo nakresli) cestu jednoho `await page.goto('/login.html')` mezi testem, Playwrightem, prohlížečem a e-shopem. V jakých stavech je přitom Promise a co udělá `await`, když navigace selže?
  - |
    Ve cvičení `m04-c04` je pět testů a v každém chybí `await`. Jak se to projevilo u každého z nich a podle čeho to poznáš? Proč byl čtvrtý test zelený i s bugem `nadpis-preklep`?
  - |
    Kolega tvrdí, že `await` je bezpečné psát všude „pro jistotu“, i před `page.getByRole(…)`, a že v testu, který prošel, `await` určitě nechybí. Co na to odpovíš?
  - |
    Proč by aserce neměly být uvnitř pomocné funkce `prihlas`? Jak by to omezilo negativní test ze cvičení `m04-c03`?
  - |
    Test spadne s `TypeError: (0 , _pomocnici.cenaSDopravou) is not a function`. Co se stalo, čím se tahle situace liší od `Cannot find module` a co k tomu řekne `npx tsc --noEmit -p .`?
  - |
    Jak čteš stack trace? Ukaž na chybě uvnitř pomocné funkce, kde se projevila a kde je nejspíš její příčina.
vzory:
  - |
    `test` je importovaná funkce a volá se se dvěma argumenty: textem a šipkovou funkcí, která je callback. `async` znamená, že funkce vrací Promise a smí v ní být `await`; `({ page })` je destrukturalizace objektu s fixtures. Při načtení souboru se test jen zaregistruje, až při běhu Playwright připraví stránku, callback zavolá a počká na jeho Promise. Zápis `async (page) => …` Playwright nepřijme a soubor se nenačte.
  - |
    Playwright typy při spuštění jen odstraní, kontroluje je VS Code a `tsc`. Typová chyba je předpověď, že se kód bude za běhu chovat jinak, než má. Například u překlepu `p.prize` typová kontrola ukáže přesně na vlastnost, zatímco běh dá jen `NaN`.
  - |
    Text plus číslo se v JavaScriptu spojí, proto vzniklo `'59999'`; typ `string` prozradí uvozovky v `Received`. Opraví to převod `Number(…)` před sčítáním. Z textu `'599 Kč'` by ale `Number` udělal `NaN`, takže by bylo potřeba nejdřív odstranit jednotku.
  - |
    Chyba by se projevila jen na hodnotě přesně 1 000, kde by vyšlo 1 099. Přes košík ji ověřit nejde: ceny v katalogu končí devítkou a přesně 1 000 Kč by vyžadovalo aspoň deset kusů, přitom i deset nejlevnějších stojí 1 990 Kč. Test funkce tedy ověřuje model pravidla, ne to, jak počítá e-shop.
  - |
    `toBe` se ptá, jestli jde o tentýž objekt, a dvě pole se stejným obsahem jsou dva různé objekty. `toEqual` porovnává obsah do hloubky. U objektů a polí proto porovnávej obsah přes `toEqual`, případně `toMatchObject`, když zajímají jen vyjmenované vlastnosti.
  - |
    `find` při neúspěchu vrací `undefined` a o řádek dál spadne čtení vlastnosti na `Cannot read properties of undefined`; VS Code to předem hlásí jako *possibly 'undefined'*. Srozumitelnou hlášku dá `if (!x) throw new Error('…')` nebo aserce nad celým objektem přes `toMatchObject`. Vykřičník (`x!`) jen umlčí kontrolu a za běhu nechrání.
  - |
    Prohlížeč je jiný proces, test s ním komunikuje zprávami a doba odpovědi závisí na síti, serveru a vykreslení; blokující čekání by zastavilo i příjem odpovědí a časové limity. Cesta vede od testu přes Playwright a prohlížeč k e-shopu a zpět. Volání `goto` vrátí Promise ve stavu *pending*, po načtení je *fulfilled* a test pokračuje. Když navigace selže, je *rejected* a `await` vyhodí chybu na svém řádku.
  - |
    Projdi testy jeden po druhém a u každého pojmenuj, co chybějící `await` způsobil: co běželo dřív, než mělo, s čím se porovnávalo a kde to bylo vidět v hlášce. Dobrá odpověď pracuje s pojmem Promise a vychází z toho, co ukázal tvůj vlastní běh. U čtvrtého testu vysvětli, jakou hodnotu aserce doopravdy dostala a proč na ní obsah stránky nic nemění. Až budeš mít popis všech pěti testů, porovnej ho s komentáři u jednotlivých testů ve vzorovém řešení `kurzy/playwright/reseni/m04/04-chybejici-await.spec.ts`.
  - |
    Před `page.getByRole(…)` `await` nic nerozbije, protože lokátor vzniká hned, ale ukazuje nepochopení. Patří před navigaci, akce, web-first aserce, čtení ze stránky a vlastní `async` funkce. Zelený test chybějící `await` nevylučuje: může projít náhodou a chyba se může ukázat až jinde.
  - |
    Pomocná funkce provede kroky, o správném výsledku rozhoduje test. Tutéž funkci pak použije pozitivní test, který čeká pozdrav, i negativní, který čeká chybovou hlášku. Kdyby `prihlas` uvnitř ověřovala pozdrav, negativní test se špatným heslem by spadl už v ní a ke své aserci na hlášku by se nedostal. Kroky přihlášení by si musel napsat znovu bez ní.
  - |
    Modul se našel, ale jméno `cenaSDopravou` neexportuje, takže import dodal `undefined` a to nejde zavolat. `Cannot find module` naopak znamená, že se nenašel soubor nebo balíček. `npx tsc --noEmit -p .` problém pojmenuje přesně: funkce je v modulu deklarovaná, ale není exportovaná (nebo takový export vůbec neexistuje).
  - |
    Čti shora: první řádek, který míří do tvého souboru, je místo projevu, řádek pod ním je volající, a tam bývá příčina. Například `locator.fill: value: expected string, got undefined` se ukáže uvnitř `prihlas`, ale způsobilo to volání v testu, kterému chybí heslo.
---

V modulu 4 se hlavička testu rozpadla na známé kousky. Nejde o to znát syntaxi nazpaměť, ale
rozumět mechanismům: kdo kontroluje typy a kdo kód spouští, kdo volá tvůj test a proč chybějící
`await` způsobuje tak různé potíže.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  L1["L01 Hodnoty a typy"] -->|"z hodnot se skládají data"| L2["L02 Objekty a pole"]
  L2 -->|"({ page }) je destrukturalizace"| L3["L03 Funkce a callback"]
  L3 -->|"tělo testu je callback"| L4["L04 Async a await"]
  L4 -->|"hlavička testu je celá"| L5["L05 Moduly a čtení chyb"]
  L5 --> M5["M5 Lokátory"]
```

- **[Hodnoty, typy, proměnné](#/lekce/m04-l01):** typy kontroluje VS Code a `tsc`, Playwright
  je při spuštění jen odstraní. Text ze stránky je vždy `string`.
- **[Objekty a pole](#/lekce/m04-l02):** `({ page })` je destrukturalizace objektu, který
  připraví Playwright. Objekty a pole se porovnávají podle obsahu přes `toEqual`.
- **[Funkce](#/lekce/m04-l03):** `test` je funkce a tělo testu je callback, který Playwright
  při sběru zaregistruje a při běhu zavolá. Hranici v podmínce ověřuje hodnota přesně na ní.
- **[Async/await do hloubky](#/lekce/m04-l04):** na co testovací funkce nečeká, na to nečeká
  nikdo. Test pak může spadnout, projít náhodou, nebo nic neověřit.
- **[Moduly, importy a čtení chyb](#/lekce/m04-l05):** kód rozdělený do souborů a čtení hlášek,
  které budeš potřebovat v každém dalším modulu.

## Sebehodnocení

Projdi si seznam. Co nevysvětlíš nahlas bez dívání do lekce, je téma k probrání.

- [ ] Vysvětlím rozdíl mezi JavaScriptem a TypeScriptem a kdo typy kontroluje.
- [ ] Z hlášky poznám typ hodnoty (`Received: "59999"` proti `Received: 59999`).
- [ ] Vím, kdy použít `const` a kdy `let` a proč porovnávat přes `===`.
- [ ] Umím vytvořit objekt, číst vnořené vlastnosti a destrukturalizovat.
- [ ] Vím, co vrací `map`, `filter` a `find`, včetně `undefined`.
- [ ] Vím, proč pole a objekty porovnávat přes `toEqual` nebo `toMatchObject`.
- [ ] Napíšu funkci s typovanými parametry, výchozí hodnotou, podmínkou a `return`.
- [ ] Vysvětlím, co je callback a kdo a kdy volá tělo testu.
- [ ] Vysvětlím Promise, `async` a `await` a popíšu cestu mezi testem, Playwrightem a prohlížečem.
- [ ] Poznám chybějící `await` podle `Received: Promise {}`, `Test ended.` a `about:blank`.
- [ ] Vím, proč `expect(lokator.isVisible()).toBeTruthy()` projde vždycky.
- [ ] Vím, před co `await` patří a před co ne.
- [ ] Umím exportovat a importovat funkci, data i typ a napsat relativní cestu.
- [ ] Spustím `npx tsc --noEmit -p .`, přečtu výstup a opravuju od první chyby ve svém souboru.
- [ ] Ve stack trace najdu svůj soubor a odliším místo projevu od příčiny.
