/* ============================================
   Animované diagramy
   - diagram se při prvním zobrazení postupně „nakreslí“ (uzly, šipky, zprávy),
     pak zůstane jako statický obrázek,
   - kliknutím se otevře zvětšený (lightbox) s přibližováním a posouváním.
   Funguje nad SVG, které vykreslí Mermaid (flowchart, sequenceDiagram);
   ostatní typy diagramů se jen plynule objeví.
   ============================================ */
(function () {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ik = (n) => `<svg class="i" aria-hidden="true"><use href="/ikony.svg#${n}"/></svg>`;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = {
    out: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    back: (t) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  };

  // ---------------------------------------------------------------
  // Časovač: seznam „tweenů“ { at, dur, run(p), done() } přehraný přes rAF
  // ---------------------------------------------------------------
  const aktivni = new WeakMap(); // svg -> { tweens, token }

  /** Okamžitě dokončí běžící animaci (všechny prvky do konečného stavu). */
  function dokonci(svg) {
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

  /** Prvek se objeví: průhlednost + posun + mírné zvětšení. Prvek nesmí mít atribut transform. */
  function objeveni(el, at, dur, { y = 0, s = 1, zpruzne = false } = {}) {
    const puvodni = { o: el.style.opacity, t: el.style.transform, tb: el.style.transformBox, to: el.style.transformOrigin };
    const pohyb = y !== 0 || s !== 1;
    return {
      at, dur,
      run(p) {
        el.style.opacity = String(clamp(p * 1.6, 0, 1));
        if (pohyb) {
          const e = zpruzne ? ease.back(p) : ease.out(p);
          el.style.transformBox = 'fill-box';
          el.style.transformOrigin = 'center';
          el.style.transform = `translate(0px, ${(y * (1 - e)).toFixed(2)}px) scale(${(s + (1 - s) * e).toFixed(4)})`;
        }
      },
      done() {
        el.style.opacity = puvodni.o;
        el.style.transform = puvodni.t;
        el.style.transformBox = puvodni.tb;
        el.style.transformOrigin = puvodni.to;
      },
    };
  }

  /** Obsah skupiny s atributem transform zabalí do vnitřní <g>, aby šel animovat transform. */
  function obal(g) {
    const prvni = g.firstElementChild;
    if (prvni && prvni.classList.contains('dg-obal') && g.children.length === 1) return prvni;
    const w = document.createElementNS(SVG_NS, 'g');
    w.setAttribute('class', 'dg-obal');
    while (g.firstChild) w.appendChild(g.firstChild);
    g.appendChild(w);
    return w;
  }

  /** Odhalí přerušovanou čáru do délky v (zachová původní vzor čárek). */
  function vzorDo(vzor, v, L) {
    const out = [];
    let s = 0, i = 0;
    while (s < v && out.length < 6000) {
      const seg = vzor[i % vzor.length];
      if (i % 2 === 0) {
        const d = Math.min(seg, v - s);
        out.push(d);
        if (d < seg) break;
      } else out.push(seg);
      s += seg;
      i++;
    }
    if (out.length % 2 === 0) out.push(0);
    out.push(L + 10);
    return out.map((n) => +n.toFixed(2)).join(' ');
  }

  /** Čára (path/line) se „nakreslí“ od začátku ke konci, volitelně s putující tečkou. */
  function kresba(el, at, dur, { tecka = true } = {}) {
    let L = 0;
    try { L = el.getTotalLength(); } catch (e) { L = 0; }
    if (!L) return objeveni(el, at, dur);
    const puvodni = {
      da: el.style.strokeDasharray, dof: el.style.strokeDashoffset, o: el.style.opacity,
      me: el.getAttribute('marker-end'), ms: el.getAttribute('marker-start'),
    };
    const cs = getComputedStyle(el).strokeDasharray;
    let vzor = cs && cs !== 'none' ? cs.split(/[\s,]+/).map(parseFloat).filter((n) => !isNaN(n)) : [];
    if (vzor.length % 2) vzor = vzor.concat(vzor);
    const plna = !vzor.length || vzor.every((n) => n === 0) || vzor.reduce((a, b) => a + b, 0) <= 0;
    let kruh = null;
    return {
      at, dur,
      run(p) {
        const e = ease.inOut(p);
        const v = L * e;
        if (puvodni.me) el.removeAttribute('marker-end');
        if (puvodni.ms) el.removeAttribute('marker-start');
        el.style.opacity = p <= 0 ? '0' : puvodni.o;
        el.style.strokeDashoffset = '0';
        el.style.strokeDasharray = plna ? `${v.toFixed(2)} ${(L + 10).toFixed(2)}` : vzorDo(vzor, v, L);
        if (tecka && p > 0 && p < 1) {
          if (!kruh) {
            kruh = document.createElementNS(SVG_NS, 'circle');
            kruh.setAttribute('class', 'dg-tecka');
            kruh.setAttribute('r', '4.5');
            el.parentNode.appendChild(kruh);
          }
          const bod = el.getPointAtLength(v);
          kruh.setAttribute('cx', bod.x.toFixed(2));
          kruh.setAttribute('cy', bod.y.toFixed(2));
          kruh.style.opacity = String(Math.min(1, p / 0.12, (1 - p) / 0.18));
        }
      },
      done() {
        if (kruh) { kruh.remove(); kruh = null; }
        el.style.strokeDasharray = puvodni.da;
        el.style.strokeDashoffset = puvodni.dof;
        el.style.opacity = puvodni.o;
        if (puvodni.me) el.setAttribute('marker-end', puvodni.me);
        if (puvodni.ms) el.setAttribute('marker-start', puvodni.ms);
      },
    };
  }

  const stred = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const vzdalenostOdObdelniku = (r, b) => {
    const dx = Math.max(r.left - b.x, 0, b.x - r.right);
    const dy = Math.max(r.top - b.y, 0, b.y - r.bottom);
    return Math.hypot(dx, dy);
  };
  const naObrazovku = (el, len) => {
    const p = el.getPointAtLength(len);
    const m = el.getScreenCTM();
    return m ? new DOMPoint(p.x, p.y).matrixTransform(m) : { x: p.x, y: p.y };
  };

  // ---------------------------------------------------------------
  // Vývojový diagram (flowchart): uzly v pořadí toku, šipky se kreslí mezi nimi
  // ---------------------------------------------------------------
  function osaFlowchart(svg) {
    const uzly = [...svg.querySelectorAll('g.node')];
    const hrany = [...new Set(svg.querySelectorAll('.edgePaths > path, path.flowchart-link'))];
    const popisky = [...svg.querySelectorAll('g.edgeLabel')];
    const clustery = [...svg.querySelectorAll('g.cluster')];
    if (!uzly.length) return osaObecna(svg);

    const rect = uzly.map((u) => u.getBoundingClientRect());
    const stredy = rect.map(stred);
    const xs = stredy.map((c) => c.x), ys = stredy.map((c) => c.y);
    const vodorovne = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
    const osa = (i) => (vodorovne ? stredy[i].x : stredy[i].y);
    const napric = (i) => (vodorovne ? stredy[i].y : stredy[i].x);
    const nejblizsi = (b) => {
      let best = 0, d = Infinity;
      rect.forEach((r, i) => { const x = vzdalenostOdObdelniku(r, b); if (x < d) { d = x; best = i; } });
      return best;
    };

    // Hrany -> (odkud, kam) podle geometrie (koncové body cesty)
    const info = hrany.map((h) => {
      let L = 0;
      try { L = h.getTotalLength(); } catch (e) { /* prázdná cesta */ }
      if (!L) return { h, u: -1, v: -1, zpet: true, L: 0 };
      return { h, L, u: nejblizsi(naObrazovku(h, 0)), v: nejblizsi(naObrazovku(h, L)), zpet: false, stred: naObrazovku(h, L / 2) };
    });

    // DFS: hrany vedoucí zpět (cykly) se nakreslí až nakonec
    const n = uzly.length;
    const ven = Array.from({ length: n }, () => []);
    const vstup = new Array(n).fill(0);
    info.forEach((e, k) => {
      if (e.u < 0 || e.u === e.v) { e.zpet = true; return; }
      ven[e.u].push(k);
      vstup[e.v]++;
    });
    const stav = new Array(n).fill(0);
    const dfs = (i) => {
      stav[i] = 1;
      for (const k of ven[i]) {
        const v = info[k].v;
        if (stav[v] === 1) info[k].zpet = true;
        else if (stav[v] === 0) dfs(v);
      }
      stav[i] = 2;
    };
    [...Array(n).keys()]
      .sort((a, b) => (vstup[a] === 0 ? 0 : 1) - (vstup[b] === 0 ? 0 : 1) || osa(a) - osa(b))
      .forEach((i) => { if (!stav[i]) dfs(i); });

    // Pořadí = nejdelší cesta od začátku (bez zpětných hran)
    const dovnitr = Array.from({ length: n }, () => []);
    info.forEach((e) => { if (!e.zpet) dovnitr[e.v].push(e.u); });
    const rank = new Array(n).fill(-1);
    const spoctiRank = (i) => {
      if (rank[i] >= 0) return rank[i];
      rank[i] = 0;
      rank[i] = dovnitr[i].reduce((m, u) => Math.max(m, spoctiRank(u) + 1), 0);
      return rank[i];
    };
    for (let i = 0; i < n; i++) spoctiRank(i);
    const maxRank = Math.max(...rank);

    const S = clamp(3800 / (maxRank + 1), 300, 640);
    const cas = new Array(n);
    for (let r = 0; r <= maxRank; r++) {
      const vRanku = [...Array(n).keys()].filter((i) => rank[i] === r).sort((a, b) => napric(a) - napric(b));
      vRanku.forEach((i, j) => { cas[i] = r * S + j * 70; });
    }

    const tweens = [];
    let konecUzlu = 0;
    uzly.forEach((u, i) => {
      tweens.push(objeveni(obal(u), cas[i], 540, { y: vodorovne ? 0 : -6, s: 0.8, zpruzne: true }));
      konecUzlu = Math.max(konecUzlu, cas[i] + 540);
    });

    // Skupiny (subgraph) se objeví těsně před svým prvním uzlem
    clustery.forEach((c) => {
      const r = c.getBoundingClientRect();
      const uvnitr = stredy.map((s, i) => (s.x >= r.left && s.x <= r.right && s.y >= r.top && s.y <= r.bottom ? cas[i] : Infinity));
      const at = Math.max(0, Math.min(...uvnitr) - 220);
      tweens.push(objeveni(c, Number.isFinite(at) ? at : 0, 600));
    });

    let zpetI = 0;
    info.forEach((e) => {
      if (!e.L) { e.at = konecUzlu; e.dur = 300; tweens.push(objeveni(e.h, e.at, e.dur)); return; }
      if (e.zpet || cas[e.v] <= cas[e.u]) {
        e.at = konecUzlu + zpetI++ * S * 0.4;
        e.dur = Math.max(650, S);
      } else {
        e.at = cas[e.u] + S * 0.35;
        e.dur = Math.max(220, cas[e.v] + S * 0.08 - e.at);
      }
      tweens.push(kresba(e.h, e.at, e.dur));
    });

    // Popisky hran: v půlce kreslení své hrany
    popisky.forEach((l) => {
      const c = stred(l.getBoundingClientRect());
      let best = null, d = Infinity;
      info.forEach((e) => { if (e.stred) { const x = Math.hypot(e.stred.x - c.x, e.stred.y - c.y); if (x < d) { d = x; best = e; } } });
      const at = best ? best.at + best.dur * 0.45 : konecUzlu;
      const cil = l.hasAttribute('transform') ? obal(l) : l;
      tweens.push(objeveni(cil, at, 380, { s: 0.85 }));
    });

    return tweens;
  }

  // ---------------------------------------------------------------
  // Sekvenční diagram: účastníci, jejich čáry života, pak zprávy shora dolů
  // ---------------------------------------------------------------
  function osaSequence(svg) {
    const tweens = [];
    const sloupce = [], spodni = [], zpravy = [], texty = [], ostatni = [];
    const PRESKOCIT = new Set(['style', 'defs', 'marker', 'title', 'desc', 'symbol']);

    [...svg.children].forEach((c) => {
      const tag = c.tagName.toLowerCase();
      if (PRESKOCIT.has(tag)) return;
      const cls = c.getAttribute('class') || '';
      if (c.querySelector && c.querySelector('line.actor-line')) { sloupce.push(c); return; }
      if (c.querySelector && c.querySelector('.actor-bottom')) { spodni.push(c); return; }
      if (/\bmessageLine[01]\b/.test(cls)) { zpravy.push(c); return; }
      if (/\bmessageText\b/.test(cls)) { texty.push(c); return; }
      const r = c.getBoundingClientRect();
      if (!r.width && !r.height) return;
      ostatni.push(c);
    });

    const x = (el) => el.getBoundingClientRect().left;
    sloupce.sort((a, b) => x(a) - x(b));
    spodni.sort((a, b) => x(a) - x(b));

    sloupce.forEach((g, j) => {
      const box = g.querySelector('g[id^="root-"]') || g.querySelector('rect.actor-top')?.parentNode;
      const cara = g.querySelector('line.actor-line');
      if (box && box !== g && !box.hasAttribute('transform')) tweens.push(objeveni(box, j * 110, 480, { y: -10, s: 0.92, zpruzne: true }));
      else tweens.push(objeveni(g, j * 110, 480));
      if (cara) tweens.push(kresba(cara, 220 + j * 110, 700, { tecka: false }));
    });
    spodni.forEach((g, j) => tweens.push(objeveni(g, 720 + j * 110, 420, { y: 8 })));

    const yZpravy = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    const serazene = zpravy.map((z) => ({ z, y: yZpravy(z) })).sort((a, b) => a.y - b.y);
    const zaklad = 260 + Math.max(sloupce.length, 1) * 110 + 520;
    const krok = clamp(4800 / Math.max(serazene.length, 1), 420, 760);
    serazene.forEach((m, k) => {
      m.at = zaklad + k * krok;
      tweens.push(kresba(m.z, m.at, krok * 0.72));
    });

    // Text zprávy patří k nejbližší následující čáře (Mermaid ho kreslí těsně před ni)
    texty.forEach((t) => {
      let dalsi = t.nextElementSibling;
      while (dalsi && !zpravy.includes(dalsi)) dalsi = dalsi.nextElementSibling;
      const m = serazene.find((s) => s.z === dalsi);
      const at = m ? m.at - 60 : zaklad;
      tweens.push(objeveni(t, Math.max(0, at), 380, { y: 6 }));
    });

    // Poznámky, smyčky, aktivace… se objeví těsně před první zprávou pod svým horním okrajem
    const posledni = serazene.length ? serazene[serazene.length - 1].at + krok : zaklad;
    ostatni.forEach((o) => {
      const top = o.getBoundingClientRect().top;
      const m = serazene.find((s) => s.y >= top - 2);
      const at = m ? m.at - 140 : posledni;
      const pohyb = !o.hasAttribute('transform');
      tweens.push(objeveni(o, Math.max(0, at), 420, pohyb ? { s: 0.97 } : {}));
    });

    return tweens;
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
    if (reduceMotion) { svg.classList.remove('dg-skryto'); return Promise.resolve(true); }
    const typ = svg.dataset.typ || svg.getAttribute('aria-roledescription') || '';
    let tweens;
    try {
      tweens = typ.startsWith('flowchart') ? osaFlowchart(svg)
        : typ === 'sequence' ? osaSequence(svg)
          : osaObecna(svg);
    } catch (e) {
      console.warn('Animace diagramu selhala, zobrazuji ho bez ní', e);
      svg.classList.remove('dg-skryto');
      return Promise.resolve(false);
    }
    return spust(svg, tweens);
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
      const nejmenSirka = Math.round(vb.width * 0.8);
      pre.classList.toggle('dg-siroky', dostupna > 0 && dostupna < nejmenSirka);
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
        ${reduceMotion ? '' : `<button type="button" class="dg-btn" data-akce="prehrat" title="Přehrát animaci" aria-label="Přehrát animaci">${ik('play')}<span>Přehrát</span></button>`}
        <button type="button" class="dg-btn" data-akce="zvetsit" title="Zvětšit diagram" aria-label="Zvětšit diagram">${ik('maximize-2')}<span>Zvětšit</span></button>
      </div>`);
      fig.addEventListener('click', (e) => {
        const btn = e.target.closest('.dg-btn');
        const aktualni = fig.querySelector('pre.mermaid svg');
        if (btn && btn.dataset.akce === 'prehrat') { prehraj(aktualni); return; }
        if (btn && btn.dataset.akce === 'zvetsit') { otevri(fig); return; }
        if (!e.target.closest('pre.mermaid svg')) return;
        if (String(getSelection && getSelection()).trim()) return;
        otevri(fig);
      });
    }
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
          ${reduceMotion ? '' : `<button type="button" class="dg-btn" data-a="prehrat" title="Přehrát animaci" aria-label="Přehrát animaci">${ik('play')}</button>`}
          <button type="button" class="dg-btn dg-zavrit" data-a="zavrit" title="Zavřít (Esc)" aria-label="Zavřít">${ik('x')}<span>Zavřít</span></button>
        </div>
      </div>
      <div class="dg-lb-platno"><div class="dg-lb-vrstva"></div></div>
      <p class="dg-lb-napoveda">Kolečkem myši přibližuješ, tažením posouváš, dvojklikem přiblížíš vybrané místo. Zavřeš klávesou Esc.</p>`;
    document.body.appendChild(d);

    const platno = d.querySelector('.dg-lb-platno');
    const vrstva = d.querySelector('.dg-lb-vrstva');
    const zoomText = d.querySelector('.dg-lb-zoom');
    const st = { s: 1, x: 0, y: 0, w: 0, h: 0, fit: 1, fig: null, svg: null, zaviraSe: false };

    const pouzij = () => {
      vrstva.style.transform = `translate(${st.x}px, ${st.y}px) scale(${st.s})`;
      zoomText.textContent = `${Math.round(st.s * 100)} %`;
    };
    const prizpusob = () => {
      const pw = platno.clientWidth, ph = platno.clientHeight;
      st.fit = Math.min((pw - 56) / st.w, (ph - 56) / st.h, 2.6);
      st.s = st.fit;
      st.x = (pw - st.w * st.s) / 2;
      st.y = (ph - st.h * st.s) / 2;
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
      if (st.zaviraSe || !d.open) return;
      st.zaviraSe = true;
      dokonci(st.svg);
      const puvodni = st.fig && st.fig.querySelector('pre.mermaid svg');
      const hotovo = () => { d.close(); d.classList.remove('zavira'); vrstva.replaceChildren(); st.zaviraSe = false; };
      if (reduceMotion || !puvodni || !puvodni.isConnected) return hotovo();
      const r = puvodni.getBoundingClientRect(), pr = platno.getBoundingClientRect();
      d.classList.add('zavira');
      const a = vrstva.animate([
        { transform: vrstva.style.transform },
        { transform: `translate(${r.left - pr.left}px, ${r.top - pr.top}px) scale(${r.width / st.w})` },
      ], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)' });
      a.onfinish = hotovo;
      a.oncancel = hotovo;
    };

    d.addEventListener('cancel', (e) => { e.preventDefault(); zavri(); });
    d.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-a]');
      if (!btn) return;
      const a = btn.dataset.a;
      if (a === 'zavrit') zavri();
      else if (a === 'priblizit') plynule(() => zoomStred(1.35));
      else if (a === 'oddalit') plynule(() => zoomStred(1 / 1.35));
      else if (a === 'prizpusobit') plynule(() => { prizpusob(); pouzij(); });
      else if (a === 'prehrat') prehraj(st.svg);
    });
    d.addEventListener('keydown', (e) => {
      if (e.target.closest('button') && (e.key === 'Enter' || e.key === ' ')) return;
      if (e.key === '+' || e.key === '=') { e.preventDefault(); plynule(() => zoomStred(1.35)); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); plynule(() => zoomStred(1 / 1.35)); }
      else if (e.key === '0') { e.preventDefault(); plynule(() => { prizpusob(); pouzij(); }); }
    });

    platno.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = platno.getBoundingClientRect();
      zoomNa(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0018));
    }, { passive: false });

    let tah = null;
    platno.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      tah = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y };
      platno.setPointerCapture(e.pointerId);
      platno.classList.add('tahne');
    });
    platno.addEventListener('pointermove', (e) => {
      if (!tah) return;
      st.x = tah.sx + (e.clientX - tah.x);
      st.y = tah.sy + (e.clientY - tah.y);
      pouzij();
    });
    const konecTahu = () => { tah = null; platno.classList.remove('tahne'); };
    platno.addEventListener('pointerup', konecTahu);
    platno.addEventListener('pointercancel', konecTahu);
    platno.addEventListener('dblclick', (e) => {
      const r = platno.getBoundingClientRect();
      plynule(() => {
        if (st.s > st.fit * 1.7) { prizpusob(); pouzij(); } else zoomNa(e.clientX - r.left, e.clientY - r.top, 2);
      });
    });
    addEventListener('resize', () => { if (d.open) { prizpusob(); pouzij(); } });

    return { d, platno, vrstva, st, pouzij, prizpusob };
  }

  function otevri(fig) {
    const svg = fig.querySelector('pre.mermaid svg');
    if (!svg) return;
    if (!lb) lb = vytvorLightbox();
    const { d, platno, vrstva, st, pouzij, prizpusob } = lb;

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
    vrstva.replaceChildren(klon);

    const nadpis = nadpisDiagramu(fig);
    d.querySelector('.dg-lb-titulek').textContent = nadpis ? `Diagram – ${nadpis}` : 'Diagram';
    d.showModal();
    d.querySelector('.dg-zavrit').focus({ preventScroll: true });
    prizpusob();
    pouzij();

    if (reduceMotion) return;
    const r = svg.getBoundingClientRect(), pr = platno.getBoundingClientRect();
    vrstva.animate([
      { transform: `translate(${r.left - pr.left}px, ${r.top - pr.top}px) scale(${r.width / st.w})` },
      { transform: vrstva.style.transform },
    ], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  window.Diagramy = { priprav, prehraj, otevri };
})();
