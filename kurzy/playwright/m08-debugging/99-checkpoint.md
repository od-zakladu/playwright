---
id: m08-cp
typ: checkpoint
nazev: "Checkpoint: Debugging"
cas: 45
cil: |
  Ověřit, že z hlášky, reportu a trace dokážeš určit, kde a proč se test rozešel
  s očekáváním, že umíš vybrat nástroj na ladění a že vlastními slovy vysvětlíš, podle čeho
  se rozhoduje mezi opravou testu a bug reportem.
otazky:
  - "Test spadl a v hlášce je `Expected`, `Received` a Call log. Co vyčteš z každé části? Proč samotné `Received` neodpoví na otázku, jestli aplikace jen nestihla odpovědět?"
  - "Hlášku `element(s) not found` může vyvolat špatný lokátor, chybějící `await` i stránka, která mezitím odešla jinam. Podle čeho tyhle tři případy rozlišíš?"
  - "Kliknutí na prvek, který se neobjeví, čeká v našem projektu 30 sekund, aserce `toBeVisible` jen 5. Odkud se ty dvě hodnoty berou a co by se stalo, kdyby se limit testu zvedl na 60 sekund?"
  - "Aserce očekává jinou hodnotu, než ukazuje stránka. Jak rozhodneš, jestli opravit test, nebo nahlásit bug? Co by se stalo, kdyby se očekávaná hodnota jen přepsala podle aplikace?"
  - "Po nočním běhu je červených 40 ze 120 testů. Kde začneš, podle čeho rozlišíš aplikaci, test, data a prostředí a proč není dobré opravovat testy popořadě od prvního v seznamu?"
  - "Test ukázal chybu v aplikaci a píšeš bug report. Co ti do něj dodá automatizace navíc proti ručnímu reportu a co zkontroluješ v přílohách, než je někomu pošleš?"
  - "Projekt ukládá trace, screenshot a video jen u padlých testů. Jak si projdeš test, který prošel, a proč nestačí spoléhat na to, že přílohy v `test-results/` počkají do zítřka?"
  - "Trace obsahuje i to, co na screenshotu a videu není. Co to je, jak to pomůže rozlišit chybu serveru od chyby zobrazení a proč kvůli stejnému obsahu nepatří trace do veřejného ticketu?"
  - "Ukaž v trace z cvičení `m08-c02` krok, kde problém vznikl, a krok, kde se projevil. Proč to není tentýž krok a co k rozlišení přispěly snapshoty, Network a Console?"
  - "Proč nestačí, že opravený test z `m08-c02` projde? Jak ověříš, že při stejné chybě spadne hned v místě příčiny a že dál hlídá cenu?"
  - "Kdy sáhneš po trace, kdy po `--debug` s Inspectorem a kdy po breakpointu nebo `console.log`? Uveď ke každému situaci, kde by ostatní pomohly málo."
  - "V testu zůstalo `await page.pause()` a sada běží bez okna prohlížeče. Co se s testem stane, co s jeho limitem a komu se to projeví jinak?"
vzory:
  - |
    Typ chyby říká, co selhalo (aserce, akce, navigace), `Expected` a `Received` jsou očekávaný a poslední skutečný výsledek. Call log je průběh čekání: jestli se prvek našel, co na něm vadilo a jestli se hodnota měnila. Samotné `Received` je jen poslední stav, takže z něj nepoznáš, jestli se hodnota ještě hýbala.
  - |
    Špatný lokátor čeká celý limit, v hlášce je `Timeout: 5000ms` a v call logu jen `waiting for`. Chybějící `await` spadne za zlomek sekundy, řádek `Timeout` chybí a call log končí `Test ended.`. Když stránka odešla jinam a prvek na ní předtím byl, je v call logu nejdřív `locator resolved to` a pak zmizí; když tam nikdy nebyl, rozhodne snímek, error context nebo trace.
  - |
    30 s je `timeout` testu a 5 s `expect.timeout`, obojí v `playwright.config.ts`; akce vlastní limit v projektu nemají a čekají, dokud neskončí test. S limitem 60 sekund by se na špatný prvek jen čekalo déle. Delší limit dává smysl, jen když call log ukazuje, že se stav k cíli opravdu blíží.
  - |
    Rozhoduje specifikace: spočítej očekávanou hodnotu podle pravidel, případně ji ověř ručně. Když aplikace specifikaci odpovídá, opraví se očekávání, jinak patří nález do bug reportu; když specifikace mlčí, zeptej se. Přepsané očekávání podle aplikace udělá z chyby požadované chování.
  - |
    Začni seskupením selhání podle hlášky. Mnoho stejných ukazuje na prostředí nebo společnou přípravu (neběží e-shop, jiná adresa, chybí prohlížeč, přihlášení). Potom ověř opakovatelnost (`--last-failed`, `--repeat-each`), error context, ruční průchod a specifikaci. Oprava popořadě od prvního testu by jednu příčinu řešila čtyřicetkrát.
  - |
    Automatizace dodá přesné kroky, očekávaný a skutečný výsledek, příkaz k reprodukci, screenshot, trace a často i místo chyby (třeba odpověď `GET /api/cart`). Před odesláním zkontroluj hesla a session v trace i zdrojový kód v error context.
  - |
    Test, který prošel, si projdeš po spuštění s `--trace on`. `test-results/` se na začátku dalšího běhu maže, takže co má zůstat, zkopíruj jinam. HTML report má vlastní kopie, ale přepíše je další běh s HTML reporterem.
  - |
    Trace obsahuje akce s call logem, snapshoty DOM, Network s hlavičkami a těly, Console a zdroj testu. Když odpověď serveru sedí a stránka ukazuje jiné, chyba je v zobrazení; když odpověď neodpovídá zadání, hledej v odeslaných datech a na serveru. V tělech požadavků je heslo čitelně a v hlavičkách cookie `sessionId`, proto trace nepatří do veřejného ticketu.
  - |
    Projdi trace od první akce a u každé se ptej, jestli po ní stránka i odpovědi serveru odpovídají tomu, co test předpokládá. Dobrá odpověď rozlišuje krok příčiny od kroku projevu, vysvětlí, proč mezi nimi test pokračoval, a u každého zdroje (snapshoty, Network, Console) řekne, co prozradil. Svůj rozbor porovnej s úvodním komentářem vzorového řešení `kurzy/playwright/reseni/m08/02-zahada.spec.ts`.
  - |
    Zaměř se na to, co zelený běh dokazuje a co ne. Dobrá odpověď navrhne dvě zkoušky: dočasně vyvolat stejnou příčinu a zkontrolovat, na kterém řádku a s jakou hláškou test spadne, a zapnout bug na cenu a ověřit, že test dál zčervená. Obě zkoušky porovnej s komentáři u aserce po přihlášení a u ceny ve vzorovém řešení `kurzy/playwright/reseni/m08/02-zahada.spec.ts`.
  - |
    Trace se hodí na už proběhlý test a na CI, `--debug` s Inspectorem na krokování živé stránky, breakpoint nebo `console.log` na hodnoty v kódu, například který řádek dat se zrovna zpracovává. Trace neukáže proměnné v testu a `console.log` neukáže, jak vypadala stránka.
  - |
    Bez okna prohlížeče se test na pauze nezastaví, takže si jí nikdo nevšimne. Od toho řádku ale přestane platit limit testu (ověřeno ve verzi 1.65), takže uvízlá akce může běh držet bez omezení. Kdo test spustí s oknem (`--headed`, `--debug`), tomu se zastaví.
---

Modul 8 má jednu linku: červený test je informace, ne verdikt. Hláška a report ukážou, co se
projevilo a jak stránka v tu chvíli vypadala. Trace a krokování ukážou, co se dělo předtím.
Jestli je chyba v aplikaci, v testu, v datech, nebo v prostředí, pak rozhoduješ podle
specifikace a toho, co uvidíš.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  M4["M4 · části chybové hlášky"]
  L1["Hláška a HTML report<br/>co selhalo a kam to zařadit"]
  L2["Trace a krokování<br/>kde problém vznikl"]
  V["Oprava testu,<br/>nebo bug report"]
  M12["M12 · selhání na CI"]
  M4 -->|"čtení hlášky do hloubky"| L1
  L1 -->|"hláška nestačí"| L2
  L1 -->|"příčina je jasná"| V
  L2 -->|"příčina je nalezená"| V
  L2 -->|"trace z cizího běhu"| M12
```

- **[Čtení chyb a HTML report](#/lekce/m08-l01):** Call log je záznam toho, co se během
  čekání dělo. Otisk ve výpisu a doba běhu zúží okruh příčin, report a error context ukážou
  stránku při selhání.
- **[Trace Viewer a krokování](#/lekce/m08-l02):** místo, kde test spadl, nemusí být místo,
  kde problém vznikl. Trace se prochází od první akce, `--debug` krokuje živý test a
  breakpoint ukáže hodnoty v kódu.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím v hlášce najít typ chyby, `Expected` a `Received`, Call log, řádek testu a přílohy.
- [ ] Z Call logu poznám, jestli se prvek našel, co na něm vadilo a jestli se stav měnil.
- [ ] Poznám otisk špatného lokátoru, strict mode, chybějícího `await` a chyby prostředí.
- [ ] V HTML reportu najdu kroky, screenshot, video, trace a error context.
- [ ] Umím selhání zařadit: aplikace, test, data, nebo prostředí.
- [ ] O správném očekávání rozhoduji podle specifikace, ne podle toho, co ukazuje aplikace.
- [ ] Z padlého testu umím sestavit bug report s kroky, očekávaným a skutečným výsledkem.
- [ ] Otevřu trace a projdu akce, snapshoty Before, Action a After, Network a Console.
- [ ] Najdu v trace příčinu, která leží jinde než řádek se selháním.
- [ ] Umím test krokovat přes `--debug`, zastavit ho `page.pause()` nebo breakpointem ve VS Code.
- [ ] Ladicí kód mažu před commitem a vím, proč trace není soubor pro kohokoli.
