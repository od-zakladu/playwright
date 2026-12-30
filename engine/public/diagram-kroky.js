/* ============================================
   Logika diagramů bez DOM: v jakém pořadí se diagram přehraje a co je v něm příkaz.
   Kreslí a přehrává ho diagramy.js; tady je jen to, co jde testovat v Node.
   ============================================ */
(function () {
  'use strict';

  const PRIKAZ = /^(?:npm|npx|node|git)(?: (?!nebo\b)[\w./:@=-]+)*$/;

  /**
   * Obalí příkazy v popiscích vývojového diagramu značkou, podle které mají písmo kódu už při měření v Mermaidu.
   * Zdroj je innerHTML bloku `pre.mermaid`, proto jsou špičaté závorky zapsané jako entity.
   */
  function oznacPrikazy(zdroj) {
    if (!/^\s*(?:flowchart|graph)\s/.test(zdroj)) return zdroj;
    return zdroj.replace(/(\|)?"([^"\n]+)"/g, (cele, naSipce, text) => {
      if (!PRIKAZ.test(text.replace(/&lt;br ?\/?&gt;/g, ' '))) return cele;
      return `${naSipce || ''}"&lt;span class='dg-prikaz${naSipce ? ' dg-stitek' : ''}'&gt;${text}&lt;/span&gt;"`;
    });
  }

  /** Mermaid značí šipku `L_<odkud>_<kam>_<pořadí>`; název smí mít podtržítko, proto se hledá mezi známými. */
  function konceHrany(id, znama) {
    const telo = /^L_(.+)_\d+$/.exec(id || '');
    if (!telo) return null;
    for (const z of znama) {
      const kam = telo[1].startsWith(`${z}_`) ? telo[1].slice(z.length + 1) : '';
      if (znama.includes(kam)) return { z, do: kam };
    }
    return null;
  }

  /**
   * Kroky přehrávání podle šipek. Krok = šipky, které se nakreslí najednou, a bloky, které se pak rozsvítí.
   * Blok přijde na řadu, až když jsou hotové všechny cesty k němu; šipka zpět (cyklus) se kreslí hned po svém začátku.
   * Šipka mezi skupinami vede z bloků, kterými první skupina končí, na bloky, kterými druhá začíná.
   * @param {{uzly: string[], hrany: {id: string, z: string, do: string}[], skupiny: {id: string, uzly: string[]}[]}} graf
   * @returns {{hrany: string[], uzly: string[]}[]}
   */
  function kroky({ uzly, hrany, skupiny }) {
    const cleny = new Map(skupiny.map((s) => [s.id, s.uzly]));
    const okraj = (id, strana, druha) => {
      const vse = cleny.get(id);
      if (!vse) return [id];
      const volne = vse.filter((u) => !hrany.some((h) => h[strana] === u && h[druha] !== u && vse.includes(h[druha])));
      return volne.length ? volne : vse;
    };
    const cesty = hrany.map((h) => ({ id: h.id, z: okraj(h.z, 'z', 'do'), do: okraj(h.do, 'do', 'z'), zpet: false }));

    // Průchod do hloubky: cesta na blok, ze kterého se právě vychází, uzavírá cyklus
    const stav = new Map();
    const projdi = (u) => {
      stav.set(u, 'otevreny');
      for (const c of cesty) {
        if (!c.z.includes(u)) continue;
        for (const v of c.do) {
          if (stav.get(v) === 'otevreny') c.zpet = true;
          else if (!stav.has(v)) projdi(v);
        }
      }
      stav.set(u, 'hotovy');
    };
    const maVstup = (u) => cesty.some((c) => c.do.includes(u));
    [...uzly.filter((u) => !maVstup(u)), ...uzly].forEach((u) => { if (!stav.has(u)) projdi(u); });

    // Pořadí bloku = nejdelší cesta k němu bez šipek zpět
    const poradi = new Map();
    const spocti = (u) => {
      if (!poradi.has(u)) {
        const pred = cesty.filter((c) => !c.zpet && c.do.includes(u)).flatMap((c) => c.z);
        poradi.set(u, Math.max(-1, ...pred.map(spocti)) + 1);
      }
      return poradi.get(u);
    };
    uzly.forEach(spocti);

    const vysledek = [];
    const krok = (i) => (vysledek[i] ??= { hrany: [], uzly: [] });
    uzly.forEach((u) => krok(poradi.get(u)).uzly.push(u));
    cesty.forEach((c) => {
      const k = krok(c.zpet ? Math.max(...c.z.map(spocti)) + 1 : Math.min(...c.do.map(spocti)));
      k.hrany.push(c.id);
      if (c.zpet) c.do.forEach((u) => { if (!k.uzly.includes(u)) k.uzly.push(u); });
    });
    return vysledek;
  }

  /**
   * Kroky sekvenčního diagramu jako u kroky(), navíc s `doplnky`: jedna zpráva a její příjemce, shora dolů.
   * Doplněk se rozsvítí se zprávou: blok nebo jeho část s první zprávou pod svým okrajem, poznámka se zprávou nad sebou.
   * @param {{zpravy: {id: string, y: number, do: string}[], poznamky: {id: string, y: number}[], bloky: {id: string, y: number}[]}} sekvence
   */
  function krokySekvence({ zpravy, poznamky, bloky }) {
    const serazene = [...zpravy].sort((a, b) => a.y - b.y);
    const vysledek = serazene.map((z) => ({ hrany: [z.id], uzly: [z.do], doplnky: [] }));
    if (!vysledek.length) return vysledek;
    bloky.forEach((b) => (vysledek[serazene.findIndex((z) => z.y > b.y)] ?? vysledek.at(-1)).doplnky.push(b.id));
    poznamky.forEach((p) => (vysledek[serazene.findLastIndex((z) => z.y < p.y)] ?? vysledek[0]).doplnky.push(p.id));
    return vysledek;
  }

  /** Délka jednoho kroku v ms: krátký diagram jde klidným tempem, dlouhý se celý vejde do 15 s. */
  const trvaniKroku = (pocet) => Math.min(1500, Math.floor(15000 / Math.max(1, pocet)));

  /**
   * Popisky šipek ({ x, y } je střed, { w, h } rozměr) odsunuté kratší cestou zpod bloků a svisle od sebe.
   * U dvojice protisměrných šipek je Mermaid klade pod bloky a přes sebe.
   */
  function rozestupPopisky(popisky, bloky) {
    const MEZERA = 4;
    const presah = (a, b) => [(a.w + b.w) / 2 - Math.abs(a.x - b.x), (a.h + b.h) / 2 - Math.abs(a.y - b.y)];
    const hotove = [];
    popisky.map((p) => ({ ...p })).forEach((p) => {
      for (const b of bloky) {
        const [px, py] = presah(p, b);
        if (px <= 0 || py <= 0) continue;
        if (px < py) p.x += Math.sign(p.x - b.x) * (px + MEZERA);
        else p.y += Math.sign(p.y - b.y) * (py + MEZERA);
      }
      for (const d of hotove) {
        const [px, py] = presah(p, d);
        if (px <= 0 || py <= 0) continue;
        const smer = Math.sign(p.y - d.y) || 1;
        p.y += smer * py / 2;
        d.y -= smer * py / 2;
      }
      hotove.push(p);
    });
    return hotove;
  }

  globalThis.DiagramKroky = { oznacPrikazy, konceHrany, kroky, krokySekvence, trvaniKroku, rozestupPopisky };
})();
