/* ============================================
   Diagramy
   - vývojový (flowchart) a sekvenční diagram dostane vzhled kláves a po „Přehrát“ se projde po krocích: ve směru
     šipek, u sekvenčního po zprávách shora dolů (pořadí počítá diagram-kroky.js),
   - ostatní typy se po „Přehrát“ jen plynule objeví,
   - kliknutím se otevře zvětšený (lightbox) s přibližováním a posouváním.
   Funguje nad SVG, které vykreslí Mermaid.
   ============================================ */
(function () {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ik = (n) => `<svg class="i" aria-hidden="true"><use href="/ikony.svg#${n}"/></svg>`;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // ---------------------------------------------------------------
  // Časovač: seznam „tweenů“ { at, dur, run(p), done() } přehraný přes rAF
  // ---------------------------------------------------------------
  const aktivni = new WeakMap(); // svg -> { tweens, token }

  /** Okamžitě ukončí běžící animaci (všechny prvky do konečného stavu). */
  function dokonci(svg) {
    zastavKroky(svg);
    const a = aktivni.get(svg);
    if (!a) return;
    aktivni.delete(svg);
    a.tweens.forEach((t) => { if (!t.hotovo) { t.hotovo = true; t.run(1); t.done && t.done(); } });
  }

  function spust(svg, tweens) {
    dokonci(svg);
    const zaznam = { tweens };
    aktivni.set(svg, zaznam);
    tweens.forEach((t) => t.run(0));
    svg.classList.remove('dg-skryto');
    const konec = tweens.reduce((m, t) => Math.max(m, t.at + t.dur), 0);
    return new Promise((resolve) => {
      let t0 = null;
      const krok = (now) => {
        if (aktivni.get(svg) !== zaznam) return resolve(false);
        // diagram mezitím zmizel ze stránky (přepnutí tématu, jiná lekce)
        if (!svg.isConnected) { aktivni.delete(svg); return resolve(false); }
        if (t0 === null) t0 = now;
        const el = now - t0;
        for (const t of tweens) {
          if (t.hotovo || el < t.at) continue;
          const p = clamp((el - t.at) / t.dur, 0, 1);
          t.run(p);
          if (p >= 1) { t.hotovo = true; t.done && t.done(); }
        }
        if (el <= konec) requestAnimationFrame(krok);
        else { aktivni.delete(svg); resolve(true); }
      };
      requestAnimationFrame(krok);
    });
  }

  // ---------------------------------------------------------------
  // Stavební kameny animací
  // ---------------------------------------------------------------

  /** Prvek se plynule objeví. */
  function objeveni(el, at, dur) {
    const puvodni = el.style.opacity;
    return { at, dur, run(p) { el.style.opacity = String(clamp(p * 1.6, 0, 1)); }, done() { el.style.opacity = puvodni; } };
  }

  // ---------------------------------------------------------------
  // Vývojový diagram (flowchart) jako klávesy
  // ---------------------------------------------------------------
  const typDiagramu = (svg) => svg.dataset.typ || svg.getAttribute('aria-roledescription') || '';
  const jeVyvojovy = (svg) => typDiagramu(svg).startsWith('flowchart');
  const jeSekvencni = (svg) => typDiagramu(svg) === 'sequence';
  const posunPrvku = (el) => {
    const m = /translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)/.exec(el.getAttribute('transform') || '');
    return { x: m ? +m[1] : 0, y: m ? +m[2] : 0 };
  };
  const svgPrvek = (nazev, atributy) => {
    const el = document.createElementNS(SVG_NS, nazev);
    Object.entries(atributy).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  };
  const BOK = 7; // výška boku klávesy; vejde se do místa, které bloku vyměřil Mermaid, takže šipky končí na jejím okraji

  /**
   * Tvar bloku jako dvě stejné plochy pod sebou: horní `plocha(dy)` a bok. Rozměry se čtou z atributů, ne z getBBox(),
   * který je ve sbaleném bloku nulový. Neznámý tvar vrátí null a zůstane, jak ho nakreslil Mermaid.
   */
  function tvarKlavesy(tvar) {
    const cislo = (a) => parseFloat(tvar.getAttribute(a)) || 0;
    const { x: px, y: py } = posunPrvku(tvar);
    if (tvar.tagName === 'rect') {
      const r = { x: cislo('x'), y: cislo('y'), width: cislo('width'), height: cislo('height') - BOK };
      return { plocha: (dy) => svgPrvek('rect', { ...r, y: r.y + dy }) };
    }
    if (tvar.tagName === 'polygon') { // kosočtverec = rozhodnutí
      const body = tvar.getAttribute('points').trim().split(/\s+/).map((b) => b.split(',').map(Number));
      if (body.length !== 4) return null;
      const xs = body.map((b) => b[0] + px), ys = body.map((b) => b[1] + py);
      const [l, p, n, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys) - BOK];
      return { plocha: (dy) => svgPrvek('path', { d: `M${(l + p) / 2},${n + dy} L${p},${(n + d) / 2 + dy} L${(l + p) / 2},${d + dy} L${l},${(n + d) / 2 + dy} Z` }) };
    }
    // válec = úložiště dat: „M0,ry a rx,ry 0,0,0 šířka,0 … l0,výška“
    const v = /^M0,([\d.]+) a([\d.]+),[\d.]+ 0,0,0 ([\d.]+),0 .*? l0,([\d.]+)/.exec(tvar.getAttribute('d') || '');
    if (!v) return null;
    const [ry, rx, sirka, vyska] = v.slice(1).map(Number);
    return {
      plocha: (dy) => svgPrvek('path', { d: `M${px},${py + ry + dy} a${rx},${ry} 0 0 1 ${sirka},0 v${vyska - BOK} a${rx},${ry} 0 0 1 ${-sirka},0 Z` }),
      viko: () => svgPrvek('path', { d: `M${px},${py + ry} a${rx},${ry} 0 0 0 ${sirka},0`, class: 'dg-hrana-viko' }),
    };
  }

  /** Z obsahu prvku udělá popisek klávesy a dá pod něj plochu s bokem. */
  function slozKlavesu(prvek, tvar) {
    const popisek = svgPrvek('g', { transform: `translate(0, ${-BOK / 2})` });
    popisek.append(...prvek.childNodes);
    const [plocha, bok] = [tvar.plocha(0), tvar.plocha(BOK)];
    plocha.setAttribute('class', 'dg-plocha');
    bok.setAttribute('class', 'dg-bok');
    const stisk = svgPrvek('g', { class: 'dg-stisk' });
    stisk.append(plocha, ...(tvar.viko ? [tvar.viko()] : []), popisek);
    prvek.append(bok, stisk);
  }

  /** Vlastní hroty: hrot z Mermaidu má barvu natvrdo a nejde rozsvítit. */
  function pridejHroty(svg) {
    const defs = svgPrvek('defs', {});
    for (const [nazev, trida] of [['klid', 'dg-hrot'], ['ted', 'dg-hrot-ted']]) {
      const hrot = svgPrvek('marker', { id: `${svg.id}-${nazev}`, viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
      hrot.append(svgPrvek('path', { d: 'M0 0L10 5L0 10z', class: trida }));
      defs.append(hrot);
    }
    svg.prepend(defs);
  }

  function oblekniKlavesy(svg) {
    if (svg.classList.contains('dg-klavesy')) return;
    svg.classList.add('dg-klavesy');

    svg.querySelectorAll('g.node').forEach((uzel) => {
      if (uzel.querySelector('.dg-prikaz')) uzel.classList.add('dg-blok-prikaz');
      const puvodni = uzel.querySelector('.label-container');
      const tvar = puvodni && tvarKlavesy(puvodni);
      if (!tvar) return;
      puvodni.remove();
      slozKlavesu(uzel, tvar);
    });

    svg.querySelectorAll('g.cluster').forEach((skupina) => {
      const ram = skupina.querySelector(':scope > rect');
      if (!ram) return;
      ram.setAttribute('class', 'dg-skupina');
      const nazev = skupina.querySelector('.cluster-label');
      if (!nazev) return;
      nazev.setAttribute('transform', `translate(${+ram.getAttribute('x') + 16}, ${+ram.getAttribute('y') + 8})`);
      // mezi popisky šipek: šipka vedoucí přes název ho pak nepřeškrtne
      skupina.closest('.root')?.querySelector(':scope > .edgeLabels')?.append(nazev);
    });

    pridejHroty(svg);
    svg.querySelectorAll('path.flowchart-link').forEach((cara) => {
      cara.classList.add('dg-cara');
      cara.style.strokeDasharray = ''; // Mermaid do vzoru čárek schovává mezeru pro svůj hrot; tečkovaná čára má vzor ve třídě
      nastavHroty(cara, cara, `${svg.id}-klid`);
    });
    odsunPopisky(svg);
  }

  const VYSKA_UCASTNIKA = 54; // i s bokem, stejně jako jednořádkový blok vývojového diagramu

  /** Sekvenční diagram: účastníci jsou klávesy, bloky `par`, `loop` a `alt` mají rám jako skupina. */
  function oblekniSekvenci(svg) {
    if (svg.classList.contains('dg-klavesy')) return;
    svg.classList.add('dg-klavesy', 'dg-sekvence');
    pridejHroty(svg);

    let ubrano = 0;
    svg.querySelectorAll('rect.actor').forEach((ram) => {
      const ucastnik = ram.parentNode;
      ucastnik.classList.add('dg-ucastnik');
      ucastnik.dataset.id = ram.getAttribute('name'); // spodní účastník ho od Mermaidu nemá
      // Mermaid kreslí účastníka vyššího než blok vývojového diagramu: ubere se na straně od zpráv odvrácené
      const [y, vyska] = [+ram.getAttribute('y'), +ram.getAttribute('height')];
      const horni = ram.classList.contains('actor-top');
      const noveY = horni ? y + vyska - VYSKA_UCASTNIKA : y;
      ram.setAttribute('y', noveY);
      ram.setAttribute('height', VYSKA_UCASTNIKA);
      ucastnik.querySelector('text.actor').setAttribute('y', noveY + VYSKA_UCASTNIKA / 2);
      ubrano = vyska - VYSKA_UCASTNIKA;
      const tvar = tvarKlavesy(ram);
      ram.remove();
      slozKlavesu(ucastnik, tvar);
    });
    const vyrez = svg.viewBox.baseVal;
    svg.setAttribute('viewBox', `${vyrez.x} ${vyrez.y + ubrano} ${vyrez.width} ${vyrez.height - 2 * ubrano}`);
    svg.querySelectorAll('.messageLine0, .messageLine1').forEach((cara) => {
      cara.classList.add('dg-cara');
      cara.style.strokeDasharray = ''; // čárky odpovědi má třída .messageLine1
      nastavHroty(cara, cara, `${svg.id}-klid`);
    });
    svg.querySelectorAll('[data-et="control-structure"]').forEach((blok) => {
      const cary = [...blok.querySelectorAll('.loopLine')];
      const souradnice = (osa) => cary.flatMap((c) => [+c.getAttribute(`${osa}1`), +c.getAttribute(`${osa}2`)]);
      const [xs, ys] = [souradnice('x'), souradnice('y')];
      const [x, y] = [Math.min(...xs), Math.min(...ys)];
      cary.slice(0, 4).forEach((c) => c.remove()); // čtyři strany rámu, zbytek dělí jeho části
      blok.prepend(svgPrvek('rect', { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y, class: 'dg-skupina' }));
      blok.querySelector('.labelBox')?.remove();
      const nazev = blok.querySelector('.labelText');
      nazev?.setAttribute('x', x + 16);
      nazev?.setAttribute('y', y + 18); // na řádku s podmínkou
      nazev?.setAttribute('text-anchor', 'start');
      nazev?.removeAttribute('dominant-baseline');
      nazev?.removeAttribute('alignment-baseline');
    });
  }

  function odsunPopisky(svg) {
    const obdelnik = (prvek, tvar, bok) => ({ ...posunPrvku(prvek), w: +tvar.getAttribute('width'), h: +tvar.getAttribute('height') + bok });
    svg.querySelectorAll('.root').forEach((koren) => {
      const bloky = [...koren.querySelectorAll(':scope > .nodes > g.node')].map((u) => [u, u.querySelector('rect.dg-plocha')])
        .filter(([, tvar]) => tvar).map(([u, tvar]) => obdelnik(u, tvar, BOK));
      const popisky = [...koren.querySelectorAll(':scope > .edgeLabels > g.edgeLabel')].map((p) => [p, p.querySelector('foreignObject')])
        .filter(([, text]) => +text?.getAttribute('width'));
      window.DiagramKroky.rozestupPopisky(popisky.map(([p, text]) => obdelnik(p, text, 0)), bloky)
        .forEach(({ x, y }, i) => popisky[i][0].setAttribute('transform', `translate(${x}, ${y})`));
    });
  }

  /** Hroty na stejných koncích, jako je má `vzor` (čára bez šipky zůstane bez nich). */
  function nastavHroty(cara, vzor, id) {
    for (const konec of ['marker-start', 'marker-end']) if (vzor.hasAttribute(konec)) cara.setAttribute(konec, `url(#${id})`);
  }

  /** Zprávy, poznámky a bloky vykresleného sekvenčního diagramu ve stejném tvaru jako grafDiagramu(). */
  function grafSekvence(svg) {
    const uzly = new Map(), hrany = new Map(), doplnky = new Map();
    svg.querySelectorAll('.dg-ucastnik').forEach((el) => uzly.set(el.dataset.id, [...(uzly.get(el.dataset.id) || []), el]));
    const zpravy = [...svg.querySelectorAll('.dg-cara')].map((cara) => {
      const popisky = []; // text zprávy kreslí Mermaid těsně před její čáru, každý řádek zvlášť
      for (let t = cara.previousElementSibling; t?.matches('.messageText'); t = t.previousElementSibling) popisky.push(t);
      hrany.set(cara.dataset.id, { cara, popisky });
      const r = cara.getBBox();
      return { id: cara.dataset.id, y: r.y + r.height / 2, do: cara.dataset.to };
    });
    const doplnek = (prvky, y) => {
      const id = `d${doplnky.size}`;
      doplnky.set(id, prvky);
      return { id, y };
    };
    const poznamky = [...svg.querySelectorAll('rect.note')].map((r) => doplnek([r.parentNode], +r.getAttribute('y')));
    const bloky = [...svg.querySelectorAll('[data-et="control-structure"]')].flatMap((blok) => {
      const ram = blok.querySelector('.dg-skupina');
      const nadpisy = [...blok.querySelectorAll('.sectionTitle')];
      return [
        doplnek([ram, ...blok.querySelectorAll('.labelText, .loopText')], +ram.getAttribute('y')),
        ...[...blok.querySelectorAll('.loopLine')].map((cara, i) => doplnek([cara, nadpisy[i]].filter(Boolean), +cara.getAttribute('y1'))),
      ];
    });
    return { uzly, hrany, doplnky, kroky: window.DiagramKroky.krokySekvence({ zpravy, poznamky, bloky }) };
  }

  /** Bloky, šipky a skupiny vykresleného diagramu pro DiagramKroky.kroky(). */
  function grafDiagramu(svg) {
    const uzly = new Map(), hrany = new Map();
    svg.querySelectorAll('g.node').forEach((el) => {
      const m = /flowchart-(.+)-\d+$/.exec(el.id);
      if (m) uzly.set(m[1], [el]);
    });
    const skupiny = [...svg.querySelectorAll('g.cluster')].map((el) => {
      const r = el.querySelector('.dg-skupina').getBoundingClientRect();
      const uvnitr = ([, [uzel]]) => {
        const u = uzel.getBoundingClientRect();
        const x = u.left + u.width / 2, y = u.top + u.height / 2;
        return x > r.left && x < r.right && y > r.top && y < r.bottom;
      };
      return { id: el.id.slice(svg.id.length + 1), uzly: [...uzly].filter(uvnitr).map(([id]) => id) };
    });
    const znama = [...uzly.keys(), ...skupiny.map((s) => s.id)];
    const popisky = [...svg.querySelectorAll('g.edgeLabel')];
    const seznam = [];
    svg.querySelectorAll('.dg-cara').forEach((cara) => {
      const konce = window.DiagramKroky.konceHrany(cara.dataset.id, znama);
      if (!konce) return;
      hrany.set(cara.dataset.id, { cara, popisky: popisky.filter((p) => p.querySelector(`[data-id="${CSS.escape(cara.dataset.id)}"]`)) });
      seznam.push({ id: cara.dataset.id, ...konce });
    });
    return { uzly, hrany, doplnky: new Map(), kroky: window.DiagramKroky.kroky({ uzly: [...uzly.keys()], hrany: seznam, skupiny }) };
  }

  const prehravane = new Map(); // svg -> značka běhu; jiná nebo žádná značka = běh skončil
  const pauza = (ms) => new Promise((hotovo) => { setTimeout(hotovo, ms); });

  /** Vrátí diagram do klidu, ať přehrávání doběhlo, nebo ne. */
  function zastavKroky(svg) {
    if (!prehravane.delete(svg)) return;
    svg.querySelectorAll('.dg-ceka, .dg-ted').forEach((el) => el.classList.remove('dg-ceka', 'dg-ted'));
    svg.querySelectorAll('.dg-svetlo').forEach((el) => el.remove());
  }

  /** Nakreslí přes šipku oranžovou čáru od začátku ke konci; při omezeném pohybu ji ukáže rovnou. */
  function rozsvitCaru(svg, cara, trvani, plati) {
    const svetlo = cara.cloneNode();
    ['id', 'style', 'marker-start', 'marker-end'].forEach((a) => svetlo.removeAttribute(a));
    svetlo.setAttribute('class', 'dg-svetlo');
    cara.after(svetlo);
    if (reduceMotion) { nastavHroty(svetlo, cara, `${svg.id}-ted`); return pauza(trvani); }
    const L = svetlo.getTotalLength();
    return new Promise((hotovo) => {
      let t0 = null;
      const snimek = (cas) => {
        if (!plati()) return hotovo();
        t0 ??= cas;
        const p = Math.min(1, (cas - t0) / trvani);
        svetlo.style.strokeDasharray = p < 1 ? `${L * easeInOut(p)} ${L + 10}` : '';
        if (p < 1) return requestAnimationFrame(snimek);
        nastavHroty(svetlo, cara, `${svg.id}-ted`);
        hotovo();
      };
      svetlo.style.strokeDasharray = `0 ${L + 10}`;
      requestAnimationFrame(snimek);
    });
  }

  /** Projde diagram po krocích: šipky se nakreslí, jejich cíle se stisknou a svítí do dalšího kroku. */
  async function prehrajKroky(svg) {
    const { uzly, hrany, doplnky, kroky } = jeSekvencni(svg) ? grafSekvence(svg) : grafDiagramu(svg);
    const beh = {};
    prehravane.set(svg, beh);
    const plati = () => prehravane.get(svg) === beh && svg.isConnected;
    svg.querySelectorAll('.node, .dg-cara, g.edgeLabel, .messageText').forEach((el) => el.classList.add('dg-ceka'));
    doplnky.forEach((prvky) => prvky.forEach((el) => el.classList.add('dg-ceka')));
    const trvani = window.DiagramKroky.trvaniKroku(kroky.length);
    for (const krok of kroky) {
      const cary = krok.hrany.map((id) => hrany.get(id));
      cary.forEach(({ cara, popisky }) => {
        cara.classList.remove('dg-ceka');
        popisky.forEach((p) => { p.classList.remove('dg-ceka'); p.classList.add('dg-ted'); });
      });
      krok.doplnky?.forEach((id) => doplnky.get(id).forEach((el) => el.classList.remove('dg-ceka')));
      if (cary.length) svg.dispatchEvent(new CustomEvent('dg-krok', { bubbles: true, detail: cary[0].cara }));
      await Promise.all(cary.map(({ cara }) => rozsvitCaru(svg, cara, trvani * 0.4, plati)));
      if (!plati()) break;
      svg.querySelectorAll('.dg-ted').forEach((el) => el.classList.remove('dg-ted'));
      krok.uzly.flatMap((id) => uzly.get(id)).forEach((el) => { el.classList.remove('dg-ceka'); el.classList.add('dg-ted'); });
      await pauza(trvani * 0.6);
      if (!plati()) break;
      svg.querySelectorAll('.dg-svetlo').forEach((el) => el.remove());
    }
    const dohrano = plati();
    if (prehravane.get(svg) === beh) zastavKroky(svg);
    return dohrano;
  }

  const maKroky = (svg) => jeVyvojovy(svg) || jeSekvencni(svg);
  // Při omezeném pohybu jde přehrát jen diagram po krocích: přepínají se bez pohybu
  const jdePrehrat = (svg) => !reduceMotion || maKroky(svg);

  function popisPrehravani(btn, hraje) {
    const nazev = hraje ? 'Zastavit' : 'Přehrát';
    btn.innerHTML = `${ik(hraje ? 'square' : 'play')}${btn.dataset.akce ? `<span>${nazev}</span>` : ''}`;
    btn.title = `${nazev} animaci`;
    btn.setAttribute('aria-label', `${nazev} animaci`);
  }

  /** Tlačítko Přehrát, u diagramu po krocích během přehrávání Zastavit. `aktualni()` vrací diagram, který je zrovna vidět. */
  async function prepniPrehravani(btn, aktualni) {
    const svg = aktualni();
    if (!svg) return; // diagram se zrovna překresluje (přepnutí tématu, otočení telefonu)
    if (!maKroky(svg)) { prehraj(svg); return; }
    if (prehravane.has(svg)) { zastavKroky(svg); popisPrehravani(btn, false); return; }
    popisPrehravani(btn, true);
    await prehraj(svg);
    // Diagram se mezitím mohl překreslit nebo pustit znovu, rozhoduje ten, který je vidět
    if (!prehravane.has(aktualni())) popisPrehravani(btn, false);
  }

  /** Ostatní typy diagramů: prvky se objeví postupně shora dolů. */
  function osaObecna(svg) {
    const casti = [...svg.children].filter((c) => !['style', 'defs', 'marker', 'title', 'desc'].includes(c.tagName.toLowerCase()));
    return casti.map((c, i) => objeveni(c, i * 90, 500));
  }

  /** Přehraje animaci diagramu. Vrací Promise (true = doběhla celá). */
  function prehraj(svg) {
    if (!svg) return Promise.resolve(false);
    dokonci(svg);
    if (maKroky(svg)) return prehrajKroky(svg);
    if (reduceMotion) { svg.classList.remove('dg-skryto'); return Promise.resolve(true); }
    return spust(svg, osaObecna(svg));
  }

  function nadpisDiagramu(fig) {
    let el = fig;
    for (let i = 0; el && i < 60; i++) {
      let p = el.previousElementSibling;
      while (p) {
        if (/^H[1-4]$/.test(p.tagName)) return p.textContent.trim();
        p = p.previousElementSibling;
      }
      el = el.parentElement;
      if (!el || el.tagName === 'MAIN') break;
    }
    return '';
  }

  let poradiPopisu = 0;
  /**
   * Textová alternativa (WCAG 1.1.1): název podle nadpisu, pod kterým diagram stojí, a popis z popisků
   * v diagramu (`role="img"` je jinak čtečce schová). Diagram s vlastním `accTitle` se nechá, jak je.
   */
  function popisDiagramu(pre, svg, fig) {
    if (svg.querySelector(':scope > title')) return;
    const nadpis = nadpisDiagramu(fig);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', nadpis ? `Diagram: ${nadpis}` : 'Diagram');
    svg.dataset.typ = svg.getAttribute('aria-roledescription') || ''; // podle typu se vybírá animace
    svg.removeAttribute('aria-roledescription');
    const VYBER = '.nodeLabel, .edgeLabel, .cluster-label, text.actor, .messageText, .noteText, .loopText, .labelText';
    const popisky = [...svg.querySelectorAll(VYBER)]
      .filter((el) => !el.querySelector(VYBER))
      .map((el) => {
        const kopie = el.cloneNode(true);
        kopie.querySelectorAll('br').forEach((br) => br.replaceWith(' '));
        return kopie.textContent.replace(/\s+/g, ' ').trim();
      })
      .filter(Boolean);
    pre.querySelector('.dg-popis')?.remove();
    if (!popisky.length) return;
    const popis = document.createElement('span');
    popis.className = 'sr dg-popis';
    popis.id = `dg-popis-${++poradiPopisu}`;
    popis.textContent = `Popisky v diagramu: ${[...new Set(popisky)].join('; ')}.`;
    pre.appendChild(popis);
    svg.setAttribute('aria-describedby', popis.id);
  }

  /**
   * Připraví vykreslený diagram: velikost a ovládání. Diagram je od začátku celý, animaci spouští tlačítko „Přehrát“.
   * Volá se po každém vykreslení Mermaidem (i po přepnutí tématu).
   */
  function priprav(pre) {
    const svg = pre.querySelector('svg');
    const fig = pre.closest('.diagram');
    if (!svg || !fig) return;
    popisDiagramu(pre, svg, fig);
    if (jeVyvojovy(svg)) oblekniKlavesy(svg);
    if (jeSekvencni(svg)) oblekniSekvenci(svg);

    // Velikost: malé diagramy zvětšit (čitelnost), vysoké nenafukovat
    const vb = svg.viewBox && svg.viewBox.baseVal;
    if (vb && vb.width && vb.height) {
      const s = clamp(760 / vb.height, 1, 1.35);
      svg.style.maxWidth = `${Math.round(vb.width * s)}px`;
      fig.dataset.sirka = vb.width;
      fig.dataset.vyska = vb.height;
      // Příliš široký diagram by se zmenšil pod čitelnou míru (písmo 15 px * 0,8 = 12 px):
      // raději ho nechej v 80 % a dovol vodorovný posun uvnitř rámečku (zvětšení klepnutím zůstává).
      const cs = getComputedStyle(fig);
      const dostupna = fig.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const nejmenSirka = Math.round(vb.width * CITELNE);
      // Na telefonu je místo toho v lekci celý jako náhled a čte se zvětšený naležato.
      const nahled = jeNaLezato(vb.width) && innerWidth < innerHeight;
      fig.classList.toggle('dg-nahled', nahled);
      pre.classList.toggle('dg-siroky', !nahled && dostupna > 0 && dostupna < nejmenSirka);
      if (pre.classList.contains('dg-siroky')) {
        svg.style.maxWidth = 'none';
        svg.style.width = `${nejmenSirka}px`;
        // Posuvný rámeček musí jít ovládat klávesnicí.
        pre.setAttribute('tabindex', '0');
        pre.setAttribute('aria-label', 'Diagram, posuň vodorovně');
      } else {
        pre.removeAttribute('tabindex');
        pre.removeAttribute('aria-label');
      }
    }

    if (!fig.querySelector('.dg-ovladani')) {
      fig.insertAdjacentHTML('beforeend', `<div class="dg-ovladani">
        ${jdePrehrat(svg) ? '<button type="button" class="dg-btn" data-akce="prehrat"></button>' : ''}
        <button type="button" class="dg-btn" data-akce="zvetsit" title="Zvětšit diagram" aria-label="Zvětšit diagram">${ik('maximize-2')}<span>Zvětšit</span><span class="dg-cely">Na celou obrazovku</span></button>
      </div>`);
      fig.addEventListener('click', (e) => {
        const btn = e.target.closest('.dg-btn');
        if (btn && btn.dataset.akce === 'prehrat') { prepniPrehravani(btn, () => fig.querySelector('pre.mermaid svg')); return; }
        if (btn && btn.dataset.akce === 'zvetsit') { otevri(fig); return; }
        if (!e.target.closest('pre.mermaid svg')) return;
        if (String(getSelection && getSelection()).trim()) return;
        otevri(fig);
      });
    }
    const tlacitko = fig.querySelector('.dg-btn[data-akce="prehrat"]');
    if (tlacitko) popisPrehravani(tlacitko, false);
  }

  // ---------------------------------------------------------------
  // Lightbox: zvětšený diagram s přibližováním a posouváním
  // ---------------------------------------------------------------
  let lb = null;

  function vytvorLightbox() {
    const d = document.createElement('dialog');
    d.className = 'dg-lightbox';
    d.setAttribute('aria-label', 'Zvětšený diagram');
    d.innerHTML = `
      <div class="dg-lb-lista">
        <span class="dg-lb-titulek"></span>
        <div class="dg-lb-ovl">
          <button type="button" class="dg-btn" data-a="oddalit" title="Oddálit (−)" aria-label="Oddálit">${ik('zoom-out')}</button>
          <span class="dg-lb-zoom" aria-live="polite">100 %</span>
          <button type="button" class="dg-btn" data-a="priblizit" title="Přiblížit (+)" aria-label="Přiblížit">${ik('zoom-in')}</button>
          <button type="button" class="dg-btn" data-a="prizpusobit" title="Přizpůsobit oknu (0)" aria-label="Přizpůsobit oknu">${ik('scan')}</button>
          <button type="button" class="dg-btn" data-a="prehrat"></button>
          <button type="button" class="dg-btn dg-zavrit" data-a="zavrit" title="Zavřít (Esc)" aria-label="Zavřít">${ik('x')}<span>Zavřít</span></button>
        </div>
      </div>
      <div class="dg-lb-platno"><div class="dg-lb-vrstva"></div></div>
      <p class="dg-lb-napoveda">Kolečkem myši přibližuješ, tažením posouváš, dvojklikem přiblížíš vybrané místo. Zavřeš klávesou Esc.</p>`;
    document.body.appendChild(d);

    const platno = d.querySelector('.dg-lb-platno');
    const vrstva = d.querySelector('.dg-lb-vrstva');
    const zoomText = d.querySelector('.dg-lb-zoom');
    const st = { s: 1, x: 0, y: 0, w: 0, h: 0, fit: 1, fig: null, svg: null, otviraSe: false, zaviraSe: false, sledoval: false };

    const pouzij = () => {
      vrstva.style.transform = `translate(${st.x}px, ${st.y}px) scale(${st.s})`;
      zoomText.textContent = `${Math.round(st.s * 100)} %`;
    };
    const prizpusob = () => {
      // Diagram, který by se na telefonu na výšku nedal přečíst, se otočí naležato
      const naVysku = innerWidth < innerHeight;
      const lezato = naVysku && jeNaLezato(st.w);
      d.classList.toggle('dg-lezato', lezato);
      d.classList.toggle('dg-sirka', lezato || (telefon.matches && !naVysku));
      const pw = platno.clientWidth, ph = platno.clientHeight;
      const okraj = telefon.matches ? OKRAJ_TELEFON : 56;
      const naSirku = (pw - okraj) / st.w;
      st.fit = Math.min(naSirku, (ph - okraj) / st.h, 2.6);
      // Na telefonu má přednost čitelnost: vysoký diagram vyplní šířku a posouvá se svisle
      st.s = telefon.matches ? Math.max(st.fit, Math.min(naSirku, CITELNE)) : st.fit;
      st.x = (pw - st.w * st.s) / 2;
      st.y = Math.max((ph - st.h * st.s) / 2, okraj / 2); // vysoký začíná nahoře
    };
    /** Bod na obrazovce v souřadnicích plochy, i když je zvětšení otočené naležato. */
    const naPlose = (e) => {
      const r = platno.getBoundingClientRect();
      return d.classList.contains('dg-lezato') ? { x: e.clientY - r.top, y: r.right - e.clientX } : { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const zoomNa = (cx, cy, f) => {
      const ns = clamp(st.s * f, st.fit * 0.5, 8);
      st.x = cx - (cx - st.x) * (ns / st.s);
      st.y = cy - (cy - st.y) * (ns / st.s);
      st.s = ns;
      pouzij();
    };
    const zoomStred = (f) => zoomNa(platno.clientWidth / 2, platno.clientHeight / 2, f);
    const plynule = (fn) => {
      vrstva.style.transition = 'transform .28s cubic-bezier(.2,.7,.2,1)';
      fn();
      setTimeout(() => { vrstva.style.transition = ''; }, 300);
    };

    const zavri = () => {
      st.otviraSe = false; // zavření dřív, než se celá obrazovka stihla otočit
      if (st.zaviraSe || !d.open) return;
      st.zaviraSe = true;
      dokonci(st.svg);
      const puvodni = st.fig && st.fig.querySelector('pre.mermaid svg');
      const hotovo = () => { opustObrazovku(); d.close(); d.classList.remove('zavira'); vrstva.replaceChildren(); st.zaviraSe = false; };
      if (reduceMotion || telefon.matches || !puvodni || !puvodni.isConnected) return hotovo();
      const r = puvodni.getBoundingClientRect(), pr = platno.getBoundingClientRect();
      d.classList.add('zavira');
      const a = vrstva.animate([
        { transform: vrstva.style.transform },
        { transform: `translate(${r.left - pr.left}px, ${r.top - pr.top}px) scale(${r.width / st.w})` },
      ], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)' });
      a.onfinish = hotovo;
      a.oncancel = hotovo;
    };

    async function prehrajZvetseny(btn) {
      await prepniPrehravani(btn, () => st.svg);
      if (!st.sledoval || !d.open || prehravane.has(st.svg)) return;
      st.sledoval = false;
      plynule(() => { prizpusob(); pouzij(); }); // po přehrání je zase vidět začátek
    }

    d.addEventListener('cancel', (e) => { e.preventDefault(); zavri(); });
    d.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-a]');
      if (!btn) return;
      const a = btn.dataset.a;
      if (a === 'zavrit') zavri();
      else if (a === 'priblizit') plynule(() => zoomStred(1.35));
      else if (a === 'oddalit') plynule(() => zoomStred(1 / 1.35));
      else if (a === 'prizpusobit') plynule(() => { prizpusob(); pouzij(); });
      else if (a === 'prehrat') prehrajZvetseny(btn);
    });
    d.addEventListener('keydown', (e) => {
      if (e.target.closest('button') && (e.key === 'Enter' || e.key === ' ')) return;
      if (e.key === '+' || e.key === '=') { e.preventDefault(); plynule(() => zoomStred(1.35)); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); plynule(() => zoomStred(1 / 1.35)); }
      else if (e.key === '0') { e.preventDefault(); plynule(() => { prizpusob(); pouzij(); }); }
    });

    platno.addEventListener('wheel', (e) => {
      e.preventDefault();
      const bod = naPlose(e);
      zoomNa(bod.x, bod.y, Math.exp(-e.deltaY * 0.0018));
    }, { passive: false });

    let tah = null;
    platno.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      tah = { ...naPlose(e), sx: st.x, sy: st.y };
      platno.setPointerCapture(e.pointerId);
      platno.classList.add('tahne');
    });
    platno.addEventListener('pointermove', (e) => {
      if (!tah) return;
      const bod = naPlose(e);
      st.x = tah.sx + (bod.x - tah.x);
      st.y = tah.sy + (bod.y - tah.y);
      pouzij();
    });
    const konecTahu = () => { tah = null; platno.classList.remove('tahne'); };
    platno.addEventListener('pointerup', konecTahu);
    platno.addEventListener('pointercancel', konecTahu);
    platno.addEventListener('dblclick', (e) => {
      const bod = naPlose(e);
      plynule(() => {
        if (st.s > st.fit * 1.7) { prizpusob(); pouzij(); } else zoomNa(bod.x, bod.y, 2);
      });
    });
    // Vysoký diagram na telefonu: přehrávaný krok u okraje plochy se posune doprostřed
    vrstva.addEventListener('dg-krok', (e) => {
      const ph = platno.clientHeight, vyska = st.h * st.s;
      if (tah || !telefon.matches || vyska <= ph) return;
      const r = e.detail.getBoundingClientRect();
      const bod = naPlose({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
      if (bod.y > ph * 0.2 && bod.y < ph * 0.8) return;
      st.sledoval = true;
      plynule(() => { st.y = clamp(st.y + ph / 2 - bod.y, ph - vyska - OKRAJ_TELEFON / 2, OKRAJ_TELEFON / 2); pouzij(); });
    });
    // Tlačítko Zpět na telefonu ukončí celou obrazovku, zvětšení se zavře s ní
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) zavri(); });
    addEventListener('resize', () => { if (d.open) { prizpusob(); pouzij(); } });

    return { d, platno, vrstva, st, pouzij, prizpusob };
  }

  // Telefon na výšku i naležato. Úzké okno na počítači telefon není, tam se nic neotáčí.
  const telefon = matchMedia('(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 600px)');
  const CITELNE = 0.8; // písmo 15 px * 0,8 = 12 px
  const OKRAJ_TELEFON = 16; // volné místo kolem zvětšeného diagramu, obě strany dohromady
  const RAMECEK_LEKCE = 70; // o tolik je diagram v lekci užší než displej telefonu
  /** Patří diagram na telefonu naležato? Stejně rozhoduje náhled v lekci i zvětšení, ať je telefon natočený jakkoli. */
  const jeNaLezato = (sirkaDiagramu) => telefon.matches && Math.min(innerWidth, innerHeight) - RAMECEK_LEKCE < sirkaDiagramu * CITELNE;

  /** Celá obrazovka naležato. iPhone ji stránce nedovolí, tam zvětšení otočí styl .dg-lezato. */
  async function celaObrazovka() {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation.lock('landscape');
    } catch { /* prohlížeč to neumí nebo nedovolil: zvětšení stejně vyplní celé okno */ }
  }
  function opustObrazovku() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { /* celou obrazovku mezitím ukončil čtenář */ });
  }

  async function otevri(fig) {
    const svg = fig.querySelector('pre.mermaid svg');
    if (!svg) return;
    if (!lb) lb = vytvorLightbox();
    const { d, platno, vrstva, st, pouzij, prizpusob } = lb;
    if (st.otviraSe) return;

    // Případnou rozběhnutou animaci dokončit, ať se klonuje hotový obrázek
    dokonci(svg);
    svg.classList.remove('dg-skryto');
    const vb = svg.viewBox.baseVal;
    st.w = vb.width || svg.getBoundingClientRect().width;
    st.h = vb.height || svg.getBoundingClientRect().height;
    st.fig = fig;
    const klon = svg.cloneNode(true);
    klon.removeAttribute('style');
    klon.setAttribute('width', st.w);
    klon.setAttribute('height', st.h);
    klon.style.width = `${st.w}px`;
    klon.style.height = `${st.h}px`;
    klon.style.maxWidth = 'none';
    st.svg = klon;
    const tlacitko = d.querySelector('[data-a="prehrat"]');
    tlacitko.hidden = !jdePrehrat(svg);
    popisPrehravani(tlacitko, false);
    vrstva.replaceChildren(klon);

    const nadpis = nadpisDiagramu(fig);
    d.querySelector('.dg-lb-titulek').textContent = nadpis ? `Diagram – ${nadpis}` : 'Diagram';
    // Před showModal(): prvek na celé obrazovce by jinak zvětšení překryl
    st.sledoval = false;
    st.otviraSe = true;
    if (jeNaLezato(st.w)) await celaObrazovka();
    if (!st.otviraSe) { opustObrazovku(); return; }
    st.otviraSe = false;
    d.showModal();
    d.querySelector('.dg-zavrit').focus({ preventScroll: true });
    prizpusob();
    pouzij();

    if (reduceMotion || telefon.matches) return;
    const r = svg.getBoundingClientRect(), pr = platno.getBoundingClientRect();
    vrstva.animate([
      { transform: `translate(${r.left - pr.left}px, ${r.top - pr.top}px) scale(${r.width / st.w})` },
      { transform: vrstva.style.transform },
    ], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  window.Diagramy = { priprav, prehraj, otevri };
})();
