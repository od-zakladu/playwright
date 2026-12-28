---
id: m14-cp
typ: checkpoint
nazev: "Checkpoint: Obhajoba projektu"
cas: 75
cil: |
  Obhájit projekt QA-142 jako před team leadem: představit plán a architekturu, předvést, že
  sada chytá regrese a přežije změny, které uživatel nevidí, a zdůvodnit rozhodnutí z celého
  kurzu, včetně toho, co sada vědomě nepokrývá a proč.
otazky:
  - "Představ projekt za dvě minuty. Jaký problém řeší, co sada pokrývá, co ne a proč je hranice právě tady?"
  - "Jak vzniklo pořadí práce a priority? Ukaž to na dvou oblastech s různou prioritou a na jedné věci, která šla stranou."
  - "Proveď mě architekturou: Page Objecty, fixtures, data, testy. Kde je hranice mezi „co“ a „jak“ a co by se při novém začátku vyplatilo udělat jinak?"
  - "Vyber jednu chybu z bug módu a ukaž test, který ji chytí. Jak se z výstupu pozná, co je rozbité? Míří test na tu chybu záměrně, nebo ji zachytí přes vedlejší efekt?"
  - "Vývojáři přejmenují CSS třídy a o týden později tlačítko „Přidat do košíku“ na detailu produktu. Co udělá sada v každém z obou případů, proč se liší a na kolika místech se bude opravovat?"
  - "Seznam produktů se načítá 2,5 s a sada projde. Co by se stalo při deseti sekundách? Které kroky by počkaly, které by spadly a byl by to správný výsledek?"
  - "Co je v e-shopu sdílené mezi testy a jak s tím sada zachází? Čím dokážeš, že testy nezávisí na pořadí ani na předchozím běhu?"
  - "Projdi nákupní tok od košíku po potvrzení objednávky. Které části ověřuješ v UI a které přes API, kde jinde API používáš a proč? Co udělá sada, když se změní cena dopravy?"
  - "Ukaž CI: co spouští, jak dlouho běží a co uděláš, když zčervená na testu, který lokálně prochází."
  - "Co o sadě řekly tři skryté chyby? Kde je podle sebehodnocení nejslabší a co by dostal jako první další týden práce?"
  - "Kde v projektu pomáhala AI a jak je její výstup ověřený? Pokud nikde, kde by dávalo smysl pustit ji ke slovu a kde ne?"
  - "Tým v práci chce vyzkoušet automatizaci. Jak vypadají první dva týdny, co chceš vědět předem a podle čeho se po pilotu rozhodne, jestli pokračovat?"
vzory:
  - |
    Dobré představení jde od problému k řešení: co ruční regrese stojí a jaké chyby přesto utíkají, co sada pokrývá, co vědomě ne a proč. Nejde o výčet testů. Tvrzení „pokrývá to všechno“ je signál, že hranice nikdo nepromyslel.
  - |
    Pořadí vychází z dopadu a pravděpodobnosti chyby, případně i z četnosti použití: košík a cena (peníze, každý zákazník) jdou před řazením podle názvu. Umíš jmenovat, co šlo stranou a proč. Pořadí podle toho, které bugy umí bug mód zapnout, zdůvodnění není.
  - |
    Testy se čtou jako specifikace a říkají „co“, Page Objecty nesou lokátory a kroky, tedy „jak“, fixtures připravují stav (přihlášení přes API) a data jsou oddělená. Očekávané výsledky zůstávají v testu. Uveď jeden konkrétní kompromis a jednu věc, která by se při novém začátku udělala jinak.
  - |
    Ukaž test i hlášku s názvem, očekávanou a skutečnou hodnotou. Záměrný test ověřuje přímo to, co chyba rozbíjí, například u libovolného hesla, že uživatel zůstal nepřihlášený. Záchyt přes vedlejší efekt (třeba jen chybějící hláška) může po drobné změně aplikace zmizet.
  - |
    Přejmenování CSS tříd nezmění nic, protože sada na třídách nestojí. Přejmenované tlačítko je změna, kterou uživatel vidí, takže test s lokátorem přes roli a jméno spadnout má. S Page Objectem se opraví jedno místo, bez něj každý výskyt; tlačítka na kartách v seznamu mají vlastní přístupné jméno, takže se jich změna na detailu netýká.
  - |
    Zpoždění 2,5 s se vejde do limitu aserce 5 s a web-first aserce počkají. Při deseti sekundách spadnou aserce, které čekají na produkty; akce vlastní limit nemají a čekaly by až do limitu testu 30 s a API testy přes `request` by prošly. Červená je tady správná: deset sekund je pro uživatele chyba. Limit zvedej jen místně a s důvodem.
  - |
    Session a košík patří přihlášení, takže paralelní testy s účtem `tester` se v košíku neperou. Sdílené jsou registrovaní uživatelé a objednávky, které server drží v paměti do restartu, proto unikátní jména a hledání vlastní objednávky podle čísla. Důkazem je běh s `--repeat-each=3` a druhý běh bez restartu e-shopu.
  - |
    V UI ověř košík, pokladnu (souhrn, `checkout-total`, validace), odeslání a stránku s číslem objednávky, včetně částek pod i nad 1 000 Kč. API slouží k přípravě stavu a k API scénářům (404, filtry); `total` z API je jen hodnota zboží. Změna ceny dopravy shodí testy s přesnou částkou, a to je správně, čísla ať jsou na jednom místě. Očekávaná částka se nemá brát z odpovědi API ani počítat stejným vzorcem jako v aplikaci.
  - |
    Ukaž, že workflow spouští i testy projektu (Chromium, bez `@vizualni`, na CI s retries a jedním workerem), a dobu běhu vezmi z posledního běhu v záložce Actions. Když test padá jen na CI, stáhni report, otevři trace a projdi rozdíly prostředí (Linux, čistá data, časování, `CI=true`). Opakované spouštění, dokud nezezelená, není řešení.
  - |
    Odpověz podle skutečných výsledků: které chyby sada chytila hned, které až po nápovědě oblasti a co kvůli tomu v plánu chybělo. Jmenuj aspoň dvě slabá místa a jedno z nich jako první práci na další týden. Samé „splněno“ bez slabého místa znamená, že sebehodnocení není dokončené.
  - |
    Popiš, k čemu AI posloužila (kostra, data, refaktoring) a jak byl výstup ověřen: kontrolním seznamem z modulu o AI, bug módem a čtením kódu. Kus kódu, který neumíš vysvětlit, v sadě nemá co dělat. Pokud AI nepomáhala, řekni, kde by dávala smysl (návrh, který se snadno ověří) a kde ne (rozhodnutí, co je správné chování).
  - |
    Nejdřív souhlas firmy, cíl a měřítko úspěchu, pak prostředí a testovací data. První dva týdny patří pěti až deseti kritickým a stabilním scénářům, domluvě s vývojáři o testovatelnosti a CI od začátku. Po pilotu rozhodni podle ušetřeného času, nalezených chyb, planých poplachů a údržby; závěr „takhle ne“ je také platný výsledek.
---

Tohle je poslední checkpoint kurzu. Neptá se na jeden modul, ale na práci, ve které se sešly
všechny. Obhajuješ sadu tak, jako by se rozhodovalo, jestli půjde do CI celého týmu.

## Jak se kurz sešel v projektu

```mermaid
flowchart TD
  Z["Zadání QA-142<br/>scope a kritéria"] --> P["Plán podle rizika<br/>M0, M7"]
  P --> S["Sada v projekt/<br/>M5, M6, M9, M10"]
  N["Nástroje a základy<br/>M1 až M4, M8, M11"] --> S
  S --> D["Důkazy: bug mód a CI<br/>M12, M13"]
  D --> H["Sebehodnocení a README<br/>po AC1 až AC11"]
  H --> O["Obhajoba"]
```

- **Co testovat** rozhoduje přínos a riziko, ne to, co jde napsat nejsnáz
  ([M0](#/lekce/m00-l02/kolik-to-stoji-roi-automatizace), [M7](#/lekce/m07-l01/co-automatizovat-jako-prvni)).
- **Aby testy vydržely**, stojí na lokátorech podle toho, co vnímá uživatel, a na asercích,
  které čekají na stav ([M5](#/lekce/m05-l01/hierarchie-lokatoru), [M6](#/lekce/m06-l02/jak-funguje-auto-retry)).
- **Aby se sada dala udržovat**, drží Page Object „jak“ mimo test a fixtures připravují stav,
  často přes API ([M9](#/lekce/m09-l01/co-a-jak-dve-vrstvy-testu), [M10](#/lekce/m10-l02/hybridni-test)).
- **Aby jí šlo věřit**, zčervenala na rozbité aplikaci a běží v CI
  ([M13](#/lekce/m13-l02/bug-mod-jako-rucni-mutacni-testovani), [M12](#/lekce/m12-l01/testy-co-ma-ci-hlidat)).

Osnova obhajoby je v [lekci Odevzdání a co dál](#/lekce/m14-l02): problém, plán, architektura,
demo, rizika a další kroky. Otázky checkpointu padnou během dema a po něm. Klade je ten, kdo tě
kurzem provází; bez lektora si je projdi nahlas. Ke každé měj po ruce konkrétní soubor nebo
běh, kterým odpověď doložíš.

## Sebehodnocení

- [ ] Umím projekt představit za dvě minuty a říct, co sada pokrývá a co vědomě ne.
- [ ] Priority vycházejí z rizika a umím je zdůvodnit.
- [ ] Na architektuře umím ukázat, kde končí „co“ a začíná „jak“.
- [ ] U každé z 10 známých chyb umím ukázat test, který ji chytá záměrně.
- [ ] U tří skrytých chyb vím, který test je chytil a které z nich potřebovaly nápovědu oblasti.
- [ ] Sada přežije obě změny stability a vím proč.
- [ ] Testy projdou paralelně i opakovaně a vím, co je na serveru sdílené.
- [ ] Umím vysvětlit, kde je správné API a kde UI, a mám pokrytý nákupní tok až po potvrzení.
- [ ] CI je zelené a umím vyšetřit selhání, které nastane jen tam.
- [ ] Mám vyplněné sebehodnocení po AC1 až AC11 včetně důkazů.
- [ ] Vím, kde je sada slabá a co by přišlo na řadu jako další.
- [ ] Umím navrhnout malý pilot automatizace v práci.
