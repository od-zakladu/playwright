# Playwright od základů

Interaktivní kurz automatizace testů s Playwrightem a TypeScriptem. Celý běží na tvém počítači:

- **učebnice** na <http://localhost:4000>: lekce, kvízy, cvičení s tlačítkem **Ověřit**, Bug mód a Hon na bugy,
- **cvičný e-shop** na <http://localhost:3000>: aplikace, kterou budeš testovat.

Programovat umět nemusíš. Návod je pro Windows 11 a PowerShell.

Autor: Tomáš Rambousek

## 1. Nainstaluj Node.js, Git, GitHub CLI a VS Code

Potřebuješ čtyři programy: **Node.js** (spouští kurz i testy, je v něm i npm), **Git** (stáhne projekt),
**GitHub CLI** (příkaz `gh`, založí ti repozitář) a **Visual Studio Code** (v něm budeš psát testy a pouštět příkazy). Otevři PowerShell z nabídky Start a spusť:

```powershell
winget install --id OpenJS.NodeJS.LTS -e --source winget
winget install --id Git.Git -e --source winget
winget install --id GitHub.cli -e --source winget
winget install --id Microsoft.VisualStudioCode -e --source winget
```

Když se `winget` zeptá na souhlas s podmínkami, odpověz `Y`. Když Windows požádají o povolení změn, potvrď je.
Program, který už máš, se znovu instalovat nemusí.

Nefunguje ti `winget`? Stáhni instalátory ručně a nech v nich výchozí volby:
[Node.js](https://nodejs.org/en/download) (verze **LTS**), [Git](https://git-scm.com/downloads/win),
[GitHub CLI](https://cli.github.com/) a [Visual Studio Code](https://code.visualstudio.com/).

Okno PowerShellu zavři a otevři nové, jinak nové programy nenajde. Ověř, že všechny čtyři příkazy odpoví číslem verze:

```powershell
node --version
npm --version
git --version
gh --version
```

Pokud `npm` skončí hláškou `running scripts is disabled on this system`, Windows zakazují spouštět
skripty. Je to jejich výchozí nastavení. Povol je pro svůj účet, dotaz potvrď klávesou `Y` a zkus
`npm --version` znovu:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Na firemním počítači to může řídit správce.

## 2. Přihlas se ke GitHubu

Potřebuješ účet na [GitHubu](https://github.com/signup). Pak spusť:

```powershell
gh auth login --web --git-protocol https
```

Na dotaz `How would you like to proceed?` nech vybranou první možnost `Set up gh as your Git credential
helper (recommended)` a stiskni Enter. Starší verze se místo toho ptá
`Authenticate Git with your GitHub credentials?`, tam odpověz `Y`. Když se příkaz nezeptá, je `gh` pro
Git už nastavené.

Příkaz pak ukáže jednorázový kód:
zkopíruj ho, stiskni Enter a vlož ho na stránce, která se otevře v prohlížeči.

## 3. Vytvoř si vlastní repozitář a stáhni ho

Kurz je na GitHubu jako šablona. Druhý příkaz z ní vytvoří tvůj privátní repozitář `playwright-kurz`
a stáhne ho do stejnojmenné složky. Šablonu tím nijak neměníš.

```powershell
cd ~
gh repo create playwright-kurz --template od-zakladu/playwright --private --clone
cd playwright-kurz
```

Raději bez GitHub CLI? Na stránce [šablony kurzu](https://github.com/od-zakladu/playwright) klikni na
**Use this template** a **Create a new repository**, zvol název `playwright-kurz` a **Private**. Pak ho místo
příkazu `gh repo create` stáhni příkazem `git clone` s adresou, kterou ve svém repozitáři najdeš pod tlačítkem **Code**.

## 4. Nainstaluj balíčky a prohlížeč

```powershell
npm install
npx playwright install chromium
```

První příkaz stáhne balíčky do složky `node_modules`, druhý prohlížeč, ve kterém poběží testy.

## 5. Spusť kurz

```powershell
npm run kurz
```

Otevře se rozcestník na <http://localhost:4000>. Vyber **Playwright** a začni první lekcí. E-shop se
spustí sám. Terminál nech otevřený: kurz ukončíš klávesami `Ctrl+C`, příště stačí jen tento příkaz.

Složku projektu pak otevři ve VS Code přes **File → Open Folder**. S nastavením editoru pomůže modul M1.

## Když něco nejde

Nejdřív spusť kontrolu. Projde Node.js, balíčky, port učebnice a ukládání postupu a ke každé chybě
napíše opravu:

```powershell
npm run kontrola
```

| Co vidíš | Co s tím |
|---|---|
| `running scripts is disabled on this system` | PowerShell zakazuje skripty, oprava je v kroku 1. |
| `The term 'node' is not recognized` (nebo `git`, `gh`) | Program chybí, nebo je terminál otevřený od doby před instalací. Zavři ho a otevři nový. |
| `The term 'winget' is not recognized` | Použij instalátory z odkazů v kroku 1. |
| `Cannot find package 'express'` | Chybí balíčky: `npm install`. |
| `Executable doesn't exist at …\ms-playwright\…` | Chybí prohlížeč: `npx playwright install chromium`. |
| `Port 4000 je obsazený` | Učebnice už nejspíš běží, otevři <http://localhost:4000>. Na jiném portu ji spustíš takto: `$env:KURZ_PORT=4001; npm run kurz`. |
| Na <http://localhost:3000> je jiná aplikace než QA E-Shop | Ukonči ji a spusť kurz znovu. E-shop potřebuje právě port 3000. |

## Co je v projektu

| Složka | Obsah |
|---|---|
| `kurzy/playwright/cviceni/` | tvoje práce, začni souborem [README](kurzy/playwright/cviceni/README.md) |
| `kurzy/playwright/projekt/` | závěrečný projekt |
| `kurzy/playwright/ukazky/` | hotové ukázkové testy |
| `kurzy/playwright/reseni/` | vzorová řešení; učebnice je ukáže, až když o ně požádáš |
| `kurzy/playwright/eshop/` | cvičný e-shop, needituj ho |
| `engine/` | server učebnice |

Pravidla pro AI asistenty jsou v `AGENTS.md` a stejná v `.github/copilot-instructions.md`.

| Příkaz | Co dělá |
|---|---|
| `npm run kurz` | učebnice i e-shop |
| `npm run eshop` | jen e-shop |
| `npm run test:ukazky` | ukázkové testy |
| `npm run test:cviceni` | všechna cvičení; nedodělaná jsou červená |
| `npm run report` | HTML report posledního běhu |

Postup a poznámky se ukládají do `kurzy/playwright/postup.json`. Git tenhle soubor ignoruje, takže se
na GitHub nedostane. Před přechodem na jiný počítač si ho zkopíruj ručně.

## Licence

| Co | Licence | Co smíš |
|---|---|---|
| **Kód**: učebnice, e-shop, cvičení, ukázky, řešení a ukázky kódu v lekcích | [MIT](LICENSE) | používat, upravovat a šířit, i komerčně, když zachováš text licence se jménem autora |
| **Texty**: lekce, kvízy, slovníček, stránky, zadání a jejich obrázky | [CC BY-NC-SA 4.0](LICENSE-TEXTY) | sdílet a upravovat nekomerčně, když uvedeš autora a úpravy zveřejníš pod stejnou licencí |

Testy a poznámky, které si napíšeš, jsou tvoje. Stručné shrnutí licence textů je na
[creativecommons.org](https://creativecommons.org/licenses/by-nc-sa/4.0/). Balíčky instalované přes npm mají vlastní licence.
