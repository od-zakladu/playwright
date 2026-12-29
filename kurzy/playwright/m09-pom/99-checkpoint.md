---
id: m09-cp
typ: checkpoint
nazev: "Checkpoint: Page Object Model a fixtures"
cas: 45
cil: |
  Ověřit, že rozumíš tomu, proč větší sada testů potřebuje uspořádání, jak funguje třída
  v TypeScriptu, co do Page Objectu patří a jak Playwright fixtures připraví a uklidí.
otazky:
  - "Vývojáři přejmenují popisek pole „Uživatelské jméno“. Co se stane se sadou 50 testů, které se přihlašují každý po svém, a se sadou s Page Objecty? Proč drahou opravu nezpůsobuje volba `getByLabel`?"
  - "Čím se liší třída a instance? V cvičení m09-c01 ověřuje jeden test, že každý košík má vlastní položky. Jakou změnou ve třídě ho rozbiješ a na co by ukazovalo `druhy` po `const druhy = kosik;`?"
  - "Co znamená `this` uvnitř metody a kdy se určuje? Co se stane, když metodu uložíš do proměnné a zavoláš ji samostatně, a proč na to `tsc` neupozorní?"
  - "Test čte soukromou vlastnost a přepisuje `readonly`, a přesto v Playwrightu projde. Proč, kde se chyba ukáže a co `readonly` u pole nehlídá?"
  - "Proč smějí lokátory Page Objectu vznikat v konstruktoru, když je v kartě ještě prázdná stránka?"
  - "Proč `prihlas()` po kliknutí čeká na odchod z `/login.html`? Co by se bez čekání stalo na rychlém a na pomalém serveru a k čemu je vedle ní `vyplnAOdesli()`?"
  - "Do `CartPage` přibude metoda, která vrátí `textContent()` celkové ceny, a test ji porovná přes `toBe`. Proč může selhat, i když e-shop počítá správně? Kam patří čekání a kam očekávaný výsledek?"
  - "Kdyby měl lokátor `cena` v `ProductPage` špatné test id, testy nákupu by přesto prošly. Proč, jak se na to přijde a jaké další slabé místo má vzorové řešení m09-c02?"
  - "Test si řekne o `{ prihlasenaStranka, cartPage }`. Co se připraví, co je na pořadí setupu a teardownu zaručené a co ne a jak dopadne úklid, když aserce selže?"
  - "Co dělá `await use(…)`? Co se stane, když u `use` chybí `await`, a co když ho fixture nezavolá vůbec?"
  - "Oba testy v m09-c03 importují stejný `test`, a přesto je druhý nepřihlášený. Proč? A proč nejde přihlášení ušetřit worker fixture, která si vezme `page`?"
  - "Kdy stačí `beforeEach` a kdy se vyplatí fixture? Hook otevře košík, ale o `prihlasenaStranka` si řekne až test. Kde test skončí a proč?"
vzory:
  - |
    Bez Page Objectů každý z 50 testů čeká na pole, po vypršení limitu spadne a opravuje se soubor po souboru. S Page Objecty se mění jeden řádek v konstruktoru `LoginPage`. Drahá je zkopírovaná znalost stránky, ne volba `getByLabel`: kdyby se v testech opakovalo `id`, dopadlo by to stejně, až se změní.
  - |
    Třída je šablona, instance je konkrétní objekt, který z ní vznikne přes `new` a má vlastní hodnoty vlastností. Přiřazení `const druhy = kosik;` žádné `new` neobsahuje, takže nový košík nevznikne: `druhy` je druhé jméno pro stejný objekt a položka přidaná přes něj je i v `kosik`. U rozbití testu přemýšlej, kde by pole položek muselo ležet, aby ho dvě instance sdílely. Změnu zkus ve svém řešení: když je správná, test na vlastní položky zčervená.
  - |
    `this` je instance, na které metoda právě běží, a určuje se při volání podle toho, co stojí před tečkou. Metoda uložená do proměnné a zavolaná samostatně skončí `TypeError: Cannot read properties of undefined`, a `tsc` na to neupozorní. Volej ji přes instanci, nebo ji zabal do šipkové funkce.
  - |
    Playwright typy jen odstraní a zbytek spustí. Chybu ukáže VS Code a `npx tsc --noEmit -p .`, ne běh testu. `readonly` brání jen novému přiřazení, takže `push` do `readonly` pole projde.
  - |
    Lokátor je popis, ne nalezený prvek: hledá se až při akci nebo aserci a pokaždé znovu. Na prázdné stránce v konstruktoru tedy není co pokazit.
  - |
    Cookie přijde až s odpovědí na `POST /api/login` a přesměrování o sekundu později, takže okamžitý `goto` jinam by rozdělaný požadavek zahodil. Na rychlém serveru to většinou projde, na pomalém ne. `vyplnAOdesli` je pro špatné heslo, kde k přesměrování nedojde a `prihlas` by čekala až do limitu.
  - |
    `textContent()` přečte text jednou a `toBe` nic neopakuje, takže po změně množství může porovnat starou cenu. Page Object má vystavit lokátor a test použije `toHaveText`. Čekání na dokončení kroku patří do metody, která krok dělá, očekávaná hodnota do testu.
  - |
    Lokátor je jen popis, prvek se podle něj hledá až ve chvíli, kdy ho použije akce nebo aserce. Testy nákupu na `cena` nesahají, takže špatné test id nikdo nepozná. Přijde se na to, až vlastnost některý test použije, třeba v aserci `await expect(productPage.cena).toHaveText('299 Kč')`. Další slabé místo hledej v přípravných krocích vzorového řešení: u kterého se neověřuje, jak dopadl, a kde by se jeho selhání projevilo? Odpověď si ověř v tabulce v oddílu [Po cvičení: vzorové Page Objecty pod lupou](#/lekce/m09-l02/po-cviceni-vzorove-page-objecty-pod-lupou).
  - |
    Připraví se jen vyžádané fixtures a jejich závislosti. Závislost se chystá dřív než fixture, která na ní stojí, a uklízí se v opačném pořadí; na pořadí nezávislých fixtures se nespoléhá. Teardown proběhne i po selhané aserci.
  - |
    `await use(…)` předá hodnotu testu a skončí až po něm: před ním je setup, za ním teardown. Bez `await` teardown běží už během testu, takže například odhlásí uživatele hned na začátku. Když fixture `use` nezavolá vůbec, Playwright ohlásí `use() was not called in fixture`.
  - |
    Fixtures jsou líné: Playwright připraví jen ty, o které si test řekne v parametrech. Druhý test si o přihlášenou stránku neřekl a každý test má vlastní context, takže začíná nepřihlášený. Worker fixture vzniká jednou za worker a sdílí ji víc testů, kdežto `page` patří jednomu testu. Proto smí záviset jen na jiných worker fixtures a pokus skončí chybou `cannot depend on a test fixture "page"`. Sdílené přihlášení řeší uložený stav, který vyloží [M10](#/lekce/m10-l04/storagestate-prihlaseni-ulozene-stranou).
  - |
    `beforeEach` stačí na krok, který potřebují všechny testy v souboru a nic nevrací. Fixture se vyplatí, když předpoklad sdílí víc souborů, vrací hodnotu, má úklid nebo ho chce jen část testů. Fixture, o kterou si řekne až test, běží po `beforeEach`: přihlášení z košíku odejde a test skončí na domovské stránce.
---

Modul 9 nepřidal nové akce ani aserce. Přeuspořádal to, co už testy umí, tak aby jedna změna
aplikace znamenala jednu opravu. Výsledkem je test, ve kterém jsou předpoklady v parametrech,
kroky mají jména podle akcí uživatele a očekávané výsledky stojí v `expect`.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  M["M5 až M7<br/>lokátory, čekání, izolace"]
  L1["Třídy<br/>data a operace pohromadě"]
  L2["Page Object<br/>lokátory a akce jedné stránky"]
  L3["Fixtures<br/>objekty a předpoklady pro test"]
  T["Test<br/>co se ověřuje"]
  M -->|"co má být na jednom místě"| L1
  L1 -->|"třída pro stránku"| L2
  L2 -->|"kdo ji testu vytvoří"| L3
  L3 -->|"parametry testu"| T
```

- **[Třídy](#/lekce/m09-l01):** stavební kámen. `constructor` připraví instanci, metody pracují
  s jejími daty přes `this`, `readonly` a `private` hlídá jen typová kontrola.
- **[Page Object](#/lekce/m09-l02):** určuje, kde žije znalost, jak se se stránkou mluví:
  lokátory, akce a čekání na dokončení kroku. Očekávaný výsledek zůstává v testu.
- **[Fixtures](#/lekce/m09-l03):** určují, jak se Page Objecty a předpoklady dostanou k testu:
  jen když je chce, pro každý test zvlášť a s úklidem.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit, proč opakované lokátory a kroky zdražují údržbu sady.
- [ ] Napíšu třídu s konstruktorem, vlastnostmi a metodami a vím, kdy psát `this.`.
- [ ] Vím, co hlídají `readonly` a `private` a že to za běhu testu nikdo nekontroluje.
- [ ] Napíšu Page Object s `readonly` lokátory, navigací a akcemi pojmenovanými podle uživatele.
- [ ] Umím rozhodnout, co do Page Objectu patří a co patří do testu.
- [ ] Vím, proč má být čekání na dokončení kroku v metodě, která krok dělá.
- [ ] Napíšu vlastní fixture přes `test.extend`, i takovou, která stojí na jiné fixture.
- [ ] Vím, co dělá `await use()` a v jakém pořadí běží setup a teardown.
- [ ] Umím si vybrat mezi `beforeEach` a fixture.
- [ ] Všechna tři cvičení M9 mám ověřená v učebnici.
