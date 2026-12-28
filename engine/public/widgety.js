/* ============================================
   Interaktivní widgety v lekcích
   - v lekci se vloží zápisem {{widget nazev}} na samostatném řádku,
   - server z něj udělá <div class="widget" data-widget="nazev">,
   - tady se podle názvu najde funkce, která do prvku widget vykreslí.
   Nový widget = nová položka v REGISTR (funkce dostane prvek a pomocné funkce).
   Widgety nesmí nic ukládat na server; jsou to jen vizualizace a hračky na pochopení.
   ============================================ */
(function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ik = (n) => `<svg class="i" aria-hidden="true"><use href="/ikony.svg#${n}"/></svg>`;

  /** nazev → function (el, { esc, ik }) */
  const REGISTR = {};

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------
  // hierarchie-pameti (m02-l04): latence paměti a úložišť v lidském čase
  // Řádové hodnoty pro běžný hardware kolem roku 2025 (zdroje v lekci m02-l04).
  // ---------------------------------------------------------------
  const TAKT = 1 / 3e9; // jeden takt procesoru na 3 GHz ≈ 0,33 ns
  const UROVNE = [
    { nazev: 'Jeden takt procesoru (3 GHz)', s: TAKT, pozn: 'Za tuhle dobu jádro zvládne jednu až několik jednoduchých instrukcí. Registry jsou k dispozici prakticky okamžitě.' },
    { nazev: 'Cache L1', s: 1e-9, pozn: 'Nejmenší a nejrychlejší cache, přímo v jádře. Pár taktů.' },
    { nazev: 'Cache L2', s: 4e-9, pozn: 'Větší, o něco dál. Pořád v řádu jednotek nanosekund.' },
    { nazev: 'Cache L3', s: 15e-9, pozn: 'Sdílená všemi jádry. Desítky taktů.' },
    { nazev: 'Operační paměť (RAM)', s: 90e-9, pozn: 'Mimo procesor, na paměťové sběrnici. Stovky taktů čekání – proto existují cache.' },
    { nazev: 'SSD (NVMe), náhodné čtení', s: 60e-6, pozn: 'Desítky mikrosekund. Skok o tři řády oproti RAM.' },
    { nazev: 'Server v Česku (ping)', s: 5e-3, pozn: 'Cesta paketu tam a zpět po síti v rámci jedné země. Jednotky milisekund.' },
    { nazev: 'HDD, náhodné čtení', s: 8e-3, pozn: 'Hlava se musí přesunout a počkat, až se pod ni otočí správné místo na plotně.' },
    { nazev: 'Server v Kalifornii (ping z Prahy)', s: 150e-3, pozn: 'Přes oceán a zpět. Tady už brzdí rychlost světla ve vlákně.' },
  ];

  /** Sekundy → „0,33 ns“, „60 µs“, „150 ms“. */
  function skutecnyCas(s) {
    const f = (x) => x.toLocaleString('cs-CZ', { maximumFractionDigits: x < 10 ? 2 : 0 });
    if (s < 1e-6) return `${f(s * 1e9)} ns`;
    if (s < 1e-3) return `${f(s * 1e6)} µs`;
    if (s < 1) return `${f(s * 1e3)} ms`;
    return `${f(s)} s`;
  }

  /** Sekundy → lidsky čitelná doba („4 minuty“, „2 dny“, „14 let“). */
  function lidskyCas(s) {
    const tvar = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
    const kolo = (x) => (x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
    const cislo = (x) => kolo(x).toLocaleString('cs-CZ');
    // [délka v s, 1, 2–4, 5+, desetinné číslo („2,5 dne“)]
    const jednotky = [
      [365.25 * 86400, 'rok', 'roky', 'let', 'roku'],
      [30.44 * 86400, 'měsíc', 'měsíce', 'měsíců', 'měsíce'],
      [86400, 'den', 'dny', 'dní', 'dne'],
      [3600, 'hodina', 'hodiny', 'hodin', 'hodiny'],
      [60, 'minuta', 'minuty', 'minut', 'minuty'],
      [1, 'sekunda', 'sekundy', 'sekund', 'sekundy'],
    ];
    for (const [delka, a, b, c, d] of jednotky) {
      if (s >= delka * 0.95 || delka === 1) {
        const n = kolo(s / delka);
        return `${cislo(s / delka)} ${Number.isInteger(n) ? tvar(n, a, b, c) : d}`;
      }
    }
    return `${cislo(s)} s`;
  }

  REGISTR['hierarchie-pameti'] = (el, { esc, ik }) => {
    const min = Math.log10(UROVNE[0].s);
    const max = Math.log10(UROVNE[UROVNE.length - 1].s);
    const sirka = (s) => 4 + ((Math.log10(s) - min) / (max - min)) * 96;
    let lidsky = true;
    let krok = UROVNE.length; // kolik řádků je odkrytých (při procházení krok za krokem)

    el.classList.add('w-hierarchie');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Kdyby jeden takt procesoru trval 1 sekundu</b>
          <span class="w-podtitul">Jak dlouho by procesor čekal na data z jednotlivých míst. Řádové hodnoty, běžný hardware kolem roku 2025. Pruhy jsou v logaritmickém měřítku: stejně dlouhý úsek pruhu znamená vždy stejný násobek, ne stejný přírůstek.</span></div>
        <div class="w-prepinac" role="group" aria-label="Zobrazení času">
          <button type="button" class="btn btn-maly" data-rezim="lidsky" aria-pressed="true">Lidský čas</button>
          <button type="button" class="btn btn-maly" data-rezim="skutecny" aria-pressed="false">Skutečný čas</button>
        </div>
      </div>
      <ol class="w-radky"></ol>
      <div class="w-pata">
        <button type="button" class="btn btn-maly" data-akce="kroky">${ik('arrow-right')}Projít krok za krokem</button>
        <span class="w-pozn" aria-live="polite"></span>
      </div>`;

    const seznam = el.querySelector('.w-radky');
    const pozn = el.querySelector('.w-pozn');
    const btnKroky = el.querySelector('[data-akce="kroky"]');

    function vykresli() {
      seznam.innerHTML = UROVNE.map((u, i) => {
        const skryty = i >= krok;
        const hodnota = lidsky ? lidskyCas(u.s / TAKT) : skutecnyCas(u.s);
        return `<li class="w-radek${skryty ? ' skryty' : ''}"${skryty ? ' aria-hidden="true"' : ''}>
          <span class="w-nazev">${esc(u.nazev)}</span>
          <span class="w-hodnota">${skryty ? '' : esc(hodnota)}</span>
          <span class="w-bar" aria-hidden="true"><span style="width:${skryty ? 0 : sirka(u.s).toFixed(1)}%"></span></span>
        </li>`;
      }).join('');
      if (!reduceMotion) {
        // pruhy narostou z nuly (jen u nově odkrytých / překreslených řádků)
        seznam.querySelectorAll('.w-bar > span').forEach((b) => {
          const cil = b.style.width;
          b.style.width = '0';
          requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = cil; }));
        });
      }
    }

    el.querySelectorAll('[data-rezim]').forEach((b) => b.addEventListener('click', () => {
      lidsky = b.dataset.rezim === 'lidsky';
      el.querySelectorAll('[data-rezim]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      vykresli();
    }));

    btnKroky.addEventListener('click', () => {
      if (krok >= UROVNE.length) {
        krok = 1;
      } else {
        krok += 1;
      }
      const u = UROVNE[krok - 1];
      pozn.textContent = `${krok}/${UROVNE.length}: ${u.pozn}`;
      btnKroky.innerHTML = krok >= UROVNE.length ? `${ik('rotate-ccw')}Znovu od začátku` : `${ik('arrow-right')}Další úroveň`;
      vykresli();
    });

    vykresli();
  };

  // ---------------------------------------------------------------
  // Společné pomocné funkce
  // ---------------------------------------------------------------
  /** Český tvar podle počtu: tvar(1, 'pojem', 'pojmy', 'pojmů'). */
  const tvar = (n, a, b, c) => (n === 1 ? a : n >= 2 && n <= 4 ? b : c);
  const plynule = () => (reduceMotion ? 'auto' : 'smooth');

  /** JSON z API vlastní učebnice (jiné sítě widgety nepoužívají). */
  async function nactiJson(url) {
    // Statická verze (engine/sestavit-web.mjs): odpovědi API leží předgenerované v /data/*.json
    const kurzova = url.startsWith('/api/') && url !== '/api/kurzy' && url !== '/api/verze';
    const adresa = kurzova ? '/api/' + window.KURZ_SLUG + '/' + url.slice('/api/'.length) : url;
    const res = await fetch(window.KURZ_STATICKY ? '/data/' + adresa.slice('/api/'.length) + '.json' : adresa);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res.json();
  }

  /** Existující lekce z /api/osnova: id → { nazev, modul }. */
  async function nactiLekce() {
    const data = await nactiJson('/api/osnova');
    const mapa = new Map();
    for (const m of data.moduly || []) {
      for (const l of m.lekce || []) if (l.typ !== 'chyba') mapa.set(l.id, { nazev: l.nazev, modul: m.cislo });
    }
    return mapa;
  }

  /** „m09-l04“ → 9 */
  const modulZLekce = (id) => Number((String(id).match(/^m(\d+)/) || [])[1]);

  // ---------------------------------------------------------------
  // prevodnik-bitu (m01-l01): osm přepínačů → desítkově, hex, dvojkově, ASCII
  // Názvy řídicích znaků 0–31 a 127 podle standardu ASCII (ANSI X3.4, RFC 20).
  // ---------------------------------------------------------------
  const RIDICI = [
    ['NUL', 'prázdný znak'], ['SOH', 'začátek hlavičky'], ['STX', 'začátek textu'], ['ETX', 'konec textu'],
    ['EOT', 'konec přenosu'], ['ENQ', 'dotaz'], ['ACK', 'potvrzení'], ['BEL', 'zvonek'],
    ['BS', 'krok zpět'], ['HT', 'tabulátor'], ['LF', 'nový řádek'], ['VT', 'svislý tabulátor'],
    ['FF', 'nová stránka'], ['CR', 'návrat vozíku'], ['SO', 'přepnutí ven'], ['SI', 'přepnutí zpět'],
    ['DLE', 'únik z přenosu dat'], ['DC1', 'řízení zařízení 1, XON'], ['DC2', 'řízení zařízení 2'], ['DC3', 'řízení zařízení 3, XOFF'],
    ['DC4', 'řízení zařízení 4'], ['NAK', 'zamítnutí'], ['SYN', 'synchronizace'], ['ETB', 'konec bloku přenosu'],
    ['CAN', 'zrušení'], ['EM', 'konec média'], ['SUB', 'náhrada'], ['ESC', 'escape'],
    ['FS', 'oddělovač souborů'], ['GS', 'oddělovač skupin'], ['RS', 'oddělovač záznamů'], ['US', 'oddělovač jednotek'],
  ];
  const DEL = ['DEL', 'smazání'];

  /** Co znamená bajt 128–255 ve starším jednobajtovém kódování (dekóduje prohlížeč sám, bez sítě). */
  function znakVKodovani(n, kodovani) {
    try {
      const z = new TextDecoder(kodovani).decode(new Uint8Array([n]));
      const c = z.codePointAt(0);
      if (c === 0xFFFD || (c >= 0x80 && c < 0xA0)) return 'nepoužitý nebo řídicí kód';
      if (c === 0xA0) return 'nezlomitelná mezera';
      if (c === 0xAD) return 'měkké dělení slova';
      return `„${z}“`;
    } catch {
      return null;
    }
  }

  REGISTR['prevodnik-bitu'] = (el, { esc, ik }) => {
    const VAHY = [128, 64, 32, 16, 8, 4, 2, 1];
    let hodnota = 77; // 0100 1101 = „M“

    el.classList.add('w-bity');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Osm bitů = jeden bajt</b>
          <span class="w-podtitul">Zapínej a vypínej bity kliknutím (nebo klávesou Mezerník, mezi bity se pohybuješ šipkami). Číslo nad bitem je jeho váha; hodnota bajtu je součet vah zapnutých bitů. Nejvyšší bit je vlevo.</span></div>
      </div>
      <div class="w-pb-bity" role="group" aria-label="Osm bitů, nejvyšší vlevo">
        ${[0, 1].map((pul) => `<div class="w-pb-pul">
          <div class="w-pb-ctverice">${VAHY.slice(pul * 4, pul * 4 + 4).map((v) => `
            <div class="w-pb-bit"><span class="w-pb-vaha" aria-hidden="true">${v}</span>
              <button type="button" class="w-pb-btn" data-vaha="${v}" aria-pressed="false" aria-label="Bit s váhou ${v}">0</button></div>`).join('')}
          </div>
          <div class="w-pb-hexcifra" aria-hidden="true"></div>
        </div>`).join('')}
      </div>
      <p class="w-pb-soucet" aria-hidden="true"></p>
      <dl class="w-pb-vystup">
        <div><dt>Desítkově</dt><dd data-v="dec"></dd></div>
        <div><dt>Šestnáctkově</dt><dd data-v="hex"></dd></div>
        <div><dt>Dvojkově</dt><dd data-v="bin"></dd></div>
        <div><dt>Znak ASCII</dt><dd data-v="znak"></dd></div>
      </dl>
      <p class="w-pb-pozn" data-v="pozn"></p>
      <span class="w-sr" aria-live="polite" data-v="oznameni"></span>
      <div class="w-pata">
        <button type="button" class="btn btn-maly" data-akce="nula">${ik('rotate-ccw')}Vynulovat</button>
        <button type="button" class="btn btn-maly" data-akce="plus">+1</button>
        <label class="w-pb-pole"><span>Číslo</span><input type="text" inputmode="numeric" autocomplete="off" spellcheck="false" data-pole="cislo" placeholder="0–255"></label>
        <label class="w-pb-pole"><span>Znak</span><input type="text" autocomplete="off" spellcheck="false" data-pole="znak" placeholder="A"></label>
        <span class="w-pozn" aria-live="polite" data-v="hlaska"></span>
      </div>`;

    const $v = (n) => el.querySelector(`[data-v="${n}"]`);
    const btns = [...el.querySelectorAll('.w-pb-btn')];
    const hexCifry = [...el.querySelectorAll('.w-pb-hexcifra')];
    const soucet = el.querySelector('.w-pb-soucet');
    const poleCislo = el.querySelector('[data-pole="cislo"]');
    const poleZnak = el.querySelector('[data-pole="znak"]');
    const hlaska = (t) => { $v('hlaska').textContent = t || ''; };

    function popisZnaku(n) {
      if (n < 32 || n === 127) {
        const [zkratka, nazev] = n === 127 ? DEL : RIDICI[n];
        return { html: `${esc(zkratka)}<small>${esc(nazev)} – řídicí znak, nemá obrázek</small>`, text: `řídicí znak ${zkratka} (${nazev})` };
      }
      if (n === 32) return { html: '␣<small>mezera</small>', text: 'mezera' };
      if (n < 127) {
        const z = String.fromCharCode(n);
        return { html: `„${esc(z)}“`, text: `znak ${z}` };
      }
      return { html: '–<small>mimo ASCII</small>', text: 'mimo ASCII' };
    }

    function vykresli(zdroj) {
      btns.forEach((b) => {
        const on = (hodnota & Number(b.dataset.vaha)) !== 0;
        b.setAttribute('aria-pressed', String(on));
        b.textContent = on ? '1' : '0';
      });
      const hex = hodnota.toString(16).toUpperCase().padStart(2, '0');
      const bin = hodnota.toString(2).padStart(8, '0');
      hexCifry.forEach((h, i) => { h.innerHTML = `${bin.slice(i * 4, i * 4 + 4)} = <b>${hex[i]}</b>`; });
      const zapnute = VAHY.filter((v) => hodnota & v);
      soucet.textContent = zapnute.length === 0 ? 'Žádný bit není zapnutý: 0'
        : zapnute.length === 1 ? `Zapnutý jen bit s váhou ${hodnota}`
          : `${zapnute.join(' + ')} = ${hodnota}`;
      $v('dec').textContent = String(hodnota);
      $v('hex').textContent = `0x${hex}`;
      $v('bin').textContent = `${bin.slice(0, 4)} ${bin.slice(4)}`;
      const znak = popisZnaku(hodnota);
      $v('znak').innerHTML = znak.html;

      const pozn = $v('pozn');
      if (hodnota > 127) {
        const w1250 = znakVKodovani(hodnota, 'windows-1250');
        const iso2 = znakVKodovani(hodnota, 'iso-8859-2');
        const priklady = [w1250 && `ve Windows-1250 ${w1250}`, iso2 && `v ISO-8859-2 ${iso2}`].filter(Boolean).join(', ');
        pozn.innerHTML = `ASCII končí na 127. Co znamená bajt ${hodnota}, záleží na kódování${priklady ? `: ${esc(priklady)}` : ''}. V UTF-8 samotný bajt nad 127 znak netvoří, je jen kouskem vícebajtového znaku. Víc v lekci <a href="#/lekce/m01-l03">M1 · Jak z čísel vznikne text, obrázek a zvuk</a>.`;
      } else {
        pozn.textContent = '';
      }
      $v('oznameni').textContent = `${hodnota}, šestnáctkově ${hex}, ${znak.text}`;

      if (zdroj !== 'cislo') poleCislo.value = String(hodnota);
      if (zdroj !== 'znak') poleZnak.value = hodnota >= 32 && hodnota < 127 ? String.fromCharCode(hodnota) : '';
    }

    btns.forEach((b, i) => {
      b.addEventListener('click', () => {
        hodnota ^= Number(b.dataset.vaha);
        hlaska('');
        vykresli();
      });
      b.addEventListener('keydown', (e) => {
        const cil = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: btns.length - 1 }[e.key];
        if (cil === undefined) return;
        e.preventDefault();
        btns[Math.max(0, Math.min(btns.length - 1, cil))].focus();
      });
    });

    el.querySelector('[data-akce="nula"]').addEventListener('click', () => { hodnota = 0; hlaska(''); vykresli(); });
    el.querySelector('[data-akce="plus"]').addEventListener('click', () => {
      if (hodnota === 255) {
        hodnota = 0;
        hlaska('Přetečení: 255 + 1 = 256 se do osmi bitů nevejde (potřebuje devátý bit), bajt začne znovu od 0.');
      } else {
        hodnota += 1;
        hlaska('');
      }
      vykresli();
    });

    poleCislo.addEventListener('input', () => {
      const t = poleCislo.value.trim();
      if (!t) { hlaska(''); return; }
      let n = NaN;
      if (/^0x[0-9a-f]{1,2}$/i.test(t)) n = parseInt(t.slice(2), 16);
      else if (/^0b[01]{1,8}$/i.test(t)) n = parseInt(t.slice(2), 2);
      else if (/^\d{1,3}$/.test(t)) n = Number(t);
      if (Number.isNaN(n) || n > 255) {
        hlaska('Zadej celé číslo 0–255 (šestnáctkově 0x00–0xFF, dvojkově 0b…).');
        return;
      }
      hodnota = n;
      hlaska('');
      vykresli('cislo');
    });
    poleCislo.addEventListener('blur', () => { poleCislo.value = String(hodnota); });

    poleZnak.addEventListener('input', () => {
      const znaky = [...poleZnak.value];
      if (!znaky.length) { hlaska(''); return; }
      const z = znaky[znaky.length - 1]; // psaní přepisuje: platí poslední napsaný znak
      poleZnak.value = z;
      const cp = z.codePointAt(0);
      if (cp > 127) {
        const bajty = new TextEncoder().encode(z).length;
        hlaska(`„${z}“ v ASCII není. V Unicode má číslo ${cp} (U+${cp.toString(16).toUpperCase().padStart(4, '0')}), v UTF-8 zabere ${bajty} ${tvar(bajty, 'bajt', 'bajty', 'bajtů')} – do jednoho bajtu se nevejde.`);
        return;
      }
      hodnota = cp;
      hlaska('');
      vykresli('znak');
    });
    poleZnak.addEventListener('blur', () => { poleZnak.value = hodnota >= 32 && hodnota < 127 ? String.fromCharCode(hodnota) : ''; });

    vykresli();
  };

  // ---------------------------------------------------------------
  // cesta-pozadavku (m05-l04): co se stane po zadání https://obchod.example
  //
  // Časy jsou řádové a jsou to předpoklady modelu, ne měření (čísla a zdroje viz .prace/widgety.md):
  // - RTT (cesta tam a zpět) k serveru v ČR ≈ 10 ms: domácí Wi-Fi + optika/kabel, rok 2025
  //   (hierarchie-pameti uvádí čistý ping ≈ 5 ms; Wi-Fi a domácí router přidají pár ms).
  // - DNS: resolver poskytovatele s odpovědí v cache ≈ 1 RTT (10–20 ms); bez ní rekurze přes
  //   kořenový, TLD a autoritativní server (RFC 1034/1035) až přes 100 ms. Model: 30 ms.
  //   Rozsah „typicky 20–120 ms“ je sladěný s lekcí m05-l04 (web.dev, Establish network
  //   connections early).
  //   Opakovaná návštěva: odpověď v cache OS/prohlížeče, dokud neuplyne TTL → ≈ 0 ms.
  // - TCP: trojité podání ruky, data jdou se třetí zprávou → 1 RTT (RFC 9293, kap. 3.5).
  // - TLS 1.3: plný handshake 1 RTT (RFC 8446, kap. 2), + ověření certifikátu → model 15 ms.
  //   Obnovení relace (PSK, RFC 8446 kap. 2.2) je pořád 1 RTT, ale bez certifikátu → 10 ms.
  //   (0-RTT data z RFC 8446 kap. 2.3 tady pro jednoduchost nepočítáme.)
  // - HTTP požadavek: půl RTT jedním směrem → 5 ms.
  // - Server: backend + databáze, model 80 ms (reálně jednotky ms až sekundy).
  // - Odpověď: půl RTT + přenos ~50 kB HTML; počáteční okno TCP je 10 segmentů ≈ 14 kB
  //   (RFC 6928), takže 50 kB potřebuje ~2–3 RTT → model 25 ms.
  // - Další zdroje: desítky souborů, styly a skripty po otevřeném spojení HTTP/2 (RFC 9113,
  //   multiplexing), obrázky z CDN s vlastním DNS+TCP+TLS → model 150 ms; z cache prohlížeče
  //   (Cache-Control: max-age, RFC 9111) → 10 ms.
  // - Vykreslení: začne, když dorazí styly (40 ms po začátku stahování zdrojů), model 60 ms.
  // Celkem: první návštěva ≈ 320 ms (obsah vidět ≈ 270 ms), opakovaná ≈ 190 ms.
  // ---------------------------------------------------------------
  const CP_AKTERI = [
    { id: 'p', nazev: 'Prohlížeč', ikona: 'globe' },
    { id: 'dns', nazev: 'DNS', cely: 'DNS resolver', ikona: 'network' },
    { id: 's', nazev: 'Server', cely: 'Server e-shopu', ikona: 'server' },
    { id: 'db', nazev: 'Databáze', ikona: 'database' },
    { id: 'cdn', nazev: 'CDN', cely: 'CDN (server blízko tebe)', ikona: 'cloud' },
  ];
  const CP_LEKCE = {
    'm02-l04': 'M2 · Hierarchie paměti a cache',
    'm04-l04': 'M4 · TCP a UDP',
    'm04-l05': 'M4 · DNS: telefonní seznam internetu',
    'm05-l01': 'M5 · HTTP: jazyk webu',
    'm05-l02': 'M5 · HTTPS a certifikáty',
    'm05-l03': 'M5 · Co dělá prohlížeč',
    'm06-l03': 'M6 · Backend zblízka a technologické stacky',
  };
  // Každý krok: základ = první návštěva; `opak` přepisuje pole pro opakovanou návštěvu.
  // `soubezne`: krok začíná tolik ms po začátku předchozího kroku (překryv ve vodopádu).
  const CP_KROKY = [
    {
      id: 'cache', nazev: 'Cache prohlížeče', lekce: 'm02-l04',
      kdo: 'Prohlížeč sám se sebou: hledá v paměti a na disku', akteri: ['p'], trasa: [],
      zpravy: ['Mám https://obchod.example z minula?', 'Nemám nic, musím na síť.'],
      ms: 1, cas: 'pod 1 ms', rozsah: 'jen hledání v paměti',
      popis: 'Prohlížeč se nejdřív podívá do vlastní cache (mezipaměti). Při první návštěvě v ní nic nemá, takže musí stránku stáhnout ze sítě.',
      opak: {
        zpravy: ['Styly, skripty, písma, obrázky: mám, ještě platí.', 'Stránka (HTML): server chce, abych se zeptal znovu.'],
        popis: 'Z minula zůstaly v cache styly, skripty, písma i obrázky. Samotné HTML si e-shop obvykle nechává pokaždé ověřit u serveru (hlavička Cache-Control: no-cache), protože se mění ceny a obsah košíku. Cesta tedy pokračuje, ale zbytek stránky už se stahovat nebude.',
      },
    },
    {
      id: 'dns', nazev: 'Překlad jména (DNS)', lekce: 'm04-l05',
      kdo: 'Prohlížeč → DNS resolver (u poskytovatele internetu, nebo veřejný, třeba 1.1.1.1)', akteri: ['p', 'dns'],
      trasa: [['p', 'dns'], ['dns', 'p']],
      zpravy: ['Dotaz: jakou IP adresu má obchod.example? (záznam A a AAAA)', 'Odpověď: 203.0.113.10, platí 1 hodinu (TTL 3600 s)'],
      ms: 30, rozsah: 'typicky 20–120 ms',
      popis: 'Síť potřebuje IP adresu, ne jméno. Když resolver odpověď zná z cache, stačí jedna cesta tam a zpět k němu (kolem 10–20 ms). Když ne, musí se postupně zeptat kořenového serveru, serveru domény .example a autoritativního serveru e-shopu – pak to trvá i přes 100 ms.',
      opak: {
        kdo: 'Prohlížeč a operační systém, bez sítě', akteri: ['p'], trasa: [],
        zpravy: ['obchod.example = 203.0.113.10 (z cache, TTL ještě neuplynulo)'],
        ms: 0, cas: 'skoro 0 ms', rozsah: 'odpověď z cache',
        popis: 'Operační systém i prohlížeč si odpověď pamatují po dobu TTL. Dokud neuplyne, na DNS server se vůbec nejde.',
      },
    },
    {
      id: 'tcp', nazev: 'Navázání spojení (TCP)', lekce: 'm04-l04',
      kdo: 'Prohlížeč a server e-shopu (IP 203.0.113.10, port 443)', akteri: ['p', 's'],
      trasa: [['p', 's'], ['s', 'p'], ['p', 's']],
      zpravy: ['SYN → (chci se spojit)', '← SYN-ACK (dobře, já taky)', 'ACK → (potvrzuji)'],
      ms: 10, rozsah: '1 cesta tam a zpět (RTT)',
      popis: 'Trojité podání ruky (handshake). Prohlížeč smí posílat data hned se třetí zprávou, takže to stojí jednu cestu tam a zpět (RTT). K serveru v Česku je to kolem 10 ms, k serveru v Kalifornii přes 150 ms.',
      opak: {
        popis: 'Spojení se navazuje znovu a trvá stejně dlouho. Při návratu do pár sekund by prohlížeč mohl použít spojení, které ještě drží otevřené, a tenhle krok i TLS by odpadly úplně.',
      },
    },
    {
      id: 'tls', nazev: 'Šifrované spojení (TLS 1.3)', lekce: 'm05-l02',
      kdo: 'Prohlížeč a server e-shopu (uvnitř TCP spojení)', akteri: ['p', 's'],
      trasa: [['p', 's'], ['s', 'p'], ['p', 's']],
      zpravy: ['ClientHello → (umím tyto šifry, tady je můj díl klíče)', '← ServerHello, certifikát, Finished', 'Finished → (klíč máme, dál už jen šifrovaně)'],
      ms: 15, rozsah: '1 RTT + ověření certifikátu',
      popis: 'Prohlížeč a server se dohodnou na společném klíči a server se prokáže certifikátem pro obchod.example, který prohlížeč ověří. TLS 1.3 na to potřebuje jednu cestu tam a zpět, starší TLS 1.2 dvě.',
      opak: {
        zpravy: ['ClientHello + lístek z minula →', '← ServerHello, Finished (bez certifikátu)', 'Finished →'],
        ms: 10, rozsah: '1 RTT',
        popis: 'Obnovení relace (session resumption): prohlížeč pošle lístek, který mu server minule dal, a certifikát se znovu neposílá ani neověřuje. Ušetří se data a počítání, cesta tam a zpět zůstává.',
      },
    },
    {
      id: 'pozadavek', nazev: 'HTTP požadavek', lekce: 'm05-l01',
      kdo: 'Prohlížeč → server e-shopu (šifrovaně)', akteri: ['p', 's'], trasa: [['p', 's']],
      zpravy: ['GET / HTTP/2', 'Host: obchod.example', 'Cookie: kosik=…', 'Accept-Encoding: gzip, br'],
      ms: 5, rozsah: 'půl RTT, jen jedním směrem',
      popis: 'Teprve teď prohlížeč řekne, co vlastně chce: metodu, cestu a hlavičky. Požadavek je malý (stovky bajtů). Cookie serveru připomene, čí je košík.',
    },
    {
      id: 'server', nazev: 'Zpracování na serveru', lekce: 'm06-l03',
      kdo: 'Server e-shopu ↔ databáze', akteri: ['s', 'db'], trasa: [['s', 'db'], ['db', 's']],
      zpravy: ['webový server → aplikace (backend)', 'backend → databáze: produkty, ceny, košík', 'databáze → backend: data', 'backend složí z dat a šablony HTML'],
      ms: 80, rozsah: 'jednotky ms až sekundy',
      popis: 'Webový server předá požadavek aplikaci. Ta zjistí, kdo jsi, načte z databáze produkty, ceny a obsah košíku a poskládá HTML. Tady se weby liší nejvíc: s cache v aplikaci to trvá pár milisekund, pomalý dotaz do databáze klidně sekundy.',
    },
    {
      id: 'odpoved', nazev: 'HTTP odpověď', lekce: 'm05-l01',
      kdo: 'Server e-shopu → prohlížeč', akteri: ['s', 'p'], trasa: [['s', 'p']],
      zpravy: ['HTTP/2 200 OK', 'Content-Type: text/html; charset=utf-8', 'Content-Encoding: br', 'Cache-Control: no-cache', '(tělo: HTML stránky, asi 50 kB komprimovaně)'],
      ms: 25, rozsah: 'půl RTT + přenos',
      popis: 'Odpověď letí zpátky a stahuje se. Na začátku spojení TCP posílá opatrně (asi 14 kB naráz) a zrychluje až po potvrzeních, takže i 50 kB HTML zabere dvě až tři cesty tam a zpět. Stavový kód 200 znamená „v pořádku“.',
    },
    {
      id: 'zdroje', nazev: 'Další zdroje (styly, skripty, písma, obrázky)', lekce: 'm05-l03',
      kdo: 'Prohlížeč ↔ server e-shopu (styly, skripty) a prohlížeč ↔ CDN (obrázky, písma)', akteri: ['p', 's', 'cdn'],
      trasa: [['p', 's'], ['s', 'p'], ['p', 'cdn'], ['cdn', 'p']],
      zpravy: ['GET /styly.css, GET /app.js → server e-shopu', 'GET /foto/boty-1.webp, … → cdn.obchod.example', '(desítky požadavků, mnohé souběžně)'],
      ms: 150, rozsah: 'typicky 100–500 ms',
      popis: 'Prohlížeč čte HTML a nachází odkazy na další soubory: styly, skripty, písma a obrázky produktů. Styly a skripty jdou už otevřeným spojením (HTTP/2 jich zvládne víc najednou). Obrázky leží na CDN, serveru blízko tebe, ke kterému prohlížeč potřebuje vlastní DNS, TCP i TLS.',
      opak: {
        kdo: 'Prohlížeč sám se sebou', akteri: ['p'], trasa: [],
        zpravy: ['styly.css, app.js, písma, obrázky: z cache, na síť se nejde'],
        ms: 10, rozsah: 'z cache prohlížeče',
        popis: 'Soubory s dlouhou platností (hlavička Cache-Control: max-age) má prohlížeč v cache a načte je z disku nebo paměti během pár milisekund. To je hlavní důvod, proč je druhá návštěva rychlejší.',
      },
    },
    {
      id: 'vykresleni', nazev: 'Vykreslení stránky', lekce: 'm05-l03',
      kdo: 'Prohlížeč (a grafický čip počítače)', akteri: ['p'], trasa: [],
      zpravy: ['HTML → DOM (strom prvků stránky)', 'CSS → styly jednotlivých prvků', 'rozvržení (layout): kde co bude a jak velké', 'vykreslení (paint): pixely na obrazovku'],
      ms: 60, soubezne: 40, rozsah: 'desítky ms',
      popis: 'Jakmile dorazí styly, prohlížeč z HTML postaví DOM, spočítá rozvržení a vykreslí první obsah. Obrázky se doplňují, jak přicházejí. Ve vodopádu proto vykreslení začíná ještě během stahování dalších zdrojů.',
      opak: { ms: 50, soubezne: 5 },
    },
  ];

  const cpKrok = (k, rezim) => (rezim === 'opak' && k.opak ? { ...k, ...k.opak } : k);

  /** Začátek a délka každého kroku (ms) pro daný režim + celkový čas a kdy je vidět obsah. */
  function cpOsa(rezim) {
    let konec = 0;
    let predchozi = null;
    const kroky = CP_KROKY.map((k0) => {
      const k = cpKrok(k0, rezim);
      const od = k.soubezne != null && predchozi ? predchozi.od + k.soubezne : konec;
      const r = { od, ms: k.ms };
      konec = Math.max(konec, od + k.ms);
      predchozi = r;
      return r;
    });
    const posledni = kroky[kroky.length - 1];
    return { kroky, celkem: konec, obsah: posledni.od + posledni.ms };
  }

  REGISTR['cesta-pozadavku'] = (el, { esc, ik }) => {
    let rezim = 'prvni';
    let krok = 0;
    let prehravani = null;
    let lekce = null; // Map existujících lekcí (po načtení osnovy)
    const osy = { prvni: cpOsa('prvni'), opak: cpOsa('opak') };
    const meritko = Math.max(osy.prvni.celkem, osy.opak.celkem);
    const n = CP_KROKY.length;
    const kolo10 = (ms) => Math.round(ms / 10) * 10;

    el.classList.add('w-cesta');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Co se stane po zadání https://obchod.example</b>
          <span class="w-podtitul">Krok za krokem od Enteru po hotovou stránku. Časy jsou řádové: běžné domácí připojení, server v Česku (cesta tam a zpět, RTT, asi 10 ms), rok 2025. Skutečné časy uvidíš v DevTools na kartě Network.</span></div>
        <div class="w-prepinac" role="group" aria-label="Která návštěva">
          <button type="button" class="btn btn-maly" data-rezim="prvni" aria-pressed="true">První návštěva</button>
          <button type="button" class="btn btn-maly" data-rezim="opak" aria-pressed="false">Opakovaná návštěva</button>
        </div>
      </div>
      <div class="w-cp-scena" aria-hidden="true">
        ${CP_AKTERI.map((a) => `<div class="w-cp-akter" data-akter="${a.id}" title="${esc(a.cely || a.nazev)}"><span class="w-cp-ikona">${ik(a.ikona)}</span><span>${esc(a.nazev)}</span></div>`).join('')}
        <span class="w-cp-paket"></span>
      </div>
      <div class="w-cp-krok" aria-live="polite"></div>
      <div class="w-pata w-cp-ovladani">
        <button type="button" class="btn btn-maly" data-akce="zpet">${ik('arrow-left')}Zpět</button>
        <button type="button" class="btn btn-maly btn-primary" data-akce="dalsi">Další${ik('arrow-right')}</button>
        <button type="button" class="btn btn-maly" data-akce="prehrat">${ik('play')}<span>Přehrát</span></button>
        <button type="button" class="btn btn-maly" data-akce="zacatek">${ik('rotate-ccw')}Od začátku</button>
        <span class="w-pozn">Ovládání i šipkami ← → (Home = začátek, End = konec).</span>
      </div>
      <ol class="w-cp-vodopad" aria-label="Vodopád: kroky a jejich časy"></ol>
      <p class="w-cp-celkem"></p>`;

    const karta = el.querySelector('.w-cp-krok');
    const vodopad = el.querySelector('.w-cp-vodopad');
    const celkem = el.querySelector('.w-cp-celkem');
    const scena = el.querySelector('.w-cp-scena');
    const paket = el.querySelector('.w-cp-paket');
    const btn = (a) => el.querySelector(`[data-akce="${a}"]`);

    const casText = (k) => (k.cas ? k.cas : `≈ ${k.ms} ms`);

    function odkazLekce(id) {
      const info = lekce && lekce.get(id);
      const nazev = info ? `M${info.modul} · ${info.nazev}` : CP_LEKCE[id] || id;
      if (lekce && !info) return `<span class="w-cp-pripravuje">${esc(nazev)} (lekce se připravuje)</span>`;
      return `<a href="#/lekce/${esc(id)}">${esc(nazev)}</a>`;
    }

    function animuj(k) {
      paket.getAnimations().forEach((a) => a.cancel());
      scena.querySelectorAll('.w-cp-akter').forEach((a) => {
        const aktivni = k.akteri.includes(a.dataset.akter);
        a.classList.toggle('aktivni', aktivni);
        a.classList.remove('pulz');
        if (aktivni && !k.trasa.length && !reduceMotion) {
          void a.offsetWidth; // restart animace pulzu
          a.classList.add('pulz');
        }
      });
      if (reduceMotion || !k.trasa.length || typeof paket.animate !== 'function') return;
      const box = scena.getBoundingClientRect();
      const stred = (id) => {
        const r = scena.querySelector(`[data-akter="${id}"] .w-cp-ikona`).getBoundingClientRect();
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
      };
      const body = [k.trasa[0][0], ...k.trasa.map((h) => h[1])].map(stred);
      const snimky = body.map(([x, y], i) => ({ transform: `translate(${x - 6}px, ${y - 6}px)`, opacity: 1, offset: (i / body.length) }));
      const [lx, ly] = body[body.length - 1];
      snimky.push({ transform: `translate(${lx - 6}px, ${ly - 6}px)`, opacity: 0, offset: 1 });
      paket.animate(snimky, { duration: 650 * k.trasa.length + 300, easing: 'ease-in-out', fill: 'forwards' });
    }

    function vykresliKartu() {
      const k = cpKrok(CP_KROKY[krok], rezim);
      karta.innerHTML = `
        <div class="w-cp-titul"><span class="w-cp-cislo">${krok + 1}/${n}</span><b>${esc(k.nazev)}</b>
          <span class="w-cp-cas">${ik('clock')}${esc(casText(k))} <small>(${esc(k.rozsah)})</small></span></div>
        <dl class="w-cp-fakta">
          <dt>Kdo s kým</dt><dd>${esc(k.kdo)}</dd>
          <dt>Co se posílá</dt><dd><ul class="w-cp-zpravy">${k.zpravy.map((z) => `<li>${esc(z)}</li>`).join('')}</ul></dd>
        </dl>
        <p>${esc(k.popis)}</p>
        <p class="w-cp-lekce">${ik('book-open')}Podrobně: ${odkazLekce(k.lekce)}</p>`;
    }

    function vykresliVodopad() {
      const osa = osy[rezim];
      vodopad.innerHTML = CP_KROKY.map((k0, i) => {
        const k = cpKrok(k0, rezim);
        const skryty = i > krok;
        const { od, ms } = osa.kroky[i];
        const left = (od / meritko) * 100;
        const width = Math.max((ms / meritko) * 100, 0.8);
        return `<li><button type="button" class="w-cp-radek${skryty ? ' skryty' : ''}" data-i="${i}"${i === krok ? ' aria-current="step"' : ''}>
          <span class="w-cp-radek-nazev">${i + 1}. ${esc(k.nazev)}</span>
          <span class="w-hodnota">${skryty ? '' : esc(casText(k))}</span>
          <span class="w-cp-draha" aria-hidden="true">${skryty ? '' : `<span style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%"></span>`}</span>
        </button></li>`;
      }).join('');
      const jina = rezim === 'prvni' ? 'opak' : 'prvni';
      celkem.textContent = krok === n - 1
        ? `Celkem asi ${kolo10(osy[rezim].celkem)} ms${kolo10(osy[rezim].obsah) < kolo10(osy[rezim].celkem) ? `, obsah je vidět asi po ${kolo10(osy[rezim].obsah)} ms` : ''}. ${jina === 'opak' ? 'Opakovaná' : 'První'} návštěva: asi ${kolo10(osy[jina].celkem)} ms.`
        : `Zatím uplynulo asi ${kolo10(osa.kroky[krok].od + osa.kroky[krok].ms)} ms.`;
    }

    function vykresli({ animace = true } = {}) {
      const fokus = document.activeElement;
      vykresliKartu();
      vykresliVodopad();
      btn('zpet').disabled = krok === 0;
      btn('dalsi').disabled = krok === n - 1;
      // tlačítko, které se právě zakázalo, by ztratilo fokus – předáme ho sousedovi
      if (fokus === btn('dalsi') && fokus.disabled) btn('zpet').focus();
      if (fokus === btn('zpet') && fokus.disabled) btn('dalsi').focus();
      if (fokus && fokus.classList && fokus.classList.contains('w-cp-radek')) {
        const novy = vodopad.querySelector(`[data-i="${fokus.dataset.i}"]`);
        if (novy) novy.focus();
      }
      if (animace) animuj(cpKrok(CP_KROKY[krok], rezim));
    }

    function zastav() {
      if (!prehravani) return;
      clearInterval(prehravani);
      prehravani = null;
      btn('prehrat').querySelector('span').textContent = 'Přehrát';
    }
    function jdi(i, { rucne = true } = {}) {
      if (rucne) zastav();
      krok = Math.max(0, Math.min(n - 1, i));
      vykresli();
    }

    btn('dalsi').addEventListener('click', () => jdi(krok + 1));
    btn('zpet').addEventListener('click', () => jdi(krok - 1));
    btn('zacatek').addEventListener('click', () => jdi(0));
    btn('prehrat').addEventListener('click', () => {
      if (prehravani) { zastav(); return; }
      if (krok === n - 1) jdi(0, { rucne: false });
      btn('prehrat').querySelector('span').textContent = 'Zastavit';
      prehravani = setInterval(() => {
        if (!el.isConnected || krok >= n - 1) { zastav(); return; }
        jdi(krok + 1, { rucne: false });
        if (krok >= n - 1) zastav();
      }, 2800);
    });
    vodopad.addEventListener('click', (e) => {
      const r = e.target.closest('.w-cp-radek');
      if (r) jdi(Number(r.dataset.i));
    });
    el.querySelectorAll('[data-rezim]').forEach((b) => b.addEventListener('click', () => {
      rezim = b.dataset.rezim;
      el.querySelectorAll('[data-rezim]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      vykresli();
    }));
    el.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, select, textarea, a')) return;
      const cil = { ArrowRight: krok + 1, ArrowLeft: krok - 1, Home: 0, End: n - 1 }[e.key];
      if (cil === undefined) return;
      e.preventDefault();
      jdi(cil);
    });

    vykresli({ animace: false });
    animuj(cpKrok(CP_KROKY[0], rezim));
    nactiLekce().then((m) => { lekce = m; vykresliKartu(); }).catch(() => {});
  };

  // ---------------------------------------------------------------
  // mapa-pojmu (m13-l02): pojmy kurzu podle vrstev, data za běhu z /api/slovnicek
  // Vrstvy odpovídají mapě z m00-l02; modul → vrstva je tady v kódu (slovníček zná jen
  // číslo modulu). Pojmy přibývají samy, jak vznikají lekce.
  // ---------------------------------------------------------------
  const MP_VRSTVY = [
    { id: 'zaklady', nazev: 'Velký obraz a historie', moduly: [0, 13], ikona: 'map' },
    { id: 'bity', nazev: 'Bity a logika', moduly: [1], ikona: 'circle-dot' },
    { id: 'hardware', nazev: 'Hardware', moduly: [2], ikona: 'cpu' },
    { id: 'os', nazev: 'Operační systém', moduly: [3], ikona: 'terminal' },
    { id: 'sit', nazev: 'Síť', moduly: [4], ikona: 'network' },
    { id: 'web', nazev: 'Web', moduly: [5], ikona: 'globe' },
    { id: 'aplikace', nazev: 'Aplikace: frontend a backend', moduly: [6], ikona: 'server' },
    { id: 'programovani', nazev: 'Programování', moduly: [7], ikona: 'keyboard' },
    { id: 'data', nazev: 'Data', moduly: [8], ikona: 'database' },
    { id: 'architektura', nazev: 'Architektura a cloud', moduly: [9], ikona: 'cloud' },
    { id: 'vyvoj', nazev: 'Vývoj a provoz', moduly: [10], ikona: 'git-branch' },
    { id: 'bezpecnost', nazev: 'Bezpečnost', moduly: [11], ikona: 'shield-check' },
    { id: 'ai', nazev: 'Umělá inteligence', moduly: [12], ikona: 'brain-circuit' },
  ];

  // Ručně udržované mosty napříč vrstvami. Krok se spáruje s pojmem ze slovníčku podle názvu
  // (bez závorky), zkratky v závorce nebo anglického názvu; když pojem ještě neexistuje,
  // ukáže se odkaz na lekci (nebo „připravuje se“). Přidávej podle OSNOVA-DETAILNI.md.
  const MP_MOSTY = [
    { nazev: 'Cache: jeden princip na čtyřech vrstvách', kroky: [
      { pojem: ['Cache'], text: 'Cache v procesoru', lekce: 'm02-l04' },
      { pojem: ['TTL', 'DNS resolver'], text: 'DNS cache s TTL', lekce: 'm04-l05' },
      { pojem: ['CDN'], text: 'CDN', lekce: 'm05-l04' },
      { pojem: [], text: 'Aplikační cache (Redis)', lekce: 'm09-l04' },
    ] },
    { nazev: 'Abstrakce: každá vrstva skrývá tu pod sebou', kroky: [
      { pojem: ['Abstrakce'], text: 'Abstrakce', lekce: 'm00-l02' },
      { pojem: ['Rozhraní', 'interface'], text: 'Rozhraní', lekce: 'm00-l02' },
      { pojem: ['Systémové volání'], text: 'Systémové volání', lekce: 'm03-l01' },
      { pojem: ['Protokol'], text: 'Protokol', lekce: 'm04-l01' },
      { pojem: ['API'], text: 'API', lekce: 'm09-l01' },
    ] },
    { nazev: 'Latence: čekání, které se sčítá', kroky: [
      { pojem: ['Latence'], text: 'Latence', lekce: 'm02-l04' },
      { pojem: ['Timeout'], text: 'Timeout', lekce: 'm04-l04' },
      { pojem: ['Vodopád požadavků', 'waterfall'], text: 'Vodopád požadavků', lekce: 'm05-l04' },
      { pojem: ['Monitoring'], text: 'Monitoring', lekce: 'm09-l04' },
    ] },
    { nazev: 'Šestnáctková soustava kolem nás', kroky: [
      { pojem: ['Šestnáctková soustava', 'hex'], text: 'Šestnáctková soustava', lekce: 'm01-l01' },
      { pojem: ['MAC adresa'], text: 'MAC adresa', lekce: 'm04-l02' },
      { pojem: ['IPv6'], text: 'IPv6', lekce: 'm04-l02' },
    ] },
    { nazev: 'Data na cestě mezi programy', kroky: [
      { pojem: ['Bajt'], text: 'Bajt', lekce: 'm01-l01' },
      { pojem: ['UTF-8'], text: 'UTF-8', lekce: 'm01-l03' },
      { pojem: ['JSON'], text: 'JSON', lekce: 'm08-l04' },
      { pojem: ['API'], text: 'API', lekce: 'm09-l01' },
    ] },
    { nazev: 'Od zdrojového kódu k běžícímu programu', kroky: [
      { pojem: ['Instrukční sada', 'ISA'], text: 'Instrukční sada', lekce: 'm02-l02' },
      { pojem: ['Strojový kód'], text: 'Strojový kód', lekce: 'm07-l01' },
      { pojem: ['Kompilátor'], text: 'Kompilátor', lekce: 'm07-l02' },
      { pojem: ['Kontejner'], text: 'Kontejner', lekce: 'm09-l05' },
      { pojem: ['Pipeline'], text: 'Pipeline', lekce: 'm10-l04' },
    ] },
    { nazev: 'Souběh: když se děje víc věcí naráz', kroky: [
      { pojem: ['Vlákno'], text: 'Vlákno', lekce: 'm03-l02' },
      { pojem: ['Race condition'], text: 'Race condition', lekce: 'm03-l02' },
      { pojem: ['Transakce'], text: 'Transakce', lekce: 'm08-l01' },
      { pojem: ['Idempotence'], text: 'Idempotence', lekce: 'm09-l03' },
    ] },
    { nazev: 'Jak si bezstavový web pamatuje uživatele', kroky: [
      { pojem: ['Bezstavový protokol'], text: 'Bezstavový protokol', lekce: 'm05-l01' },
      { pojem: ['Cookie'], text: 'Cookie', lekce: 'm05-l01' },
      { pojem: ['Session'], text: 'Session', lekce: 'm11-l03' },
      { pojem: ['Token'], text: 'Token', lekce: 'm11-l03' },
    ] },
    { nazev: 'Šifrování od zámku v prohlížeči po kryptografii', kroky: [
      { pojem: ['TLS'], text: 'TLS', lekce: 'm05-l02' },
      { pojem: ['Certifikát'], text: 'Certifikát', lekce: 'm05-l02' },
      { pojem: ['Asymetrická kryptografie'], text: 'Asymetrická kryptografie', lekce: 'm11-l02' },
      { pojem: ['Digitální podpis'], text: 'Digitální podpis', lekce: 'm11-l02' },
    ] },
    { nazev: 'Nedůvěřuj vstupu', kroky: [
      { pojem: ['Validace vstupu'], text: 'Validace vstupu', lekce: 'm06-l01' },
      { pojem: ['SQL injection'], text: 'SQL injection', lekce: 'm11-l04' },
      { pojem: ['XSS'], text: 'XSS', lekce: 'm11-l04' },
    ] },
    { nazev: 'Virtualizace: stroj, který jen předstírá, že existuje', kroky: [
      { pojem: ['Virtuální paměť'], text: 'Virtuální paměť', lekce: 'm03-l03' },
      { pojem: ['Virtuální stroj'], text: 'Virtuální stroj', lekce: 'm09-l05' },
      { pojem: ['Kontejner'], text: 'Kontejner', lekce: 'm09-l05' },
      { pojem: ['Cloud computing', 'cloud'], text: 'Cloud', lekce: 'm09-l06' },
    ] },
  ];

  /** Klíče, pod kterými lze pojem najít: název bez závorky, celý název, zkratka v závorce, anglicky. */
  function klicePojmu(p) {
    const n = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const klice = new Set([n(p.pojem), n(String(p.pojem).replace(/\s*\(.*?\)\s*/g, ' '))]);
    for (const m of String(p.pojem).matchAll(/\(([^)]+)\)/g)) klice.add(n(m[1]));
    for (const en of String(p.anglicky || '').split(/\s*[,/]\s*/)) if (en) klice.add(n(en));
    klice.delete('');
    return klice;
  }

  REGISTR['mapa-pojmu'] = (el, { esc, ik }) => {
    el.classList.add('w-mapa');
    el.innerHTML = '<p class="w-pozn">Načítám pojmy kurzu…</p>';
    Promise.all([nactiJson('/api/slovnicek'), nactiLekce().catch(() => null)])
      .then(([pojmy, lekce]) => postavMapu(el, pojmy, lekce, { esc, ik }))
      .catch((e) => {
        console.error(e);
        el.innerHTML = '<p class="widget-chyba">Pojmy se nepodařilo načíst. Zkus stránku obnovit.</p>';
      });
  };

  function postavMapu(el, surove, lekce, { esc, ik }) {
    const uid = `mp${Math.random().toString(36).slice(2, 8)}`;
    const pojmy = (Array.isArray(surove) ? surove : []).filter((p) => p && p.pojem).map((p, i) => ({ ...p, i, klice: klicePojmu(p) }));
    const vrstvy = MP_VRSTVY.map((v) => ({ ...v }));
    const vrstvaModulu = new Map();
    vrstvy.forEach((v) => v.moduly.forEach((m) => vrstvaModulu.set(m, v)));
    // modul, který mapa ještě nezná, nespadne – dostane vlastní vrstvu na konci
    for (const p of pojmy) {
      if (!vrstvaModulu.has(p.modul)) {
        const v = { id: `m${p.modul}`, nazev: `Modul ${p.modul}`, moduly: [p.modul], ikona: 'circle' };
        vrstvy.push(v);
        vrstvaModulu.set(p.modul, v);
      }
      p.vrstva = vrstvaModulu.get(p.modul);
    }
    vrstvy.forEach((v) => { v.pojmy = pojmy.filter((p) => p.vrstva === v); });

    const najdi = (alternativy) => {
      for (const a of alternativy) {
        const k = a.toLowerCase();
        const p = pojmy.find((x) => x.klice.has(k));
        if (p) return p;
      }
      return null;
    };
    const mosty = MP_MOSTY.map((m) => ({ ...m, kroky: m.kroky.map((k) => ({ ...k, p: najdi(k.pojem) })) }));
    const mostyPojmu = (p) => mosty.filter((m) => m.kroky.some((k) => k.p === p || k.pojem.some((a) => p.klice.has(a.toLowerCase()))));
    const lekcePojmu = (p) => pojmy.filter((x) => x !== p && x.lekce === p.lekce);

    const pocetModulu = new Set(pojmy.map((p) => p.modul)).size;
    const modulyText = (v) => v.moduly.map((m) => `M${m}`).join(', ');

    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Mapa pojmů podle vrstev</b>
          <span class="w-podtitul">Vrstvy jdou zdola nahoru, v pořadí kurzu: od bitů a hardwaru přes síť a web k aplikacím, datům, provozu a AI. Klikni na pojem: ukáže se vysvětlení, lekce a s čím souvisí.</span></div>
      </div>
      <div class="w-mp-ovladani">
        <label class="hledat-box">${ik('search')}<input type="search" data-mp="hledat" placeholder="Hledat pojem (česky i anglicky)" autocomplete="off" aria-label="Hledat pojem na mapě"></label>
        <select data-mp="vrstva" aria-label="Zobrazit vrstvu">
          <option value="">Všechny vrstvy</option>
          ${vrstvy.map((v) => `<option value="${esc(v.id)}">${esc(modulyText(v))} · ${esc(v.nazev)} (${v.pojmy.length})</option>`).join('')}
        </select>
      </div>
      <p class="w-mp-info" aria-live="polite" data-mp="info"></p>
      <ol class="w-mp-vrstvy">
        ${vrstvy.map((v) => `<li class="w-mp-vrstva" data-vrstva="${esc(v.id)}">
          <div class="w-mp-vrstva-nazev">${ik(v.ikona)}<span>${esc(v.nazev)}<small>${esc(modulyText(v))}</small></span></div>
          <div class="w-mp-pojmy" role="group" aria-label="${esc(v.nazev)}">
            ${v.pojmy.length ? v.pojmy.map((p) => `<button type="button" class="w-mp-chip" data-i="${p.i}" tabindex="-1" aria-expanded="false" aria-controls="${uid}-detail">${esc(p.pojem)}</button>`).join('')
              : `<span class="w-mp-prazdno">Pojmy přibydou s lekcemi modulu ${esc(modulyText(v))}.</span>`}
          </div>
        </li>`).join('')}
      </ol>
      <p class="w-mp-nic" data-mp="nic" hidden></p>
      <p class="w-pozn w-mp-napoveda">Mezi pojmy se pohybuješ šipkami, Enter otevře detail, Esc ho zavře.</p>`;

    const hledat = el.querySelector('[data-mp="hledat"]');
    const vyberVrstvy = el.querySelector('[data-mp="vrstva"]');
    const info = el.querySelector('[data-mp="info"]');
    const nic = el.querySelector('[data-mp="nic"]');
    const chipy = [...el.querySelectorAll('.w-mp-pojmy .w-mp-chip')];
    const chipPojmu = (i) => chipy.find((c) => Number(c.dataset.i) === i);
    let vybrany = null; // index vybraného pojmu
    let roving = chipy[0] || null;

    const viditelne = () => chipy.filter((c) => !c.hidden && !c.closest('.w-mp-vrstva').hidden);
    function nastavRoving(c) {
      if (roving) roving.tabIndex = -1;
      roving = c || viditelne()[0] || null;
      if (roving) roving.tabIndex = 0;
    }

    function odkazNaLekci(id, text) {
      const info2 = lekce && lekce.get(id);
      if (lekce && !info2) return `<span class="w-mp-pripravuje">${esc(text)} <small>M${modulZLekce(id)}, připravuje se</small></span>`;
      return `<a href="#/lekce/${esc(id)}">${esc(text)}</a> <small>M${modulZLekce(id)}</small>`;
    }

    function detailHtml(p) {
      const souvisi = lekcePojmu(p);
      const mm = mostyPojmu(p);
      return `<div class="w-mp-detail" id="${uid}-detail" role="region" aria-label="Detail pojmu ${esc(p.pojem)}">
        <div class="w-mp-detail-hlava">
          <p class="w-mp-nazev">${esc(p.pojem)}${p.anglicky ? ` <span class="en">${esc(p.anglicky)}</span>` : ''}</p>
          <button type="button" class="w-mp-zavrit" data-mp="zavrit" aria-label="Zavřít detail">${ik('x')}</button>
        </div>
        <div class="w-mp-vysvetleni">${p.vysvetleni || ''}</div>
        <p class="w-mp-lekce">${ik('book-open')}Vysvětleno v lekci <a href="#/lekce/${esc(p.lekce)}">M${esc(p.modul)} · ${esc(p.lekceNazev || p.lekce)}</a></p>
        ${souvisi.length ? `<p class="w-mp-podnadpis">Souvisí (ze stejné lekce)</p>
          <div class="w-mp-pojmy">${souvisi.map((x) => `<button type="button" class="w-mp-chip w-mp-chip-maly" data-skok="${x.i}">${esc(x.pojem)}</button>`).join('')}</div>` : ''}
        ${mm.length ? `<p class="w-mp-podnadpis">Souvislosti napříč vrstvami</p>
          ${mm.map((m) => `<div class="w-mp-most"><span class="w-mp-most-nazev">${esc(m.nazev)}</span>
            <ol class="w-mp-retez">${m.kroky.map((k) => {
              if (k.p === p) return `<li><span class="w-mp-chip w-mp-chip-maly ted" aria-current="true">${esc(p.pojem)}</span></li>`;
              if (k.p) return `<li><button type="button" class="w-mp-chip w-mp-chip-maly" data-skok="${k.p.i}">${esc(k.p.pojem)}</button> <small>M${esc(k.p.modul)}</small></li>`;
              return `<li>${odkazNaLekci(k.lekce, k.text)}</li>`;
            }).join('')}</ol></div>`).join('')}` : ''}
      </div>`;
    }

    function zavri({ fokus = false } = {}) {
      const d = el.querySelector('.w-mp-detail');
      if (d) d.remove();
      chipy.forEach((c) => { c.setAttribute('aria-expanded', 'false'); c.classList.remove('souvisi'); });
      const puvodni = vybrany != null ? chipPojmu(vybrany) : null;
      vybrany = null;
      if (fokus && puvodni && !puvodni.hidden) puvodni.focus();
    }

    function otevri(i, { fokus = false, posun = false } = {}) {
      const p = pojmy[i];
      if (!p) return;
      let c = chipPojmu(i);
      if (c.hidden || c.closest('.w-mp-vrstva').hidden) { // pojem je odfiltrovaný – filtr zrušíme
        hledat.value = '';
        vyberVrstvy.value = '';
        filtruj();
        c = chipPojmu(i);
      }
      zavri();
      vybrany = i;
      c.setAttribute('aria-expanded', 'true');
      const blizke = new Set([...lekcePojmu(p), ...mostyPojmu(p).flatMap((m) => m.kroky.map((k) => k.p).filter(Boolean))]);
      blizke.delete(p);
      blizke.forEach((x) => chipPojmu(x.i).classList.add('souvisi'));
      c.closest('.w-mp-vrstva').insertAdjacentHTML('beforeend', detailHtml(p));
      nastavRoving(c);
      if (fokus) c.focus();
      if (posun) c.scrollIntoView({ block: 'nearest', behavior: plynule() });
    }

    function filtruj() {
      const f = hledat.value.trim().toLowerCase();
      const v = vyberVrstvy.value;
      const veJmenu = (p) => p.pojem.toLowerCase().includes(f) || (p.anglicky || '').toLowerCase().includes(f);
      let shoda = veJmenu;
      let jenPopis = false;
      if (f && !pojmy.some((p) => (!v || p.vrstva.id === v) && veJmenu(p))) {
        // ve jménech nic – zkusíme vysvětlení
        const text = (p) => String(p.vysvetleni || '').replace(/<[^>]+>/g, ' ').toLowerCase();
        shoda = (p) => text(p).includes(f);
        jenPopis = true;
      }
      let pocet = 0;
      chipy.forEach((c) => {
        const p = pojmy[Number(c.dataset.i)];
        const ok = (!v || p.vrstva.id === v) && (!f || shoda(p));
        c.hidden = !ok;
        if (ok) pocet += 1;
      });
      el.querySelectorAll('.w-mp-vrstva').forEach((li) => {
        const vr = vrstvy.find((x) => x.id === li.dataset.vrstva);
        const maViditelne = [...li.querySelectorAll('.w-mp-chip[data-i]')].some((c) => !c.hidden);
        li.hidden = v ? vr.id !== v : (f ? !maViditelne : false);
      });
      if (vybrany != null && chipPojmu(vybrany).hidden) zavri();

      if (!pojmy.length) {
        info.textContent = 'Slovníček je zatím prázdný. Pojmy se na mapě objeví, jakmile budou hotové první lekce.';
      } else if (f || v) {
        info.textContent = `Zobrazeno ${pocet} z ${pojmy.length} ${tvar(pojmy.length, 'pojmu', 'pojmů', 'pojmů')}${jenPopis && pocet ? ' (hledané slovo je jen ve vysvětlení)' : ''}.`;
      } else {
        info.textContent = `Na mapě je ${pojmy.length} ${tvar(pojmy.length, 'pojem', 'pojmy', 'pojmů')} z ${pocetModulu} ${tvar(pocetModulu, 'modulu', 'modulů', 'modulů')}. Další přibydou s novými lekcemi.`;
      }
      nic.hidden = !(pojmy.length && (f || v) && pocet === 0);
      nic.textContent = nic.hidden ? '' : `Nic nenalezeno. Zkus jiné slovo${v ? ' nebo zobraz všechny vrstvy' : ''}.`;
      if (!roving || roving.hidden) nastavRoving();
    }

    el.addEventListener('click', (e) => {
      const c = e.target.closest('.w-mp-pojmy .w-mp-chip[data-i]');
      if (c) {
        const i = Number(c.dataset.i);
        if (vybrany === i) zavri(); else otevri(i);
        nastavRoving(c);
        return;
      }
      const skok = e.target.closest('[data-skok]');
      if (skok) { otevri(Number(skok.dataset.skok), { fokus: true, posun: true }); return; }
      if (e.target.closest('[data-mp="zavrit"]')) zavri({ fokus: true });
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && vybrany != null && !e.target.closest('input, select')) {
        e.preventDefault();
        // fokus vracíme na pojem jen z detailu (z jiného pojmu na mapě ho nepřehazujeme)
        zavri({ fokus: !!e.target.closest('.w-mp-detail') });
        return;
      }
      const c = e.target.closest('.w-mp-pojmy .w-mp-chip[data-i]');
      if (!c || e.altKey || e.ctrlKey || e.metaKey) return;
      const vid = viditelne();
      const i = vid.indexOf(c);
      let cil = null;
      if (e.key === 'ArrowRight') cil = vid[i + 1];
      else if (e.key === 'ArrowLeft') cil = vid[i - 1];
      else if (e.key === 'Home') cil = vid[0];
      else if (e.key === 'End') cil = vid[vid.length - 1];
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        // první viditelný pojem v další / předchozí neprázdné vrstvě
        const li = c.closest('.w-mp-vrstva');
        const vrstvyVid = [...new Set(vid.map((x) => x.closest('.w-mp-vrstva')))];
        const j = vrstvyVid.indexOf(li) + (e.key === 'ArrowDown' ? 1 : -1);
        if (vrstvyVid[j]) cil = vid.find((x) => x.closest('.w-mp-vrstva') === vrstvyVid[j]);
      } else return;
      e.preventDefault();
      if (cil) { nastavRoving(cil); cil.focus(); }
    });
    el.addEventListener('focusin', (e) => {
      const c = e.target.closest('.w-mp-pojmy .w-mp-chip[data-i]');
      if (c && c !== roving) nastavRoving(c);
    });

    hledat.addEventListener('input', filtruj);
    hledat.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const prvni = viditelne()[0];
        if (prvni) otevri(Number(prvni.dataset.i), { fokus: true });
      }
      if (e.key === 'Escape' && hledat.value) { e.preventDefault(); hledat.value = ''; filtruj(); }
    });
    vyberVrstvy.addEventListener('change', filtruj);

    filtruj();
    nastavRoving();
  }

  let widgetPocitadlo = 0; // id prvků jsou unikátní pro instanci widgetu (deklarace nad prvním použitím)
  // localStorage může v některých prohlížečích vyhodit chybu už při přístupu; pak se pracuje bez úložiště.
  const bezpecneUloziste = () => { try { return globalThis.localStorage; } catch { return null; } };

  // ---------------------------------------------------------------
  // muj-dotaz (m00-l01): čtenář napíše vlastní dotaz, uloží se jen v prohlížeči.
  // Jediný widget, který dotaz zapisuje; ostatní ho jen čtou přes AiLogika.nactiDotaz.
  // ---------------------------------------------------------------
  REGISTR['muj-dotaz'] = (el) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const uloziste = bezpecneUloziste;
    const idPole = `w-md-pole-${++widgetPocitadlo}`;
    el.classList.add('w-md');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Tvůj dotaz</b>
          <span class="w-podtitul">Napiš dotaz, který by chatbot dostal od tebe. Později v kurzu se k tvému dotazu vrátíme.</span></div>
      </div>
      <p class="w-stitek">Ukázka bez chatbota: dotaz se jen uloží</p>
      <label class="w-tok-popisek" for="${idPole}">Text dotazu pro chatbota</label>
      <textarea id="${idPole}" class="w-tok-pole w-md-pole" rows="3" maxlength="10000" spellcheck="false" placeholder="Sem napiš svůj dotaz pro chatbota"></textarea>
      <div class="w-md-tlacitka">
        <button type="button" class="btn btn-maly" data-md="uloz">Uložit</button>
        <button type="button" class="btn btn-maly" data-md="smaz">Smazat</button>
      </div>
      <ul class="w-md-poznamky">
        <li>Dotaz se uloží jen v tomto prohlížeči. Nic se neodesílá.</li>
        <li>Na dotaz se neodpovídá: tahle stránka je statická a žádný model v ní neběží.</li>
        <li>Nepiš osobní údaje (jména, adresy, čísla účtů, hesla).</li>
        <li>Prázdné pole znamená, že kurz použije pevnou otázku o výletu na Den řemesel.</li>
      </ul>
      <p class="w-md-stav" role="status" aria-live="polite"></p>`;
    const pole = el.querySelector('.w-md-pole');
    const stav = el.querySelector('.w-md-stav');
    pole.value = A.nactiDotaz(uloziste());
    el.querySelector('[data-md="uloz"]').addEventListener('click', () => {
      const text = pole.value.trim();
      if (!A.ulozDotaz(uloziste(), text)) {
        stav.textContent = 'Dotaz se nepodařilo uložit (prohlížeč úložiště nepovoluje nebo je plné). Zůstane jen v poli, dokud stránku nezavřeš.';
      } else if (!text) {
        stav.textContent = 'Pole je prázdné, nic není uloženo. Kurz použije pevnou otázku.';
      } else {
        stav.textContent = 'Uloženo jen v tomto prohlížeči. Nic se neodeslalo.';
      }
    });
    el.querySelector('[data-md="smaz"]').addEventListener('click', () => {
      const ok = A.ulozDotaz(uloziste(), '');
      pole.value = '';
      stav.textContent = ok
        ? 'Smazáno. Kurz použije pevnou otázku.'
        : 'Pole je vyprázdněné, ale uložený dotaz se nepodařilo smazat (úložiště není dostupné).';
    });
  };

  // ---------------------------------------------------------------
  // podil-okna (m03-l04): kolik procent ilustračního okna zabere dotaz
  // Tokeny počítá přesně tokenizér GPT-4o (o200k_base) z ai-logika.js; okno je ilustrační.
  // ---------------------------------------------------------------
  // Řád velikosti: lekce m03-l04 cituje dokumentaci Google (Gemini API, Long context):
  // okna o milionu tokenů. Skutečná velikost závisí na modelu a produktu (stav k listopadu 2026).
  const ILUSTRACNI_OKNO_TOKENU = 1000000;
  REGISTR['podil-okna'] = (el) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const { text, vlastni } = A.dotazNeboPevna(bezpecneUloziste());
    const cs = (n, d = 0) => n.toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d });
    el.classList.add('w-po');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Kolik okna zabere dotaz</b>
          <span class="w-podtitul"></span></div>
      </div>
      <p class="w-stitek">Tokeny přesně podle GPT-4o (o200k_base), okno jen ilustrační</p>
      <blockquote class="w-po-text"></blockquote>
      <p class="w-tok-cisla" role="status">Načítám slovník tokenizéru GPT-4o…</p>
      <div class="w-po-pruh" role="img" aria-label="Zaplněná část ilustračního okna"><span class="w-po-vypln"></span></div>`;
    el.querySelector('.w-podtitul').textContent = vlastni
      ? 'Počítá se tvůj uložený dotaz.'
      : 'Počítá se pevná otázka z příběhu, protože žádný vlastní dotaz není uložený.';
    el.querySelector('.w-po-text').textContent = text;
    const cisla = el.querySelector('.w-tok-cisla');
    A.podilOkna(text, ILUSTRACNI_OKNO_TOKENU).then((r) => {
      const procenta = r.procenta < 0.01 && r.procenta > 0 ? 'méně než 0,01 %' : `${cs(r.procenta, 2)} %`;
      cisla.textContent =
        `Tokenů (GPT-4o, o200k_base): ${cs(r.tokeny)}. Ilustrační okno: ${cs(ILUSTRACNI_OKNO_TOKENU)} tokenů. Zabraný podíl: ${procenta}.`;
      el.querySelector('.w-po-pruh').setAttribute('aria-label', `Zaplněná část ilustračního okna: ${procenta}`);
      el.querySelector('.w-po-vypln').style.width = `${Math.max(r.procenta, r.tokeny ? 0.5 : 0)}%`;
    }, () => {
      cisla.textContent = 'Slovník tokenizéru se nepodařilo načíst, počet tokenů teď nejde spočítat. Zkus stránku načíst znovu.';
    });
  };

  // ---------------------------------------------------------------
  // kontrola-zadani (m05-l01): jednoduchá pravidla ukážou, co v dotazu chybí. Dotaz jen čte.
  // ---------------------------------------------------------------
  const POLOZKY_ZADANI = {
    misto: { nazev: 'Místo', ano: 'Je zmíněné místo (předložka a název).', ne: 'Chybí místo: kam nebo odkud?' },
    cas: { nazev: 'Čas', ano: 'Je zmíněný čas (den, datum nebo část dne).', ne: 'Chybí čas: kdy, v jaký den nebo do kdy?' },
    osoby: { nazev: 'Počet osob', ano: 'Je zmíněný počet osob.', ne: 'Chybí počet osob: pro kolik lidí?' },
    rozpocet: { nazev: 'Rozpočet', ano: 'Je zmíněný rozpočet nebo cena.', ne: 'Chybí rozpočet: kolik smí akce stát?' },
    format: { nazev: 'Formát odpovědi', ano: 'Je zmíněný formát odpovědi.', ne: 'Chybí formát odpovědi: tabulka, body, stručně?' },
  };
  REGISTR['kontrola-zadani'] = (el) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const { text, vlastni } = A.dotazNeboPevna(bezpecneUloziste());
    const vysledek = A.kontrolaZadani(text);
    const chybi = vysledek.filter((v) => !v.nalezeno).length;
    el.classList.add('w-kz');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Kontrola zadání</b>
          <span class="w-podtitul"></span></div>
      </div>
      <p class="w-stitek">Jednoduchá pravidla, ne model</p>
      <blockquote class="w-po-text"></blockquote>
      <p class="w-kz-souhrn" role="status"></p>
      <ul class="w-kz-seznam"></ul>
      <p class="w-kz-pozn">Pravidla hledají jen klíčová slova a čísla, kvalitu zadání neposoudí. U netypické formulace se spletou: položku mohou přehlédnout, nebo ji najít, i když v dotazu není. Poslední slovo máš ty.</p>`;
    el.querySelector('.w-podtitul').textContent = vlastni
      ? 'Kontroluje se tvůj uložený dotaz.'
      : 'Kontroluje se pevná otázka z příběhu, protože žádný vlastní dotaz není uložený.';
    el.querySelector('.w-po-text').textContent = text;
    el.querySelector('.w-kz-souhrn').textContent = chybi
      ? `Pravidla nenašla ${chybi} z ${vysledek.length} položek.`
      : `Pravidla našla všech ${vysledek.length} položek. Neříká to nic o tom, jak dobře jsou napsané.`;
    const seznam = el.querySelector('.w-kz-seznam');
    for (const v of vysledek) {
      const p = POLOZKY_ZADANI[v.polozka];
      const li = document.createElement('li');
      li.className = v.nalezeno ? 'w-kz-ano' : 'w-kz-ne';
      li.innerHTML = `${ik(v.nalezeno ? 'circle-check' : 'circle-x')}<span><b></b> <span class="w-kz-stav"></span>: <span class="w-kz-vys"></span></span>`;
      li.querySelector('b').textContent = p.nazev;
      li.querySelector('.w-kz-stav').textContent = v.nalezeno ? 'nalezeno' : 'nenalezeno';
      li.querySelector('.w-kz-vys').textContent = v.nalezeno ? p.ano : p.ne;
      seznam.appendChild(li);
    }
  };

  // ---------------------------------------------------------------
  // kontrola-udaju (m07-l03): pravidla najdou e-mail, telefon, číslo karty a rodné číslo. Dotaz jen čte.
  // Nález se nikdy nevykreslí celý: jen druh a poslední 2 znaky.
  // ---------------------------------------------------------------
  const NAZVY_UDAJU = { email: 'E-mail', telefon: 'Telefon', karta: 'Číslo karty', 'rodne-cislo': 'Rodné číslo' };
  REGISTR['kontrola-udaju'] = (el) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const { text, vlastni } = A.dotazNeboPevna(bezpecneUloziste());
    const nalezy = A.kontrolaUdaju(text);
    el.classList.add('w-kz', 'w-ku');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Kontrola osobních údajů</b>
          <span class="w-podtitul"></span></div>
      </div>
      <p class="w-stitek">Ilustrace: jednoduchá pravidla, ne model</p>
      <blockquote class="w-po-text"></blockquote>
      <p class="w-kz-souhrn" role="status"></p>
      <ul class="w-kz-seznam"></ul>
      <p class="w-kz-pozn">Pravidla znají jen čtyři tvary: e-mail, český telefon, číslo karty a rodné číslo. Jména, adresy ani zdravotní údaje nenajdou. „Nic nenalezeno“ proto neznamená „bezpečné“. Nálezy se ukazují zamaskované, jen s posledními dvěma znaky.</p>`;
    el.querySelector('.w-podtitul').textContent = vlastni
      ? 'Kontroluje se tvůj uložený dotaz.'
      : 'Kontroluje se pevná otázka z příběhu, protože žádný vlastní dotaz není uložený.';
    el.querySelector('.w-po-text').textContent = text;
    el.querySelector('.w-kz-souhrn').textContent = nalezy.length
      ? `Pravidla našla ${nalezy.length} ${nalezy.length === 1 ? 'údaj' : nalezy.length < 5 ? 'údaje' : 'údajů'}. Jména, adresy a zdravotní údaje mezi nimi být nemohou, hledat je neumí.`
      : 'Pravidla nenašla žádný z hledaných tvarů. To neznamená, že je dotaz bezpečný: jména, adresy a zdravotní údaje pravidla nepoznají.';
    const seznam = el.querySelector('.w-kz-seznam');
    for (const n of nalezy) {
      const li = document.createElement('li');
      li.className = 'w-kz-ne';
      li.innerHTML = `${ik('circle-x')}<span><b></b>: <span class="w-ku-maska"></span></span>`;
      li.querySelector('b').textContent = NAZVY_UDAJU[n.druh] || n.druh;
      li.querySelector('.w-ku-maska').textContent = `***${n.nalez.slice(-2)}`;
      seznam.appendChild(li);
    }
  };

  // ---------------------------------------------------------------
  // ohlednuti (m11-l01): při otevření znovu přepočítá tři dřívější kontroly (M3, M5, M7) z uloženého
  // dotazu, nebo z pevné otázky. Dotaz jen čte, nic neukládá. Odkazy vedou na lekce, kde kontrola žije.
  // ---------------------------------------------------------------
  REGISTR['ohlednuti'] = (el) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const { text, vlastni } = A.dotazNeboPevna(bezpecneUloziste());
    const cs = (n, d = 0) => n.toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d });
    el.classList.add('w-kz', 'w-oh');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Ohlédnutí za dotazem</b>
          <span class="w-podtitul"></span></div>
      </div>
      <p class="w-stitek">Ilustrace: znovu spočítané jednoduché kontroly, ne model</p>
      <blockquote class="w-po-text"></blockquote>
      <ol class="w-kz-seznam w-oh-seznam"></ol>
      <p class="w-kz-pozn">Výsledky se přepočítají při každém otevření z dotazu uloženého v tomto prohlížeči, nic dalšího se neukládá ani neodesílá. Pravidla mohou něco přehlédnout, takže výsledek není záruka. Poslední slovo máš ty.</p>`;
    el.querySelector('.w-podtitul').textContent = vlastni
      ? 'Počítá se tvůj uložený dotaz.'
      : 'Počítá se pevná otázka z příběhu, protože žádný vlastní dotaz není uložený.';
    el.querySelector('.w-po-text').textContent = text;
    const seznam = el.querySelector('.w-oh-seznam');

    // M5 a M7 jsou hotové hned, M3 čeká na slovník tokenizéru (r.tokeny == null, dokud se nenačte).
    const vykresli = (r) => {
      let m3;
      if (r.tokeny == null) {
        m3 = r.chyba ? 'Slovník tokenizéru se nepodařilo načíst, počet tokenů teď nejde spočítat. Zkus stránku načíst znovu.' : 'Načítám slovník tokenizéru GPT-4o…';
      } else {
        const procenta = r.procenta < 0.01 && r.procenta > 0 ? 'méně než 0,01 %' : `${cs(r.procenta, 2)} %`;
        m3 = `Tokenů (GPT-4o, o200k_base): ${cs(r.tokeny)}. Z ilustračního okna o ${cs(ILUSTRACNI_OKNO_TOKENU)} tokenech to je ${procenta}.`;
      }
      const chybi = r.zadani.filter((v) => !v.nalezeno).map((v) => POLOZKY_ZADANI[v.polozka].nazev.toLowerCase());
      const druhy = [...new Set(r.udaje.map((n) => (NAZVY_UDAJU[n.druh] || n.druh).toLowerCase()))];
      const kroky = [
        { lekce: 'm03-l04', znacka: 'M3', nazev: 'Podíl okna', vysledek: m3 },
        { lekce: 'm05-l01', znacka: 'M5', nazev: 'Kontrola zadání',
          vysledek: chybi.length
            ? `Pravidla nenašla ${chybi.length} z ${r.zadani.length} položek: ${chybi.join(', ')}. U netypické formulace se mohou splést.`
            : `Pravidla našla všech ${r.zadani.length} položek. Neříká to nic o tom, jak dobře jsou napsané, a u netypické formulace se mohou splést.` },
        { lekce: 'm07-l03', znacka: 'M7', nazev: 'Kontrola údajů',
          vysledek: r.udaje.length
            ? `Pravidla našla ${r.udaje.length} ${r.udaje.length === 1 ? 'údaj' : r.udaje.length < 5 ? 'údaje' : 'údajů'} (${druhy.join(', ')}). Samotné nálezy se tady neukazují.`
            : 'Pravidla nenašla e-mail, telefon, číslo karty ani rodné číslo. To neznamená, že je dotaz bezpečný: jména, adresy a zdravotní údaje pravidla nepoznají.' },
      ];
      // Řádky se vytvoří jednou, při dalším překreslení se mění jen text výsledku (živá oblast .w-oh-vys).
      if (!seznam.children.length) {
        for (const k of kroky) {
          const li = document.createElement('li');
          li.className = 'w-oh-krok';
          li.innerHTML = '<span><b class="w-oh-znacka"></b> <a class="w-oh-odkaz"></a><span class="w-oh-vys" aria-live="polite"></span></span>';
          li.querySelector('.w-oh-znacka').textContent = `${k.znacka}:`;
          const a = li.querySelector('.w-oh-odkaz');
          a.href = `#/lekce/${k.lekce}`;
          a.textContent = k.nazev;
          seznam.appendChild(li);
        }
      }
      kroky.forEach((k, i) => {
        const vys = seznam.children[i].querySelector('.w-oh-vys');
        if (vys.textContent !== k.vysledek) vys.textContent = k.vysledek;
      });
    };
    const zaklad = { tokeny: null, procenta: 0, zadani: A.kontrolaZadani(text), udaje: A.kontrolaUdaju(text) };
    vykresli(zaklad);
    A.ohlednuti(text, ILUSTRACNI_OKNO_TOKENU).then(vykresli, () => vykresli({ ...zaklad, chyba: true }));
  };

  // ---------------------------------------------------------------
  // tokenizer (m03-l01): přesné rozdělení textu na tokeny tokenizérem GPT-4o (o200k_base)
  // nebo GPT-3 (r50k_base). Logika je v ai-logika.js, data v /bpe/ (viz bpe/ZDROJ.txt);
  // uložený dotaz z widgetu muj-dotaz se jen čte.
  // ---------------------------------------------------------------
  REGISTR['tokenizer'] = (el, { esc }) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const UKAZKY = {
      cesky: 'Pomoz mi naplánovat sobotní výlet vlakem pro čtyři lidi.',
      anglicky: 'Help me plan a Saturday train trip for four people.',
    };
    const KODY = [
      { id: 'o200k_base', nazev: 'GPT-4o' },
      { id: 'r50k_base', nazev: 'GPT-3' },
    ];
    const ulozeny = A.nactiDotaz(bezpecneUloziste());
    const volby = [];
    if (ulozeny) volby.push({ id: 'muj', nazev: 'Můj dotaz', text: ulozeny });
    volby.push({ id: 'cesky', nazev: 'Česky', text: UKAZKY.cesky }, { id: 'anglicky', nazev: 'Anglicky', text: UKAZKY.anglicky });
    const vychozi = volby[0];
    let kod = KODY[0];

    const idPole = `w-tok-pole-${++widgetPocitadlo}`;
    el.classList.add('w-tok');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Jak chatbot vidí text: tokeny</b>
          <span class="w-podtitul">Model nečte písmena ani celá slova, ale kousky textu zvané tokeny. Vyber ukázku nebo napiš vlastní text a sleduj, jak ho skutečný tokenizér rozdělí. Sousední tokeny mají střídavou barvu.</span></div>
        <div class="w-prepinac" role="group" aria-label="Ukázka textu">
          ${volby.map((v) => `<button type="button" class="btn btn-maly" data-ukazka="${v.id}" aria-pressed="${v === vychozi}">${esc(v.nazev)}</button>`).join('')}
        </div>
      </div>
      <div class="w-prepinac w-tok-kodovani" role="group" aria-label="Tokenizér">
        ${KODY.map((k) => `<button type="button" class="btn btn-maly" data-kodovani="${k.id}" aria-pressed="${k === kod}">${k.nazev} (${k.id})</button>`).join('')}
      </div>
      <label class="w-tok-popisek" for="${idPole}">Text k rozdělení</label>
      <textarea id="${idPole}" class="w-tok-pole" rows="3" maxlength="10000" spellcheck="false"></textarea>
      <div class="w-tok-vystup" aria-label="Text rozdělený na tokeny"></div>
      <p class="w-tok-cisla"></p>
      <p class="w-tok-ids"></p>
      <p class="w-tok-legenda" hidden>Znak <span class="w-tok-t w-tok-cast">�</span> je kousek znaku: tokenizér rozdělil jedno písmeno na víc tokenů a samotný kousek nejde zobrazit.</p>
      <span class="w-sr" role="status" aria-live="polite" data-v="oznameni"></span>`;

    const pole = el.querySelector('.w-tok-pole');
    const vystup = el.querySelector('.w-tok-vystup');
    const cisla = el.querySelector('.w-tok-cisla');
    const idsEl = el.querySelector('.w-tok-ids');
    const legenda = el.querySelector('.w-tok-legenda');
    const oznameni = el.querySelector('[data-v="oznameni"]');
    let casovac = null; // hlášení čtečky se odkládá, ať neruší při každé klávese
    const cs = (n, d = 0) => n.toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d });
    const MAX_ID = 200; // delší seznam čísel tokenů se zkrátí

    function oznam(souhrn) {
      cisla.textContent = souhrn;
      clearTimeout(casovac);
      casovac = setTimeout(() => { oznameni.textContent = souhrn; }, 500);
    }

    function vykresli() {
      const text = pole.value;
      const k = kod;
      if (!A.kodovaniNactene(k.id)) {
        vystup.innerHTML = '<span class="w-tok-prazdno">Načítám slovník tokenizéru…</span>';
        idsEl.textContent = '';
        legenda.hidden = true;
        cisla.textContent = '';
        A.nactiKodovani(k.id).then(() => { if (kod === k) vykresli(); }, () => {
          if (kod !== k) return;
          vystup.innerHTML = '<span class="w-tok-prazdno">Slovník tokenizéru se nepodařilo načíst. Zkus stránku načíst znovu.</span>';
          oznam(`Tokenizér ${k.nazev} (${k.id}) teď není dostupný.`);
        });
        return;
      }
      const tokeny = A.tokenizuj(text, k.id);
      const znaku = Array.from(text).length;
      vystup.innerHTML = tokeny.length
        ? tokeny.map((t, i) => `<span class="w-tok-t w-tok-t${i % 2}${t.cast ? ' w-tok-cast' : ''}" title="Token č. ${t.id}">${esc(t.text)}</span>`).join('')
        : '<span class="w-tok-prazdno">Zatím tu není žádný text.</span>';
      const cast = tokeny.filter((t) => t.cast).length;
      legenda.hidden = cast === 0;
      const seznam = tokeny.slice(0, MAX_ID).map((t) => t.id).join(', ');
      idsEl.textContent = tokeny.length
        ? `Čísla tokenů: ${seznam}${tokeny.length > MAX_ID ? ` a dalších ${cs(tokeny.length - MAX_ID)}` : ''}`
        : '';
      oznam(tokeny.length
        ? `${k.nazev} (${k.id}): ${cs(tokeny.length)} tokenů. Znaků: ${cs(znaku)}. Znaků na token: ${cs(znaku / tokeny.length, 2)}.${cast ? ` Tokenů s kouskem znaku: ${cs(cast)}.` : ''}`
        : `${k.nazev} (${k.id}): 0 tokenů. Znaků: 0.`);
    }

    function nastav(v) {
      pole.value = v.text;
      el.querySelectorAll('[data-ukazka]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ukazka === v.id)));
      vykresli();
    }

    el.querySelectorAll('[data-ukazka]').forEach((b) => b.addEventListener('click', () => {
      nastav(volby.find((v) => v.id === b.dataset.ukazka));
    }));
    el.querySelectorAll('[data-kodovani]').forEach((b) => b.addEventListener('click', () => {
      kod = KODY.find((k) => k.id === b.dataset.kodovani);
      el.querySelectorAll('[data-kodovani]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      vykresli();
    }));
    pole.addEventListener('input', () => {
      el.querySelectorAll('[data-ukazka]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      vykresli();
    });

    nastav(vychozi);
  };

  // ---------------------------------------------------------------
  // dalsi-token (m03-l02) a teplota (m03-l05): předpověď dalšího tokenu
  // Čísla jsou skutečná: vygeneroval je scripts/dalsi-token-reference.py z modelu Qwen3-4B
  // (data v ai-logika.js, ručně se nemění). p je softmax přes celý slovník, proto se pět
  // kandidátů nesčítá do 1 a zbytek ukazuje řádek „ostatní tokeny“. Věta vzniká přesným
  // spojením textů tokenů. Hlavní větev je první kandidát v každém kroku.
  // ---------------------------------------------------------------
  const DT_STITEK = 'Skutečná čísla z malého otevřeného modelu Qwen3-4B spuštěného na vlastním počítači. Velké chatboty by měly jiná čísla.';
  const pct = (p) => {
    if (p > 0 && p < 0.0005) return 'pod 0,1 %';
    return (p * 100).toLocaleString('cs-CZ', { maximumFractionDigits: 1 }) + ' %';
  };
  // Token na obrazovce: mezera jako znak ␣ (ztlumený), kousek znaku jako U+FFFD.
  const dtUkaz = (k, esc) => (k.cast
    ? '<span class="w-tok-cast">�</span>'
    : esc(k.token).replace(/ /g, '<span class="w-dt-mezera">␣</span>'));
  // Token pro čtečku obrazovky: mezeru řekne slovem.
  const dtCti = (k) => {
    if (k.cast) return 'kousek znaku';
    const bez = k.token.trim();
    if (!bez) return 'samotná mezera';
    return (k.token.startsWith(' ') ? 'mezera a ' : '') + bez;
  };
  const DT_LEGENDA = 'Znak <span class="w-dt-mezera">␣</span> je mezera na začátku tokenu. Mezera patří k tokenu, ne mezi tokeny.';
  const DT_LEGENDA_CAST = ' Znak <span class="w-tok-cast">�</span> je kousek znaku: jedno písmeno se rozdělilo na víc tokenů.';
  // Odložené hlášení čtečky: vizuální čísla se mění hned, živá oblast až po pauze.
  const oznamuj = (oblast, ms = 500) => {
    let t = null;
    return (text) => {
      clearTimeout(t);
      t = setTimeout(() => { oblast.textContent = text; }, ms);
    };
  };

  REGISTR['dalsi-token'] = (el, { esc }) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const DT = A.DATA_DALSI_TOKEN;
    const KROKY = DT.kroky;
    const maCast = KROKY.some((s) => s.kandidati.some((k) => k.cast));
    el.classList.add('w-dt');
    el.innerHTML = `
      <div class="w-hlava"><div><b>Jak chatbot volí další token</b>
        <span class="w-podtitul">Model v každém kroku spočítá pravděpodobnost pro každý token, který zná. Vidíš pět nejpravděpodobnějších a součet všech ostatních. Začátek odpovědi jsme modelu předepsali, dál pokračuje sám. Vyber token ručně, nebo nech vybrat náhodu (losuje jen mezi pěti zobrazenými).</span></div></div>
      <p class="w-stitek">${DT_STITEK}</p>
      <p class="w-dt-veta" data-v="veta"></p>
      <p class="w-dt-otazka" data-v="otazka"></p>
      <ul class="w-dt-kandidati" data-v="kandidati"></ul>
      <p class="w-tok-legenda">${DT_LEGENDA}${maCast ? DT_LEGENDA_CAST : ''}</p>
      <div class="w-pata">
        <button type="button" class="btn btn-primary" data-v="nahoda">Vyber náhodně</button>
        <button type="button" class="btn" data-v="znovu">Znovu</button>
        <span class="w-pozn" data-v="pozn"></span>
      </div>
      <span class="w-sr" role="status" aria-live="polite" data-v="oznameni"></span>`;
    const q = (n) => el.querySelector(`[data-v="${n}"]`);
    const veta = q('veta'); const otazka = q('otazka'); const seznam = q('kandidati');
    const pozn = q('pozn'); const nahodaBtn = q('nahoda');
    const oznam = oznamuj(q('oznameni'));
    let krok = 0;
    let text = DT.zacatek;
    let konec = false;

    function vykresli(fokus = false) {
      if (konec) {
        seznam.innerHTML = '';
        nahodaBtn.disabled = true;
        return;
      }
      nahodaBtn.disabled = false;
      const s = KROKY[krok];
      otazka.textContent = `Krok ${krok + 1} z ${KROKY.length}: jaký token bude další?`;
      seznam.innerHTML = s.kandidati.map((k, i) => `
        <li><button type="button" class="w-dt-kand" data-i="${i}" aria-label="${esc(dtCti(k))}, pravděpodobnost ${pct(k.p)}">
          <span class="w-dt-token">${dtUkaz(k, esc)}</span>
          <span class="w-bar" aria-hidden="true"><span style="width:${(k.p * 100).toFixed(1)}%"></span></span>
          <span class="w-hodnota">${pct(k.p)}</span></button></li>`).join('') + `
        <li class="w-dt-radek w-dt-ostatni"><span class="w-dt-popis">ostatní tokeny</span>
          <span class="w-bar" aria-hidden="true"><span style="width:${(s.ostatni * 100).toFixed(1)}%"></span></span>
          <span class="w-hodnota">${pct(s.ostatni)}</span></li>`;
      veta.innerHTML = `<span>${esc(text)}</span>`;
      pozn.textContent = '';
      if (fokus) seznam.querySelector('.w-dt-kand').focus();
    }

    function zvol(i) {
      const k = KROKY[krok].kandidati[i];
      const hlavni = i === 0;
      if (!k.cast) text += k.token;
      if (hlavni && krok < KROKY.length - 1) {
        krok += 1;
        vykresli(true);
        oznam(`Zvolen token ${dtCti(k)}. Začíná krok ${krok + 1}.`);
        return;
      }
      konec = true;
      vykresli();
      if (hlavni) {
        veta.innerHTML = `<span>${esc(text)}</span><span>${esc(DT.konec)}</span>`;
        pozn.textContent = 'Čas odchodu vznikl z pravděpodobnosti, ne z jízdního řádu. Model žádný jízdní řád nezná.';
        oznam(`Věta je hotová: ${text}${DT.konec}`);
      } else {
        veta.innerHTML = `<span>${esc(text)}</span><span class="w-dt-sedy">${esc(k.zbytek)}</span>`;
        pozn.textContent = 'Šedý text dopsal model sám, v každém kroku nejpravděpodobnějším tokenem. I tohle pokračování vzniklo z pravděpodobnosti, ne z vyhledaného údaje.';
        oznam(`Věta je hotová. Model by pokračoval takto: ${text}${k.zbytek}`);
      }
      otazka.textContent = 'Věta je hotová.';
      q('znovu').focus();
    }

    seznam.addEventListener('click', (e) => {
      const b = e.target.closest('.w-dt-kand');
      if (b) zvol(Number(b.dataset.i));
    });
    nahodaBtn.addEventListener('click', () => {
      const kand = KROKY[krok].kandidati;
      const soucet = kand.reduce((a, k) => a + k.p, 0);
      const rozd = kand.map((k, i) => ({ token: i, p: k.p / soucet }));
      zvol(A.vyber(rozd, Math.random()));
    });
    q('znovu').addEventListener('click', () => {
      krok = 0; text = DT.zacatek; konec = false;
      vykresli();
      oznam('Začínáš znovu, krok 1.');
    });
    vykresli();
  };

  REGISTR['teplota'] = (el, { esc }) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const DT = A.DATA_DALSI_TOKEN;
    const TE = A.DATA_TEPLOTA;
    const kand = DT.kroky[TE.krok].kandidati;
    const kontext = DT.zacatek + DT.kroky.slice(0, TE.krok).map((s) => s.kandidati[0].token).join('');
    const idTeplota = `w-dt-teplota-${++widgetPocitadlo}`;
    el.classList.add('w-dt');
    el.innerHTML = `
      <div class="w-hlava"><div><b>Teplota: jak moc se model drží favorita</b>
        <span class="w-podtitul">Rozdělení z kroku ${TE.krok + 1} (hodina odchodu): „${esc(kontext)}…“. Posuň teplotu a sleduj, jak se mění pravděpodobnosti. Teplotu popisuje dokumentace pro vývojáře, ne nastavení chatovací aplikace, takže s ní v běžném chatbotu nepočítej.</span></div></div>
      <p class="w-stitek">${DT_STITEK}</p>
      <div class="w-dt-posuvnik">
        <label for="${idTeplota}">Teplota: <b class="w-hodnota" data-v="hodnota"></b></label>
        <input id="${idTeplota}" type="range" min="0" max="2" step="0.1" value="1">
      </div>
      <ul class="w-dt-kandidati" data-v="sloupce"></ul>
      <div class="w-pata">
        <button type="button" class="btn btn-primary" data-v="deset">Vyber 10&times;</button>
        <span class="w-pozn" data-v="vysledek">Zatím nic nevybráno.</span>
      </div>
      <span class="w-sr" role="status" aria-live="polite" data-v="oznameni"></span>`;
    const q = (n) => el.querySelector(`[data-v="${n}"]`);
    const posuvnik = el.querySelector('input[type="range"]');
    const oznam = oznamuj(q('oznameni'));
    const cs1 = (n) => n.toLocaleString('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const hodnoty = () => {
      const i = Math.min(TE.hodnoty.length - 1, Math.max(0, Math.round((Number(posuvnik.value) || 0) * 10)));
      return TE.hodnoty[i];
    };
    // Šest možností: pět kandidátů a „jiný token“ (součet všech ostatních).
    const rozdeleni = (h) => [
      ...kand.map((k, i) => ({ token: dtCti(k), html: dtUkaz(k, esc), p: h.p[i] })),
      { token: 'jiný token', html: 'ostatní tokeny', p: h.ostatni },
    ];

    function vykresli() {
      const h = hodnoty();
      const rozd = rozdeleni(h);
      q('hodnota').textContent = cs1(h.t);
      posuvnik.setAttribute('aria-valuetext', `teplota ${cs1(h.t)}`);
      q('sloupce').innerHTML = rozd.map((r, i) => `
        <li class="w-dt-radek${i === kand.length ? ' w-dt-ostatni' : ''}"><span class="${i === kand.length ? 'w-dt-popis' : 'w-dt-token'}">${r.html}</span>
          <span class="w-bar" aria-hidden="true"><span style="width:${(r.p * 100).toFixed(1)}%"></span></span>
          <span class="w-hodnota">${pct(r.p)}</span></li>`).join('');
      q('vysledek').textContent = 'Zatím nic nevybráno.';
      const nej = rozd.reduce((a, b) => (b.p > a.p ? b : a));
      oznam(`Teplota ${cs1(h.t)}. Nejpravděpodobnější je ${nej.token} s ${pct(nej.p)}.`);
    }

    posuvnik.addEventListener('input', vykresli);
    q('deset').addEventListener('click', () => {
      const rozd = rozdeleni(hodnoty());
      const vybrane = Array.from({ length: 10 }, () => A.vyber(rozd, Math.random()));
      const pocty = rozd.map((r) => [r.token, vybrane.filter((v) => v === r.token).length]).filter((x) => x[1] > 0);
      const text = `Deset výběrů: ${vybrane.join(', ')}. Počty: ${pocty.map(([t, n]) => `${t} ${n}×`).join(', ')}.`;
      q('vysledek').textContent = text;
      oznam(text);
    });
    vykresli();
  };

  // ---------------------------------------------------------------
  // klasifikator (m02-l03): přeučení na ploše dvou druhů bodů (k nejbližších sousedů)
  // Logika a data jsou v ai-logika.js. Plocha je SVG 100 x 100, osa y se obrací (nahoře je 1).
  // ---------------------------------------------------------------
  REGISTR['klasifikator'] = (el) => {
    const A = globalThis.AiLogika;
    if (!A) throw new Error('ai-logika.js není načtený');
    const D = A.DATA_KLASIFIKATOR;
    const MAX_BODU = 80;
    const MRIZKA = 20;
    const KROK = 0.05;
    const NAZVY = { a: 'výlet se vydařil', b: 'výlet se nevydařil' };
    const kopie = (s) => s.map((b) => ({ x: b.x, y: b.y, trida: b.trida }));
    let body = kopie(D.trenovaci);
    let testovaci = [];
    let trida = 'a';
    let pruznost = 5; // 1 až 5; 5 = nejpružnější = k 1
    const kurzor = { x: 0.5, y: 0.5 };
    const kZPruznosti = (p) => 11 - 2 * p; // 5 -> 1, 4 -> 3, 3 -> 5, 2 -> 7, 1 -> 9
    const sx = (v) => (v * 100).toFixed(2);
    const sy = (v) => ((1 - v) * 100).toFixed(2);
    const proc = (v) => `${Math.round(v * 100)} %`;
    const mez = (v) => Math.min(1, Math.max(0, v));

    const id = ++widgetPocitadlo;
    const idPruznost = `w-kl-pruznost-${id}`;
    const idStav = `w-kl-stav-${id}`;
    el.classList.add('w-kl');
    el.innerHTML = `
      <div class="w-hlava">
        <div><b>Přeučení: když se model naučí nazpaměť</b>
          <span class="w-podtitul">Každý bod je jeden výlet, tvar říká, jak dopadl. Model zařadí nové místo na ploše podle nejbližších bodů a oblasti vybarví. Přidávej body a posouvej posuvník pružnosti.</span></div>
        <div class="w-prepinac" role="group" aria-label="Druh přidávaných bodů">
          <button type="button" class="btn btn-maly" data-trida="a" aria-pressed="true">Vydařil se (kruh)</button>
          <button type="button" class="btn btn-maly" data-trida="b" aria-pressed="false">Nevydařil se (čtverec)</button>
        </div>
      </div>
      <p class="w-stitek">Zjednodušená ukázka, ne skutečný model</p>
      <div class="w-kl-osa-y">Pohodlí cesty (nahoře lepší)</div>
      <svg class="w-kl-plocha" viewBox="-3 -3 106 106" tabindex="0" role="application"
        aria-label="Plocha s výlety. Šipkami posouváš kurzor, mezerou nebo Enterem přidáš bod vybraného druhu, myší klikneš na místo." aria-describedby="${idStav}"></svg>
      <div class="w-kl-osa-x">Příznivost počasí (vpravo lepší)</div>
      <ul class="w-kl-legenda">
        <li><svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.6" class="w-kl-bod w-kl-a"/></svg> výlet se vydařil</li>
        <li><svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.5" y="1.5" width="7" height="7" class="w-kl-bod w-kl-b"/></svg> výlet se nevydařil</li>
        <li><svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.6" class="w-kl-bod w-kl-a w-kl-test"/></svg> přerušovaný obrys: nový (testovací) výlet</li>
      </ul>
      <div class="w-kl-ovladani">
        <label class="w-kl-popisek" for="${idPruznost}">Pružnost modelu</label>
        <span class="w-kl-krajni">jednodušší</span>
        <input type="range" id="${idPruznost}" min="1" max="5" step="1" value="${pruznost}">
        <span class="w-kl-krajni">pružnější</span>
      </div>
      <div class="w-kl-tlacitka">
        <button type="button" class="btn btn-maly" data-akce="test">Přidat testovací body</button>
        <button type="button" class="btn btn-maly" data-akce="obnovit">Obnovit připravená data</button>
      </div>
      <p class="w-kl-stav" id="${idStav}" role="status" aria-live="polite"></p>`;

    const svg = el.querySelector('.w-kl-plocha');
    const stav = el.querySelector('.w-kl-stav');
    const posuvnik = el.querySelector('input[type="range"]');
    const tlTest = el.querySelector('[data-akce="test"]');
    const NS = 'http://www.w3.org/2000/svg';
    const vrstvaOblasti = document.createElementNS(NS, 'g');
    const vrstvaBody = document.createElementNS(NS, 'g');
    const vrstvaKurzor = document.createElementNS(NS, 'g');
    vrstvaKurzor.setAttribute('class', 'w-kl-kurzor');
    vrstvaKurzor.innerHTML = '<line class="w-kl-kriz" x1="0" x2="0" y1="-4" y2="4"/><line class="w-kl-kriz" x1="-4" x2="4" y1="0" y2="0"/>';
    svg.append(vrstvaOblasti, vrstvaBody, vrstvaKurzor);

    // Stavová věta se do živé oblasti zapisuje s krátkým odkladem, ať čtečka nehlásí každý stisk šipky.
    let casStav = null;
    function hlas(text, ms = 400) {
      clearTimeout(casStav);
      if (!ms) { stav.textContent = text; return; }
      casStav = setTimeout(() => { stav.textContent = text; }, ms);
    }

    function bodSvg(b, test) {
      const cls = `w-kl-bod w-kl-${b.trida}${test ? ' w-kl-test' : ''}`;
      return b.trida === 'a'
        ? `<circle class="${cls}" cx="${sx(b.x)}" cy="${sy(b.y)}" r="2.2"/>`
        : `<rect class="${cls}" x="${(b.x * 100 - 2).toFixed(2)}" y="${((1 - b.y) * 100 - 2).toFixed(2)}" width="4" height="4"/>`;
    }

    function textStavu(uvod) {
      const k = kZPruznosti(pruznost);
      const casti = [uvod, `Pružnost ${pruznost} z 5, model se řídí ${k} nejbližšími body.`];
      if (body.length) casti.push(`Chyba na vlastních (trénovacích) bodech: ${proc(A.chybovost(body, body, k))}, bodů ${body.length}.`);
      else casti.push('Žádné trénovací body, model nemá z čeho vycházet.');
      if (testovaci.length) casti.push(`Chyba na nových (testovacích) bodech: ${proc(A.chybovost(body, testovaci, k))}, bodů ${testovaci.length}.`);
      else casti.push('Nové body zatím nejsou přidané.');
      return casti.filter(Boolean).join(' ');
    }

    function vykresli(uvod) {
      const k = kZPruznosti(pruznost);
      let oblasti = '';
      if (body.length) {
        const s = 1 / MRIZKA;
        for (let i = 0; i < MRIZKA; i++) {
          for (let j = 0; j < MRIZKA; j++) {
            const t = A.klasifikuj(body, { x: (i + 0.5) * s, y: (j + 0.5) * s }, k);
            const x0 = i === 0 ? -3 : i * 5; const y0 = j === MRIZKA - 1 ? -3 : 100 - (j + 1) * 5;
            const w = (i === MRIZKA - 1 ? 103 : (i + 1) * 5 + 0.05) - x0; const h = (j === 0 ? 103 : 100 - j * 5 + 0.05) - y0;
            oblasti += `<rect class="w-kl-oblast w-kl-o-${t}" x="${x0}" y="${y0}" width="${w}" height="${h}"/>`;
          }
        }
      }
      vrstvaOblasti.innerHTML = oblasti;
      vrstvaBody.innerHTML = body.map((b) => bodSvg(b, false)).join('') + testovaci.map((b) => bodSvg(b, true)).join('');
      vrstvaKurzor.setAttribute('transform', `translate(${sx(kurzor.x)} ${sy(kurzor.y)})`);
      tlTest.disabled = testovaci.length > 0;
      hlas(textStavu(uvod), 0);
    }

    function pridej(x, y) {
      if (body.length >= MAX_BODU) { vykresli(`Bodů je už ${MAX_BODU}, víc se nevejde. Obnov data.`); return; }
      const b = { x: mez(x), y: mez(y), trida };
      body.push(b);
      vykresli(`Přidán bod: ${NAZVY[trida]}, počasí ${proc(b.x)}, pohodlí ${proc(b.y)}.`);
    }

    svg.addEventListener('click', (e) => {
      const r = svg.getBoundingClientRect();
      if (!r.width || !r.height) return;
      // viewBox má 3 jednotky okraje na každé straně, aby body na kraji nebyly oříznuté
      kurzor.x = mez(((e.clientX - r.left) / r.width * 106 - 3) / 100);
      kurzor.y = mez(1 - ((e.clientY - r.top) / r.height * 106 - 3) / 100);
      svg.focus({ preventScroll: true });
      pridej(kurzor.x, kurzor.y);
    });
    svg.addEventListener('keydown', (e) => {
      const smer = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (smer) {
        e.preventDefault();
        kurzor.x = mez(Math.round((kurzor.x + smer[0] * KROK) * 100) / 100);
        kurzor.y = mez(Math.round((kurzor.y + smer[1] * KROK) * 100) / 100);
        vrstvaKurzor.setAttribute('transform', `translate(${sx(kurzor.x)} ${sy(kurzor.y)})`);
        hlas(`Kurzor: počasí ${proc(kurzor.x)}, pohodlí ${proc(kurzor.y)}. Mezerou přidáš bod: ${NAZVY[trida]}.`);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        pridej(kurzor.x, kurzor.y);
      }
    });
    el.querySelectorAll('[data-trida]').forEach((b) => b.addEventListener('click', () => {
      trida = b.dataset.trida;
      el.querySelectorAll('[data-trida]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      hlas(`Přidávaný druh bodů: ${NAZVY[trida]}.`, 0);
    }));
    posuvnik.addEventListener('input', () => {
      pruznost = Number(posuvnik.value);
      vykresli('Pružnost změněna.');
    });
    tlTest.addEventListener('click', () => {
      testovaci = kopie(D.testovaci);
      vykresli(`Přidáno ${testovaci.length} nových bodů, které model při učení neviděl.`);
      svg.focus({ preventScroll: true }); // tlačítko se právě vypnulo, fokus by jinak zmizel
    });
    el.querySelector('[data-akce="obnovit"]').addEventListener('click', () => {
      body = kopie(D.trenovaci);
      testovaci = [];
      vykresli('Obnovena připravená data.');
    });
    vykresli('');
  };

  function hydratuj(root) {
    root.querySelectorAll('.widget[data-widget]').forEach((el) => {
      const nazev = el.dataset.widget;
      const fn = REGISTR[nazev];
      if (!fn) {
        el.innerHTML = `<p class="widget-chyba">Widget „${esc(nazev)}“ zatím neexistuje.</p>`;
        return;
      }
      try {
        fn(el, { esc, ik });
      } catch (e) {
        console.error(e);
        el.innerHTML = `<p class="widget-chyba">Widget „${esc(nazev)}“ se nepodařilo spustit.</p>`;
      }
    });
  }

  window.Widgety = { hydratuj, REGISTR };
})();
