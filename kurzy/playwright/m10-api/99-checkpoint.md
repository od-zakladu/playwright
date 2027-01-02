---
id: m10-cp
typ: checkpoint
nazev: "Checkpoint: API a hybridní testy"
cas: 45
cil: |
  Ověřit, že rozumíš, kdy testovat přes API a kdy přes UI, které požadavky sdílejí cookies se
  stránkou, jak funguje sdílené přihlášení a kde má hranice, jak mockovat tak, aby test
  neověřoval fikci, a jak obsloužit dialog, novou kartu, iframe a soubor.
otazky:
  - "Proč je API test rychlejší a stabilnější než E2E test? Uveď příklad chyby, kterou API test najde a UI test ne (třeba z lekcí tohoto modulu)."
  - "Co všechno ověřuješ v API testu kromě statusu? Proč test filtru kategorie ověřuje i seznam id, a ne jen to, že každý produkt má správnou kategorii?"
  - "Kdy použiješ `await expect(odpoved).toBeOK()` a kdy `expect(odpoved.status()).toBe(404)`? Co by se stalo s testem s `not.toBeOK()`, kdyby server začal vracet 500?"
  - "Jak se liší fixture `request`, `page.request` a `playwright.request.newContext()`? Co z toho sdílí cookies se stránkou a co dostane nastavení z configu (`baseURL`, bug hlavičku)?"
  - "Co je hybridní test a co v něm patří do API a co do UI? Proč se ověřuje odpověď každého přípravného kroku a proč by sada neměla mít hybridní všechny testy?"
  - "Co je v souboru se `storageState` a proč patří do `.gitignore`? Co by se stalo s testy, které po restartu e-shopu načtou dřív uložený soubor?"
  - "Vysvětli setup projekt s `dependencies`: co se spustí kdy a co se stane, když setup selže. Proč v kurzu v configu není, co ho nahrazuje a proč worker fixture `adminStav` dostává `baseURL` ručně?"
  - "Dva testy košíku sdílejí přihlášení přes `storageState` a občas si navzájem rozbijí výsledek. Proč a jak to opravit? Kdy je naopak sdílené přihlášení v pořádku?"
  - "Proč se `page.route` registruje před `page.goto` a proč vzor `'**/api/products'` seznam nezachytí? Co se stane, když handler nezavolá `fulfill`, `continue` ani `abort`?"
  - "S podvrženou chybou 500 s JSON tělem zůstane stránka Produkty viset v načítání. Co s takovým nálezem uděláš a jak napíšeš test? Co by uživatel viděl, kdyby route požadavek místo toho přerušila přes `abort()`, a co kdyby podvrhla prázdný katalog?"
  - "Kdy je mockování vhodné a kdy škodí? Co je „mock, který lže“? Proč ve cvičení `m10-c03` zůstanou s chybou řazení mocky zelené a co ji chytí? Jak ověříš, že stránka po výběru kategorie poslala správný parametr, a co to o UI neříká?"
  - "Test klikne na „Vyprázdnit košík“, klik projde, ale košík zůstane plný. Co se stalo a jak test opravíš? Jak ověříš, že zrušení dialogu košík opravdu nechá být? A proč se na novou kartu a na stažený soubor začíná čekat ještě před kliknutím?"
vzory:
  - |
    API test nepotřebuje prohlížeč, vykreslování ani lokátory, proto trvá zlomek času a má méně příčin nestability. Najde i chyby, které UI zakryje nebo neukáže: chybějící serverovou validaci, číslo poslané jako text, `200` místo `404` nebo špatné oprávnění. Jestli stránka hodnotu správně ukáže, ale neověří.
  - |
    Kromě statusu ověřuj tvar a typy odpovědi, obsah, pravidla a negativní scénáře. Smyčka přes prázdné pole nezavolá žádný `expect`, takže test projde, i když filtr nevrátí nic. Seznam id (nebo aspoň počet) ověří, že přišly právě ty produkty, které mají přijít.
  - |
    `toBeOK()` znamená jakýkoli status 2xx a při selhání vypíše tělo odpovědi; konkrétní kód ověř přes `expect(odpoved.status()).toBe(404)`. `not.toBeOK()` by prošel i pro `500`, takže by test pád serveru přehlédl.
  - |
    Fixture `request` má vlastní cookies, `page.request` je sdílí se stránkou a `playwright.request.newContext()` je samostatný klient, který je potřeba zavřít. Uvnitř testu dostanou všechny tři `baseURL` i bug hlavičku z configu. Výjimkou je context vytvořený ve worker fixture, která se chystá dřív, než se volby z `use` doplní.
  - |
    Hybridní test připraví předpoklady přes API a v UI dělá a ověřuje jen to, co je jeho předmětem. Každý přípravný krok ověř, aby test spadl na správném řádku a s hláškou serveru. Sada nemá mít hybridní všechny testy: aspoň jeden musí projít cestu přes UI, jinak formulář přihlášení nebo tlačítko „Do košíku“ nikdo nehlídá.
  - |
    Soubor obsahuje cookies a `localStorage`, v našem případě `sessionId`, a platná cookie je přihlášený účet, proto do Gitu nepatří. O platnosti session rozhoduje server: po restartu e-shopu ji nezná, testy běží jako nepřihlášené a Playwright při načtení souboru nic nehlásí.
  - |
    Setup projekt se přihlásí a uloží stav, závislý projekt začne až po něm; když setup selže, závislé testy se nespustí (`did not run`). V kurzu v configu není, protože `storageState` v `use` by zasáhl všechny testy včetně dřívějších cvičení. Nahrazuje ho worker fixture, která přepíše fixture `storageState`. Ta se chystá dřív, než Playwright doplní volby z `use`, proto musí `baseURL` dostat ručně. Jinak požadavek s relativní adresou skončí chybou o neplatné URL.
  - |
    Stejná uložená cookie znamená stejnou session a ta má na serveru jeden košík; browser context odděluje data v prohlížeči, ne na serveru. Oprava je přihlásit každý test zvlášť přes API. Sdílené přihlášení je v pořádku u testů, které data jen čtou.
  - |
    Seznam produktů se stahuje hned při načtení, takže route zaregistrovaná až po `goto` požadavek mine. Vzor musí odpovídat celé adrese a stránka volá `/api/products?`, proto `'**/api/products*'`. Požadavek, o kterém handler nerozhodne, zůstane viset a stránka dál ukazuje „Načítání produktů...“.
  - |
    Nález patří do bug reportu a test má popisovat správné chování; do opravy ho označ `test.fail()` s odkazem na chybu, až ověříš, že padá ze správného důvodu. Po `abort()` stránka nedostane žádnou odpověď a uživatel uvidí „Nepodařilo se načíst produkty.“. S podvrženým prázdným seznamem uvidí „Žádné produkty nenalezeny“ a „0 produktů“.
  - |
    Mock se hodí na stavy, které jinak spolehlivě nevyrobíš: chyby serveru, okrajová data a cizí služby; škodí tam, kde nahradí právě to, co má test ověřit. Mock, který lže, nemá tvar skutečné odpovědi, takže test prochází nad daty, která server neposílá. U cvičení si u každého testu řekni, jestli řazení provádí server, nebo ho nahrazují tvoje data, a závěr porovnej s komentáři u testu řazení ve vzorovém řešení `kurzy/playwright/reseni/m10/03-mock-produkty.spec.ts`. Parametr ověříš tak, že `page.waitForResponse` uložíš před výběrem kategorie a z adresy odpovědi ho přečteš přes `searchParams.get('category')`. O UI to neříká nic, vykreslené karty ověř zvlášť.
  - |
    Stránka se zeptala přes `confirm` a Playwright dialog bez handleru sám zrušil. Před kliknutí patří `page.once('dialog', (dialog) => dialog.accept())`. U zrušení si v handleru ulož text dialogu a zavolej `dismiss()`, po kliknutí text ověř a po obnovení stránky zkontroluj počítadlo; bez ověřeného textu by test prošel, i kdyby tlačítko nedělalo nic. Nová karta i stažení jsou události: kdo začne čekat až po kliknutí, může událost minout a test pak občas skončí na limitu.
---

M10 přidal do tvé sady patro pod UI: přímou práci s API. Tři lekce ukazují tři způsoby,
jak API v testech využít, čtvrtá, jak více testům rozdat jedno přihlášení, a pátá, jak v testu
obsloužit to, co se odehraje mimo samotnou stránku.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  A["L1 API testy<br/>request: testuješ API samotné"] --> B["L2 Hybridní testy<br/>page.request: API připraví stav,<br/>UI se ověří"]
  B --> C["L3 Mockování<br/>page.route: podvržené<br/>odpovědi pro UI"]
  B --> S["L4 Sdílené přihlášení<br/>storageState: jedno přihlášení<br/>pro víc testů"]
  B --> D["L5 Dialogy, karty, iframe, soubory<br/>co se děje mimo DOM stránky"]
  M2["M2 HTTP, cookies"] --> A
  M9["M9 fixtures"] --> B
  M9 --> S
  M6["M6 waitForResponse"] --> C
  M6 --> D
  M7["M7 izolace"] --> S
```

- **[API testy](#/lekce/m10-l01)** ověřují server přímo: status, tvar odpovědi, pravidla a
  negativní scénáře. Rychle, stabilně a s dosahem, který UI nemá.
- **[Hybridní testy](#/lekce/m10-l02)** zkracují cestu k předpokladům. Zásadní je rozdíl mezi
  `request` (vlastní cookies) a `page.request` (cookies stránky).
- **[Mockování](#/lekce/m10-l03)** vyvolá stavy, které na serveru nevyrobíš. Smí ale nahrazovat
  jen okolí testovaného chování a musí mít tvar skutečné odpovědi.
- **[Sdílené přihlášení](#/lekce/m10-l04)** přes `storageState` šetří čas, ale sdílí i session na
  serveru. Hodí se k testům, které jen čtou.
- **[Dialogy, karty, iframe a soubory](#/lekce/m10-l05)** přidávají události `dialog`, `popup`
  a `download`, na které se test chystá před kliknutím, a cestu dovnitř vložené stránky.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit, kam patří API testy v pyramidě a co mají proti E2E testům navíc.
- [ ] Pošlu `get`/`post`/`put`/`delete` přes `request` s `params`, `data` a `headers`.
- [ ] Ověřím status (`toBeOK` vs. `status()`), tvar odpovědi (`toMatchObject`, `expect.any`) i obsah.
- [ ] Vím, jak `request` pracuje s cookies a co přebírá z configu.
- [ ] Napíšu hybridní test přes `page.request` a vím, proč ne přes fixture `request`.
- [ ] Vím, co je storageState, jak se ukládá a načítá a proč nepatří do Gitu.
- [ ] Vím, k čemu je setup projekt s `dependencies`, a umím sdílet přihlášení worker fixturou bez úpravy configu.
- [ ] Vím, kdy sdílené přihlášení porušuje izolaci testů.
- [ ] Umím podvrhnout, upravit i přerušit odpověď přes `page.route` a napsat správný vzor URL.
- [ ] Ověřím odposlechem, jaké parametry UI poslalo na API.
- [ ] Umím rozhodnout, kdy mockovat a kdy ne, a hlídat, aby mock odpovídal skutečnosti.
- [ ] Potvrdím i zruším nativní dialog a vím, co se stane bez handleru.
- [ ] Počkám na novou kartu a na stažený soubor a najdu prvek uvnitř iframe.
- [ ] Nahraju soubor přes `setInputFiles` a ověřím obsah staženého.
- [ ] Všech šest cvičení M10 mám ověřená v učebnici.

:::tip Hon na bugy: chyby v API
Po checkpointu se v [Honu na bugy](#/hon) odemkne poslední úroveň. Tajné chyby jsou v API a některé z UI vůbec neuvidíš. Zkus si i [zkoušku odolnosti](#/hon): ukáže, které testy z celé tvé sady jsou křehké.
:::
