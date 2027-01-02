---
id: m01-l03
nazev: Git a GitHub v kostce
cas: 60
cil: |
  Po této lekci:
  - vysvětlíš, k čemu je verzování a co je repozitář, commit a vzdálený repozitář,
  - popíšeš, jak vzniká vlastní repozitář ze šablony a čím se liší od forku,
  - uložíš změnu do historie a odešleš ji na GitHub příkazy i v panelu Source Control,
  - víš, k čemu je `.gitignore` a proč se postup v kurzu neverzuje.
pojmy:
  - pojem: Git
    vysvetleni: |
      Verzovací systém: ukládá historii projektu jako řadu snímků, ke kterým se dá vrátit.
      Běží na tvém počítači a s historií pracuje i bez sítě.
  - pojem: Repozitář
    anglicky: repository
    vysvetleni: |
      Projekt pod správou Gitu, tedy soubory spolu s historií jejich změn. Na počítači je
      historie ve skryté složce `.git`.
  - pojem: Commit
    vysvetleni: |
      Uložený snímek projektu se zprávou, autorem, datem a identifikátorem (*hash*). Historie
      projektu je řada commitů.
  - pojem: Push / pull
    vysvetleni: |
      **Push** odešle nové commity z počítače do vzdáleného repozitáře. **Pull** stáhne
      commity ze vzdáleného repozitáře a začlení je do práce na počítači.
  - pojem: GitHub
    vysvetleni: |
      Webová služba, která hostuje repozitáře Gitu a přidává nástroje pro spolupráci. Git je
      program, GitHub je služba.
  - pojem: .gitignore
    vysvetleni: |
      Soubor se vzory cest, které Git nemá sledovat, například stažené balíčky, výstupy
      testů nebo osobní soubory.
kviz:
  - otazka: |
      Po několika úpravách z dneška test nefunguje. Poslední commit je ze včerejška a soubor
      byl od té doby mnohokrát uložený. Kam se dá z Gitu vrátit?
    moznosti:
      - text: Ke kterémukoli dnešnímu uložení, protože Git si pamatuje každé.
        proc: |
          Ne. Git do historie zapisuje commity, ne uložení souboru v editoru. Dnešní
          mezistavy v ní nejsou.
      - text: K obsahu ze včerejšího commitu, dnešní úpravy se přitom zahodí.
        spravne: true
        proc: |
          Ano, to udělá `git restore` se jménem souboru, pokud nic z něj není ve stagingu.
          Proto se vyplatí commitovat po každém hotovém kroku.
      - text: Nikam, dokud včerejší commit není odeslaný na GitHub.
        proc: |
          Ne. Historie je celá i na počítači, ve složce `.git`. Vrátit se k commitu jde
          bez sítě.
      - text: Jen k verzi na GitHubu, ta je vždy novější než historie na počítači.
        proc: |
          Ne. Je to naopak: commit vzniká na počítači a na GitHub se dostane až po `git push`.
  - otazka: |
      Commit proběhl bez chyby, ale na stránce repozitáře na GitHubu změna není ani po
      obnovení. Co se nejspíš stalo?
    moznosti:
      - text: Commity se na GitHubu ukážou až po vytvoření pull requestu.
        proc: |
          Ne. Po pushi je commit v historii větve vidět hned. Pull request slouží
          k začlenění jedné větve do druhé.
      - text: GitHub si nové commity stahuje sám, jen s několikaminutovým zpožděním.
        proc: |
          Ne. GitHub si z tvého počítače nic nebere. Commity posíláš ty příkazem `git push`.
      - text: Do commitu se nic nedostalo, protože před ním chybělo `git add`.
        proc: |
          Ne. Když není nic připravené, commit vůbec nevznikne a Git napíše
          `no changes added to commit`. Tady prošel.
      - text: Změna je jen v historii na počítači, chybí ještě `git push`.
        spravne: true
        proc: |
          Ano. Commit a push jsou dva kroky. `git status` to hlásí větou, že tvoje větev je
          o commit napřed.
  - otazka: |
      `git status` ukazuje dva upravené soubory: hotové cvičení a rozepsaný pokus. V dalším
      commitu má být jen cvičení. Co s tím?
    moznosti:
      - text: Spustit `git commit -a -m "…"`, které vybere jen hotové soubory.
        proc: |
          Ne. `-a` přidá všechny upravené a smazané sledované soubory, tedy i pokus. Git
          nepozná, co je hotové.
      - text: Přidat příkazem `git add` jen soubor cvičení a potom udělat commit.
        spravne: true
        proc: |
          Ano. K tomu slouží staging: do commitu jde jen to, co do něj přidáš. Pokus zůstane
          upravený na disku.
      - text: Spustit `git add .` a ve zprávě napsat, že pokus do commitu nepatří.
        proc: |
          Ne. Zpráva je jen popis. `git add .` připraví oba soubory a oba se uloží.
      - text: Pokus smazat, protože commit vždy bere všechny změněné soubory.
        proc: |
          Ne. Commit bez přepínačů bere jen obsah stagingu. Kvůli commitu není potřeba nic
          mazat.
  - otazka: |
      Projekt je naklonovaný z tvého repozitáře na druhém počítači. Učebnice tam neukazuje
      žádnou splněnou lekci ani poznámky. Co pomůže?
    moznosti:
      - text: Zkopírovat soubor `kurzy/playwright/postup.json` z prvního počítače.
        spravne: true
        proc: |
          Ano. Soubor je v `.gitignore`, protože obsahuje osobní poznámky. Git ho
          nepřenáší, takže ho přeneseš ručně.
      - text: Spustit `git pull`, který postup stáhne spolu s posledními commity.
        proc: |
          Ne. Postup v historii není, takže ho `git pull` nemá odkud vzít.
      - text: Spustit `npm install`, které postup obnoví podle `package-lock.json`.
        proc: |
          Ne. `npm install` obnoví balíčky v `node_modules`
          (příkaz znáš z [lekce 1](#/lekce/m01-l01/npm-a-balicky)). O postupu nic neví.
      - text: Přihlásit se na GitHub, ke kterému učebnice postup ukládá.
        proc: |
          Ne. Učebnice ukládá postup do souboru v projektu na počítači, na GitHub nic
          neposílá.
  - otazka: |
      V učebnici je zapnutý globální bug z Bug módu (ten představila [M0](#/lekce/m00-l01/bug-mod-proc-zelena-nestaci)). Pak proběhne
      commit a push. Bude ho mít zapnutý i ten, kdo si repozitář naklonuje?
    moznosti:
      - text: Ano, bug je součástí kódu e-shopu, a ten se ukládá do Gitu.
        proc: |
          Ne. Kód všech bugů v repozitáři je, ale to, který je zapnutý, se ukládá do
          zvláštního souboru.
      - text: Ano, pokud push proběhl ve chvíli, kdy byl bug ještě zapnutý.
        proc: |
          Ne. Push posílá jen commity. Na tom, co je zrovna zapnuté, nezáleží.
      - text: Ne, stav bug módu je v souboru, který má Git podle `.gitignore` přehlížet.
        spravne: true
        proc: |
          Ano. `kurzy/playwright/.bugmode.json` popisuje stav na jednom počítači, nikoho
          jiného se netýká.
      - text: Ne, protože globální bug platí jen do zavření VS Code.
        proc: |
          Ne. Globální přepínač platí, dokud ho nevypneš. Jen se neukládá do Gitu.
  - otazka: |
      Repozitář vznikl ze šablony. V jeho historii je jediný commit,
      přestože na projektu se pracovalo dlouho. Jak to?
    moznosti:
      - text: "`git clone` stahuje jen poslední commit, starší zůstávají na GitHubu."
        proc: |
          Ne. Klon obsahuje celou historii repozitáře, se všemi verzemi souborů.
      - text: Starší commity se stáhnou až při prvním `git pull` ze šablony.
        proc: |
          Ne. Tvůj klon je spojený s tvým repozitářem, ne se šablonou, a v tvém repozitáři
          starší commity nejsou.
      - text: Commity cizích autorů Git ve výpisu skrývá, dokud o ně neřekneš.
        proc: |
          Ne. `git log` ukazuje commity všech autorů.
      - text: Repozitář ze šablony začíná jedním commitem a historii nepřebírá.
        spravne: true
        proc: |
          Ano. Tím se liší od forku, který nese celou historii původního repozitáře.
cviceni:
  - id: m01-c03
    nazev: První commit a push do vlastního repozitáře
    overeni: rucni
---

{{grafika m01-l03-kresba | Každým commitem uložíš v Gitu snímek projektu, ke kterému se můžeš vrátit. Na GitHub ho pošleš příkazem `git push`.}}

Jak popsala [první lekce](#/lekce/m01-l01), projekt kurzu na tvém počítači je vlastní
repozitář ze šablony, naklonovaný a nainstalovaný. Tahle lekce vysvětlí, co z toho je Git
a co GitHub, a dovede tě k prvnímu vlastnímu commitu, který odešleš na GitHub.

:::proc
Testy jsou kód a kód se verzuje. [M0 · Role testera](#/lekce/m00-l03/co-je-noveho) už zmínila, že se
testy ukládají do Gitu, často vedle kódu aplikace. Verzování dává čtyři věci:

- **Historii:** kdo, kdy a co změnil, se zprávou proč.
- **Návrat zpět:** po nepovedené úpravě se vrátíš k verzi, kterou si Git zapamatoval.
- **Zálohu:** po `git push` je kopie i mimo tvůj počítač.
- **Spolupráci:** víc lidí pracuje na jednom projektu a jejich změny se skládají dohromady.

Stejné příkazy budeš potřebovat v [M12](#/lekce/m12-l01/workflow-projektu-krok-za-krokem), kde po pushi testy spustí CI, a
v [M14](#/lekce/m14-l02/portfolio-na-githubu) můžeš z repozitáře udělat portfolio.
:::

:::tester
Totéž dělá historie změn v **Jiře** nebo verze test casů v **TestRailu**: kdo co upravil, kdy
a s jakým komentářem. Git to vede pro celý projekt najednou.

Známé je i **číslo buildu** v bug reportu. Commit má identifikátor, který určuje přesný stav
kódu. „Test padá od commitu `c155270`“ je stejně konkrétní údaj jako číslo verze aplikace.
:::

## Repozitář a tvoje kopie

**Repozitář** je projekt i s historií každého souboru. **Git** je program, který tu historii
vede na tvém počítači. **GitHub** je webová služba, na které repozitář leží, takže ho lze
sdílet a zálohovat. Git funguje i bez GitHubu.

### Šablona není fork

Kurz je na GitHubu jako **šablona** a svůj repozitář z ní už máš. K jeho vytvoření je
potřeba účet na github.com (zakládá se na <https://github.com/signup> s ověřením e-mailu).
Příkaz `gh repo create` s přepínačem `--template` (na webu tlačítko **Use this template**
a volba *Create a new repository*) ze šablony udělal nový repozitář pod tvým účtem, se
stejnými soubory. Při tom se volí jméno a viditelnost.
**Privátní** repozitář vidíš jen ty a lidé, kterým ho výslovně zpřístupníš.

GitHub umí i **fork**, taky kopii repozitáře, ale s jiným účelem:

| | Repozitář ze šablony | Fork |
|---|---|---|
| Historie | začíná jedním commitem | celá historie původního |
| K čemu | začít vlastní projekt | navrhnout změny do původního |
| Viditelnost | volíš ji při vytvoření | sdílí ji s původním |

Pro kurz je to šablona: projekt je od začátku tvůj a změny nikomu nevracíš.

### Klonování

**Naklonovat** znamená stáhnout z GitHubu úplnou kopii repozitáře, včetně historie. Na
tomto počítači už to proběhlo. Na dalším to vypadá takto, s adresou zkopírovanou z tlačítka
**Code** na stránce tvého repozitáře (`<uzivatel>` a `<repozitar>` jsou zástupná slova):

```powershell
git clone https://github.com/<uzivatel>/<repozitar>.git
cd <repozitar>
```

Vznikne složka s projektem. Balíčky a prohlížeče v ní nejsou, ty doplní instalace
z [první lekce](#/lekce/m01-l01/npm-a-balicky).

Klon si pamatuje, odkud vznikl, pod jménem **`origin`**. Takovému pojmenovanému odkazu na
vzdálený repozitář se říká *remote*:

```powershell
git remote -v
```

```text
origin  https://github.com/<uzivatel>/<repozitar>.git (fetch)
origin  https://github.com/<uzivatel>/<repozitar>.git (push)
```

Řádek `fetch` říká, odkud se stahuje, a `push`, kam se odesílá. V obou má být tvůj účet.

### Přihlášení ke GitHubu

Git for Windows obsahuje **Git Credential Manager**, správce přihlašovacích údajů. Jakmile
operace přes HTTPS vyžaduje přihlášení (u privátního repozitáře už klonování, jinak první
push), otevře se přihlášení v prohlížeči. Údaje se uloží do správce pověření Windows, takže
příště už se Git neptá. Po `gh auth login` z návodu se tohle okno neotevře,
protože přihlášení ke GitHubu dodává Gitu `gh`. Starší verze `gh` ho uloží do Git
Credential Manageru, výsledek je stejný.

## Jak Git přemýšlí: snímky a tři místa

Git nezaznamenává jednotlivá uložení v editoru. Zaznamenává **commity**: snímky celého
projektu ve chvíli, kdy o to požádáš. Nezměněné soubory přitom neukládá znovu. Cesta změny
od editoru na GitHub vede přes tři kroky:

```mermaid
flowchart TB
  subgraph P["Na počítači"]
    direction LR
    WC["Pracovní kopie"] -->|"git add"| ST["Staging"]
    ST -->|"git commit"| LR["Historie v .git"]
  end
  subgraph G["Na GitHubu"]
    RR["Vzdálený repozitář"]
  end
  P -->|"git push"| G
  G -->|"git pull"| P
```

1. **Pracovní kopie** (*working tree*) jsou soubory, které otevíráš ve VS Code.
2. **Staging** (*staging area*, také *index*) je seznam toho, co půjde do příštího commitu.
   `git add` do něj vloží soubor v jeho současné podobě.
3. **Lokální repozitář:** `git commit` uloží obsah stagingu jako nový snímek do historie.

Soubor přidaný do stagingu a potom znovu upravený má v commitu starší podobu. Novější úpravu
dostaneš dovnitř dalším `git add`.

### Proč existuje staging

Commit má být **logický celek**. Když je rozdělaných několik věcí najednou, třeba opravené
cvičení a rozepsaný pokus, staging dovolí uložit jen to hotové. V historii pak každý záznam
znamená jednu změnu a dá se najít i vrátit zvlášť. Je to stejná zásada jako jeden bug
report na jeden problém.

### Commit a commit zpráva

Commit nese snímek, autora, datum, zprávu (*commit message*), odkaz na předchozí commit
a **hash**, dlouhý identifikátor spočítaný z obsahu. Ve výpisech stačí jeho začátek.

Zprávu píšeš ty. Git doporučuje krátké shrnutí na prvním řádku, nejvýš 50 znaků, a když
nestačí, prázdný řádek a pod ním podrobnosti. Shrnutí má dávat smysl i bez otevření změn:

| Špatně | Dobře |
|---|---|
| `fix` | `M1: oprava očekávaného nadpisu` |
| `změny` | `M3: test kontaktní stránky z Codegenu` |
| `oprava testu kde to čekalo špatně` | `M6: košík ověřuje celkovou cenu` |

Z bug reportů to znáš: název říká, o co jde, ne „nefunguje to“.

## Čtyři příkazy na každý den

`git status` říká, v jakém stavu co je. Tady je výpis po úpravě jednoho souboru a vytvoření
nového souboru (z cvičné kopie projektu):

```text
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   kurzy/playwright/cviceni/README.md

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        kurzy/playwright/cviceni/pokus.spec.ts

no changes added to commit (use "git add" and/or "git commit -a")
```

- **Changes not staged for commit:** sledované soubory se změnou, která ve stagingu není.
- **Untracked files:** nové soubory, o kterých Git zatím neví.
- V závorkách Git radí, jakým příkazem pokračovat.

Obsah změny ukáže `git diff`: řádky se znakem `+` přibyly, se znakem `-` zmizely. Po
`git add` se soubor přesune do oddílu **Changes to be committed**. Pak přijde commit:

```powershell
git commit -m "M1: první poznámka ke cvičením"
git log --oneline
```

```text
[main c155270] M1: první poznámka ke cvičením
 1 file changed, 2 insertions(+)

c155270 M1: první poznámka ke cvičením
b8b4eb9 Initial commit
```

`git log --oneline` vypíše historii od nejnovějšího: zkrácený hash a první řádek zprávy.
Hashe budeš mít jiné.

**Před každým commitem spusť `git status`** a zkontroluj, co do něj jde. Soubor ze stagingu
vrátíš příkazem `git restore --staged <soubor>`, úpravy v něm zůstanou. Bez `--staged` je
`git restore <soubor>` naopak **zahodí**.

## Push a pull

Commit zůstává na počítači. **`git push`** pošle nové commity do `origin`, **`git pull`**
stáhne commity, které tam přibyly jinudy, a začlení je do pracovní kopie. Při klonování Git
výchozí větvi nastaví protějšek na GitHubu (*upstream*), takže stačí holé příkazy.

Dokud pracuješ na jednom počítači a na webu nic neupravuješ, vystačíš s `git push`.
Jakmile ale na GitHubu leží commit, který lokálně chybí, push se odmítne. Spusť `git pull`
a po něm znovu `git push`.

Když nové commity přibyly na obou stranách, historie se rozešla a na nastavení Gitu záleží,
jak ji `git pull` spojí. Pokud místo toho skončí chybou, například
`Need to specify how to reconcile divergent branches`, spusť `git pull --no-rebase`. Ten obě
historie sloučí a vznikne slučovací commit (*merge commit*).

:::kapota Větve
**Větev** (*branch*) je souběžná linie práce, která neovlivňuje hlavní. Hlavní se v tomto
projektu jmenuje `main`, aktuální vypíše `git branch --show-current`. V týmu vzniká nová
práce ve vedlejší větvi a do `main` se dostane přes *pull request* po code review. V kurzu
zatím pracuj přímo v `main`, větve rozebere [M12](#/lekce/m12-l01/vetev-a-pull-request).
:::

## `.gitignore`: co se neverzuje

Soubor `.gitignore` v kořeni projektu říká Gitu, co má přehlížet. Zkrácený výňatek z toho,
který má projekt kurzu:

```text
node_modules/

# Postup čtenáře (obsahuje i jeho poznámky) a dočasné soubory při ukládání
kurzy/*/postup.json

# Kurz Playwright: výstupy testů, stav bug módu a uložené přihlášení z testů
playwright-report/
test-results/
kurzy/playwright/.bugmode.json
kurzy/playwright/ukazky/.auth/
```

| Položka | Proč do historie nepatří |
|---|---|
| `node_modules/` | obnoví ji `npm install` (popsala ho [lekce 1](#/lekce/m01-l01/node-modules-stazene-balicky)) |
| `playwright-report/`, `test-results/` | vznikají při každém běhu testů |
| `.bugmode.json` | stav bug módu na tvém počítači |
| `.auth/` | uložené přihlášení z testů |
| `postup.json` | tvoje poznámky a výsledky kvízů |

Hvězdička ve vzoru `kurzy/*/postup.json` zastupuje jméno kterékoli složky kurzu.

Princip: **verzuj zdroje, ne produkty.** Testy, konfiguraci, `package.json` i lock potřebuje
každý, kdo projekt spouští. Balíčky a reporty z nich pak vzniknou znovu.

**Postup v kurzu** je výjimka z jiného důvodu: je to tvoje práce, ale osobní. Repozitář
může být veřejný a poznámky do něj nepatří. Na jiný počítač postup přeneseš zkopírováním
souboru `kurzy/playwright/postup.json`.

:::pozor .gitignore nezachrání už uložený soubor
Vzory platí jen pro soubory, které Git ještě nesleduje. Co jednou commitneš, zůstane
v historii, i když to pak do `.gitignore` dopíšeš. Hesla a tokeny proto do žádného commitu
nepatří.
:::

## Source Control ve VS Code

Totéž umí panel **Source Control** (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd>). Písmeno
u souboru značí druh změny: **M** upravený, **U** nový nesledovaný, **D** smazaný.

| Příkaz | V panelu |
|---|---|
| `git status` | seznamy **Changes** a **Staged Changes** |
| `git diff` | kliknutí na soubor otevře porovnání |
| `git add` | **+** u souboru (*Stage Changes*) |
| `git restore --staged` | **−** u souboru (*Unstage Changes*) |
| `git commit -m` | zpráva do pole a tlačítko **Commit** |
| `git push` | **…** a **Push** |
| `git pull` | **…** a **Pull** |

**Sync Changes** je pull a po něm push. **Discard Changes** z místní nabídky souboru zahodí
úpravy, které nejsou ve stagingu, a nový nesledovaný soubor smaže. Potvrzovací dotaz si
nejdřív přečti.

Panel je pohodlný na čtení změn. Příkazy fungují všude, i tam, kde VS Code není.

:::zkus Změna tam a zpět
Do souboru `README.md` v kořeni projektu připiš libovolný řádek a ulož. Spusť `git status`
a `git diff`. Potom spusť `git restore README.md` a `git status` znovu. Co zmizelo?

:::odpoved
Připsaný řádek zmizel ze souboru a vrátit ho z Gitu nejde, protože v žádném commitu nebyl.
Git vzal podobu souboru ze stagingu, a protože v něm změna nebyla, odpovídá poslednímu
commitu. `README.md` už ve výpisu není.
:::
:::

## Cvičení: první commit a push

{{cviceni m01-c03}}

Cvičení je ruční. Příkazy spouštěj v terminálu VS Code v kořeni projektu. Odpovědi si
zapiš do poznámek a nakonec klikni na **Hotovo**.

**1. Autor commitů.** Git zapisuje do každého commitu jméno a e-mail. Zjisti, co má
nastavené:

```powershell
git config --global user.name
git config --global user.email
```

Když některý příkaz nic nevypíše, nastav ho:

```powershell
git config --global user.name "Jméno Příjmení"
git config --global user.email "adresa@example.com"
```

E-mail uvidí každý, kdo vidí repozitář. GitHub nabízí v *Settings → Emails* náhradní
adresu typu *noreply*, kterou můžeš použít místo své.

**2. Kam míří `origin`.** Spusť `git remote -v`. V adrese musí být tvůj účet.

**3. Změna.** Otevři `kurzy/playwright/cviceni/README.md`, na konec oddílu *Moje poznámky*
připiš větu o tom, co od kurzu čekáš, a ulož.

**4. Commit příkazy.**

```powershell
git status
git diff kurzy/playwright/cviceni/README.md
git add kurzy/playwright/cviceni/README.md
git status
git commit -m "M1: první poznámka ke cvičením"
git log --oneline
```

Po `git add` si přečti, co se ve výpisu změnilo.

**5. Push.** Spusť `git push` a potom `git status`. Má hlásit, že větev je
`up to date with 'origin/main'`. Obnov stránku repozitáře na GitHubu, otevři seznam commitů
a najdi svůj.

**6. Totéž v panelu.** Do stejného oddílu přidej druhou větu a ulož. V Source Control si
klikni na soubor a prohlédni porovnání, dej **+**, napiš zprávu `M1: druhá poznámka`,
**Commit** a potom **…** a **Push**. Commit ověř na GitHubu.

**Kontrolní otázky:** Co by bylo na GitHubu, kdyby krok 5 chyběl? Proč `git status` neukazuje
`node_modules` ani `postup.json`? Kdy by vadilo `git add .` místo cesty k souboru?

:::odpoved
Bez pushe by na GitHubu commit nebyl, jen v historii na počítači. `node_modules`
i `postup.json` jsou v `.gitignore`. `git add .` připraví všechny změny ve složce, takže by
do commitu spadl i rozdělaný soubor, který tam nepatří.
:::

:::omyly
- **`Author identity unknown` a `*** Please tell me who you are.`** Chybí jméno nebo e-mail,
  viz krok 1.
- **`no changes added to commit`** nebo **`nothing added to commit`.** Ve stagingu nic není,
  chybí `git add`.
- **`Everything up-to-date`, ale změna na GitHubu chybí.** Commit neproběhl. Podívej se na
  `git status` a `git log --oneline`.
- **`! [rejected] main -> main (fetch first)`.** Na GitHubu je commit, který na počítači
  chybí, třeba po úpravě na webu. Spusť `git pull` a potom `git push`. Když pull ohlásí
  `divergent branches`, použij `git pull --no-rebase`.
- **Klonování nebo push skončí chybou přístupu.** Překlep v adrese, nebo účet bez přístupu
  k repozitáři. Když `git remote -v` neukazuje tvůj repozitář, vytvoř si vlastní ze šablony,
  naklonuj ho do nové složky a zkopíruj do něj upravená cvičení a `postup.json`.
- **V terminálu se otevřel editor Vim**, třeba po `git commit` bez `-m`. Stiskni
  <kbd>Esc</kbd>, napiš `:q!` a Enter. Bez zprávy commit nevznikne. Zpráva ke sloučení po
  `git pull` je už vyplněná, tu potvrď přes `:wq`.
- **`warning: in the working copy of '…', CRLF will be replaced by LF`.** Neškodné. Projekt
  má v `.gitattributes` předepsané konce řádků LF a Git soubor při ukládání sjednotí.
:::

:::shrnuti
- **Git** vede historii na počítači, **GitHub** repozitář hostuje.
- Repozitář ze šablony je tvůj a začíná jedním commitem. Fork nese celou historii.
- Cesta změny: úprava, `git add`, `git commit`, `git push`.
- Commit je lokální. Bez pushe na GitHubu nic není.
- Před commitem `git status`. Commit je jeden logický celek se zprávou, která říká co.
- `.gitignore` drží mimo historii balíčky, výstupy testů a osobní soubory.
- Postup v kurzu se neverzuje, přenáší se kopií souboru.
- Source Control ve VS Code dělá totéž co příkazy.
:::

:::zdroje
- Pro Git: [What is Git?](https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F) –
  snímky, staging a lokální historie (stav k prosinci 2026).
- Git, příkazy: [git-commit](https://git-scm.com/docs/git-commit),
  [git-pull](https://git-scm.com/docs/git-pull),
  [git-merge](https://git-scm.com/docs/git-merge),
  [git-restore](https://git-scm.com/docs/git-restore) a
  [gitignore](https://git-scm.com/docs/gitignore) – commit zpráva, `-a`, upstream a slučování
  při pull, zahození změn, vzory a sledované soubory (stav k prosinci 2026).
- GitHub Docs a GitHub CLI: [gh auth setup-git](https://cli.github.com/manual/gh_auth_setup-git)
  – `gh` jako správce přihlášení pro Git (stav k lednu 2027);
  [Creating an account on GitHub](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github),
  [Creating a repository from a template](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template),
  [About repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories),
  [Caching your credentials](https://docs.github.com/en/get-started/git-basics/caching-your-github-credentials-in-git) a
  [Commit email address](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-email-preferences/setting-your-commit-email-address)
  – účet, šablona a fork, viditelnost a přístup, Git Credential Manager, e-mail v commitech
  (stav k prosinci 2026).
- Visual Studio Code:
  [Staging and committing](https://code.visualstudio.com/docs/sourcecontrol/staging-commits)
  a [Repositories and remotes](https://code.visualstudio.com/docs/sourcecontrol/repos-remotes)
  – panel Source Control, Discard, `origin`, odmítnutý push, Push, Pull a Sync (stav
  k prosinci 2026).
- Vim: [editing.txt](https://vimhelp.org/editing.txt.html) – ukončení editoru s uložením
  i bez (stav k prosinci 2026).
:::
