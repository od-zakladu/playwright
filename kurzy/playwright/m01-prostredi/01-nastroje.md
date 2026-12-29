---
id: m01-l01
nazev: Co se vlastně nainstalovalo
cas: 50
cil: |
  Po této lekci:
  - víš, co je Node.js a proč ho Playwright potřebuje, i když testuje web v prohlížeči,
  - rozlišíš, co říká `package.json`, co `package-lock.json` a co je v `node_modules`,
  - vysvětlíš, co dělá `npx` a proč se jím spouští Playwright,
  - víš, proč má Playwright vlastní prohlížeče a kde leží,
  - připravíš si VS Code: rozšíření pro Playwright a automatické ukládání,
  - zjistíš verze nainstalovaných nástrojů a poznáš, že některý chybí.
pojmy:
  - pojem: Node.js
    vysvetleni: |
      Běhové prostředí, které spouští JavaScript mimo prohlížeč jako běžný program na počítači.
      Běží v něm Playwright s tvými testy, server e-shopu i server učebnice.
  - pojem: npm
    vysvetleni: |
      Nástroj pro Node.js, který instaluje balíčky z veřejného registru podle souborů projektu
      a spouští jeho skripty (`npm run …`).
  - pojem: Balíček
    anglicky: package
    vysvetleni: |
      Hotový kus kódu s vlastním `package.json`, publikovaný tak, aby ho mohly použít jiné
      projekty, například `@playwright/test`. Může záviset na dalších balíčcích.
  - pojem: package.json
    vysvetleni: |
      Soubor v kořeni projektu se skripty a se seznamem přímých závislostí. U každé závislosti
      je povolený rozsah verzí, například `^1.65.0`.
  - pojem: npx
    vysvetleni: |
      Příkaz, který spustí program z balíčku, například `npx playwright test`. Použije balíček
      nainstalovaný v projektu; když tam není, nabídne stažení.
kviz:
  - otazka: |
      Kolega tvrdí: „Node.js tu potřebuje jen server e-shopu. Kdyby testy mířily na e-shop,
      který běží jinde, Node.js by na počítači být nemusel.“ Co platí?
    moznosti:
      - text: Má pravdu, protože test se vloží do stránky a vykoná ho samotný prohlížeč.
        proc: |
          Ne. Prohlížeč je samostatný proces, který od Playwrightu dostává příkazy. Testovací
          soubor do stránky nikdo nevkládá.
      - text: Má pravdu, protože prohlížeče Playwrightu umějí spustit soubor s testem samy.
        proc: |
          Ne. Prohlížeč spouští JavaScript stránky. Soubory s testy hledá a spouští test runner.
      - text: Node.js by stačil k instalaci balíčků, samotný test pak spustí rozšíření VS Code.
        proc: |
          Ne. Rozšíření spouští tentýž Playwright Test a Node.js má mezi svými předpoklady.
      - text: Node.js je potřeba dál, protože spouští test, samostatný program mimo prohlížeč.
        spravne: true
        proc: |
          Ano. Jak ukazuje [M0 · Role testera](#/lekce/m00-l03/cesta-od-testu-k-prohlizeci), test běží mimo prohlížeč a
          Playwright mu posílá příkazy. Ten program potřebuje Node.js, ať testuje cokoli.
  - otazka: |
      V `package.json` je `"@playwright/test": "^1.65.0"`, v `package-lock.json` verze `1.65.2`
      a mezitím vyšla `1.66.1`. Na jiném počítači se do čerstvé kopie projektu spustí
      `npm install`. Která verze se nainstaluje?
    moznosti:
      - text: Verze 1.66.1, protože stříška vybírá nejnovější vydání se stejným prvním číslem.
        proc: |
          Ne. Rozsah by ji dovolil, jenže lock už má verzi, která do rozsahu patří, a `npm install`
          se jí drží.
      - text: Verze 1.65.0, protože ta je zapsaná v `package.json` a ten má před lockem přednost.
        proc: |
          Ne. `^1.65.0` je rozsah, ne jedna verze. `package.json` vyhrává jen tehdy, když verze
          v locku do rozsahu nepatří.
      - text: Verze 1.65.2, protože je zapsaná v locku a do povoleného rozsahu se vejde.
        spravne: true
        proc: |
          Ano. Kvůli tomu lock existuje: na každém počítači i na CI serveru se nainstaluje totéž.
      - text: Žádná, instalace skončí chybou, protože se čísla v obou souborech neshodují.
        proc: |
          Ne. Shodovat se nemusí, stačí, aby verze z locku patřila do rozsahu z `package.json`.
  - otazka: |
      Při úklidu disku zmizela z projektu složka `node_modules`. Co vrátí projekt do chodu?
    moznosti:
      - text: Obnovit ji z Gitu, protože spolu s ní zmizely i ukázky a kostry cvičení.
        proc: |
          Ne. Testy jsou ve složkách `ukazky/` a `cviceni/`. V `node_modules` jsou stažené
          balíčky a Git ji nesleduje.
      - text: Přeinstalovat Node.js, protože balíčky projektu jsou součástí jeho instalace.
        proc: |
          Ne. Node.js je nainstalovaný v systému, `node_modules` patří jen tomuto projektu.
      - text: Spustit `npx playwright install`, který znovu stáhne balíčky i prohlížeče.
        proc: |
          Ne. Ten příkaz stahuje prohlížeče. Ty navíc leží mimo projekt, takže nezmizely.
      - text: Spustit v projektu `npm install`, který balíčky stáhne znovu podle obou souborů.
        spravne: true
        proc: |
          Ano. `node_modules` je odvozená složka, dá se kdykoli vytvořit znovu.
  - otazka: |
      Po aktualizaci Playwrightu skončí každý test hláškou `Executable doesn't exist at …`
      s cestou do složky `ms-playwright`. Co se stalo?
    moznosti:
      - text: V počítači chybí Google Chrome, ve kterém testy běží. Je potřeba ho nainstalovat.
        proc: |
          Ne. Naše konfigurace používá prohlížeč, který si stahuje Playwright, ne ten ze systému.
      - text: Nová verze chce novější prohlížeč. Stáhne ho `npx playwright install chromium`.
        spravne: true
        proc: |
          Ano. Každá verze Playwrightu potřebuje své verze prohlížečů a ty se stahují zvlášť.
      - text: Aktualizace smazala balíčky z `node_modules`. Vrátí je `npm install` v projektu.
        proc: |
          Ne. Hláška jmenuje soubor prohlížeče mimo projekt. Chybějící balíček by se hlásil
          jinak, jménem balíčku.
      - text: Nová verze má chybnou cestu k prohlížeči. Je potřeba se vrátit k té předchozí.
        proc: |
          Ne. Cesta je správná, jen na ní zatím nic není. Pod hláškou Playwright sám vypíše,
          jakým příkazem prohlížeče stáhnout.
  - otazka: |
      Projekt má Playwright 1.65.2. Ve složce mimo projekt zadáš `npx playwright test` a `npx`
      oznámí, že nejdřív musí stáhnout `playwright@1.66.1`. Jak zareagovat?
    moznosti:
      - text: Potvrdit stažení, protože `npx` tím zároveň aktualizuje Playwright v projektu.
        proc: |
          Ne. Stažený balíček se uloží stranou do cache npm. Soubory projektu se tím nezmění.
      - text: Potvrdit, protože `npx` stahuje program při každém spuštění i v projektu.
        proc: |
          Ne. V projektu s nainstalovanými balíčky `npx` nic nestahuje.
      - text: Odmítnout, přejít do složky projektu a spustit tentýž příkaz znovu tam.
        spravne: true
        proc: |
          Ano. Mimo projekt `npx` balíček nenašel. V projektu použije verzi, kterou projekt má.
      - text: Přeinstalovat Node.js, protože `npx` zjevně ztratil cestu ke svým balíčkům.
        proc: |
          Ne. `npx` funguje správně, jen stojí ve složce, kde žádný Playwright není.
  - otazka: |
      Po opravě očekávaného textu v testu hlásí terminál dál starou hodnotu v Expected. Na
      záložce souboru ve VS Code je tečka. Co se nejspíš stalo?
    moznosti:
      - text: Playwright si zapamatoval minulý běh a znovu ukazuje jeho očekávané hodnoty.
        proc: |
          Ne. Očekávání Playwright čte z testovacího souboru při každém spuštění.
      - text: Zůstal zapnutý globální bug z Bug módu a ten mění očekávanou hodnotu testu.
        proc: |
          Ne. Bug mění chování e-shopu, tedy to, co přijde v Received. Expected je zapsané
          v testu (tak to popsala [M0 · Jak kurz funguje](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci)).
      - text: Soubor není uložený a Playwright spustil jeho starou podobu, která je na disku.
        spravne: true
        proc: |
          Ano. Tečka značí neuložené změny. Automatické ukládání tomu předchází.
      - text: Panel Testing ještě nenačetl změněný test, proto terminál pouští ten původní.
        proc: |
          Ne. Terminál na panelu Testing nezávisí, čte soubor přímo z disku.
cviceni:
  - id: m01-c01
    nazev: Ověření instalace a nastavení VS Code
    overeni: rucni
---

{{grafika m01-l01-kresba | V kufříku má každý nástroj své místo. Když test nejde spustit, z hlášky poznáš, který nástroj chybí nebo má špatnou verzi.}}

V [M0](#/lekce/m00-l01/ucebnice-a-aplikace-pod-testem) stačil ke spuštění učebnice jeden příkaz, `npm run kurz`. Tahle lekce
ukáže, co za ním stojí: co je na počítači nainstalované, k čemu to je a kde to leží.

Projekt kurzu pochází ze šablony na GitHubu. Vznikne z ní tvůj vlastní repozitář, ten se
naklonuje na počítač (co to znamená, vysvětlí [lekce 3](#/lekce/m01-l03/klonovani)) a závislosti se
nainstalují podle souboru `README.md`.

:::proc
Prostředí, které dnes funguje, jednou fungovat přestane: po aktualizaci chybí prohlížeč, nový
počítač nemá balíčky, v jiné složce příkaz chce něco stahovat. Kdo ví, z jakých vrstev se
prostředí skládá, pozná z hlášky, která selhala.

Navazuje to na [M0 · Role testera](#/lekce/m00-l03/cesta-od-testu-k-prohlizeci): test běží mimo prohlížeč a má svůj test
runner. Tady zjistíš, v čem běží a odkud se vzal. Stejné soubory a příkazy se vrátí
u [terminálu](#/lekce/m01-l02/npm-skripty), [prvního běhu](#/lekce/m01-l04/prohlidka-projektu), konfigurace v
[M11](#/lekce/m11-l01/nas-config-volba-po-volbe) a CI v [M12](#/lekce/m12-l01/workflow-projektu-krok-za-krokem).
:::

:::tester
Znáš to jako **testovací prostředí**: než se začne testovat, musí být jasné, která verze
aplikace a kterého prohlížeče se zkouší. Proto do bug reportu píšeš číslo buildu.

U automatických testů patří k prostředí i verze nástrojů. Většina z nich je zapsaná
v souborech projektu, takže se nemusejí opisovat z hlavy.
:::

## Z čeho se prostředí skládá

| Vrstva | K čemu je | Kde leží na Windows |
|---|---|---|
| **Node.js** s `npm` a `npx` | spouští JavaScript, instaluje a spouští balíčky | `C:\Program Files\nodejs` |
| **Balíčky projektu** | Playwright, server e-shopu a učebnice | `node_modules\` v projektu |
| **Prohlížeče Playwrightu** | v nich běží testy | `%LOCALAPPDATA%\ms-playwright` |
| **VS Code** s rozšířením | psaní a spouštění testů | samostatná instalace |
| **Git** | verze projektu ([lekce 3](#/lekce/m01-l03)) | samostatná instalace |

Druhá a třetí vrstva vznikají z projektu příkazy, v tomto pořadí:

```mermaid
flowchart TB
  subgraph P["V projektu"]
    direction LR
    PJ["package.json<br/>a package-lock.json"] -->|"npm install"| NM["node_modules<br/>s Playwrightem"]
  end
  subgraph B["Mimo projekt"]
    direction LR
    I["npx playwright install"] --> BR["Prohlížeče<br/>Playwrightu"]
  end
  P --> B
```

## Node.js: JavaScript mimo prohlížeč

JavaScript znáš jako jazyk, který běží ve webových stránkách. **Node.js** je běhové prostředí
(*runtime*), které stejný jazyk spouští mimo prohlížeč. Používá k tomu V8, tedy tentýž
JavaScriptový engine, na kterém stojí Google Chrome.

Playwright ho potřebuje, protože test **ovládá prohlížeč zvenku**. Je to samostatný program,
psaný v TypeScriptu, což je JavaScript s typy (typy vysvětlí [M4](#/lekce/m04-l01/javascript-a-typescript)). Mimo stránku ho
v kurzu spouští právě Node.js.

V projektu na něm stojí hned několik věcí:

- **server e-shopu** (`kurzy/playwright/eshop/server.js`), tedy testovaná aplikace,
- **server učebnice** (`engine/server.mjs`), který spouští `npm run kurz`,
- **Playwright Test**, tedy runner a procesy, ve kterých běží testy.

Node.js vychází v číslovaných řadách. Playwright jako požadavek uvádí nejnovější verzi
Node.js řady 22, 24 nebo 26 a na Windows alespoň Windows 11, Windows Server 2019 nebo WSL,
tedy Linux uvnitř Windows (stav k prosinci 2026). Při instalaci sáhni po verzi označené
**LTS**, tedy s dlouhodobou podporou.

## npm a balíčky

Nikdo nepíše všechno od začátku. E-shop používá pro obsluhu webových požadavků knihovnu
Express, učebnice pro převod lekcí na stránky knihovnu marked a o celé testování se stará
Playwright. Takový hotový kus kódu, publikovaný pro ostatní, je **balíček** (*package*).

**npm** balíčky stahuje z veřejného registru a instaluje je do projektu. Na Windows leží
vedle Node.js ve stejné složce a instaluje se spolu s ním.

### package.json: co projekt chce

Seznam potřebných balíčků je v souboru `package.json` v kořeni projektu. Zkrácený výběr:

```json
{
  "scripts": {
    "kurz": "node engine/server.mjs"
  },
  "dependencies": {
    "express": "^4.18.2",
    "marked": "^18.1.3"
  },
  "devDependencies": {
    "@playwright/test": "^1.65.0",
    "@types/node": "^24.19.2",
    "typescript": "^5.9.3"
  }
}
```

Ve skutečném souboru je skriptů i balíčků víc.

- **`scripts`** jsou pojmenované příkazy, `npm run kurz` je jeden z nich. Rozebírá je
  [lekce o terminálu](#/lekce/m01-l02/npm-skripty).
- **`dependencies`** jsou balíčky, které projekt potřebuje k běhu.
- **`devDependencies`** jsou nástroje pro vývoj a testování. Proto je v nich Playwright, jak
  ukázala úloha v [M0 · Role testera](#/lekce/m00-l03/co-je-playwright).

Číslo verze má tři části oddělené tečkami a první z nich se říká *major*. Stříška v `^1.65.0`
povoluje tuto i novější verze se stejným prvním číslem: 1.65.2 i 1.66.1 ano, 2.0.0 ne.
V `package.json` tedy není jedna verze, ale **povolený rozsah**.

### package-lock.json: co se skutečně nainstalovalo

Se samotným rozsahem by mohly na dvou počítačích vzniknout dvě různé instalace, podle toho,
kdy kdo spustil `npm install`. npm proto zapisuje do souboru **`package-lock.json`** přesný
strom nainstalovaných balíčků, včetně těch nepřímých. Záznam o Playwright Testu (zkráceno):

```json
"node_modules/@playwright/test": {
  "version": "1.65.2",
  "resolved": "https://registry.npmjs.org/@playwright/test/-/test-1.65.2.tgz",
  "dependencies": {
    "playwright": "1.65.2"
  }
}
```

Rozsah říká „od 1.65.0“, lock říká „1.65.2“. Nejnovější vydání v prosinci 2026 je 1.66.1,
přesto `npm install` nainstaluje 1.65.2: dokud verze z locku patří do rozsahu, npm se drží
locku. Když přestane patřit, třeba po ruční úpravě rozsahu, vybere npm novou verzi a lock
přepíše.

Stručně: `package.json` upravují lidé a říká, co projekt chce. `package-lock.json` vytváří npm
a říká, co přesně dostal. Oba patří do Gitu a lock se ručně neupravuje.

Na CI serveru potkáš ještě `npm ci` (vrátí se v [M12](#/lekce/m12-l01/priprava-kod-node-js-balicky-prohlizec)). Ten `package.json` neupravuje
a vyžaduje, aby oba soubory byly přesně v souladu.

### node_modules: stažené balíčky

Balíčky končí ve složce **`node_modules`**. Je jich v ní mnohem víc, než kolik řádků má
`package.json`, protože balíček potřebuje další balíčky a ty zase další:

```powershell
npm ls playwright-core
```

```text
playwright-kurz@0.1.0 C:\Users\tester\playwright-kurz
└─┬ @playwright/test@1.65.2
  └─┬ playwright@1.65.2
    └── playwright-core@1.65.2
```

Na prvním řádku je název projektu a jeho složka, ta bude u tebe jiná. `@playwright/test` je
test runner, ten stojí na balíčku `playwright` a ten na `playwright-core`.

Složka `node_modules` je **odvozená**: z `package.json` a locku ji `npm install` kdykoli
vytvoří znovu. Proto se neukládá do Gitu (Git probírá [lekce 3](#/lekce/m01-l03/gitignore-co-se-neverzuje)) a nic se v ní
neupravuje, další instalace by úpravu mohla přepsat.

:::zkus Kde je playwright-core zapsaný
Otevři `package-lock.json` (<kbd>Ctrl</kbd>+<kbd>P</kbd> a název souboru) a vyhledej v něm
`"node_modules/playwright-core"`. Potom hledej `playwright-core` v `package.json`. Proč je
jen v jednom z nich?

:::odpoved
V `package.json` jsou jen **přímé** závislosti projektu. `playwright-core` je závislost
závislosti, takže ho zapisuje jen lock, který popisuje celý strom.
:::
:::

## npx: spuštění programu z balíčku

Některé balíčky obsahují i program pro terminál a `@playwright/test` mezi ně patří. Jeho
příkaz `playwright` ale není nainstalovaný pro celý počítač, leží uvnitř projektu
v `node_modules\.bin`.

**`npx`** ho tam najde a spustí:

```powershell
npx playwright --version
```

```text
Version 1.65.2
```

Zápis `npx playwright test` tedy znamená: najdi v balíčcích tohoto projektu program
`playwright` a spusť ho s argumentem `test`. Použije se verze z projektu, ne nějaká jiná.

:::pozor Mimo projekt nabídne npx stažení
Když `npx` program v projektu nenajde, chce ho stáhnout z registru a předtím se zeptá. Takhle
vypadá totéž se zákazem stahování (`npx --no -- playwright --version`) ve složce mimo projekt:

```text
npm error npx canceled due to missing packages and no YES option: ["playwright@1.66.1"]
```

V tomto běhu (27. prosince 2026) nabídl 1.66.1, tedy jinou verzi, než má projekt, a bez jeho
konfigurace. Na dotaz odpověz záporně a přejdi do složky projektu. Jak v terminálu poznat,
kde stojíš, ukáže [další lekce](#/lekce/m01-l02/pracovni-adresar-a-cesty).
:::

## Prohlížeče Playwrightu

`npm install` prohlížeče nestahuje. K tomu slouží samostatný příkaz:

```powershell
npx playwright install chromium
```

Proč nestačí Chrome nebo Edge, které na počítači už jsou? Každá verze Playwrightu potřebuje
**určité verze prohlížečů**, a proto si je stahuje sama. S verzí projektu se tak mění
i prohlížeč a ostatní aktualizace v počítači na tom nic nemění. Značkový Chrome a Edge ovládat
umí, ale jen když si o to řekne konfigurace (to zmínila [M0](#/lekce/m00-l03/cesta-od-testu-k-prohlizeci)). Ta naše to nedělá.

Stahuje se do `%LOCALAPPDATA%\ms-playwright`, tedy **mimo projekt**. Složka je společná pro
všechny projekty na počítači a prohlížeče v ní zaberou stovky megabajtů. Co a kam by příkaz
stáhl, vypíše `--dry-run`, aniž by cokoli stahoval:

```powershell
npx playwright install --dry-run chromium
```

Z výpisu jsou tu jen řádky s umístěním (Playwright 1.65.2, prosinec 2026):

```text
  Install location:    C:\Users\tester\AppData\Local\ms-playwright\chromium-1255
  Install location:    C:\Users\tester\AppData\Local\ms-playwright\ffmpeg-1013
  Install location:    C:\Users\tester\AppData\Local\ms-playwright\chromium_headless_shell-1255
  Install location:    C:\Users\tester\AppData\Local\ms-playwright\winldd-1007
```

Číslo za pomlčkou označuje sestavení. `chromium` je prohlížeč pro běh s oknem,
`chromium_headless_shell` pro běh bez okna, zbylé dvě složky jsou pomocné nástroje. Po
aktualizaci Playwrightu se čísla obvykle změní a prohlížeče je potřeba stáhnout znovu.

:::tip Proč jen Chromium
Konfigurace kurzu má zapnutý jediný projekt, `chromium`, takže jiný prohlížeč zatím
nepotřebuje. Firefox a WebKit přijdou v [M11](#/lekce/m11-l01/projekty-a-prohlizece).
:::

## VS Code: pracovní plocha

VS Code je editor, ve kterém budeš testy psát i spouštět. Z jeho rozhraní budeš potřebovat:

- **Activity Bar** úplně vlevo přepíná pohledy, například **Explorer** se soubory,
  **Extensions** s rozšířeními a **Testing** s testy (ten vyzkouší [lekce 4](#/lekce/m01-l04/panel-testing-ve-vs-code)).
- **Editor** je hlavní plocha, ve které upravuješ soubory.
- **Panel** pod editorem obsahuje integrovaný terminál. Jak ho otevřít a používat, ukazuje
  [lekce 2](#/lekce/m01-l02/terminal-a-shell).

Soubor podle názvu otevře <kbd>Ctrl</kbd>+<kbd>P</kbd>.

### Rozšíření pro Playwright

Pro kurz je potřeba jediné: **Playwright Test for VSCode** od Microsoftu. Otevři Extensions
(<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>X</kbd>), vyhledej „Playwright“ a u rozšíření tohoto jména
od Microsoftu klikni na **Install**. Přidá spouštění testů z editoru a také jejich
nahrávání (to si vyzkoušíš v [M3](#/lekce/m03-l01/nahravani-z-vs-code)).

Návod na playwright.dev po instalaci spouští ještě příkaz *Test: Install Playwright*, kterým
se Playwright do projektu teprve přidává. Tady už je, takže tento krok vynech.

### Automatické ukládání

Tečka na záložce znamená neuložené změny. Ty jsou jen v editoru, na disku zůstává starý
obsah. Test spuštěný z terminálu i tlačítko **Ověřit** u cvičení čtou soubor z disku, takže
poběží stará verze a oprava se „neprojeví“.

Zapni proto **File → Auto Save**. VS Code pak ve výchozím nastavení ukládá po vteřině od
poslední změny.

## Ověření instalace

Každý nástroj umí vypsat svou verzi. V terminálu ve složce projektu:

```powershell
node --version            # v24.3.0
npm --version             # 11.4.2
git --version             # git version 2.50.1.windows.1
npx playwright --version  # Version 1.65.2
```

Komentáře ukazují verze z počítače, na kterém je lekce vyzkoušená (27. prosince 2026). U tebe
se můžou lišit. Verzi Playwrightu určuje lock projektu, takže tu porovnej s ním. U ostatních
je podstatné, že odpoví číslem, ne chybou, a že Node.js patří do některé z řad uvedených výše.

## Cvičení: ověř a nastav své prostředí

{{cviceni m01-c01}}

Cvičení je ruční. Odpovědi si piš do poznámek pod lekcí a nakonec klikni na **Hotovo**.

1. **Verze.** Spusť čtyři příkazy z oddílu výše a výsledky zapiš i s datem.
2. **Rozsah a skutečnost.** Najdi rozsah `@playwright/test` v `package.json` a přesnou verzi
   v `package-lock.json`. Shoduje se lock s `npx playwright --version`?
3. **Prohlížeče.** Spusť `ls $env:LOCALAPPDATA\ms-playwright` (zápis `$env:` vysvětlí příští
   lekce). Které složky začínají na `chromium`?
4. **Rozšíření.** V Extensions zkontroluj, že je nainstalované **Playwright Test for VSCode**.
5. **Auto Save.** Zapni **File → Auto Save**. Do libovolného souboru napiš mezeru, sleduj, jak
   tečka na záložce po chvíli zmizí, a mezeru zase smaž.
6. **Testing.** Otevři pohled **Testing** a rozbal strom testů. Zatím nic nespouštěj.

**Kontrolní otázky:** Co z prostředí by zmizelo se smazáním složky projektu a co by na
počítači zůstalo? Proč je `express` v `dependencies` a `@playwright/test` v
`devDependencies`?

:::omyly
- **`npx : File C:\Program Files\nodejs\npx.ps1 cannot be loaded because running scripts is
  disabled on this system.`** Zásady spouštění PowerShellu zakazují skripty a `npx` je na
  Windows mimo jiné skript `.ps1`. Totéž platí pro samotné `npm` (`npm.ps1`), takže se tím
  zastaví už `npm run kurz`. Pro svůj účet je povolíš příkazem
  `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`. Místní skripty pak
  poběží, stažené z internetu musí být podepsané. Na firemním počítači to může řídit správce.
- **`node : The term 'node' is not recognized as the name of a cmdlet...`** Node.js chybí,
  nebo byl terminál otevřený ještě před instalací (s terminálem pracuje [lekce 2](#/lekce/m01-l02/terminal-a-shell)). Zavři celé
  VS Code a otevři ho znovu.
- **`Cannot find package 'express' imported from …`** po `npm run kurz`. Balíčky nejsou
  nainstalované. V projektu spusť `npm install`.
- **`Executable doesn't exist at …\ms-playwright\…`** `npm install` tuhle chybu neopraví,
  prohlížeče nestahuje. Hláška radí `npx playwright install`, jenže bez názvu stáhne i Firefox
  a WebKit. V kurzu stačí `npx playwright install chromium`.
:::

:::shrnuti
- **Node.js** spouští JavaScript mimo prohlížeč. Běží v něm testy, e-shop i učebnice.
- **npm** instaluje **balíčky**. `package.json` říká, co projekt chce (rozsah `^1.65.0`),
  `package-lock.json`, co přesně dostal (1.65.2).
- **`node_modules`** je odvozená složka. Obnoví ji `npm install`, ručně se neupravuje.
- **`npx playwright …`** spustí Playwright z balíčků projektu, proto ho volej v projektu.
- **Prohlížeče Playwrightu** se stahují zvlášť, mimo projekt, a patří k jeho verzi.
- Ve VS Code potřebuješ rozšíření **Playwright Test for VSCode** a zapnuté **Auto Save**.
- Při chybě se nejdřív ptej, která vrstva selhala.
:::

:::zdroje
- Node.js: [Introduction to Node.js](https://nodejs.org/learn/getting-started/introduction-to-nodejs)
  – běhové prostředí a engine V8 mimo prohlížeč (stav k prosinci 2026).
- npm: [package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json),
  [package-lock.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json),
  [npm install](https://docs.npmjs.com/cli/v11/commands/npm-install),
  [npx](https://docs.npmjs.com/cli/v11/commands/npx) a
  [node-semver](https://github.com/npm/node-semver) – závislosti, lock, přednost locku,
  `npm ci`, spouštění programů z balíčků a význam stříšky (stav k prosinci 2026).
- Playwright: [Installation](https://playwright.dev/docs/intro),
  [Browsers](https://playwright.dev/docs/browsers) a
  [VS Code](https://playwright.dev/docs/getting-started-vscode) – systémové požadavky, stahování
  a umístění prohlížečů, rozšíření (stav k prosinci 2026).
- Visual Studio Code:
  [User interface](https://code.visualstudio.com/docs/editing/getting-started/userinterface),
  [Basic editing](https://code.visualstudio.com/docs/editing/codebasics) a
  [Playwright Test for VSCode](https://marketplace.visualstudio.com/items?itemName=ms-playwright.playwright)
  – rozložení a `Ctrl+P`, neuložené změny, Auto Save a název rozšíření (stav k prosinci 2026).
- Microsoft Learn:
  [Execution policies](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies?view=powershell-5.1)
  – zásady spouštění skriptů a `RemoteSigned` (stav k prosinci 2026).
:::
