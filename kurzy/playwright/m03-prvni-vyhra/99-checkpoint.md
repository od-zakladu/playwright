---
id: m03-cp
typ: checkpoint
nazev: "Checkpoint: První výhra"
cas: 45
cil: |
  Ověřit, že rozumíš tomu, co test ověřuje a co ne, že umíš najít příčinu selhání v UI Mode
  a že u jednoduchého testu vysvětlíš význam každého řádku.
otazky:
  - "Test nahraný v Codegenu bez jediné aserce je zelený. Co takový test ověřuje a co ne? Co by se stalo, kdyby běžel s překlepem v nadpisu domovské stránky, a proč ho tlačítko **Ověřit** neuzná?"
  - "Codegen zapsal pro odkaz „Produkty“ na domovské stránce lokátor zúžený na hlavní navigaci. Proč to udělal, co by se stalo bez zúžení a jak zjistíš, jestli je zúžení potřeba i na jiné stránce?"
  - "Nahrávka obsahuje `getByRole('link', { name: 'Detail' }).first()`, `getByText('599 Kč')` a aserci na nadpis „8 produktů“. Co který řádek ve skutečnosti popisuje a co by se s ním stalo po změně pořadí zboží, cen nebo nabídky?"
  - "Aserce na nadpis s `name: 'Produkty'` bez `exact: true` má potvrdit, že test došel na stránku Produkty. Proč by prošla, i kdyby z testu zmizelo kliknutí na odkaz, a jak takovou slabou aserci odhalíš?"
  - "Test skončil na kliknutí hláškou `Test timeout of 30000ms exceeded`. Jak v UI Mode krok po kroku zjistíš příčinu, proč se čekalo celých 30 sekund a co by se stalo, kdyby se limit jen prodloužil?"
  - "U kroku `Click` ukazuje pohled Action pořád domovskou stránku. Proč, kde uvidíš výsledek kliknutí a proč jde ve snapshotu zkoušet lokátory, když ve snímku obrazovky ne?"
  - "„Prohlédnout produkty“ po kliknutí přejde na jinou stránku. Proč ho přesto `getByRole('link', …)` nenajde a jak skutečnou roli ověříš bez Codegenu?"
  - "Co je `page` a proč ji každý test dostane vlastní? Co uvidí test, který jde rovnou na `/cart.html` a spoléhá na přihlášení z testu před ním?"
  - "Odkud se bere začátek adresy v `page.goto('/contact.html')`? Co by se stalo při spuštění proti jinému prostředí, kdyby v testech zůstaly celé adresy od Codegenu, a co udělá `goto` s překlepem `/kontakt.html`?"
  - "Co zjednodušeně znamená `await` a proč patří před akce i aserce? Co prozrazuje `Test ended.` v call logu a proč je horší, když se chybějící `await` neprojeví vůbec?"
  - "Na stránce Kontakt `toHaveTitle('QA E-Shop')` selže, ale `getByRole('button', { name: 'odeslat' })` najde tlačítko „Odeslat zprávu“. Proč se text v uvozovkách chová pokaždé jinak a jak aserci na titulek opravíš?"
  - "Přepisuješ test case s předpokladem „uživatel je přihlášen“ a třemi očekávanými výsledky. Co dáš do `describe`, do `beforeEach`, do akcí a do `expect`? Co budeš vědět o třetím výsledku, když v jednom testu selže druhá aserce?"
vzory:
  - |
    Takový test ověří jen to, že prvky šlo najít a provést s nimi akce; výsledek neporovnává, je to test case bez očekávaných výsledků. S překlepem v nadpisu projde taky. **Ověřit** ho neuzná, protože u bugu typu *chyba* čeká, že aspoň jeden test selže.
  - |
    Odkaz „Produkty“ je na domovské stránce v menu i v patičce a lokátor pro akci musí mít právě jednu shodu. Bez zúžení skončí kliknutí hláškou `strict mode violation … resolved to 2 elements`. Jinde to ověříš nástrojem Pick locator: když zkrácený lokátor zvýrazní jediný prvek, zúžení potřeba není, na `/products.html` je odkaz jen jeden.
  - |
    `.first()` znamená první ze všech odkazů „Detail“, po změně pořadí klikne na jiné zboží a test si toho nemusí všimnout. `getByText('599 Kč')` popisuje dnešní cenu a s její změnou přestane platit. Nadpis „8 produktů“ spadne po přidání zboží. U každé hodnoty rozhodni, jestli je to požadavek, nebo shoda okolností v datech.
  - |
    U `name` ve výchozím stavu stačí část jména bez ohledu na velikost písmen, takže `'Produkty'` sedí už na nadpis „Doporučené produkty“ na domovské stránce. Slabou aserci odhalíš tak, že klik dočasně smažeš: test by měl zčervenat.
  - |
    V UI Mode si přečti v Errors, na co se čekalo, v Actions najdi selhaný krok a ve snapshotu zkontroluj, jestli tam prvek je; Pick locator ukáže jeho skutečnou roli a jméno. 30 sekund je limit testu, akce vlastní limit nastavený nemá a na prvek čeká, dokud test neskončí. Delší limit prvek se špatným jménem nenajde, jen se bude čekat déle.
  - |
    Action ukazuje okamžik kliknutí, kdy stránka ještě nepřešla dál; výsledek uvidíš v After nebo u dalšího kroku. Snapshot je uložený stav DOM, který se znovu vykreslí, proto v něm jdou vybírat prvky podle role a jména. Snímek obrazovky jsou jen pixely.
  - |
    Roli určuje HTML, ne to, co se stane po kliknutí. Prvek je sice odkaz `<a>`, ale má `role="button"` a explicitní role přepíše tu, kterou by měl podle značky. V accessibility tree je proto tlačítko a najde ho `getByRole('button', { name: 'Prohlédnout produkty' })`; chování odkazu s adresou se tím nemění. Bez Codegenu roli přečteš v DevTools v záložce **Accessibility** nebo nástrojem **Pick locator** v UI Mode.
  - |
    `page` je fixture: nová karta v novém browser contextu bez cookies a uložených dat. Test, který jde rovnou na `/cart.html`, uvidí výzvu k přihlášení, ať předchozí test proběhl, nebo ne. Přihlášení si musí připravit sám.
  - |
    Začátek adresy dodá `baseURL` z `playwright.config.ts`. S celými adresami od Codegenu by se pro jiné prostředí muselo přepsat každé `goto`. Překlep `/kontakt.html` `goto` neshodí, stránka s chybou 404 je pro něj také načtená stránka; test spadne až na dalším kroku.
  - |
    Test a prohlížeč jsou dva programy a `await` počká na dokončení kroku, než se pokračuje; patří před akce i aserce nad `page` nebo lokátorem. `Test ended.` v call logu znamená, že test doběhl dřív, než ověření dokončilo práci. Když se chybějící `await` neprojeví, test vypadá zeleně, ale nic nezaručuje.
  - |
    `toHaveTitle` s řetězcem porovnává celý titulek včetně velikosti písmen, a ten na stránce Kontakt zní „Kontakt | QA E-Shop“. U `name` v `getByRole` stačí část jména a na velikosti písmen nezáleží, proto `'odeslat'` najde „Odeslat zprávu“; diakritika ale musí sedět a přísné porovnání zapíná `exact: true`. Titulek opravíš regulárním výrazem `toHaveTitle(/QA E-Shop/)`, který znamená „obsahuje“ a velikost písmen rozlišuje.
  - |
    `describe` je sada, do `beforeEach` patří předpoklady (přihlášení si test musí udělat sám), kroky jsou akce a očekávané výsledky `expect`. Když v jednom testu selže druhá aserce, třetí se neprovede a o třetím výsledku nevíš nic. Nezávislé věci proto patří do samostatných testů.
---

V modulu 3 vznikly první testy třikrát jinou cestou: nahrávkou, opravou v UI Mode a ručním
psaním. Společné mají jedno. Kroky umí zapsat nástroj, ale co má platit a jestli to test
opravdu hlídá, rozhoduješ ty.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  M2["M2 · DOM, role, HTTP"]
  L1["Codegen<br/>nahrané kroky a aserce"]
  L2["UI Mode a VS Code<br/>příčina selhání a oprava"]
  L3["Anatomie testu<br/>význam řádků a ruční psaní"]
  M4["M4 · TypeScript<br/>proč se to píše takhle"]
  M2 -->|"co lokátor na stránce hledá"| L1
  L1 -->|"test se spustí a může selhat"| L2
  L2 -->|"oprava chce rozumět kódu"| L3
  L3 -->|"zbývá syntaxe"| M4
```

- **[Codegen](#/lekce/m03-l01):** z klikání vzniknou akce a lokátory, aserce přidáváš z lišty.
  Nahrávku přečti, uprav a ověř, že chytí chybu.
- **[UI Mode a VS Code](#/lekce/m03-l02):** běh jde projít po krocích i se stavem stránky.
  U selhání čti, co se stalo, kde a jak v tu chvíli stránka vypadala.
- **[Anatomie testu](#/lekce/m03-l03):** `test`, čistá `page`, `await`, `goto` s `baseURL`,
  akce a `expect`. `describe` a `beforeEach` nesou sadu a předpoklady.

Některé věci zatím stačí vědět zjednodušeně: proč se píše `async ({ page }) =>`, co přesně
dělá `await` a co jsou zápisy jako `{ name: '…' }`. K tomu se vrací
[M4](#/lekce/m04-l01). Co ti z toho vrtá hlavou, si zapiš jako otázku.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím spustit Codegen z terminálu a vím, co ve VS Code dělá **Record new** a **Record at cursor**.
- [ ] Umím při nahrávání přidat aserci na viditelnost, text a hodnotu a poznám je v kódu.
- [ ] V řádku testu ukážu lokátor a akci nebo aserci.
- [ ] U nahraného lokátoru posoudím, jestli popisuje to, co mám na mysli, nebo dnešní data.
- [ ] Umím spustit testy v UI Mode, vybrat krok a porovnat Before, Action a After.
- [ ] Umím nástrojem Pick locator zjistit lokátor prvku a cíleně opravit chybný řádek.
- [ ] Vím, že `name` nerozlišuje velikost písmen a stačí mu část jména, ale diakritika sedět musí.
- [ ] Umím vysvětlit `import`, `test`, `page`, `await`, `goto` s `baseURL` a `expect`.
- [ ] Umím ručně napsat test se skupinou `describe` a přípravou v `beforeEach`.
- [ ] Vím, že první neúspěšná akce nebo aserce ukončí svůj test a ostatní testy běží dál.
- [ ] Umím si vybrat, kdy použít UI Mode, kdy VS Code a kdy terminál.
