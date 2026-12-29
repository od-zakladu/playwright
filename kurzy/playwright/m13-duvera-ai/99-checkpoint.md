---
id: m13-cp
typ: checkpoint
nazev: "Checkpoint: Důvěra v testy a AI"
cas: 45
cil: |
  Ověřit, že poznáš test, který lže, že ověříš, jestli test něco hlídá,
  že zkontroluješ test od AI dřív, než mu uvěříš, a že umíš navrhnout týmu pravidla
  pro flaky testy a pro AI v repu.
otazky:
  - |
    Na čem poznáš falešně zelený test a čím se liší od falešně červeného a od flaky testu? Proč retry ani štítek „flaky“ test neopraví?
  - |
    Vezmi libovolnou aserci ze svého testu a řekni, co by se muselo rozbít, aby zčervenala. Jak to ověříš v bug módu a proč zčervenání s jedním bugem ještě neznamená, že je hotovo?
  - |
    Vysvětli vlastními slovy, proč AI asistent halucinuje lokátory a proč používá zastaralé vzory. Jak to ovlivňuje tvůj postup?
  - |
    AI ti „opravila“ padající test a teď prochází. Na co se podíváš, než ho commitneš?
  - |
    Které chyby návrhu od AI v m13-c03 by bez bug módu nejspíš prošly do sady a proč? Jak u padajícího kroku rozhodneš, jestli je chyba v testu, nebo v aplikaci?
  - |
    Sada má 98 % úspěšnost a za týden přibylo 30 testů v karanténě. Zlepšila se? Jak nastavíš karanténu, aby ochrana nezmizela potichu, a která čtyři pravidla pro AI zapíšeš do repozitáře?
vzory:
  - |
    Falešně zelený test projde, i když je aplikace rozbitá; poznáš ho podle toho, že se záměrnou chybou nezčervená, a je nejnebezpečnější, protože nikoho nevede k zásahu. Falešně červený selže bez chyby v aplikaci. Flaky při stejném stavu jednou projde a jednou ne. Retry ani štítek „flaky“ neodstraní příčinu, jen ji ukážou nebo skryjí.
  - |
    Odpověď má být konkrétní, například „musela by se změnit částka v řádku košíku“; odpověď „zmizel prvek“ nebo „nic“ znamená slabou aserci. Ověříš to tak, že test projde na zdravém e-shopu a pak ho spustíš s bugem, který tu věc rozbíjí. Bug mód má konečný seznam chyb: zčervenání s jedním z nich neříká, že test hlídá všechny důsledky požadavku.
  - |
    Model generuje pravděpodobný text, bez dodaného kontextu aplikaci nevidí a učil se i ze starých návodů. Proto mu do zadání dej kontext a každý lokátor ověř proti skutečné stránce a vzory proti aktuální dokumentaci.
  - |
    Zkontroluj, jestli oprava nezměnila očekávanou hodnotu na to, co aplikace právě dělá, nezměkčila nebo nesmazala aserci a nepřidala `test.skip` či `test.fixme`. Potom test spusť s bugem, musí zčervenat. Kódu, kterému nerozumíš, commit nepatří.
  - |
    Hledej nálezy, které zůstanou i po tom, co test přestane padat: co by po opravě lokátorů bylo zelené, a přesto by požadavek nikdo nehlídal? Porovnej je s úvodním komentářem vzorového řešení `kurzy/playwright/reseni/m13/03-ai-test.spec.ts`. U padajícího kroku přečti nejdřív hlášení a call log, potom otevři trace, případně Console. Rozhoduje specifikace: když jí stránka odpovídá, oprav test, když ne, patří nález do bug reportu. Očekávanou hodnotu neměň na tu, kterou aplikace právě vrací, takový test by chybu schvaloval.
  - |
    Nezlepšila: úspěšnost vyšla jen proto, že 30 testů přestalo hlídat. Každý test v karanténě má mít ticket, vlastníka, termín a trace, blokující běh ho vynechá přes `--grep-invert` a vedlejší ho dál spouští. Pravidla pro AI: neoslabuj a nemaž aserce, při chybě aplikace neupravuj test, nepřidávej `skip` ani `fixme` bez vysvětlení a lokátory ber z aktuální stránky. Nic z toho se nevynucuje samo, review zůstává.
---

M13 se ptá, jestli testům můžeš věřit. Zelený běh sám nestačí: test může lhát, může se
tvářit, že něco hlídá, a může vzniknout s AI, která o aplikaci nic neví.

```mermaid
flowchart TB
  T["Test, který projde"] --> L["Lže?<br/>(L1)"]
  L --> H["Hlídá?<br/>bug mód (L2)"]
  A["Test od AI"] --> K["Kontrola<br/>třemi otázkami (L3)"]
  H --> P["Pravidla týmu<br/>a instrukce pro AI (L4)"]
  K --> P
```

V M14 postavíš vlastní projekt. Otázka „co by se muselo rozbít, aby tohle zčervenalo?“
bude platit pro každý test, který do něj přidáš.

## Sebehodnocení

- [ ] Umím rozlišit falešně zelený, falešně červený a flaky test a vím, že retry chybu jen skryje.
- [ ] U každé aserce se ptám, co by se muselo rozbít, aby zčervenala.
- [ ] Umím použít bug mód jako ruční mutační testování a vím, že nestačí, když test zčervená s jedním bugem.
- [ ] Očekávanou hodnotu beru ze specifikace, ne z toho, co aplikace právě vrací.
- [ ] Test od AI kontroluju třemi otázkami: existuje vše, co používá, co aserce ověřuje, zčervená s bugem.
- [ ] U testu přeskočeného healerem rozhoduju, jestli je chyba v testu, nebo v aplikaci.
- [ ] Vím, že stabilita se sleduje vedle úspěšnosti a že karanténa má mít ticket, vlastníka, termín a trace.
- [ ] Znám čtyři pravidla pro AI v repu a vím, že nic nevynucují.
- [ ] Necommituju test, kterému nerozumím.
