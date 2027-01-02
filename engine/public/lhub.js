/* Sdílené klientské funkce hubu (adresy a postup). Čisté funkce bez DOM. */
(function () {
  function slugZCesty(pathname) {
    const prvni = String(pathname == null ? '' : pathname).split('/').filter(Boolean)[0];
    if (!prvni || prvni === 'index.html') return '';
    return /^[a-z0-9-]+$/.test(prvni) ? prvni : '?';
  }

  /**
   * Hash lekce `#/lekce/<id>[/<kotva>]` (s „#“ i bez) rozebraný na id lekce a kotvu oddílu, jinak null.
   */
  function trasaLekce(hash) {
    const m = typeof hash === 'string' && hash.match(/^#?\/lekce\/([^/?#]+)(?:\/([^/?#]*))?/);
    return m ? { id: m[1], kotva: m[2] || '' } : null;
  }

  /**
   * Je hash trasa učebnice? Kotvy jako #obsah ponechá prohlížeči. Stávající trasy: prázdný hash,
   * #/, #/lekce/…, #/slovnicek; další (stránky z odkazů kurzu, trasy doplňku) se předají v extraTrasy
   * jako názvy bez „#/“.
   */
  function jeTrasa(hash, extraTrasy = []) {
    if (typeof hash !== 'string') return false;
    if (hash === '' || hash === '#' || hash === '#/') return true;
    if (hash === '#/slovnicek' || hash.startsWith('#/lekce/')) return true;
    return Array.isArray(extraTrasy) && extraTrasy.some((x) => hash === '#/' + x);
  }

  /**
   * Název trasy doplňku z hashe bez „#“ (`/bugy` -> `bugy`), nebo null. Trasa musí být vlastní klíč
   * objektu `trasy` s funkcí, takže `/constructor`, `/__proto__` ani `/toString` nejsou trasa
   * (chovají se jako neznámá adresa).
   */
  function najdiTrasuDoplnku(hash, trasy) {
    if (typeof hash !== 'string' || !trasy || typeof trasy !== 'object') return null;
    const m = hash.match(/^\/([^/]+)$/);
    if (!m) return null;
    return Object.hasOwn(trasy, m[1]) && typeof trasy[m[1]] === 'function' ? m[1] : null;
  }

  /**
   * Název lokální trasy doplňku z hashe bez „#“ (`/bugy` -> `bugy`), nebo null. Lokální trasy jsou
   * ty, které existují jen v lokální verzi kurzu (kurz.yaml: doplnky.trasy); statický web u nich ukáže
   * hlášku. Hledá se jen mezi položkami seznamu, takže `/constructor` ani `/length` nejsou trasa.
   */
  function najdiLokalniTrasu(hash, lokalniTrasy) {
    if (typeof hash !== 'string' || !Array.isArray(lokalniTrasy)) return null;
    const m = hash.match(/^\/([^/]+)$/);
    return m && lokalniTrasy.includes(m[1]) ? m[1] : null;
  }

  /**
   * Názvy tras kurzu mimo základní (pro `jeTrasa`): stránky z odkazů kurzu, trasy zaregistrované doplňkem
   * a ve statickém režimu navíc lokální trasy doplňku (klient doplňku se na webu nenačítá, trasy tedy
   * nejsou zaregistrované a vykreslí je engine jako hlášku). V lokálním serveru se lokální trasy ignorují.
   */
  function trasyKurzu({ odkazy = [], trasyDoplnku = [], lokalniTrasy = [], staticky = false } = {}) {
    const nazvy = (v) => (Array.isArray(v) ? v : []);
    return [
      ...nazvy(odkazy).map((o) => o && o.stranka).filter(Boolean),
      ...nazvy(trasyDoplnku),
      ...(staticky ? nazvy(lokalniTrasy).filter((t) => typeof t === 'string') : []),
    ];
  }

  function klicPostupu(slug) {
    return 'postup:' + slug;
  }

  function prazdnyPostup() {
    return { lekce: {}, kvizy: {}, poznamky: {} };
  }

  function jeObjekt(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function nactiPostup(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return prazdnyPostup();
    }
    if (!jeObjekt(data)) return prazdnyPostup();
    const vysledek = Object.assign({}, data);
    for (const k of ['lekce', 'kvizy', 'poznamky']) {
      if (!jeObjekt(vysledek[k])) vysledek[k] = {};
    }
    return vysledek;
  }

  function presmerovaniStareAdresy(hash, vychoziKurz) {
    if (typeof hash !== 'string') return null;
    if (/^#\/(lekce\/|slovnicek|tahak)/.test(hash)) return '/' + vychoziKurz + '/' + hash;
    return null;
  }

  /**
   * Statická verze před hubem (jeden kurz na „/“) ukládala postup pod klíčem `kurz-postup`. Když výchozí kurz
   * ještě žádný postup nemá, převezme ho. Starý klíč zůstává, aby návrat na starou verzi o nic nepřišel.
   * Poškozený postup nebo nedostupné úložiště se přeskočí. Vrací true, když se postup převedl.
   */
  function prevedStaryPostup(uloziste, vychoziKurz) {
    if (!uloziste || typeof vychoziKurz !== 'string' || !vychoziKurz) return false;
    try {
      const novyKlic = klicPostupu(vychoziKurz);
      if (uloziste.getItem(novyKlic) !== null) return false;
      const text = uloziste.getItem('kurz-postup');
      if (text === null) return false;
      let data;
      try { data = JSON.parse(text); } catch { return false; }
      if (!jeObjekt(data)) return false;
      uloziste.setItem(novyKlic, text);
      return true;
    } catch {
      return false;
    }
  }

  function postupKarty(postup, lekceIds) {
    const ids = Array.isArray(lekceIds) ? lekceIds : [];
    const lekce = postup && jeObjekt(postup.lekce) ? postup.lekce : {};
    const hotovo = ids.filter((id) => lekce[id] && lekce[id].hotovo).length;
    const celkem = ids.length;
    return { hotovo, celkem, procenta: celkem ? Math.round((hotovo / celkem) * 100) : 0 };
  }

  /**
   * Kde má čtenář pokračovat: v rozečteném kurzu s naposledy dokončenou lekcí, na jeho první nedokončené
   * lekci (stejně jako přehled kurzu, viz stavyObsahu). Bez rozečteného kurzu null.
   * @param {{slug: string|null, lekceIds: string[], postup?: object}[]} kurzy
   * @returns {{slug: string, lekce: string}|null}
   */
  function kdePokracovat(kurzy) {
    let nejnovejsi = null;
    for (const k of kurzy) {
      const p = postupKarty(k.postup, k.lekceIds);
      if (!k.slug || p.hotovo === 0 || p.hotovo === p.celkem) continue;
      const hotova = (id) => Boolean(k.postup.lekce[id] && k.postup.lekce[id].hotovo);
      const datum = Math.max(...k.lekceIds.filter(hotova).map((id) => Date.parse(k.postup.lekce[id].datum) || 0));
      if (nejnovejsi && datum <= nejnovejsi.datum) continue;
      nejnovejsi = { datum, slug: k.slug, lekce: k.lekceIds.find((id) => !hotova(id)) };
    }
    return nejnovejsi && { slug: nejnovejsi.slug, lekce: nejnovejsi.lekce };
  }

  /**
   * Co o kurzu říká řádek v seznamu kurzů. Kurz bez slugu na webu není, proto nemá adresu ani akci.
   * @param {{slug: string|null, lekci: number, lekceIds: string[], postup?: object}} k
   * @returns {{adresa: string|null, stav: string, podrobnosti: string, akce: string|null}}
   */
  function stavKurzu(k) {
    if (!k.slug) return { adresa: null, stav: 'Připravuje se', podrobnosti: '', akce: null };
    const adresa = '/' + k.slug + '/';
    if (!k.lekci) return { adresa, stav: 'Zatím bez lekcí', podrobnosti: '', akce: 'Zobrazit osnovu' };
    const p = postupKarty(k.postup, k.lekceIds);
    if (p.hotovo === 0) return { adresa, stav: 'Nezačato', podrobnosti: '', akce: 'Začít kurz' };
    if (p.hotovo === p.celkem) return { adresa, stav: 'Dokončeno', podrobnosti: '', akce: 'Otevřít kurz' };
    return { adresa, stav: 'Rozečteno', podrobnosti: `${p.hotovo} z ${p.celkem} lekcí`, akce: 'Pokračovat' };
  }

  /** Statický hosting může u chybějícího souboru vrátit index.html se stavem 200; to není JSON, tedy 404. */
  function stavDat(status, contentType) {
    if (status === 200 && !/json/i.test(String(contentType || ''))) return 404;
    return status;
  }

  /**
   * Stabilní pořadí možností kvízu: permutace 0..n-1 odvozená z klíče (id lekce + text otázky).
   * Hash řetězce (FNV-1a) -> seed -> Fisher-Yates s generátorem mulberry32. Bez Math.random,
   * takže pořadí je stejné při každém načtení a liší se mezi otázkami.
   */
  function poradiMoznosti(n, klic) {
    const pocet = Math.max(0, Math.floor(Number(n)) || 0);
    const p = Array.from({ length: pocet }, (_, i) => i);
    let h = 2166136261;
    for (const c of String(klic)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; }
    let a = h >>> 0;
    const rnd = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = pocet - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    return p;
  }

  /**
   * Adresa rozcestníku (katalogu kurzů) z objektu hub z /api/kurzy.
   * Vrací jen bezpečnou místní cestu tvaru `/` nebo `/slug/`, jinak `/`.
   * @param {{rozcestnik?: string}|null|undefined} hub
   * @returns {string}
   */
  function adresaRozcestniku(hub) {
    const a = hub && hub.rozcestnik;
    return typeof a === 'string' && /^\/([a-z0-9-]+\/)?$/.test(a) ? a : '/';
  }

  /**
   * Kde v kurzu čtenář je, poslední položka cesty v hlavičce. V lekci je to její modul, na stránce kurzu
   * (slovníček, tahák, doplněk) její název, na stránce modulu ten modul, na přehledu a neznámé adrese null.
   * @param {string} hash adresa bez „#“
   * @param {{id: string, modulCislo: number, modulNazev: string}[]} poradi
   * @param {{trasa: string, nazev: string}[]} stranky
   * @param {{id: string, cislo: number, nazev: string}[]} moduly
   * @returns {{cislo?: number, nazev: string}|null}
   */
  function mistoVKurzu(hash, poradi, stranky, moduly = []) {
    const modul = moduly.find((m) => m.id === trasaModulu(hash));
    if (modul) return { cislo: modul.cislo, nazev: modul.nazev };
    const trasa = trasaLekce(hash);
    const lekce = trasa && poradi.find((l) => l.id === trasa.id);
    if (lekce) return { cislo: lekce.modulCislo, nazev: lekce.modulNazev };
    const stranka = stranky.find((s) => hash === '/' + s.trasa);
    return stranka ? { nazev: stranka.nazev } : null;
  }

  /** Id modulu z adresy jeho stránky `#/modul/<id>` (s „#“ i bez), jinak null. */
  function trasaModulu(hash) {
    const m = typeof hash === 'string' && hash.match(/^#?\/modul\/([^/?#]+)$/);
    return m ? m[1] : null;
  }

  /**
   * Která položka obsahu kurzu patří k adrese. V lekci její modul i lekce, na stránce modulu jen modul,
   * jinde a na neznámé adrese nic.
   * @param {string} hash
   * @param {{id: string, lekce: {id: string}[]}[]} moduly
   * @returns {{modul: string|null, lekce: string|null}}
   */
  function aktualniPolozka(hash, moduly) {
    const trasa = trasaLekce(hash);
    const vLekci = trasa && moduly.find((m) => m.lekce.some((l) => l.id === trasa.id));
    if (vLekci) return { modul: vLekci.id, lekce: trasa.id };
    const modul = moduly.find((m) => m.id === trasaModulu(hash));
    return { modul: modul ? modul.id : null, lekce: null };
  }

  /**
   * Stavy v obsahu kurzu podle uloženého postupu. Další je první nedokončená lekce povinných modulů;
   * rozečtená je nedokončená lekce, ve které už čtenář něco uložil (kvíz, poznámku, sebehodnocení, cvičení).
   * @param {{id: string, nepovinny?: boolean, lekce: {id: string, cviceni?: string[]}[]}[]} moduly
   * @param {object|null} postup
   * @returns {{dalsi: {modul: string, lekce: string}|null, lekce: Record<string, string>, moduly: Record<string, string>}}
   */
  function stavyObsahu(moduly, postup) {
    const cast = (nazev) => (postup && jeObjekt(postup[nazev]) ? postup[nazev] : {});
    const [lekce, kvizy, poznamky, sebehodnoceni, cviceni] = ['lekce', 'kvizy', 'poznamky', 'sebehodnoceni', 'cviceni'].map(cast);
    const hotova = (l) => Boolean(lekce[l.id] && lekce[l.id].hotovo);
    const zacata = (l) => Boolean(kvizy[l.id] || String(poznamky[l.id] || '').trim() || (sebehodnoceni[l.id] || []).length
      || (l.cviceni || []).some((id) => cviceni[id]));
    const vysledek = { dalsi: null, lekce: {}, moduly: {} };
    for (const m of moduly) {
      for (const l of m.lekce) {
        const dalsi = !hotova(l) && !vysledek.dalsi && !m.nepovinny;
        if (dalsi) vysledek.dalsi = { modul: m.id, lekce: l.id };
        vysledek.lekce[l.id] = hotova(l) ? 'hotovo' : dalsi ? 'dalsi' : zacata(l) ? 'rozecteno' : 'nezacato';
      }
      vysledek.moduly[m.id] = !m.lekce.length ? 'prazdny' : m.lekce.every(hotova) ? 'hotovo'
        : m.lekce.some((l) => hotova(l) || zacata(l)) ? 'rozecteno' : 'nezacato';
    }
    return vysledek;
  }

  /**
   * Má se po „Hotovo“ ukázat okno s nabídkou podpory? Jen když čtenář právě dokončil modul a má hotové
   * aspoň tři povinné moduly s lekcemi bez M0. `pred` a `po` je postup před označením lekce a po něm.
   * @param {{moduly: object[], pred: object, po: object, zobrazeno: boolean, podpora: boolean, kurz: {okno_podpory?: boolean}}} v
   */
  function ukazatOknoPodpory({ moduly, pred, po, zobrazeno, podpora, kurz }) {
    if (!podpora || zobrazeno || kurz.okno_podpory === false) return false;
    const [drive, ted] = [pred, po].map((p) => stavyObsahu(moduly, p).moduly);
    const hotove = moduly.filter((m) => ted[m.id] === 'hotovo');
    return hotove.some((m) => drive[m.id] !== 'hotovo')
      && hotove.filter((m) => m.cislo !== 0 && !m.nepovinny).length >= 3;
  }

  /** „14 min“, „1 h 5 min“, „2 h“. */
  function delka(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
  }

  /** Celek po „Hotovo x“ ve druhém pádu: „z 5 lekcí“, „ze 4 lekcí“, „z 1 lekce“. */
  function zCelku(n, jeden, vic) {
    return `${/^([23467]|1[3467])$/.test(String(n)) ? 'ze' : 'z'} ${n} ${n === 1 ? jeden : vic}`;
  }

  /**
   * Postup v modulu. Checkpoint se počítá zvlášť, takže dokončené lekce ho samy nesplní.
   * `minut` je čas lekcí bez checkpointu, `dalsi` první nedokončená položka modulu (i nepovinného).
   * @param {{lekce: {id: string, typ?: string, cas?: number}[]}} modul
   * @param {ReturnType<typeof stavyObsahu>} stavy
   */
  function postupModulu(modul, stavy) {
    const hotova = (l) => stavy.lekce[l.id] === 'hotovo';
    const cas = (polozky) => polozky.reduce((soucet, l) => soucet + (Number(l.cas) || 0), 0);
    const lekce = modul.lekce.filter((l) => l.typ !== 'checkpoint');
    const checkpointy = modul.lekce.filter((l) => l.typ === 'checkpoint');
    const zbyva = modul.lekce.filter((l) => !hotova(l));
    return {
      stav: stavy.moduly[modul.id], lekci: lekce.length, hotovo: lekce.filter(hotova).length, checkpointu: checkpointy.length,
      zbyvaCheckpoint: checkpointy.some((l) => !hotova(l)), minut: cas(lekce), zbyvaMinut: cas(zbyva), dalsi: zbyva[0] || null,
    };
  }

  /** Věta o postupu v modulu, vlastní pro modul bez postupu, rozečtený, s posledním checkpointem a hotový. */
  function textModulu(p) {
    const sCheckpointem = p.zbyvaCheckpoint && p.hotovo < p.lekci ? ' i s checkpointem' : '';
    const cas = (slovo) => (p.zbyvaMinut ? ` · ${slovo} ${delka(p.zbyvaMinut)}${sCheckpointem}` : '');
    if (p.stav === 'prazdny') return 'Zatím bez lekcí';
    if (p.stav === 'hotovo') return 'Modul máš hotový';
    if (p.stav === 'nezacato') return `Zatím nezačato${cas('celkem')}`;
    if (p.hotovo === p.lekci) return `Lekce máš hotové, zbývá checkpoint${p.zbyvaMinut ? ` · ${delka(p.zbyvaMinut)}` : ''}`;
    return `Hotovo ${p.hotovo} ${zCelku(p.lekci, 'lekce', 'lekcí')}${cas('zbývá')}`;
  }

  /**
   * Postup v kurzu po modulech. Počítají se jen povinné moduly, které už mají lekce; hotový je modul i s checkpointem.
   * `stav` je bezLekci | nezacato | rozecteno | hotovo, `navic` první nedokončený nepovinný modul,
   * `piseSe` říká, že některý povinný modul lekce teprve dostane, takže ani „hotovo“ není konec kurzu.
   */
  function postupKurzu(moduly, stavy) {
    const povinne = moduly.filter((m) => !m.nepovinny && m.lekce.length);
    const casti = povinne.map((m) => postupModulu(m, stavy));
    const soucet = (klic) => casti.reduce((celkem, c) => celkem + c[klic], 0);
    const zacato = moduly.some((m) => ['hotovo', 'rozecteno'].includes(stavy.moduly[m.id]));
    return {
      stav: !povinne.length ? 'bezLekci' : !stavy.dalsi ? 'hotovo' : zacato ? 'rozecteno' : 'nezacato',
      moduly: povinne.map((m) => m.id), hotovo: casti.filter((c) => c.stav === 'hotovo').length,
      lekci: soucet('lekci'), checkpointu: soucet('checkpointu'), minut: soucet('minut'),
      navic: moduly.find((m) => m.nepovinny && m.lekce.length && stavy.moduly[m.id] !== 'hotovo') || null,
      piseSe: moduly.some((m) => !m.nepovinny && !m.lekce.length),
    };
  }

  /** Text pro porovnání při hledání: bez diakritiky a malými písmeny („Lokátor“ i „lokator“ -> „lokator“). */
  function bezDiakritiky(text) {
    return String(text == null ? '' : text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  }

  /** Anglický název do závorky za pojem, nebo '' když se od pojmu liší jen velikostí písmen, diakritikou či pomlčkami. */
  function anglickyNavic(pojem, anglicky) {
    const holy = (t) => bezDiakritiky(t).replace(/[^\p{L}\p{N}]+/gu, '');
    return anglicky && holy(anglicky) !== holy(pojem) ? anglicky : '';
  }

  /** Nápověda v poli hledání slovníčku; příklady pojmů dává kurz (kurz.yaml: priklady_hledani). */
  function napovedaSlovnicku(priklady) {
    return Array.isArray(priklady) && priklady.length ? `Hledat pojem… (např. ${priklady.join(', ')})` : 'Hledat pojem…';
  }

  /**
   * Velmi obecné pojmy, které se v lekci `lekceId` už nepodtrhávají (kurz.yaml: obecne_pojmy, např.
   * `{ od_modulu: m02, pojmy: [kód] }`). Platí od uvedeného modulu dál; vrací názvy malými písmeny.
   */
  function neoznacovanePojmy(nastaveni, lekceId) {
    const cislo = (id) => { const m = String(id || '').match(/^m(\d+)/); return m ? Number(m[1]) : NaN; };
    if (!nastaveni || !Array.isArray(nastaveni.pojmy) || !(cislo(lekceId) >= cislo(nastaveni.od_modulu))) return new Set();
    return new Set(nastaveni.pojmy.map((p) => String(p).toLowerCase()));
  }

  /** Zaškrtnuté položky sebehodnocení lekce (texty položek); prázdný seznam klíč smaže. Stejně jako v app.mjs. */
  function ulozSebehodnoceni(postup, id, zaskrtnuto) {
    const texty = Array.isArray(zaskrtnuto) ? zaskrtnuto.filter((t) => typeof t === 'string') : [];
    if (!jeObjekt(postup.sebehodnoceni)) postup.sebehodnoceni = {};
    if (texty.length) postup.sebehodnoceni[id] = texty;
    else delete postup.sebehodnoceni[id];
    return postup;
  }

  /**
   * Oddělí kresbu lekce (figure `<id>-kresba` na úplném začátku textu) od zbytku, aby šla dát do hlavičky lekce.
   * Diagram ani kresba uprostřed textu se nepřesouvá; bez kresby je `kresba` prázdná a `telo` beze změny.
   */
  function oddelKresbu(html, id) {
    const text = String(html == null ? '' : html);
    const zacatek = `<figure class="grafika" data-grafika="${id}-kresba">`;
    const od = text.length - text.trimStart().length;
    const konec = text.indexOf('</figure>', od);
    if (!text.startsWith(zacatek, od) || konec < 0) return { kresba: '', telo: text };
    const za = konec + '</figure>'.length;
    return { kresba: text.slice(od, za), telo: text.slice(za) };
  }

  /** Index možnosti kvízu, na kterou šipka posune fokus (dokola). Jiná klávesa vrací null. */
  function moznostPoSipce(klavesa, index, pocet) {
    const krok = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[klavesa];
    return krok ? (index + krok + pocet) % pocet : null;
  }

  globalThis.Lhub = { trasaModulu, aktualniPolozka, stavyObsahu, ukazatOknoPodpory, delka, zCelku, postupModulu, textModulu, postupKurzu, oddelKresbu, ulozSebehodnoceni, neoznacovanePojmy, bezDiakritiky, anglickyNavic, napovedaSlovnicku, trasaLekce, kdePokracovat, stavKurzu, mistoVKurzu, adresaRozcestniku, poradiMoznosti, moznostPoSipce, jeTrasa, najdiTrasuDoplnku, najdiLokalniTrasu, trasyKurzu, stavDat, slugZCesty, klicPostupu, prazdnyPostup, nactiPostup, presmerovaniStareAdresy, prevedStaryPostup, postupKarty };
})();
