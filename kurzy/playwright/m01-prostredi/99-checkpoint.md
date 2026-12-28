---
id: m01-cp
typ: checkpoint
nazev: "Checkpoint: Pracovní prostředí"
cas: 45
cil: |
  Ověřit, že rozumíš tomu, z čeho se pracovní prostředí skládá a kde hledat, když některá
  vrstva selže, že se orientuješ v terminálu a v Gitu natolik, kolik kurz potřebuje, a že
  umíš spustit test, přečíst jeho výsledek a rozhodnout, kde je chyba.
otazky:
  - Vysvětli vlastními slovy, proč Playwright potřebuje Node.js, když testuje web v prohlížeči. Co dalšího v projektu na Node.js běží a co by se stalo, kdyby na počítači chyběl?
  - V `package.json` je `^1.65.0`, v `package-lock.json` verze 1.65.2 a mezitím vyšla 1.66.1. Co nainstaluje `npm install` v čerstvé kopii projektu a proč? Co by se v týmu mohlo stát, kdyby lock v repozitáři chyběl?
  - Po aktualizaci Playwrightu skončí každý test hláškou `Executable doesn't exist at …`. Proč potřebuje vlastní verze prohlížečů, kde leží a proč tuhle chybu neopraví `npm install`?
  - Do Gitu nepatří ani `node_modules/`, ani `kurzy/playwright/postup.json`. Proč se důvod u každého z nich liší? Co by se stalo na druhém počítači po `git clone` a jak se tam postup dostane?
  - Ve složce `kurzy/playwright` selže test s relativní adresou hláškou `Cannot navigate to invalid URL` a `npm run eshop` hláškou `Missing script`. Proč obojí a proč má každé jinou příčinu?
  - Popiš cestu hodnoty z `$env:ESHOP_BUG="nadpis-preklep"` až do e-shopu. Proč ji neuvidí tvoje ruční klikání v prohlížeči ani testy spuštěné z panelu Testing, a co by se stalo s překlepem v názvu bugu?
  - Proč se po `npx playwright show-report` nevrátí prompt? Co se stane, když vedle běžící učebnice spustíš `npm run eshop`, a k čemu je exit code, když výsledek vidíš ve výpisu?
  - Máš hotové cvičení a vedle něj rozepsaný pokus. Jak do commitu dostaneš jen cvičení a k čemu je v Gitu staging? Co by se stalo po `git add .`?
  - Co uvidí na GitHubu ten, komu zpřístupníš repozitář, když uděláš commit, ale ne push? A co se stane při pushi, když mezitím na GitHubu přibyl commit z úpravy na webu?
  - Proč projekt vzniká ze šablony tlačítkem Use this template, a ne jako fork? Kam ukazuje `origin` po naklonování a co by se stalo, kdyby ukazoval na cizí repozitář?
  - Test selhal a hláška obsahuje Expected a Received. Odkud se bere která hodnota a podle čeho rozhodneš, jestli opravit test, nebo nahlásit bug? Co by se stalo, kdyby se Expected pokaždé přepsal na Received?
  - Proč učebnice po zeleném běhu spustí opravený test ještě s bugem? Co by znamenalo, kdyby i s bugem prošel, a proč test titulku v tomtéž souboru projít smí?
vzory:
  - |
    Test je samostatný program mimo stránku, který prohlížeči posílá příkazy, a ten program spouští Node.js. Běží v něm také server cvičného e-shopu a server učebnice. Bez Node.js by nenaběhlo nic z toho.
  - |
    `^1.65.0` je rozsah se stejnou hlavní verzí a lock drží přesný strom balíčků včetně nepřímých závislostí. `npm install` proto nainstaluje 1.65.2, protože ta do rozsahu patří, i když existuje 1.66.1. Bez locku by různí lidé v týmu a CI mohli dostat různé verze a chovat se různě.
  - |
    Každá verze Playwrightu potřebuje určité verze prohlížečů, takže na ostatních prohlížečích v počítači nezáleží. Leží mimo projekt v `%LOCALAPPDATA%\ms-playwright`, společně pro všechny projekty. `npm install` instaluje balíčky, prohlížeče nestahuje; doplní je `npx playwright install chromium`.
  - |
    `node_modules` se dá kdykoli vytvořit znovu z `package.json` a locku. `postup.json` znovu vytvořit nejde, ale obsahuje osobní poznámky a repozitář může vidět někdo další. Po `git clone` chybí obojí: balíčky doplní `npm install`, postup se přenese jen zkopírováním souboru `kurzy/playwright/postup.json`.
  - |
    Playwright hledá `playwright.config.ts` v pracovním adresáři; bez něj chybí `baseURL`, takže relativní adresa není platná. npm naopak hledá `package.json` směrem nahoru a vezme první, který najde, tedy `kurzy/playwright/package.json` bez skriptu `eshop`. Obojí vyřeší spuštění z kořene projektu.
  - |
    Proměnná patří procesu PowerShellu a zdědí ji `npx` i Playwright. `playwright.config.ts` ji přečte přes `process.env` a přidá hlavičku `x-eshop-bug` k požadavkům testu, podle které e-shop chybu předvede. Ruční prohlížeč tu hlavičku neposílá a panel Testing z tohoto terminálu nic nezdědí. Neznámý název bugu e-shop mlčky ignoruje, takže testy projdou a nic na překlep neupozorní.
  - |
    `show-report` spustí server, který sám neskončí; prompt se vrátí po Ctrl+C a na další práci je druhý terminál. Druhý e-shop na portu 3000 skončí chybou `EADDRINUSE` a ten běžící funguje dál. Exit code čtou nástroje, které spouštějí testy bez člověka, třeba CI, protože výpis si nikdo neprochází.
  - |
    `git add` jen se souborem cvičení připraví do stagingu právě ten soubor a commit uloží obsah stagingu. Staging tak umožňuje, aby jeden commit byl jedna logická změna. Po `git add .` by se do commitu dostaly všechny změny ve složce, tedy i rozepsaný pokus.
  - |
    Commit bez push je jen v historii na tvém počítači, na GitHubu není nic nového. Když mezitím na GitHubu přibyl commit z webu, push se odmítne. Pomůže `git pull` a nový `git push` (při rozejité historii `git pull --no-rebase`), ne vynucený push.
  - |
    Šablona založí nový, samostatný repozitář s jedním commitem, který je celý tvůj, a viditelnost si volíš. Fork nese celou historii a slouží k navrhování změn do původního projektu. `origin` po naklonování ukazuje na tvůj repozitář; kdyby mířil na cizí, push by skončil chybou přístupu, nebo by práce šla jinam, než má.
  - |
    Expected je hodnota zapsaná v testu, Received je to, co test našel na stránce. Rozhoduje specifikace: když jí neodpovídá aplikace, nahlásí se bug a test zůstane, když jí neodpovídá test, opraví se test. Kdyby se Expected pokaždé přepsal na Received, test by potvrzoval cokoli, co aplikace právě dělá.
  - |
    Druhý běh ukáže, že opravený test nadpis opravdu hlídá. Kdyby s bugem prošel, porovnává jen část textu nebo něco jiného. Bug `nadpis-preklep` titulek stránky nemění, takže test titulku projít má: test má padat jen tehdy, když je rozbité to, co hlídá.
---

V modulu 1 vzniklo pracovní prostředí pro celý kurz. Hlavní je vědět, z jakých vrstev se
skládá: když něco přestane fungovat, poznáš z hlášky, kde hledat.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  L1["Co se vlastně nainstalovalo<br/>Node.js, balíčky, prohlížeče"]
  L2["Terminál bez obav<br/>složky, příkazy, proměnné"]
  L3["Git a GitHub<br/>commit, push, .gitignore"]
  L4["Anatomie projektu<br/>a první spuštění testů<br/>výstup, Expected a Received"]
  M2["M2 · Web pod kapotou"]
  L1 -->|"čím se příkazy spouštějí"| L2
  L2 -->|"příkazy Gitu"| L3
  L2 -->|"spuštění testů"| L4
  L3 -->|"změny se ukládají commitem"| M2
  L4 -->|"co test na stránce hledá"| M2
```

- **[Co se vlastně nainstalovalo](#/lekce/m01-l01):** test běží v Node.js mimo prohlížeč a
  ovládá vlastní prohlížeč Playwrightu. `package.json` říká, co projekt chce,
  `package-lock.json`, co přesně dostal, a `node_modules` se z nich dá vytvořit znovu.
- **[Terminál bez obav](#/lekce/m01-l02):** příkazy se vztahují k pracovnímu adresáři,
  spouštějí se z kořene projektu. Proměnná prostředí se dědí na spuštěné programy, tak se
  zapíná bug pro jeden běh. npm skripty jsou pojmenované příkazy v `package.json`.
- **[Git a GitHub v kostce](#/lekce/m01-l03):** commit ukládá snímek na počítači, push ho
  odešle na GitHub. Verzují se zdroje (testy, konfigurace, lock). Balíčky a výstupy testů se
  neverzují, protože vzniknou znovu, postup v kurzu proto, že je osobní.
- **[Anatomie projektu a první spuštění testů](#/lekce/m01-l04):** kde co leží, jak spustit test a
  přečíst výsledek. Červená neznamená automaticky bug v aplikaci, rozhoduje specifikace.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit, co je Node.js, npm a npx a k čemu je Playwright potřebuje.
- [ ] Vím, co je v `package.json`, `package-lock.json` a `node_modules` a co z toho patří do Gitu.
- [ ] Vím, kde leží prohlížeče Playwrightu a co dělat při hlášce `Executable doesn't exist`.
- [ ] Mám zapnuté Auto Save a vím, proč na tom záleží.
- [ ] Pohybuji se v terminálu pomocí `pwd`, `ls`, `cd`, `..`, Tab, šipky nahoru a <kbd>Ctrl</kbd>+<kbd>C</kbd>.
- [ ] Umím rozložit příkaz na program, podpříkaz, argumenty a přepínače.
- [ ] Umím spustit testy s bugem přes `$env:ESHOP_BUG` a proměnnou zase zrušit.
- [ ] Vím, co je exit code a proč ho potřebují nástroje, které spouštějí testy bez člověka.
- [ ] Umím udělat commit a push příkazy i v panelu Source Control a napsat srozumitelnou commit zprávu.
- [ ] Mám vlastní repozitář ze šablony a vím, kam ukazuje `origin`.
- [ ] Umím spustit vybraný testovací soubor, přečíst výstup reporteru `list` a otevřít HTML report.
- [ ] V hlášce najdu Expected, Received a řádek, na kterém test selhal.
- [ ] Vím, co dělá tlačítko **Ověřit**, a umím totéž udělat v terminálu.
