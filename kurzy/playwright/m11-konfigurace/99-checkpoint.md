---
id: m11-cp
typ: checkpoint
nazev: "Checkpoint: Konfigurace a vizuální testy"
cas: 45
cil: |
  Ověřit, že rozumíš tomu, jak config řídí běh sady (vrstvy nastavení, souběh, pojistky pro CI,
  bug mód), umíš pracovat s projekty a emulací zařízení a víš, kdy a jak psát vizuální testy,
  aby nebyly zdrojem planých poplachů.
otazky:
  - |
    Projdi `playwright.config.ts` a u každé volby řekni, co by se stalo, kdyby chyběla nebo měla opačnou hodnotu. U kterých voleb by to bylo poznat hned a u kterých až za týden na CI?
  - |
    Config má `trace: 'retain-on-failure'`, soubor `test.use({ trace: 'off' })` a běh spustíš s `--trace=on`. Vznikne trace? Co musíš změnit, aby u tohoto souboru záznam trace vznikl, a proč přepínač v terminálu nestačí?
  - |
    Vysvětli cestu bug módu od `$env:ESHOP_BUG="kosik-soucet"` až po špatnou cenu v košíku. Proč může učebnice ověřovat s bugem, zatímco ty proklikáváš zdravý e-shop?
  - |
    Na CI je běh zelený, ale report vede jeden test jako flaky. Proč jsou `retries` zapnuté jen na CI, proč to není důvod k oslavě a jak budeš hledat příčinu? Co může způsobit `fullyParallel: true` a co izolace browser contextu neřeší?
  - |
    V souboru je `test.use({ ...devices['iPhone 13'] })` a test padá na chybějícím WebKitu, přestože běží s `--project=chromium`. Proč? Navrhni dvě řešení a vysvětli, proč nejde profil zařízení přesunout jen do jednoho `test.describe`.
  - |
    Co emulace zařízení mění a co nenahradí? Jak zjistíš, co se v e-shopu na mobilu opravdu mění, a jak poznáš, že tvůj test hlídá mobilní chování a neprošel by i na desktopu?
  - |
    Zapneš Firefox a WebKit. Co se změní na počtu běhů, času a výsledcích? Co udělají vizuální testy a mobilní soubor? Spouštěly by se u tebe všechny tři při každém commitu, nebo ne?
  - |
    Co se děje uvnitř `toHaveScreenshot` od prvního snímku po výsledek? Proč běh bez baseline selže, i když se snímek uložil, a proč může být na uloženém snímku prázdné místo po obrázku?
  - |
    Proč baseline z Windows nesedí na Linuxu a jaké máš možnosti, až budou vizuální testy běžet na CI?
  - |
    Kdy použiješ masku, kdy počkáš na konečný stav a kdy toleranci? Proč je `maxDiffPixels: 500` horší než problém, který má řešit, a proč tmavší tlačítko projde i bez tolerance?
  - |
    Chceš u karty produktu hlídat cenu, strukturu a vzhled. Kdy sáhneš po cílené aserci, kdy po ARIA snapshotu a kdy po snímku? Co by ARIA snapshot přehlédl?
  - |
    Najdi v `ukazky/advanced/visual-testing.spec.ts` aspoň tři věci, které by neměly projít code review, a vysvětli proč.
vzory:
  - |
    Některé následky by byly vidět hned: bez `baseURL` selže `page.goto('/…')` a bez `webServer` se testy nepřipojí, když e-shop neběží. Jiné až později na CI: bez `forbidOnly` projde commit s `test.only` a proběhne jen jeden test, bez `retries` blokuje nestabilní test celý tým a `reuseExistingServer: true` na CI hrozí testováním cizího nebo starého serveru.
  - |
    Trace nevznikne. Platí config, nad ním nastavení projektu a nad ním `test.use` v souboru; přepínač v terminálu mění jen hodnoty z configu, `test.use` nepřebije. Záznam u tohoto souboru dostaneš, jen když `test.use({ trace: 'off' })` upravíš nebo smažeš.
  - |
    Proměnnou přečte `playwright.config.ts` a nastaví `extraHTTPHeaders`, takže hlavička `x-eshop-bug` jde s každým požadavkem testu včetně fixture `request`. Server dá hlavičce přednost před globálním nastavením a chybu předvede jen pro tento požadavek. Stav nese požadavek, ne server, proto se ověřování a ruční proklikávání neruší.
  - |
    Lokálně chceš selhání vidět hned, na CI nemá jeden nestabilní test blokovat tým. Flaky je ale nález k vyšetření: začni u trace z neúspěšného pokusu. `fullyParallel` rozděluje mezi workery i testy z jednoho souboru a pořadí není zaručené; browser context odděluje cookies a úložiště, neřeší sdílená data na serveru.
  - |
    Profil iPhonu obsahuje `defaultBrowserType: 'webkit'` a `test.use` přebíjí projekt, i když v reportu dál stojí `[chromium]`. Řešením je například profil Pixel 7, instalace WebKitu (`npx playwright install webkit`), nebo vyjmutí této položky z profilu. Do `test.describe` profil celý nejde, protože `defaultBrowserType` vyžaduje nový worker.
  - |
    Emulace mění viewport (a tím media queries), hustotu pixelů, `isMobile`, dotyk, user agent a prohlížeč; nenahradí výkon, síť, klávesnici ani skutečný mobilní prohlížeč. Co se v e-shopu mění, najdeš v `@media` pravidlech ve `styles.css`. Test mobilního chování ověřuje něco, co na desktopu neplatí, třeba polohu prvků pod sebou, a bez `test.use` zčervená.
  - |
    Běhů bude trojnásobek, trvat budou déle a výsledky uvidíš po projektech. Vizuální testy potřebují v každém projektu vlastní baseline, jinak selžou, a mobilní soubor s `test.use` poběží ve všech třech projektech vždy v Chromiu. Jestli spouštět všechno při každém commitu, rozhoduje riziko a cena: rozumné je například Chromium na pull requestu a celá matice před releasem.
  - |
    `toHaveScreenshot` vypne animace, skryje kurzor, počká na písma a fotí, dokud se snímek neshodne s baseline, nebo dokud nejsou dva po sobě stejné; ustálený pak porovná. Bez baseline snímek uloží a selže, aby běh na CI neprošel naprázdno. Stabilní neznamená načtené: prázdné místo po obrázku se taky nemění, proto před snímkem ověř, že je obrázek načtený.
  - |
    Systémy vykreslují písmo jinak, proto má snímek v názvu platformu a na Linuxu se hledá jiný soubor. Na CI můžeš vizuální testy vynechat (`--grep-invert "@vizualni"`), vytvářet i porovnávat v Docker obrazu Playwrightu stejné verze, nebo linuxové baseline vytvořit na CI a po kontrole commitnout.
  - |
    Nejdřív stabilizuj zdroj: data, konečný stav, snímek prvku místo celé stránky. Masku dej na konkrétní měnící se hodnotu a toleranci až nakonec, malou a u konkrétní aserce. `maxDiffPixels: 500` povolí rozdíl kdekoli na snímku a schová i změnu ceny. Tmavší tlačítko propustí `threshold`, ne počet pixelů; přesnou barvu ověří `toHaveCSS`.
  - |
    Jednu hodnotu ověř cílenou asercí (má nejčitelnější hlášku), strukturu a texty ARIA snapshotem, rozložení a vzhled snímkem. ARIA snapshot nevidí barvy ani polohu prvků, zato nezávisí na vykreslení a nepotřebuje tag `@vizualni`.
  - |
    Kartu hledá přes `.product-card`, takže ji shodí přejmenování CSS třídy, které uživatel nepozná. Maskuje `.dynamic-date` a `.random-content`, které v e-shopu nejsou, a test to neohlásí: maska nic nezakrývá. Styl z `addStyleTag` vkládá před `page.goto`, takže navigací zmizí a nemá účinek; animace by aserce vypnula sama. Čeká také na `networkidle`, od kterého dokumentace odrazuje; stačí aserce na obsah, které má hned pod ním. Snímky celé stránky navíc shodí jakákoli změna kdekoli na ní a baseline existuje jen pro `win32`.
---

M11 je modul o tom, co obklopuje jednotlivé testy: **jak, kde a v čem** sada běží.
[První lekce](#/lekce/m11-l01) rozebrala config, ve kterém se potkává všechno z dřívějších
modulů. [Druhá](#/lekce/m11-l02) na něj navázala vizuálními testy, které jsou na prostředí
(prohlížeč, systém, šířka okna) citlivé nejvíc ze všech.

```mermaid
flowchart LR
  CFG["playwright.config.ts"] --> T["Čas a souběh<br/>timeout, workers,<br/>fullyParallel"]
  CFG --> CI["Pojistky pro CI<br/>forbidOnly, retries,<br/>webServer"]
  CFG --> USE["use: baseURL,<br/>trace, bug mód"]
  CFG --> P["projects:<br/>prohlížeče<br/>a zařízení"]
  P --> MOB["Emulace mobilu<br/>m11-c01"]
  P --> VIS["Snímek podle projektu<br/>a platformy<br/>m11-c02"]
  VIS --> ARIA["ARIA snapshot:<br/>struktura a texty<br/>bez obrázku"]
  CI --> M12["M12: GitHub Actions"]
  VIS --> M12
```

V [M12](#/lekce/m12-l01/co-se-na-ci-chova-jinak) se `process.env.CI` a pojistky v configu uplatní na GitHub Actions.
Vizuální testy se snímky z Windows tam workflow vynechá podle tagu `@vizualni`.

## Sebehodnocení

- [ ] Umím u každé volby našeho configu říct, co dělá a proč je nastavená právě takhle.
- [ ] Vím, že platí config, projekt, `test.use` a že přepínač v terminálu `test.use` nepřebije.
- [ ] Umím vysvětlit bug mód od proměnné prostředí po server.
- [ ] Vím, proč jsou na CI `retries`, `forbidOnly` a jeden worker a co znamená flaky v reportu.
- [ ] Umím zapnout další prohlížeč a spustit jen vybraný projekt.
- [ ] Vím, co obsahuje profil zařízení včetně `defaultBrowserType` a kde ho `test.use` přijme.
- [ ] Napíšu test rozložení přes `boundingBox()` a vím, proč před ním musí být web-first čekání.
- [ ] Spustím jen tu část sady, kterou potřebuju (`--grep`, `--grep-invert`, `--project`,
  `--repeat-each`, `--last-failed`).
- [ ] Umím vytvořit, zkontrolovat a vědomě aktualizovat baseline a z expected, actual a diff
  poznat, co se změnilo.
- [ ] Před snímkem čekám na obsah, měnící se hodnotu maskuju a vím, co propustí tolerance.
- [ ] Vím, proč se snímky liší mezi systémy, a znám tři možnosti pro CI.
- [ ] Umím vybrat mezi cílenou asercí, ARIA snapshotem a snímkem.
