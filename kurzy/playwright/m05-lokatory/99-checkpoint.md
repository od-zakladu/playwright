---
id: m05-cp
typ: checkpoint
nazev: "Checkpoint: Lokátory"
cas: 45
cil: |
  Ověřit, že rozumíš tomu, proč se lokátor vyhodnocuje až při použití, že umíš svou volbu
  lokátoru zdůvodnit a že u více shod a u seznamů poznáš, kdy by test prošel, i když neměl.
otazky:
  - "Co obsahuje proměnná po `const karty = page.getByRole('article')`, co se v tu chvíli stane v prohlížeči a proč se před tím nepíše `await`? Proč ta samá proměnná funguje i poté, co filtr katalog celý překreslí?"
  - "Kolega obhajuje `page.locator('#products-grid > article:nth-child(6) button')`, protože „funguje a je jednoznačný“. Na co všechno v implementaci je tenhle zápis vázaný a která změna by způsobila, že test klikne na jiné zboží a nespadne?"
  - "Proč je `getByRole` v hierarchii před `getByTestId`, když `data-testid` vydrží víc změn? Kdy je `getByTestId` správná volba? Uveď příklad z e-shopu."
  - "Na stránce Kontakt potřebuješ pole pro e-mail, hlášku o krátké zprávě pod polem a tlačítko „Odeslat zprávu“. Jaký lokátor zvolíš u každého z nich a podle čeho rozhoduješ? Má `getByLabel` přednost před `getByText`?"
  - "Lokátor `getByRole('searchbox', { name: 'Hledat' })` pole hledání najde, s `exact: true` nenajde nic. Vysvětli obě chování, řekni, jaký `name` napíšeš do testu, a popiš, kdy stejné porovnávání způsobí, že ověření projde, ačkoli nemá."
  - "`getByText('299 Kč')` cenu na kartě najde, `getByText(/^299 Kč$/)` nenajde nic. `getByRole('heading', { name: /^\\d+ produktů$/ })` přitom nadpis s počtem najde. Čím to je a jak první regulární výraz opravíš?"
  - "Co by se stalo, kdyby Playwright při nalezení více prvků místo `strict mode violation` potichu vzal první? Uveď příklad z e-shopu, kde by test dopadl zavádějícím způsobem."
  - "Čím se liší oprava strict mode pomocí `.first()` od řetězení nebo filtru? Kdy je `.first()` v pořádku?"
  - "Proč `karty.filter({ hasText: /^Bug Mug$/ })` nenajde nic a `karty.filter({ hasText: 'Bug Mug' })` najde jednu kartu? Kdy dáš přednost filtru `has` před `hasText` a od čeho se hledá lokátor uvnitř `has`?"
  - "Test po výběru řazení počká na `toHaveCount(8)`, přečte ceny přes `allTextContents()` a porovná je se seřazenou kopií. Jak může selhat, ačkoli řazení funguje, a jak může projít, ačkoli nefunguje? Co do testu doplníš?"
  - "Proč nestačí ověřit, že po seřazení od nejlevnějšího je první nejlevnější produkt? Popiš chybu řazení, kterou by takový test nechytil."
  - "Bug `refaktor-css` je typu „stabilita“, bug `vyhledavani-velikost-pismen` typu „chyba“. Co znamená, když test s prvním spadne, a co, když s druhým projde?"
vzory:
  - |
    Proměnná obsahuje objekt `Locator`, tedy popis „prvky s rolí `article`“, ne nalezené prvky. V prohlížeči se v tu chvíli nic nestane, proto není na co čekat. Prvky se hledají až při akci nebo ověření, pokaždé znovu v aktuálním DOM, takže lokátor funguje i po překreslení katalogu.
  - |
    Zápis je vázaný na `id` kontejneru, strukturu (`>`), pořadí (`nth-child(6)`) a značky `article` a `button`. Po seřazení nebo přidání zboží je šestá karta jiná: test klikne na jiný produkt a nespadne. Obalový `div` navíc nebo přejmenované `id` ho naopak shodí.
  - |
    Role a jméno popisují to, co vnímá uživatel, takže test pozná změněný nápis nebo tlačítko, ze kterého zbyl `div`; atribut `data-testid` uživatel nevidí. `getByTestId` je správná volba tam, kde role ani text nejdou použít nebo na nich nezáleží, například u počítadla košíku (`cart-count`) nebo cen v kartách.
  - |
    Pole najdeš přes `getByRole('textbox', { name: 'Email' })` nebo `getByLabel('Email')`, protože má roli i popisek. Hláška pod polem žádnou roli nemá a neklikne se na ni, proto `getByText('Zpráva musí mít alespoň 10 znaků')`. Tlačítko má roli a stálé jméno, takže `getByRole('button', { name: 'Odeslat zprávu' })`. `getByLabel` před `getByText` přednost nemá: oba jsou na stejném stupni a rozhoduje druh prvku, popisek patří k poli a text k neklikatelnému obsahu.
  - |
    Pole má popisek „Hledat“, ale přístupné jméno mu dává `aria-label`, a to zní „Vyhledat produkt“. Bez `exact` stačí část jména bez ohledu na velikost písmen a „hledat“ je uvnitř slova „Vyhledat“; s `exact: true` musí sedět celé jméno, takže se nenajde nic. Do testu patří skutečné jméno: `{ name: 'Vyhledat produkt' }`. Falešně projde třeba ověření nadpisu `{ name: 'Produkty' }` po kliknutí v menu: na domovské stránce mu vyhoví „Doporučené produkty“, i když se nikam nepřešlo. Pomůže tam `exact: true`.
  - |
    V ceně je nezlomitelná mezera. Řetězec ji srovná s obyčejnou, ale regulární výraz v `getByText` dostane text tak, jak je v DOM; `name` v `getByRole` je naopak předem srovnané. Oprava je `getByText(/^299\sKč$/)`, případně řetězec s `exact: true`.
  - |
    Test by klikal na jiný prvek, než autor myslí, a mohl by projít. „Do košíku“ v katalogu by místo Bug Mug přidalo první produkt a test „v košíku něco je“ by byl zelený. Hláška `strict mode violation` na nejednoznačnost upozorní hned.
  - |
    `.first()` popisuje pozici, řetězení a filtr popisují význam: oblast nebo obsah, podle kterých se prvek liší. `.first()` je v pořádku, když je pořadí předmětem testu nebo se prvky liší opravdu jen pořadím, ne jako běžná oprava strict mode.
  - |
    `hasText` čte text celé karty, tedy i popis, cenu a štítek, takže ukotvený vzor od začátku do konce nesedí; řetězec stačí jako část. Filtr `has` s nadpisem dej přednost, když jde o to, jak se karta jmenuje, ne co všechno obsahuje. Lokátor uvnitř `has` se hledá od každé karty, ne od začátku stránky.
  - |
    Osm karet je na stránce už před řazením, takže `toHaveCount(8)` projde hned a `allTextContents()`, které nečeká, může přečíst ještě staré pořadí. Test pak spadne, ačkoli řazení funguje. Projít bez fungujícího řazení může, když je přečtené pole prázdné nebo samé `NaN` z rozbitého převodu: takové pole se své seřazené kopii rovná vždy. Před čtení proto patří aserce na nadpis první karty, která začne platit až po překreslení. Po převodu ověř počet přes `toHaveLength(8)` a to, že každá cena je větší než 0.
  - |
    Při řazení cen jako textu (199, 2 499, 25 999, 299, …) je první položka správně, ale zbytek ne. Test, který ověří jen první produkt, takovou třídu chyb nechytí; ověřovat je potřeba pořadí celého seznamu.
  - |
    Pád s `refaktor-css` znamená, že test je křehký, protože se vázal na implementaci, kterou uživatel nevidí. Zelený běh s `vyhledavani-velikost-pismen` znamená, že test chybu nehlídá, například hledá velkým písmenem jako v názvu nebo neověřuje výsledek.
---

Modul 5 je o tom, jak test **najde** prvek. Na tom stojí stabilita celé sady. Špatný lokátor
padá po každé přestavbě stránky, nebo hůř, potichu míří na jiný prvek a zelený test nic
nezaručuje.

## Jak do sebe lekce zapadají

```mermaid
flowchart TD
  M2["M2 · role a přístupné jméno<br/>M4 · funkce, pole, await"]
  L1["Proč lokátory<br/>líný popis, CSS a XPath,<br/>hierarchie"]
  L2["getByRole a spol.<br/>porovnávání jména,<br/>volba metody"]
  L3["Více prvků<br/>strict mode, filtry,<br/>seznamy a pořadí"]
  M6["M6 · akce, aserce, čekání"]
  M2 -->|"co se na prvku dá popsat"| L1
  L1 -->|"který lokátor"| L2
  L2 -->|"popis sedí na víc prvků"| L3
  L3 -->|"kdo čeká a kdo ne"| M6
```

- **[Proč na lokátorech stojí všechno](#/lekce/m05-l01):** lokátor je popis, ne prvek, a hledá
  se znovu při každém použití. CSS a XPath se vážou na implementaci. Hierarchie: nejdřív
  `getByRole`, pak ostatní `getBy…` podle druhu prvku, potom `getByTestId` a nakonec CSS
  nebo XPath.
- **[getByRole a spol. v praxi](#/lekce/m05-l02):** řetězec v `name` stačí jako část jména,
  `exact` a regulární výraz porovnávání mění. Jméno nemusí být to, co je vidět na obrazovce.
- **[Filtrování, řetězení a více prvků](#/lekce/m05-l03):** strict mode hlídá, že akce míří na
  jeden prvek. Zužuje se oblastí nebo obsahem. `count()` a `allTextContents()` nečekají.

## Sebehodnocení

Projdi si seznam. Co nemůžeš zaškrtnout s jistotou, je téma k probrání.

- [ ] Umím vysvětlit, proč je lokátor líný a co to znamená pro překreslovanou stránku.
- [ ] U CSS selektoru nebo XPath umím pojmenovat, na co se váže a co ho rozbije.
- [ ] Znám hierarchii lokátorů a vím, že mezi `getByLabel`, `getByText` a dalšími rozhoduje
      druh prvku, ne pořadí.
- [ ] Roli a přístupné jméno prvku ověřím v DevTools nebo nástrojem Pick locator, neodhaduji je
      z HTML značky.
- [ ] Vím, jak se porovnává `name`: stačí část, velikost písmen nevadí, diakritika ano. Vím,
      co mění `exact: true` a regulární výraz.
- [ ] Vím, na jaký text se přikládá regulární výraz v `getByRole` a v `getByText`.
- [ ] Umím přečíst hlášku `strict mode violation` a lokátor zúžit řetězením nebo filtrem.
- [ ] Vím, kdy je `first()` nebo `nth()` v pořádku a kdy jen schovává nejednoznačnost.
- [ ] Vím, které zápisy čekají (aserce) a které čtou okamžitý stav (`count()`,
      `allTextContents()`).
- [ ] Umím ověřit pořadí seznamu tak, aby test nepropustil starý, prázdný ani špatně seřazený
      seznam.
