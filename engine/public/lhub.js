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
   * Kde má čtenář pokračovat: v rozečteném kurzu s naposledy dokončenou lekcí. Nabídne nejbližší nehotovou
   * lekci za ní; když tam žádná není, první přeskočenou. Bez rozečteného kurzu null.
   * @param {{slug: string|null, lekceIds: string[], postup?: object}[]} kurzy
   * @returns {{slug: string, lekce: string}|null}
   */
  function kdePokracovat(kurzy) {
    let posledni = null;
    for (const k of kurzy) {
      const p = postupKarty(k.postup, k.lekceIds);
      if (!k.slug || p.hotovo === 0 || p.hotovo === p.celkem) continue;
      const hotova = (id) => Boolean(k.postup.lekce[id] && k.postup.lekce[id].hotovo);
      k.lekceIds.forEach((id, i) => {
        if (!hotova(id)) return;
        const datum = Date.parse(k.postup.lekce[id].datum) || 0;
        const novejsi = !posledni || datum > posledni.datum || (datum === posledni.datum && posledni.kurz === k);
        if (novejsi) posledni = { datum, kurz: k, dalsi: [...k.lekceIds.slice(i), ...k.lekceIds].find((x) => !hotova(x)) };
      });
    }
    return posledni && { slug: posledni.kurz.slug, lekce: posledni.dalsi };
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
   * (slovníček, tahák, doplněk) její název, na přehledu a neznámé adrese null.
   * @param {string} hash adresa bez „#“
   * @param {{id: string, modulCislo: number, modulNazev: string}[]} poradi
   * @param {{trasa: string, nazev: string}[]} stranky
   * @returns {{cislo?: number, nazev: string}|null}
   */
  function mistoVKurzu(hash, poradi, stranky) {
    const trasa = trasaLekce(hash);
    const lekce = trasa && poradi.find((l) => l.id === trasa.id);
    if (lekce) return { cislo: lekce.modulCislo, nazev: lekce.modulNazev };
    const stranka = stranky.find((s) => hash === '/' + s.trasa);
    return stranka ? { nazev: stranka.nazev } : null;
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

  globalThis.Lhub = { ulozSebehodnoceni, neoznacovanePojmy, bezDiakritiky, anglickyNavic, napovedaSlovnicku, trasaLekce, kdePokracovat, stavKurzu, mistoVKurzu, adresaRozcestniku, poradiMoznosti, jeTrasa, najdiTrasuDoplnku, najdiLokalniTrasu, trasyKurzu, stavDat, slugZCesty, klicPostupu, prazdnyPostup, nactiPostup, presmerovaniStareAdresy, prevedStaryPostup, postupKarty };
})();
