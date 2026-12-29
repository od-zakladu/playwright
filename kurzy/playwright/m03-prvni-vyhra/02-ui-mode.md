---
id: m03-l02
nazev: UI Mode a Playwright ve VS Code
cas: 60
cil: |
  Po této lekci:
  - spustíš testy v UI Mode a projdeš jejich běh krok za krokem (timeline, Before, Action, After),
  - zjistíš nástrojem **Pick locator** lokátor prvku a opravíš chybný lokátor v testu,
  - při ladění ve VS Code využiješ živé lokátory, Pick locator, Debug Test a záznam trace,
  - rozhodneš, kdy sáhnout po UI Mode, kdy po VS Code a kdy po terminálu.
pojmy:
  - pojem: UI Mode
    anglicky: UI Mode
    vysvetleni: |
      Grafické prostředí Playwrightu pro spouštění, zkoumání a ladění testů. Spouští se příkazem
      `npx playwright test --ui`.
  - pojem: Time travel a timeline
    anglicky: time travel / timeline
    vysvetleni: |
      Procházení proběhlého testu zpětně, krok po kroku. Timeline je časová osa běhu, u
      vybraného kroku vidíš, jak stránka vypadala před akcí, během ní a po ní.
  - pojem: Watch mode
    anglicky: watch mode
    vysvetleni: |
      Režim, ve kterém se sledovaný test spustí znovu, jakmile ho upravíš a uložíš. V UI Mode
      se zapíná ikonou oka u testu nebo souboru.
kviz:
  - otazka: |
      Test uvízne na kliknutí a hláška končí řádkem
      `waiting for getByRole('button', { name: 'Odeslat formulář' })`.
      Jak nejrychleji zjistíš, jak se tlačítko opravdu jmenuje?
    moznosti:
      - text: Prodloužím v configu limit testu, aby tlačítko mělo víc času se na stránce objevit.
        proc: |
          Ne. Pokud se tlačítko jmenuje jinak, žádné čekání ho nenajde. Test jen bude padat
          pomaleji. Nejdřív zjisti, co na stránce je.
      - text: Nahraju celý scénář znovu v Codegenu a starý test nahradím tím, co vznikne.
        proc: |
          Šlo by to, ale zahodíš i správné části testu a ruční úpravy. Chyba je v jednom
          lokátoru, oprav ten.
      - text: "Přidám do lokátoru `exact: true`, aby Playwright jméno porovnal důsledněji."
        proc: |
          Ne. `exact: true` porovnávání zpřísní. Jméno, které nesedí ani volně, přísněji
          sedět nezačne.
      - text: Otevřu krok v UI Mode, zapnu Pick locator a ve snapshotu kliknu na tlačítko.
        spravne: true
        proc: |
          Ano. Snapshot ukazuje stránku z toho běhu a Pick locator k prvku vypíše lokátor i se
          jménem. Rozdíl proti kódu je vidět hned.
  - otazka: |
      Test klikne v menu na „Produkty“ a prochází. V UI Mode vybereš krok `Click`, ale na
      záložce **Action** je pořád domovská stránka. Jak si to vysvětlit?
    moznosti:
      - text: Kliknutí se ve skutečnosti neprovedlo a test prošel jen díky další aserci.
        proc: |
          Ne. Krok, který se neprovedl, by skončil chybou. Domovská stránka je tu proto, že
          snímek zachycuje okamžik kliknutí.
      - text: Snapshot se pořizuje jen jednou na začátku testu a u dalších kroků se opakuje.
        proc: |
          Ne. Snímky vznikají u jednotlivých kroků. Přepnutím na After nebo výběrem dalšího
          kroku uvidíš jiný stav.
      - text: E-shop po kliknutí odpověděl pomalu, takže UI Mode novou stránku nezachytil.
        proc: |
          Ne. Action se nevztahuje k tomu, jak rychle přišla odpověď. Zachycuje stránku, na
          kterou se kliká.
      - text: Action je okamžik kliknutí, kdy se ještě nepřešlo dál. Stav po akci je v After.
        spravne: true
        proc: |
          Ano. Na Action je navíc vyznačené místo, kam Playwright klikl. Kam kliknutí vedlo,
          ukáže After nebo následující krok.
  - otazka: |
      Test spadl a v configu je `screenshot: 'only-on-failure'`, takže obrázek stránky máš.
      Co navíc ti dá DOM snapshot v UI Mode? (Vzpomeň si na DOM z M2.)
    moznosti:
      - text: Stejný obrázek ve vyšším rozlišení, který jde libovolně přiblížit.
        proc: |
          Ne. Snapshot není obrázek. Je to uložený stav DOM, který se znovu vykreslí.
      - text: Prvky v něm jde vybírat a zkoušet na nich lokátory, a to u kteréhokoli kroku.
        spravne: true
        proc: |
          Ano. Protože je to DOM, a ne pixely, ptáš se ho na role a jména stejně jako
          v DevTools. A nemusí to být jen poslední stav před pádem.
      - text: Živou aplikaci, ve které můžeš klikat dál a e-shop bude na kliknutí odpovídat.
        proc: |
          Ne. Snapshot je záznam z proběhlého testu. Nepokračuje se v něm, jen se zkoumá.
      - text: Video celého testu s možností pustit si ho zpomaleně od začátku do konce.
        proc: |
          Ne. Video je jiná příloha (`video` v configu). Snapshot patří k jednomu kroku.
  - otazka: |
      Kolega píše: `page.getByRole('button', { name: 'odeslat' })`. Tlačítko na stránce
      Kontakt se jmenuje „Odeslat zprávu“ a jiné podobné tam není. Co se stane?
    moznosti:
      - text: Tlačítko se najde, velikost písmen nerozhoduje a část jména stačí.
        spravne: true
        proc: |
          Ano. To je výchozí chování volby `name`. Diakritika se ale přehlédnout nedá a
          `exact: true` porovnání zpřísní.
      - text: Nenajde se, protože „odeslat“ začíná malým písmenem a na tlačítku je velké.
        proc: |
          Ne. Velikost písmen se ve výchozím stavu nerozlišuje.
      - text: Nenajde se, protože jméno musí být uvedené celé, tedy včetně slova „zprávu“.
        proc: |
          Ne. Stačí část jména. Celé jméno vyžaduje až `exact: true`.
      - text: Skončí chybou `strict mode violation`, protože část jména není jednoznačná.
        proc: |
          Ne. Strict mode vadí teprve tehdy, když lokátoru odpovídá víc prvků. Tady je jeden.
  - otazka: |
      Opravuješ lokátor a po každé úpravě chceš hned vidět výsledek i snímky stránky. Co ti
      ušetří nejvíc práce?
    moznosti:
      - text: Vrátit v terminálu šipkou nahoru poslední příkaz a po každé úpravě ho potvrdit.
        proc: |
          Funguje to, ale spouštíš ručně a snímky kroků v terminálu nevidíš.
      - text: Nastavit v configu `retries`, aby se padající test opakoval, dokud neprojde.
        proc: |
          Ne. `retries` zopakuje neúspěšný test v rámci jednoho běhu. Na úpravu kódu nereaguje
          a chybný lokátor neprojde ani napotřetí.
      - text: Zapnout v Testing Options volbu Single worker, aby testy běžely po jednom.
        proc: |
          Ne. Ta mění jen to, kolik testů běží naráz. Nic po uložení nespustí.
      - text: Zapnout v UI Mode u testu Watch, takže se po uložení souboru spustí sám.
        spravne: true
        proc: |
          Ano. Uložíš, test proběhne a kroky i snapshoty máš hned před sebou.
  - otazka: |
      Před odchodem z práce chceš pustit všechny testy projektu a mít z běhu výsledek, ke
      kterému se půjde vrátit a který půjde poslat dál. Co zvolíš?
    moznosti:
      - text: UI Mode a v něm Run all, protože ukazuje u každého testu nejvíc podrobností.
        proc: |
          Na zkoumání je UI Mode nejlepší. Zadání ale chce výsledek, který se dá uložit a
          předat, a na to slouží report z terminálového běhu.
      - text: VS Code a zelenou ikonu postupně u jednotlivých testů, ať je vidět průběh.
        proc: |
          Ne. Testy jde z VS Code pustit i všechny naráz, ale klikání po jednom je zbytečná
          práce a report ke sdílení z toho nebude.
      - text: Debug Test nad celým souborem, aby se běh zastavil u první chyby.
        proc: |
          Ne. Ladicí režim je na krokování jednoho problému a čeká na tvoje zásahy. Přes noc
          bez obsluhy nic nedokončí.
      - text: Terminál a `npx playwright test`, po kterém zůstane HTML report.
        spravne: true
        proc: |
          Ano. Náš config HTML report zapisuje po každém běhu, jak
          už popsala lekce [M1 · první běh](#/lekce/m01-l04/html-report). Stejný příkaz poběží i v CI, které nastavíš v M12.
cviceni:
  - id: m03-c02
    nazev: Oprav lokátory pomocí Pick locatoru
    soubor: cviceni/m03/02-oprav-lokator.spec.ts
    reseni: reseni/m03/02-oprav-lokator.spec.ts
    bug: refaktor-css
---

{{grafika m03-l02-kresba | V UI Mode se můžeš vrátit v čase. Přejeď kurzorem po časové ose doleva a uvidíš, jak stránka vypadala v dřívějších krocích testu.}}

Test z [minulé lekce](#/lekce/m03-l01) se dá spustit v terminálu: dostaneš zelený nebo červený
řádek a případně hlášku. Jakmile ale test selže, potřebuješ vědět, na jaké stránce byl, co na
ní bylo a kde uvízl. K tomu slouží **UI Mode** a spouštění testů přímo ve VS Code.

:::proc
Automatizovaný test projde několik stránek za pár sekund a ve výchozím stavu bez okna. Když
skončí chybou, samotná hláška často nestačí: říká, na co se čekalo, ale ne, jak vypadala
stránka. UI Mode k tomu ukládá jednotlivé kroky i se stavem stránky, takže se k nim dá vrátit.

Stavíš na tom, co už znáš: [první běh testů](#/lekce/m01-l04/prvni-spusteni) z terminálu, DOM a přístupná
jména z [M2](#/lekce/m02-l02/pristupne-jmeno-odkud-se-bere) a **Pick locator** z [Codegenu](#/lekce/m03-l01/vyber-lokatoru-bez-nahravani). Stejný způsob
prohlížení běhu se vrátí v [M8](#/lekce/m08-l02/trace-co-v-nem-je-a-kdy-vznika) jako Trace Viewer.
:::

:::tester
Bug report s jedinou větou „nefunguje přihlášení“ nestačí. Chceš kroky, snímky obrazovky,
konzoli a síťovou komunikaci. UI Mode tyhle přílohy pro automatizovaný test pořídí sám. Tvoje
práce zůstává stejná jako u analýzy bugu: projít je, najít první místo, kde se skutečnost
rozešla s očekáváním, a určit, jestli je chyba v aplikaci, nebo v testu.
:::

## Spuštění UI Mode

Z kořene projektu:

```powershell
npx playwright test --ui
```

Totéž dělá `npm run test:ui`. Otevře se samostatné okno UI Mode a příkaz v terminálu běží,
dokud ho neukončíš (zavřením okna nebo <kbd>Ctrl</kbd>+<kbd>C</kbd>). Na rozdíl od Codegenu si
UI Mode čte `playwright.config.ts`, takže e-shop si spustí sám, pokud ještě neběží.

Bez dalších údajů nabídne všechny testy, které config vidí: ukázky i cvičení. Vzorová řešení
config skrývá. Seznam zúžíš cestou, stejně jako při běhu v terminálu:

```powershell
npx playwright test cviceni/m03 --ui
```

## Co v okně najdeš

Na snímku je UI Mode po spuštění testu z `ukazky/basic/01-prvni-test.spec.ts` s vybraným krokem
`Click`. Slouží jako mapa k popisu níže (kliknutím se otevře v plné velikosti).

![UI Mode: vlevo strom testů a tlačítko Run all, nahoře timeline, uprostřed seznam kroků Actions s vybraným krokem Click, vpravo snapshot domovské stránky s tečkou na odkazu Produkty, nad ním Pick locator a přepínač Before, Action, After, dole záložky s podrobnostmi.](obrazky/m03-ui-mode.png)

### Seznam testů

Vlevo je strom souborů, skupin a testů. Nic se v něm nespustí samo:

- **Spuštění:** ikona přehrání u testu, skupiny nebo souboru spustí jen to, na čem stojíš.
  **Run all** (<kbd>F5</kbd>) spustí všechno zobrazené a **Stop** běh ukončí.
- **Filtr:** pole *Filter (e.g. text, @tag)* hledá podle textu nebo štítku. Po rozbalení jde
  filtrovat i podle stavu (prošel, selhal, přeskočen) a podle projektu z configu, u nás
  `chromium`.
- **Watch:** ikona oka, o ní níž.

### Záznam běhu

Po spuštění klikni na název testu. Zbytek okna ukáže, co se v něm dělo:

- **Timeline** nahoře je časová osa s barevně odlišenými navigacemi a akcemi. Přejížděním myší
  se ukazují snímky stránky z různých okamžiků a chybu na ní značí červená čára.
- **Actions** je seznam kroků s použitým lokátorem a dobou trvání, například `Navigate`,
  `Fill "tester"`, `Click`, `Expect "toBeVisible"`. Skupiny `Before Hooks` a `After Hooks`
  obsahují přípravu a úklid, které Playwright dělá okolo tvých kroků.
- **Snapshot** ve velké ploše ukazuje stránku u vybraného kroku.
- **Záložky dole** přidávají podrobnosti k běhu.

| Záložka | Co v ní hledat |
|---|---|
| **Locator** | lokátor vybraný nástrojem Pick locator, jde tu i upravovat |
| **Source** | kód testu se zvýrazněným řádkem vybraného kroku |
| **Call** | parametry volání, lokátor a doba |
| **Log** | co Playwright u kroku dělal, například na co čekal |
| **Errors** | chybová hláška selhání |
| **Console** | výpisy konzole prohlížeče i testu |
| **Network** | požadavky a odpovědi z [M2 · HTTP](#/lekce/m02-l03/pozadavek-a-odpoved) |
| **Attachments** | přílohy, třeba snímek obrazovky po selhání |

### Time travel

Vybereš krok a snapshot se vrátí do té chvíle. Tomu se říká **time travel**. Nad snapshotem se
přepínají tři pohledy:

| Pohled | Co zachycuje |
|---|---|
| **Before** | stránku ve chvíli, kdy se akce zavolala |
| **Action** | okamžik provedení, u kliknutí s vyznačeným místem (červená tečka) |
| **After** | stránku po akci |

Action je předvybraný. Když se prvek nenašel, žádné kliknutí neproběhlo a tečka chybí.

```mermaid
flowchart TD
  T["Strom testů: spusť a vyber test"] --> A["Actions: vyber krok"]
  A --> S["Snapshot: Before, Action, After"]
  S --> P["Pick locator: klikni na prvek"]
  P --> L["Záložka Locator: uprav a zkopíruj"]
```

:::kapota Snapshot není screenshot
Screenshot je obrázek. **DOM snapshot** je uložený stav DOM (pojem zavedla [M2 ·
DOM](#/lekce/m02-l01/zdroj-stranky-a-dom)), který se znovu vykreslí. Proto v něm jde vybírat prvky. Ikonou **Open snapshot in a new tab**
ho otevřeš samostatně a prozkoumáš v DevTools.

Kroky, snapshoty, síť a konzole dohromady tvoří **trace**. UI Mode ho nahrává u každého běhu.
Při běhu z terminálu ho náš config nechává jen u selhaných testů
(`trace: 'retain-on-failure'`).
:::

## Pick locator nad snapshotem

S Pick locatorem už pracovala lekce o Codegenu. V UI Mode ho ale pouštíš nad stránkou z proběhlého testu, tedy i
nad stavem, do kterého by se ručně složitě klikalo:

1. V Actions vyber krok, jehož stránka tě zajímá.
2. Klikni na ikonu **Pick locator** nad snapshotem.
3. Přejížděj po snapshotu, u zvýrazněného prvku se ukazuje navržený lokátor.
4. Klikni. Lokátor se objeví v záložce **Locator**.
5. Tam ho můžeš upravit. Snapshot zvýrazní, co mu odpovídá, takže před vložením do testu
   vidíš, jestli míří na právě jeden prvek, a na ten správný.
6. Zkopíruj ho ikonou **Copy locator** do testu. Je bez `page.`, to doplníš.

:::zkus Stejný odkaz, dva lokátory
1. Spusť `npx playwright test ukazky/basic/01-prvni-test.spec.ts --ui`.
2. Spusť jen test **kliknutí na odkaz Produkty** a klikni na jeho název.
3. Vyber krok `Click` a porovnej **Action** s **After**.
4. Přepni na **Before**, zapni **Pick locator** a klikni v menu na „Kontakt“.
5. V záložce Locator smaž začátek s navigací, ať zůstane jen hledání odkazu. Kolik prvků se
   zvýrazní?

:::odpoved
Action ukazuje domovskou stránku s tečkou na odkazu, After už stránku produktů.

Na domovské stránce dostaneš
`getByRole('navigation', { name: 'Hlavní navigace' }).getByRole('link', { name: 'Kontakt' })`.
Zkrácený `getByRole('link', { name: 'Kontakt' })` zvýrazní dva odkazy, v menu a v patičce.
:::
:::

## Jak číst padající test

Vezmi test, který na stránce Kontakt hledá tlačítko „Odeslat formulář“. Po 30 sekundách skončí:

```text
Test timeout of 30000ms exceeded.

Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Odeslat formulář' })
```

Proč až po 30 sekundách? Playwright před kliknutím čeká, až prvek bude k dispozici, protože
stránka se může teprve načítat. Čekání ukončí až limit celého testu, v našem configu právě
30 s. Podrobnosti o čekání přijdou v M6.

Stejné selhání v UI Mode s vybraným krokem `Click` a záložkou **Errors** vypadá takto. Všimni
si, kde jsou tři odpovědi: co se stalo, kde a co bylo na stránce.

![UI Mode po pádu testu: v Actions je vybraný krok Click, který trval 30 sekund, záložka Errors ukazuje vypršený limit a čekání na tlačítko Odeslat formulář, ve snapshotu stránky Kontakt je přitom tlačítko s nápisem Odeslat zprávu.](obrazky/m03-ui-mode-chyba.png)

Čti v tomhle pořadí:

1. **Errors, co se stalo:** při kliknutí vypršel čas a celou dobu se čekalo na tlačítko
   s tímto jménem.
2. **Actions, kde:** selhal krok `Click`. Kroky před ním prošly.
3. **Snapshot, co bylo na stránce:** formulář se načetl a tlačítko v něm je. Problém tedy není
   v nedostupné stránce.
4. **Pick locator, jak se prvek jmenuje:** `getByRole('button', { name: 'Odeslat zprávu' })`.
   Kód a stránka se rozcházejí ve jméně.

Než lokátor přepíšeš, rozhodni, kdo má pravdu. Pokud se tlačítko podle zadání má jmenovat
jinak, než jak se jmenuje, patří to do bug reportu, ne do opravy testu.

:::pozor Velká písmena nevadí, diakritika ano
Volba `name` u `getByRole` ve výchozím stavu nerozlišuje velikost písmen a stačí jí část
jména: `'odeslat'` najde tlačítko „Odeslat zprávu“. Jiný znak je ale jiný text, takže
`'zpravu'` se se slovem „zprávu“ neshodne. Přísné porovnání zapíná `exact: true`, pravidla
rozebere [M5](#/lekce/m05-l02/jmeno-retezec-exact-regularni-vyraz).
:::

## Watch mode

Ikona oka vedle testu zapne **watch mode**: po úpravě a uložení se sledovaný test spustí znovu.
Oko jde zapnout u více testů, oko nad seznamem (**Watch all**) sleduje všechny. Praktické
rozložení je VS Code s kódem vedle okna UI Mode: opravíš řádek, uložíš a vpravo sleduješ, kam
test došel tentokrát.

## Spouštění a ladění ve VS Code

Rozšíření Playwright už máš z [M1](#/lekce/m01-l01/rozsireni-pro-playwright). Spuštění testu z panelu **Testing**, jeho
výsledek a volbu **Show browser** popsal [první běh testů](#/lekce/m01-l04/panel-testing-ve-vs-code), nahrávání
probrala [minulá lekce](#/lekce/m03-l01/nahravani-z-vs-code). Na ladění se navíc hodí:

- **Show browser** mezi testy znovu používá stejné okno a po běhu ho nechá otevřené. Testy
  přitom běží po jednom.
- **Lokátory živě:** po běhu testu se zapnutým Show browser klikni v kódu na lokátor a
  odpovídající prvek se v prohlížeči zvýrazní. Uvidíš i to, že lokátoru odpovídá víc prvků.
- **Pick locator** v postranním panelu: klikni na prvek v prohlížeči a lokátor se objeví v poli
  **Locator**. <kbd>Enter</kbd> ho zkopíruje do schránky, <kbd>Esc</kbd> výběr zruší. Volba
  **Copy on pick** kopíruje rovnou.
- **Debug Test:** klikni vlevo od čísla řádku (vznikne breakpoint, červený bod), pak pravým
  tlačítkem na ikonu u testu a zvol **Debug Test**. Běh se na řádku zastaví. Víc o ladění ukáže M8.
- **Show trace viewer:** po doběhnutí testu se otevře záznam s kroky a snapshoty, obdoba záznamu
  běhu v UI Mode z téhle lekce. Se zapnutým Show browser rozšíření trace nenahrává, tak ji na tu chvíli
  vypni.

## Kdy co použít

| Čím spustit | Na co se hodí | Kdy zvolit něco jiného |
|---|---|---|
| **UI Mode** | průzkum a ladění: proč test selhal, jak vypadala stránka, oprava s watch mode | když chceš uložený výsledek celého běhu |
| **VS Code** | běžné psaní: pustit test, který právě upravuješ, ověřit lokátor | když potřebuješ projít běh krok po kroku |
| **Terminál** | hromadné spuštění sady, bug mód, HTML report | když z výpisu není poznat příčina |
| **CI** (nastavíš v M12) | spuštění sady automaticky na serveru, bez tvého počítače | při ladění rozepsaného testu |

Všechny cesty spouštějí tytéž testy se stejným configem. Terminál s přepínačem `--headed`
ukáže okno, ale zpětně se v něm procházet nedá.

## Cvičení: oprav lokátory

{{cviceni m03-c02}}

V souboru `cviceni/m03/02-oprav-lokator.spec.ts` jsou tři testy, které kolega napsal z hlavy.
V každém je jeden lokátor, který na stránce nic nenajde. Najdi ho a oprav jen to, co je špatně.

1. Spusť `npx playwright test cviceni/m03/02-oprav-lokator.spec.ts --ui`.
2. Klikni na **Run all** a počkej. Testy běží souběžně a padnou zhruba po půl minutě.
3. U prvního testu projdi Errors, Actions a Snapshot, pak použij Pick locator.
4. Zapni u souboru **Watch**, oprav řádek ve VS Code a ulož.
5. Stejně pokračuj u dalších dvou testů.

Porovnávej celý lokátor, nejen text v uvozovkách. Jeden test má chybu jiného druhu než
zbylé dva.

Po zeleném běhu klikni na kartě na **Ověřit**. Učebnice spustí testy na zdravém e-shopu a potom
se změnou `refaktor-css`, která přejmenuje CSS třídy. Oba běhy musí projít: lokátor podle role
a jména na třídách nezávisí.

:::omyly
- **`ReferenceError: getByRole is not defined`.** Lokátor ze záložky Locator je vložený bez
  `page.`. Doplň ho.
- **`strict mode violation: getByRole('link', { name: 'Kontakt' }) resolved to 2 elements`.**
  Lokátor odpovídá víc prvkům. Vezmi delší variantu z Pick locatoru.
- **„Po kliknutí se nic nestalo.“** Díváš se na Action, tedy na okamžik kliknutí. Výsledek
  ukáže After nebo další krok.
- **Oprava se neprojevila.** Soubor není uložený. Zapni Auto Save
  (nastavení popisuje [M1](#/lekce/m01-l01/automaticke-ukladani)) nebo stiskni <kbd>Ctrl</kbd>+<kbd>S</kbd>.
- **Test „visí“.** S chybným lokátorem běží do limitu 30 s. Nemusíš čekat, běh zastaví
  **Stop**.
- **Přepsaný celý test.** Potom nevíš, co bylo špatně, a snadno zmizí i ověření, které mělo
  zůstat.
:::

:::shrnuti
- `npx playwright test --ui` otevře UI Mode. Cestou za `test` zúžíš seznam.
- U selhání čti **Errors** (co), **Actions** (kde) a snapshot (jak vypadala stránka).
- **Time travel:** Before před akcí, Action v okamžiku provedení, After po ní.
- **Pick locator** nad snapshotem navrhne lokátor, v záložce **Locator** ho vyzkoušíš.
- **Watch mode** (oko) spustí sledovaný test po každé uložené změně.
- Ve VS Code test spustíš ikonou u řádku. **Show browser** ukáže okno a zvýrazní lokátory.
- UI Mode na zkoumání, VS Code na psaní, terminál a CI na celé sady.
:::

:::zdroje
- Playwright: [UI Mode](https://playwright.dev/docs/test-ui-mode),
  [Running and debugging tests](https://playwright.dev/docs/running-tests) a
  [Trace viewer](https://playwright.dev/docs/trace-viewer) – spouštění, filtr, timeline,
  Before, Action a After, Pick locator, záložky a watch mode (stav k prosinci 2026).
- Playwright: [VS Code](https://playwright.dev/docs/getting-started-vscode) a
  [Debugging Tests](https://playwright.dev/docs/debug) – spouštění z editoru, Show browser,
  Pick locator, Debug Test a Show Trace Viewer (stav k prosinci 2026).
- Playwright: [Timeouts](https://playwright.dev/docs/test-timeouts) a
  [page.getByRole](https://playwright.dev/docs/api/class-page#page-get-by-role) – limit testu
  30 s a porovnávání jména (stav k prosinci 2026).
- Playwright 1.65, zdrojový kód
  [snapshotTab.tsx](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/trace-viewer/src/ui/snapshotTab.tsx),
  [uiModeView.tsx](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/trace-viewer/src/ui/uiModeView.tsx)
  a [inspectorTab.tsx](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/trace-viewer/src/ui/inspectorTab.tsx)
  – názvy ovládacích prvků včetně Copy locator, předvybraný pohled Action a nahrávání trace, a
  [tasks.ts](https://raw.githubusercontent.com/microsoft/playwright/v1.65.2/packages/playwright/src/runner/tasks.ts)
  – spuštění e-shopu z configu (stav k prosinci 2026).
- Rozšíření pro VS Code, zdrojový kód
  [testModel.ts](https://raw.githubusercontent.com/microsoft/playwright-vscode/main/src/testModel.ts)
  a [locatorsView.ts](https://raw.githubusercontent.com/microsoft/playwright-vscode/main/src/locatorsView.ts)
  – chování Show browser, pole Locator a Copy on pick (stav k prosinci 2026).
:::
