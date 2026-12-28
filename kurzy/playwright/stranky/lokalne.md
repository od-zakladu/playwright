---
nazev: Jak začít
---

Na webu si přečteš lekce, vyplníš kvízy a najdeš slovníček. Cvičný e-shop, tlačítko **Ověřit**,
Bug mód a Hon na bugy fungují jen **na tvém počítači**, proto si projekt s kurzem stáhni.

Návod je pro Windows 11 a PowerShell. Potřebuješ účet na [GitHubu](https://github.com/signup),
programovat umět nemusíš.

## 1. Nainstaluj nástroje

Potřebuješ tři programy: **Node.js** (spouští kurz i testy, je v něm i npm), **Git** (stáhne projekt)
a **Visual Studio Code** (v něm budeš psát testy).

1. Klikni na **Start**, napiš `PowerShell` a stiskni <kbd>Enter</kbd>.
2. Zkopíruj příkazy, vlož je do okna klávesami <kbd>Ctrl</kbd>+<kbd>V</kbd> a potvrď klávesou <kbd>Enter</kbd>:

```powershell
winget install --id OpenJS.NodeJS.LTS -e --source winget
winget install --id Git.Git -e --source winget
winget install --id Microsoft.VisualStudioCode -e --source winget
```

Když se `winget` zeptá na souhlas s podmínkami, odpověz `Y`. Když Windows požádají o povolení změn, potvrď je.
Program, který už máš, se znovu instalovat nemusí.

Nefunguje ti `winget`? Stáhni instalátory ručně a nech v nich výchozí volby:
[Node.js](https://nodejs.org/en/download) (verze **LTS**), [Git](https://git-scm.com/downloads/win)
a [Visual Studio Code](https://code.visualstudio.com/).

Nakonec okno PowerShellu **zavři a otevři nové**, jinak nové programy nenajde. Ověř, že každý příkaz odpoví číslem verze:

```powershell
node --version
npm --version
git --version
```

:::pozor
**Skončil `npm` hláškou `running scripts is disabled on this system`?** Windows ve výchozím
nastavení zakazují skripty. Povol je pro svůj účet a dotaz potvrď klávesou `Y`:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
:::

## 2. Vytvoř si vlastní repozitář

1. Otevři [šablonu kurzu na GitHubu](https://github.com/od-zakladu/playwright), přihlas se a klikni na **Use this template** a **Create a new repository**.
2. Vyplň název, třeba `playwright-kurz`, a zvol **Private**.
3. Potvrď tlačítkem **Create repository**.

## 3. Stáhni ho a nainstaluj

Ve svém repozitáři klikni na **Code** a zkopíruj adresu HTTPS. V PowerShellu pak spusť
(`<uzivatel>` a `<repozitar>` nahraď svými):

```powershell
cd ~
git clone https://github.com/<uzivatel>/<repozitar>.git
cd <repozitar>
npm install
npx playwright install chromium
```

U privátního repozitáře Git napoprvé otevře okno pro přihlášení ke GitHubu. `npm install` stáhne všechny
balíčky, které kurz potřebuje, poslední příkaz prohlížeč, ve kterém poběží testy.

## 4. Spusť kurz

```powershell
npm run kurz
```

Otevře se rozcestník, vyber **Playwright**. **Běží to, když** na <http://localhost:4000> vidíš učebnici
a na <http://localhost:3000> QA E-Shop, který se spustí sám. Terminál nech otevřený: kurz ukončíš
klávesami <kbd>Ctrl</kbd>+<kbd>C</kbd>, příště stačí jen tento příkaz.

Na počítači začínáš s čistým postupem, z webu se nepřenáší.

## Když něco nejde

Ve složce projektu spusť `npm run kontrola`. Projde Node.js, balíčky i port a poradí opravu.

| Co vidíš | Co s tím |
|---|---|
| `running scripts is disabled on this system` | PowerShell zakazuje skripty, oprava je v kroku 1. |
| `The term 'node' is not recognized` (nebo `git`) | Zavři terminál a otevři nový. Když to nepomůže, program nainstaluj znovu. |
| `The term 'winget' is not recognized` | Použij instalátory z odkazů v kroku 1. |
| `Cannot find package 'express'` | Chybí balíčky: `npm install`. |
| `Executable doesn't exist at …\ms-playwright\…` | Chybí prohlížeč: `npx playwright install chromium`. |
| `Port 4000 je obsazený` | Učebnice už nejspíš běží, otevři <http://localhost:4000>. Jiný port: `$env:KURZ_PORT=4001; npm run kurz`. |
| Na portu 3000 je jiná aplikace | Ukonči ji a spusť kurz znovu. E-shop potřebuje právě port 3000. |
