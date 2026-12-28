/* Logika widgetů kurzu AI od základů. Čisté funkce bez DOM, testované v test/ai-logika.test.mjs.
   Objekt globalThis.AiLogika se dá rozšiřovat: každá část si přidá funkce přes Object.assign. */
(function () {
  const KLIC_DOTAZU = 'dotaz:ai-od-zakladu';
  const MAX_DOTAZ = 10000;

  /* Skutečný tokenizér: byte-level BPE stejně jako knihovna tiktoken od OpenAI (MIT, viz
     engine/public/bpe/ZDROJ.txt). Dvě kódování: r50k_base (GPT-3, 2020) a o200k_base (GPT-4o,
     2024). Postup: text se regulárním výrazem rozdělí na kousky, každý kousek se převede na bajty
     UTF-8 a v něm se opakovaně slučuje sousední dvojice s nejnižším pořadím (rank) ve slovníku.
     Výsledek je byte-identický s tiktoken encode_ordinary, ověřuje test/ai-logika.test.mjs. */
  const KODOVANI = {
    r50k_base: { model: 'GPT-3', rok: 2020 },
    o200k_base: { model: 'GPT-4o', rok: 2024 },
  };
  /* Bílé znaky podle Unicode White_Space, jako \s v knihovně regex (Rust), kterou používá tiktoken.
     JavaScriptové \s se liší: navíc bere U+FEFF a chybí mu U+0085. */
  const BILE = '\\t\\n\\v\\f\\r \\u0085\\u00a0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000';
  const S = `[${BILE}]`;
  const NE_S = `[^${BILE}]`;
  /* Regulární výrazy přepsané z tiktoken_ext/openai_public.py. Přivlastňovací kvantifikátory (++)
     jsou tu hladové: u těchto vzorů dávají stejný výsledek. (?i:'s|...) je rozepsané do tříd,
     včetně U+017F, které se při Unicode porovnávání bez ohledu na velikost shoduje s s. */
  const KONTRAKCE = "(?:'[sS\\u017f]|'[tT]|'[rR][eE]|'[vV][eE]|'[mM]|'[lL][lL]|'[dD])?";
  const VELKA = '[\\p{Lu}\\p{Lt}\\p{Lm}\\p{Lo}\\p{M}]';
  const MALA = '[\\p{Ll}\\p{Lm}\\p{Lo}\\p{M}]';
  const VZORY = {
    r50k_base: [
      "'(?:[sdmt]|ll|ve|re)",
      ' ?\\p{L}+',
      ' ?\\p{N}+',
      ` ?[^${BILE}\\p{L}\\p{N}]+`,
      `${S}+$`,
      `${S}+(?!${NE_S})`,
      S,
    ],
    o200k_base: [
      `[^\\r\\n\\p{L}\\p{N}]?${VELKA}*${MALA}+${KONTRAKCE}`,
      `[^\\r\\n\\p{L}\\p{N}]?${VELKA}+${MALA}*${KONTRAKCE}`,
      '\\p{N}{1,3}',
      ` ?[^${BILE}\\p{L}\\p{N}]+[\\r\\n/]*`,
      `${S}*[\\r\\n]+`,
      `${S}+(?!${NE_S})`,
      `${S}+`,
    ],
  };

  const nactena = new Map(); // název -> Promise kódování
  const hotova = new Map(); // název -> kódování (po načtení)
  const UTF8 = new TextEncoder();
  const DEKODER = new TextDecoder('utf-8');
  const DEKODER_PRISNY = new TextDecoder('utf-8', { fatal: true });

  function overNazev(nazev) {
    if (!Object.prototype.hasOwnProperty.call(KODOVANI, nazev)) throw new Error(`Neznámé kódování: ${nazev}`);
  }

  const klic = (b, od, do_) => {
    let s = '';
    for (let k = od; k < do_; k++) s += String.fromCharCode(b[k]);
    return s;
  };

  async function rozbal(data) {
    const b = data instanceof Uint8Array ? data : new Uint8Array(data);
    if (b.length < 2 || b[0] !== 0x1f || b[1] !== 0x8b) throw new Error('Data tokenizéru nejsou gzip');
    const proud = new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(proud).arrayBuffer());
  }

  /* Formát souboru bpe/<název>.bin: gzip, uvnitř tokeny v pořadí ranku, každý jako 1 bajt délky
     a pak jeho bajty. Rank tokenu je jeho pořadí v souboru a zároveň jeho ID. */
  function sestav(nazev, raw) {
    const ranky = new Map();
    const zacatky = [];
    let i = 0;
    while (i < raw.length) {
      const d = raw[i];
      if (d === 0 || i + 1 + d > raw.length) throw new Error('Poškozená data tokenizéru');
      zacatky.push(i + 1);
      ranky.set(klic(raw, i + 1, i + 1 + d), zacatky.length - 1);
      i += 1 + d;
    }
    const delky = zacatky.map((z) => raw[z - 1]);
    return {
      nazev,
      ...KODOVANI[nazev],
      velikost: zacatky.length,
      ranky,
      bajtyTokenu: (id) => raw.subarray(zacatky[id], zacatky[id] + delky[id]),
      vzor: new RegExp(VZORY[nazev].join('|'), 'gu'),
    };
  }

  /**
   * Načte kódování (asynchronně, jednou). V prohlížeči stáhne /bpe/<název>.bin; v testech se
   * dají předat bajty souboru. Vrací Promise s kódováním; další volání vrátí tutéž Promise.
   */
  function nactiKodovani(nazev, data) {
    overNazev(nazev);
    if (nactena.has(nazev)) return nactena.get(nazev);
    const p = (async () => {
      let bajty = data;
      if (bajty == null) {
        const odpoved = await fetch(`/bpe/${nazev}.bin`);
        if (!odpoved.ok) throw new Error(`Data tokenizéru ${nazev} se nepodařilo stáhnout (${odpoved.status})`);
        bajty = await odpoved.arrayBuffer();
      }
      const kod = sestav(nazev, await rozbal(bajty));
      hotova.set(nazev, kod);
      return kod;
    })();
    p.catch(() => nactena.delete(nazev)); // po chybě jde načítání zkusit znovu
    nactena.set(nazev, p);
    return p;
  }

  /** Je kódování načtené, takže tokenizuj s ním poběží hned? */
  function kodovaniNactene(nazev) {
    return hotova.has(nazev);
  }

  /* Min-halda dvojic [rank, pozice, razitko]; při shodě ranku vyhrává pozice víc vlevo. */
  function mensi(a, b) {
    return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  }
  function vloz(h, x) {
    h.push(x);
    let i = h.length - 1;
    while (i > 0) {
      const r = (i - 1) >> 1;
      if (!mensi(h[i], h[r])) break;
      [h[i], h[r]] = [h[r], h[i]];
      i = r;
    }
  }
  function vyjmi(h) {
    const vrch = h[0];
    const posl = h.pop();
    if (h.length) {
      h[0] = posl;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const p = l + 1;
        let m = i;
        if (l < h.length && mensi(h[l], h[m])) m = l;
        if (p < h.length && mensi(h[p], h[m])) m = p;
        if (m === i) break;
        [h[i], h[m]] = [h[m], h[i]];
        i = m;
      }
    }
    return vrch;
  }

  /* BPE nad bajty jednoho kousku textu (tiktoken _byte_pair_merge): opakovaně sloučí sousední
     části, jejichž spojení má ve slovníku nejnižší rank, dokud nějaké takové spojení existuje. */
  function bpe(ranky, b) {
    const n = b.length;
    const cely = ranky.get(klic(b, 0, n));
    if (cely !== undefined) return [cely];
    const dalsi = new Int32Array(n);
    const predchozi = new Int32Array(n);
    const razitko = new Int32Array(n);
    const zije = new Uint8Array(n).fill(1);
    for (let i = 0; i < n; i++) { dalsi[i] = i + 1; predchozi[i] = i - 1; }
    const konec = (i) => (dalsi[i] < n ? dalsi[i] : n);
    const rankDvojice = (i) => {
      if (dalsi[i] >= n) return undefined;
      return ranky.get(klic(b, i, konec(dalsi[i])));
    };
    const halda = [];
    for (let i = 0; i + 1 < n; i++) {
      const r = rankDvojice(i);
      if (r !== undefined) vloz(halda, [r, i, 0]);
    }
    while (halda.length) {
      const [, i, raz] = vyjmi(halda);
      if (!zije[i] || razitko[i] !== raz) continue;
      const j = dalsi[i];
      zije[j] = 0;
      dalsi[i] = dalsi[j];
      if (dalsi[j] < n) predchozi[dalsi[j]] = i;
      razitko[i]++;
      const r = rankDvojice(i);
      if (r !== undefined) vloz(halda, [r, i, razitko[i]]);
      const p = predchozi[i];
      if (p >= 0) {
        razitko[p]++;
        const rp = rankDvojice(p);
        if (rp !== undefined) vloz(halda, [rp, p, razitko[p]]);
      }
    }
    const ids = [];
    for (let i = 0; i < n; i = dalsi[i]) ids.push(ranky.get(klic(b, i, konec(i))));
    return ids;
  }

  /**
   * Rozdělí text na tokeny daného kódování (výchozí o200k_base, GPT-4o). Kódování musí být
   * načtené (nactiKodovani), jinak vyhodí chybu. Vrací pole { id, text, cast }: id je číslo tokenu
   * (stejné jako v tiktoken), text jeho podoba a cast = true, když token obsahuje jen část
   * vícebajtového znaku (text pak ukazuje náhradní znak U+FFFD). Spojení bajtů všech tokenů dá
   * přesně bajty UTF-8 původního textu.
   */
  function tokenizuj(text, nazev = 'o200k_base') {
    overNazev(nazev);
    const kod = hotova.get(nazev);
    if (!kod) throw new Error(`Kódování ${nazev} není načtené, zavolej nejdřív nactiKodovani`);
    if (typeof text !== 'string' || text === '') return [];
    const vysledek = [];
    kod.vzor.lastIndex = 0;
    for (const m of text.matchAll(kod.vzor)) {
      for (const id of bpe(kod.ranky, UTF8.encode(m[0]))) {
        const bajty = kod.bajtyTokenu(id);
        let t;
        let cast = false;
        try {
          t = DEKODER_PRISNY.decode(bajty);
        } catch {
          t = DEKODER.decode(bajty);
          cast = true;
        }
        vysledek.push({ id, text: t, cast });
      }
    }
    return vysledek;
  }

  /** Bajty tokenu podle ID (pro kontrolu a testy). */
  function bajtyTokenu(id, nazev = 'o200k_base') {
    const kod = hotova.get(nazev);
    if (!kod) throw new Error(`Kódování ${nazev} není načtené`);
    return kod.bajtyTokenu(id);
  }

  /* Data widgetů dalsi-token a teplota: skutečné pravděpodobnosti dalšího tokenu z modelu Qwen3-4B,
     spuštěného lokálně. Blok mezi značkami přepisuje scripts/dalsi-token-reference.py, ručně ho neupravuj.
     Kandidát s cast = true je kousek vícebajtového znaku (zobrazí se jako U+FFFD); jeho zbytek pak
     obsahuje celý text včetně dokončeného znaku. */
  /* GENEROVANO dalsi-token-reference.py ZACATEK */
  // Model Qwen/Qwen3-4B-Instruct-2507, revize cdbee75f17c01a7cc42f958dc650907174af0554, dtype bfloat16, greedy, plny softmax.
  // torch 2.6.0+cu124, transformers 5.15.0.
  // Zadani: chat sablona, system SYSTEM, uzivatel PEVNA_OTAZKA + letak z m03-l07, prefill zacatek.
  const DATA_DALSI_TOKEN = {
    model: "Qwen/Qwen3-4B-Instruct-2507",
    revize: "cdbee75f17c01a7cc42f958dc650907174af0554",
    dtype: "bfloat16",
    system: "Odpovídej česky, stručně a souvislým textem bez nadpisů, odrážek a formátování.",
    zacatek: "Tady je návrh plánu na sobotu: Vyrazte z domu",
    konec: "0, aby byli na nádraží včas.",
    veta: "Tady je návrh plánu na sobotu: Vyrazte z domu v 8:00, aby byli na nádraží včas.",
    kroky: [
      { ostatni: 0.096253081, kandidati: [
        {"token": " v", "p": 0.5301425, "logit": 21.25, "cast": false},
        {"token": " do", "p": 0.19502853, "logit": 20.25, "cast": false, "zbytek": " 9:00, aby byli na nádraží včas."},
        {"token": " kole", "p": 0.11829078, "logit": 19.75, "cast": false, "zbytek": "m 8:00, aby byli na nádraží už v 8:30."},
        {"token": " na", "p": 0.033890876, "logit": 18.5, "cast": false, "zbytek": " výlet vlakem do areálu Den řemesel."},
        {"token": " ve", "p": 0.026394241, "logit": 18.25, "cast": false, "zbytek": "čer před osmi, aby jste byli doma včas."},
      ] },
      { ostatni: 0.0048088231, kandidati: [
        {"token": " ", "p": 0.86997219, "logit": 23.25, "cast": false},
        {"token": "č", "p": 0.11773793, "logit": 21.25, "cast": false, "zbytek": "as, aby byli na místě v 10:00."},
        {"token": "ž", "p": 0.0035553775, "logit": 17.75, "cast": false, "zbytek": "dy v 8:00, aby byli na nádraží včas."},
        {"token": "ý", "p": 0.0024435728, "logit": 17.375, "cast": false, "zbytek": "hodně až do 8:30, aby byli na nádraží včas"},
        {"token": " č", "p": 0.0014821018, "logit": 16.875, "cast": false, "zbytek": "ase 8:00, aby byli na nádraží už v 8:30."},
      ] },
      { ostatni: 3.1386949e-06, kandidati: [
        {"token": "8", "p": 0.62222499, "logit": 39.75, "cast": false},
        {"token": "7", "p": 0.37739853, "logit": 39.25, "cast": false, "zbytek": ":30, aby byli na nádraží v 8:00."},
        {"token": "6", "p": 0.00020873323, "logit": 31.75, "cast": false, "zbytek": "."},
        {"token": "9", "p": 0.0001625616, "logit": 31.5, "cast": false, "zbytek": ":00, aby byli na nádraží včas."},
        {"token": "1", "p": 2.0463486e-06, "logit": 27.125, "cast": false, "zbytek": "0:00, aby byli na místě včas."},
      ] },
      { ostatni: 1.231942e-07, kandidati: [
        {"token": ":", "p": 0.9993629, "logit": 34.25, "cast": false},
        {"token": ".", "p": 0.00062632741, "logit": 26.875, "cast": false, "zbytek": "00, aby byli na nádraží včas."},
        {"token": " hod", "p": 1.012364e-05, "logit": 22.75, "cast": false, "zbytek": "in, aby byli na nádraží včas."},
        {"token": ",", "p": 4.4480169e-07, "logit": 19.625, "cast": false, "zbytek": "00 hodin, aby byli na nádraží včas."},
        {"token": "h", "p": 7.7294943e-08, "logit": 17.875, "cast": false, "zbytek": "30, aby byli na nádraží včas."},
      ] },
      { ostatni: 5.5911611e-08, kandidati: [
        {"token": "0", "p": 0.81742937, "logit": 41.5, "cast": false},
        {"token": "3", "p": 0.18239315, "logit": 40.0, "cast": false, "zbytek": "0, aby byli na nádraží včas."},
        {"token": "1", "p": 0.00012953094, "logit": 32.75, "cast": false, "zbytek": "5, aby byli na nádraží v 8:45."},
        {"token": "4", "p": 4.765177e-05, "logit": 31.75, "cast": false, "zbytek": "5, aby byli na nádraží v 9:00."},
        {"token": "2", "p": 2.5005354e-07, "logit": 26.5, "cast": false, "zbytek": "0, aby byli na nádraží včas."},
      ] },
    ],
  };
  const DATA_TEPLOTA = { krok: 2, hodnoty: [
    {"t": 0, "p": [1, 0, 0, 0, 0], "ostatni": 0},
    {"t": 0.1, "p": [0.99330715, 0.0066928509, 1.7927718e-35, 1.4715967e-36, 1.4702975e-55], "ostatni": 4.3115408e-56},
    {"t": 0.2, "p": [0.92414182, 0.07585818, 3.9260818e-18, 1.1248413e-18, 3.5554899e-28], "ostatni": 2.194969e-28},
    {"t": 0.3, "p": [0.8411309, 0.1588691, 2.2063652e-12, 9.5888237e-13, 4.4494275e-19], "ostatni": 3.7736478e-19},
    {"t": 0.4, "p": [0.77729986, 0.22270014, 1.6021344e-09, 8.5756076e-10, 1.5246459e-14], "ostatni": 1.5524262e-14},
    {"t": 0.5, "p": [0.73105848, 0.26894139, 8.2269794e-08, 4.9899152e-08, 7.9070858e-12], "ostatni": 9.0728316e-12},
    {"t": 0.6, "p": [0.69705798, 0.30294015, 1.1289529e-06, 7.442516e-07, 5.0697808e-10], "ostatni": 6.3343433e-10},
    {"t": 0.7, "p": [0.6713391, 0.32864846, 7.3042636e-06, 5.1105926e-06, 9.8657647e-09], "ostatni": 1.3157526e-08},
    {"t": 0.8, "p": [0.65132137, 0.34862721, 2.9569944e-05, 2.1633834e-05, 9.1219048e-08], "ostatni": 1.2830105e-07},
    {"t": 0.9, "p": [0.6353249, 0.36451984, 8.7619442e-05, 6.6368672e-05, 5.138181e-07], "ostatni": 7.5649063e-07},
    {"t": 1.0, "p": [0.62222499, 0.37739853, 0.00020873323, 0.0001625616, 2.0463486e-06], "ostatni": 3.1386949e-06},
    {"t": 1.1, "p": [0.61124299, 0.38797818, 0.00042433472, 0.00033806894, 6.3342861e-06], "ostatni": 1.0090168e-05},
    {"t": 1.2, "p": [0.60182302, 0.39674619, 0.00076590032, 0.00062186231, 1.6230389e-05], "ostatni": 2.6799104e-05},
    {"t": 1.3, "p": [0.59355799, 0.40404229, 0.001261484, 0.0010407911, 3.5958005e-05], "ostatni": 6.1486638e-05},
    {"t": 1.4, "p": [0.58614376, 0.41010869, 0.0019333986, 0.0016172189, 7.1055639e-05], "ostatni": 0.00012587047},
    {"t": 1.5, "p": [0.57934946, 0.41512203, 0.0027970702, 0.0023676688, 0.00012812348], "ostatni": 0.00023564606},
    {"t": 1.6, "p": [0.57299713, 0.41921366, 0.0038608243, 0.003302338, 0.00021443593], "ostatni": 0.00041161667},
    {"t": 1.7, "p": [0.56694627, 0.42248202, 0.0051262899, 0.0044252349, 0.00033749451], "ostatni": 0.00068268618},
    {"t": 1.8, "p": [0.56108026, 0.42499873, 0.0065891181, 0.0057346724, 0.00050458199], "ostatni": 0.0010926405},
    {"t": 1.9, "p": [0.55529194, 0.42680878, 0.0082397308, 0.0072238549, 0.00072235191], "ostatni": 0.0017133407},
    {"t": 2.0, "p": [0.54946628, 0.42792477, 0.010063826, 0.0088812952, 0.00099645371], "ostatni": 0.0026673808},
  ] };
  /* GENEROVANO dalsi-token-reference.py KONEC */

  /** Přečte uložený dotaz z hubu (jen čtení). Při jakékoli chybě nebo prázdné hodnotě vrátí ''. */
  function nactiDotaz(uloziste) {
    try {
      if (!uloziste || typeof uloziste.getItem !== 'function') return '';
      const hodnota = uloziste.getItem(KLIC_DOTAZU);
      if (typeof hodnota !== 'string') return '';
      // limit v code points, aby se nerozdělil surrogate pair
      return Array.from(hodnota.trim()).slice(0, MAX_DOTAZ).join('');
    } catch {
      return '';
    }
  }

  /**
   * Softmax s teplotou nad logity. Odečítá maximum (nepřeteče), teplota 0 je argmax
   * (při shodě dostane 1 první z nejvyšších). Pořadí výstupu je stejné jako vstupu.
   */
  function rozdeleni(kandidati, teplota) {
    const k = Array.isArray(kandidati) ? kandidati : [];
    if (!k.length) return [];
    let nej = 0;
    for (let i = 1; i < k.length; i++) if (k[i].logit > k[nej].logit) nej = i;
    const t = Number(teplota);
    if (!(t > 0)) return k.map((x, i) => ({ token: x.token, p: i === nej ? 1 : 0 }));
    const max = k[nej].logit;
    const e = k.map((x) => Math.exp((x.logit - max) / t));
    const soucet = e.reduce((a, b) => a + b, 0);
    return k.map((x, i) => ({ token: x.token, p: e[i] / soucet }));
  }

  /** Vybere token podle kumulativního součtu; nahoda je v intervalu [0, 1). */
  function vyber(rozd, nahoda) {
    let kum = 0;
    for (const x of rozd) {
      kum += x.p;
      if (nahoda < kum) return x.token;
    }
    // chyba zaokrouhlení: poslední kandidát s nenulovou pravděpodobností
    for (let i = rozd.length - 1; i >= 0; i--) if (rozd[i].p > 0) return rozd[i].token;
    return rozd.length ? rozd[rozd.length - 1].token : '';
  }

  /** Pevná otázka z příběhu (manuál 3.2), použije se, když čtenář nic neuložil. */
  const PEVNA_OTAZKA = 'Pomoz mi naplánovat sobotní výlet vlakem pro čtyři lidi. V příloze je program Dne řemesel. Chceme stihnout ukázku kovářství a být zpátky doma do osmi večer. Navrhni časový plán a spočítej, kolik nás to bude stát.';

  /** Uloží dotaz (ořízne mezery); prázdný text klíč smaže. Vrací false, když úložiště selže. */
  function ulozDotaz(uloziste, text) {
    try {
      if (!uloziste) return false;
      const t = Array.from(String(text == null ? '' : text).trim()).slice(0, MAX_DOTAZ).join('');
      if (t === '') uloziste.removeItem(KLIC_DOTAZU);
      else uloziste.setItem(KLIC_DOTAZU, t);
      return true;
    } catch {
      return false;
    }
  }

  /** Uložený dotaz, nebo pevná otázka; vlastni říká, který z nich to je. */
  function dotazNeboPevna(uloziste) {
    const t = nactiDotaz(uloziste);
    return t ? { text: t, vlastni: true } : { text: PEVNA_OTAZKA, vlastni: false };
  }

  /**
   * Kolik procent okna o dané velikosti (v tokenech) text zabere; omezeno na 0 až 100, nikdy NaN.
   * Tokeny počítá přesně tokenizérem GPT-4o (o200k_base); asynchronní, protože kódování se
   * napoprvé načítá. Vrací Promise s { tokeny, procenta }.
   */
  async function podilOkna(text, velikostOkna) {
    await nactiKodovani('o200k_base');
    const tokeny = tokenizuj(String(text == null ? '' : text), 'o200k_base').length;
    if (!(velikostOkna > 0) || !Number.isFinite(velikostOkna)) return { tokeny, procenta: 0 };
    return { tokeny, procenta: Math.min(100, (tokeny / velikostOkna) * 100) };
  }

  /* Data widgetu klasifikator: vymyšlené příklady výletů v ploše 0 až 1. Osa x je příznivost počasí,
     osa y pohodlí cesty; třída 'a' = výlet se vydařil, 'b' = nevydařil. Základní pravidlo je
     x + y > 1 pro 'a'; v trénovacích datech je pár výletů proti pravidlu (šum), testovací jsou čistá. */
  const DATA_KLASIFIKATOR = {
    trenovaci: [
      { x: 0.52, y: 0.86, trida: 'b' },
      { x: 0.4, y: 0.84, trida: 'a' },
      { x: 0.57, y: 0.44, trida: 'a' },
      { x: 0.72, y: 0.1, trida: 'b' },
      { x: 0.9, y: 0.75, trida: 'b' },
      { x: 0.83, y: 0.39, trida: 'a' },
      { x: 0.63, y: 0.52, trida: 'a' },
      { x: 0.6, y: 0.63, trida: 'a' },
      { x: 0.12, y: 0.47, trida: 'a' },
      { x: 0.54, y: 0.54, trida: 'a' },
      { x: 0.78, y: 0.66, trida: 'b' },
      { x: 0.35, y: 0.88, trida: 'a' },
      { x: 0.18, y: 0.55, trida: 'b' },
      { x: 0.89, y: 0.65, trida: 'a' },
      { x: 0.89, y: 0.24, trida: 'a' },
      { x: 0.64, y: 0.88, trida: 'a' },
      { x: 0.44, y: 0.47, trida: 'b' },
      { x: 0.66, y: 0.92, trida: 'a' },
      { x: 0.33, y: 0.52, trida: 'b' },
      { x: 0.44, y: 0.11, trida: 'b' },
      { x: 0.88, y: 0.07, trida: 'b' },
      { x: 0.33, y: 0.34, trida: 'b' },
      { x: 0.37, y: 0.51, trida: 'b' },
      { x: 0.49, y: 0.02, trida: 'b' },
      { x: 0.93, y: 0.42, trida: 'a' },
      { x: 0.3, y: 0.27, trida: 'b' },
      { x: 0.92, y: 0.17, trida: 'a' },
      { x: 0.91, y: 0.4, trida: 'a' },
      { x: 0.85, y: 0.85, trida: 'a' },
      { x: 0.28, y: 0.03, trida: 'b' },
      { x: 0.06, y: 0.93, trida: 'b' },
      { x: 0.83, y: 0.48, trida: 'a' }
    ],
    testovaci: [
      { x: 0.73, y: 0.43, trida: 'a' },
      { x: 0.68, y: 0.12, trida: 'b' },
      { x: 0.96, y: 0.5, trida: 'a' },
      { x: 0.02, y: 0.94, trida: 'b' },
      { x: 0.93, y: 0.65, trida: 'a' },
      { x: 0.08, y: 0.43, trida: 'b' },
      { x: 0.44, y: 0.02, trida: 'b' },
      { x: 0.72, y: 0.66, trida: 'a' },
      { x: 0.25, y: 0.48, trida: 'b' },
      { x: 0.76, y: 0.08, trida: 'b' },
      { x: 0.12, y: 0.47, trida: 'b' },
      { x: 0.38, y: 0.32, trida: 'b' },
      { x: 0.48, y: 0.74, trida: 'a' },
      { x: 0.31, y: 0.22, trida: 'b' },
      { x: 0.03, y: 0.5, trida: 'b' },
      { x: 0.61, y: 0.77, trida: 'a' },
      { x: 0.71, y: 0.73, trida: 'a' },
      { x: 0.29, y: 0.6, trida: 'b' },
      { x: 0.92, y: 0.43, trida: 'a' },
      { x: 0.06, y: 0.31, trida: 'b' }
    ],
  };

  /**
   * k nejbližších sousedů (euklidovská vzdálenost). Vyhrává třída s nejvíc hlasy; při shodě
   * rozhodne třída nejbližšího z hlasujících bodů. Bez trénovacích bodů vrací null.
   */
  function klasifikuj(body, bod, k) {
    if (!Array.isArray(body) || !body.length || !bod) return null;
    const kk = Math.max(1, Math.min(body.length, Math.floor(Number(k)) || 1));
    const serazene = body
      .map((b, i) => ({ trida: b.trida, d: (b.x - bod.x) ** 2 + (b.y - bod.y) ** 2, i }))
      .sort((p, q) => p.d - q.d || p.i - q.i)
      .slice(0, kk);
    const hlasy = new Map();
    for (const s of serazene) hlasy.set(s.trida, (hlasy.get(s.trida) || 0) + 1);
    const nejvic = Math.max(...hlasy.values());
    return serazene.find((s) => hlasy.get(s.trida) === nejvic).trida;
  }

  /** Podíl špatně zařazených testovacích bodů (0 až 1). Prázdné testovací body dají 0, prázdná trénovací null. */
  function chybovost(trenovaci, testovaci, k) {
    if (!Array.isArray(trenovaci) || !trenovaci.length) return null;
    if (!Array.isArray(testovaci) || !testovaci.length) return 0;
    const spatne = testovaci.filter((b) => klasifikuj(trenovaci, b, k) !== b.trida).length;
    return spatne / testovaci.length;
  }

  /* Kontrola zadání (m05-l01): jednoduchá pravidla, žádný model. Hledá jen přítomnost náznaku,
     ne jeho kvalitu; u netypické formulace se splete. Text se normalizuje (malá písmena, bez
     diakritiky), takže sedí skloňované i nediakritické tvary. */
  const bezDiakritiky = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const CISLOVKA = '(?:\\d+|jeden|jedna|jednoho|dva|dve|dvou|tri|trech|ctyri|ctyr|ctyrech|pet|peti|sest|sesti|sedm|sedmi|osm|osmi|devet|deseti|deset)';
  const PRAVIDLA_ZADANI = {
    cas: new RegExp([
      '\\b(?:pondel|uter|stred(?:a|u|y|e|ou)\\b|ctvrt|patek|patk|sobot|nedel)',
      '\\b(?:led(?:en|n)|unor|brez(?:en|n)|dub(?:en|n)|kvet(?:en|n)|cerv(?:en|n)|srp(?:en|n)|zari|rij(?:en|n)|listopad|prosin)',
      '\\b(?:dnes(?:ni|ek|ka)?\\b|zitra|pozitri|vikend|dopoledne|odpoledne|vecer|rano|hodin|hod\\.|jaro\\b|jare\\b|leto\\b|lete\\b)',
      '\\b\\d{1,2}\\.\\s?\\d{1,2}\\.?',
      '\\b\\d{1,2}[:.]\\d{2}\\b',
    ].join('|')),
    osoby: new RegExp(`\\b${CISLOVKA}\\s+(?:lid|osob|dospel|det|dit|kamarad|pratel|clen|ucastnik|stud)|\\bpro\\s+(?:nas\\s+)?${CISLOVKA}\\b|\\b(?:rodin|sami|samotn|skupin)`),
    rozpocet: /\d\s*(?:kc|czk|eur|euro|usd|korun|tis)|[€$]|rozpocet|levn|nejvyse|maximaln|cenov|\bdrah(?:y|e|o|ou|ych|ym)\b|\bdrazs/,
    format: /tabulk|tabulc|\bbod(?:ech|y|u)\b|odrazk|\bseznam(?:u|em|y|ech)?\b(?!\s+se\b)|strucn|odstavc|\bvet(?:y|a|ach)?\b|nadpis|\bjson\b|\bcsv\b|krok za krokem|\bkratce\b/,
  };
  // místo: předložka + slovo s velkým počátečním písmenem (Lisabon, Brna); počítá se na původním textu
  const MISTO = /(?:^|[\s(,;])(?:[Dd]o|[Vv]e?|[Nn]a|[Zz]e?|[Uu]|[Kk]e?|[Oo]d|[Pp]řes|[Kk]olem)\s+\p{Lu}\p{Ll}+/u;

  /** Vrací vždy pět položek (misto, cas, osoby, rozpocet, format) s příznakem nalezeno. Nestringový vstup = prázdný text. */
  function kontrolaZadani(text) {
    const t = typeof text === 'string' ? text : '';
    const n = bezDiakritiky(t);
    return [
      { polozka: 'misto', nalezeno: MISTO.test(t) },
      { polozka: 'cas', nalezeno: PRAVIDLA_ZADANI.cas.test(n) },
      { polozka: 'osoby', nalezeno: PRAVIDLA_ZADANI.osoby.test(n) },
      { polozka: 'rozpocet', nalezeno: PRAVIDLA_ZADANI.rozpocet.test(n) },
      { polozka: 'format', nalezeno: PRAVIDLA_ZADANI.format.test(n) },
    ];
  }

  /* Kontrola údajů (m07-l03): jen pravidla, žádný model. Najde e-mail, telefon, číslo karty
     (Luhnova kontrola) a rodné číslo (měsíc, den, dělitelnost 11). Jména, adresy ani zdravotní
     údaje nenajde. Při překryvu vyhrává e-mail, pak karta, rodné číslo, telefon. */
  const luhn = (cislice) => {
    let soucet = 0;
    for (let i = 0; i < cislice.length; i++) {
      let c = Number(cislice[cislice.length - 1 - i]);
      if (i % 2 === 1) { c *= 2; if (c > 9) c -= 9; }
      soucet += c;
    }
    return soucet % 10 === 0;
  };
  const platneRodneCislo = (m) => {
    const mesic = Number(m[2]);
    const den = Number(m[3]);
    const mesicOk = (mesic >= 1 && mesic <= 12) || (mesic >= 21 && mesic <= 32) || (mesic >= 51 && mesic <= 62) || (mesic >= 71 && mesic <= 82);
    if (!(mesicOk && den >= 1 && den <= 31)) return false;
    if (Number(m[1] + m[2] + m[3] + m[4]) % 11 === 0) return true;
    /* Výjimka z let 1954-1985: když zbytek prvních 9 číslic po dělení 11 je 10, je kontrolní číslice 0. */
    const rok = Number(m[1]);
    const prvniDevet = Number(m[1] + m[2] + m[3] + m[4].slice(0, 3));
    return rok >= 54 && rok <= 85 && prvniDevet % 11 === 10 && m[4][3] === '0';
  };
  const DRUHY_UDAJU = [
    { druh: 'email', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, ok: () => true },
    { druh: 'karta', re: /(?<!\d)\d{4}(?: ?\d{4}){3}(?!\d)/g, ok: (m) => luhn(m[0].replace(/ /g, '')) },
    { druh: 'rodne-cislo', re: /(?<!\d)(\d{2})(\d{2})(\d{2})\/?(\d{4})(?!\d)/g, ok: platneRodneCislo },
    { druh: 'telefon', re: /(?<![\d+])(?:\+420 ?)?[1-9]\d{2} ?\d{3} ?\d{3}(?!\d)/g, ok: () => true },
  ];

  /** Vrací nálezy v pořadí výskytu: {druh, nalez}. Nestringový vstup = prázdný text. */
  function kontrolaUdaju(text) {
    const t = typeof text === 'string' ? text : '';
    const nalezy = [];
    for (const { druh, re, ok } of DRUHY_UDAJU) {
      for (const m of t.matchAll(re)) {
        const od = m.index;
        const do_ = od + m[0].length;
        if (!ok(m)) continue;
        if (nalezy.some((n) => od < n.do_ && do_ > n.od)) continue;
        nalezy.push({ druh, nalez: m[0], od, do_ });
      }
    }
    return nalezy.sort((a, b) => a.od - b.od).map(({ druh, nalez }) => ({ druh, nalez }));
  }

  /** Ohlédnutí (m11-l01): složí výsledky tří dřívějších kontrol nad jedním textem. Nic nečte ani nezapisuje.
      Asynchronní, protože počet tokenů počítá přesný tokenizér GPT-4o a ten si napoprvé načítá slovník. */
  async function ohlednuti(text, velikostOkna) {
    const { tokeny, procenta } = await podilOkna(text, velikostOkna);
    return { tokeny, procenta, zadani: kontrolaZadani(text), udaje: kontrolaUdaju(text) };
  }

  globalThis.AiLogika = Object.assign(globalThis.AiLogika || {}, { tokenizuj, nactiKodovani, kodovaniNactene, bajtyTokenu, KODOVANI, nactiDotaz, ulozDotaz, dotazNeboPevna, podilOkna, PEVNA_OTAZKA, rozdeleni, vyber, DATA_DALSI_TOKEN, DATA_TEPLOTA, klasifikuj, chybovost, DATA_KLASIFIKATOR, kontrolaZadani, kontrolaUdaju, ohlednuti });
})();
