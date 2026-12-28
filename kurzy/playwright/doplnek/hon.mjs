/**
 * Hon na bugy – logika na straně učebnice.
 *
 * Kolo: učebnice tajně vybere jednu chybu z eshop/bugs-hon.js, čtenářka ji hledá
 * (ručně v prohlížeči), sepíše bug report a napíše test do cviceni/hon/.
 * Ověření: testy v cviceni/hon/ projdou na zdravém e-shopu a aspoň jeden
 * zčervená s tajnou chybou.
 *
 * Zkouška odolnosti: učebnice zapne náhodnou „změnu“ (stabilita) a spustí
 * celou sadu v cviceni/. Testy, které na zdravém e-shopu prošly
 * a se změnou spadly, jsou křehké.
 *
 * Stav se ukládá do postup.json kurzu pod klíčem „hon“ (zápis dělá engine přes ctx.postup).
 * Id aktivní chyby je tam jen zakódované, ať ho při pohledu do souboru hned nevidí.
 *
 * Port z PlaywrightCourse (kurz/lib/hon.mjs). Modul je továrna: cesty a spouštění testů
 * dostává zvenku, nic nebere z globálních konstant.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const HON_SLOZKA = 'cviceni/hon';

export const UROVNE = [
  { id: 'm06', nazev: 'Chyby viditelné v UI', po: 'm06-cp', modul: 'M6 · Akce a aserce' },
  { id: 'm07', nazev: 'Validace a hraniční hodnoty', po: 'm07-cp', modul: 'M7 · Návrh testů' },
  { id: 'm10', nazev: 'Chyby v API', po: 'm10-cp', modul: 'M10 · API testy' },
];

const selhal = (t) => t.status === 'failed' || t.status === 'timedOut';
const klic = (t) => `${t.soubor || ''} › ${t.nazev}`;

/**
 * @param {{ kurzDir: string, spustTest: (soubor: string, volby?: { bug?: string|null, grep?: string|null }) => Promise<any> }} volby
 */
export function vytvorHon({ kurzDir, spustTest }) {
  const require = createRequire(path.join(kurzDir, 'eshop/'));
  const { HON, ZMENY_HON } = require('./bugs-hon.js');
  const { BUGS, setGlobalBug, readGlobalBug } = require('./bugs.js');

  /** Změny pro zkoušku odolnosti: dvě z bug módu + dvě jen pro Hon. */
  const ZMENY = ['pomale-produkty', 'refaktor-css', ...Object.keys(ZMENY_HON)];

  const zakoduj = (id) => Buffer.from(`hon:${id}`).toString('base64');
  const dekoduj = (k) => {
    try {
      const s = Buffer.from(String(k), 'base64').toString('utf8');
      return s.startsWith('hon:') && HON[s.slice(4)] ? s.slice(4) : null;
    } catch {
      return null;
    }
  };

  function honStav(p) {
    p.hon ||= {};
    p.hon.odemceno ||= {};
    p.hon.sbirka ||= {};
    p.hon.odolnost ||= [];
    if (p.hon.aktivni === undefined) p.hon.aktivni = null;
    return p.hon;
  }

  const odemcena = (p, u) => !!((p.lekce && p.lekce[u.po] && p.lekce[u.po].hotovo) || (p.hon && p.hon.odemceno && p.hon.odemceno[u.id]));

  /** Přehled pro stránku Hon na bugy (nic neprozradí o chybách, které ještě nenašla). */
  function prehledHonu(p) {
    const h = honStav(JSON.parse(JSON.stringify(p)));
    const idAktivni = h.aktivni ? dekoduj(h.aktivni.k) : null;
    const sbirka = Object.entries(HON).map(([id, b], i) => {
      const z = h.sbirka[id];
      const znamy = z && (z.chyceno || z.odhaleno);
      return {
        cislo: i + 1,
        uroven: b.uroven,
        stav: z && z.chyceno ? 'chyceno' : z && z.odhaleno ? 'odhaleno' : 'neznamy',
        oblast: znamy ? b.oblast : null,
        odhaleni: znamy ? b.odhaleni : null,
        chyceno: z && z.chyceno || null,
        napovedy: z ? z.napovedy || 0 : 0,
        sadou: !!(z && z.sadou),
        report: znamy ? z.report || null : null,
      };
    });
    const urovne = UROVNE.map((u) => {
      const ids = Object.keys(HON).filter((id) => HON[id].uroven === u.id);
      return {
        ...u,
        odemceno: odemcena(p, u),
        predcasne: !!h.odemceno[u.id] && !(p.lekce && p.lekce[u.po] && p.lekce[u.po].hotovo),
        pocet: ids.length,
        chyceno: ids.filter((id) => h.sbirka[id] && h.sbirka[id].chyceno).length,
      };
    });
    let aktivni = null;
    if (idAktivni) {
      const b = HON[idAktivni];
      const a = h.aktivni;
      aktivni = {
        od: a.od,
        uroven: b.uroven,
        pokusy: a.pokusy || 0,
        napovedy: [a.napovedy >= 1 ? `Oblast: ${b.oblast}` : null, a.napovedy >= 2 ? b.napoveda : null].filter(Boolean),
        odhaleno: a.odhaleno ? { oblast: b.oblast, text: b.odhaleni } : null,
        report: a.report || null,
        globalne: readGlobalBug() === idAktivni,
      };
    }
    return { urovne, sbirka, aktivni, odolnost: h.odolnost, zmen: ZMENY.length, slozka: HON_SLOZKA, slozkaExistuje: fs.existsSync(path.join(kurzDir, HON_SLOZKA)) };
  }

  function vypniPruzkum() {
    const g = readGlobalBug();
    if (g && BUGS[g] && BUGS[g].hon) setGlobalBug(null);
  }

  /** Vybere tajnou chybu pro nové kolo (přednost mají ty, které ještě neviděla). */
  function noveKolo(p, uroven) {
    const h = honStav(p);
    const ok = UROVNE.filter((u) => odemcena(p, u) && (!uroven || u.id === uroven)).map((u) => u.id);
    if (!ok.length) throw Object.assign(new Error('Žádná úroveň zatím není odemčená.'), { status: 400 });
    const kandidati = Object.keys(HON).filter((id) => ok.includes(HON[id].uroven) && !(h.sbirka[id] && h.sbirka[id].chyceno));
    if (!kandidati.length) throw Object.assign(new Error('V odemčených úrovních už máš všechny chyby chycené.'), { status: 409 });
    const nevidene = kandidati.filter((id) => !h.sbirka[id]);
    const z = nevidene.length ? nevidene : kandidati;
    const id = z[Math.floor(Math.random() * z.length)];
    // případný průzkum předchozího kola vypnout
    vypniPruzkum();
    h.aktivni = { k: zakoduj(id), od: new Date().toISOString(), napovedy: 0, pokusy: 0, odhaleno: false, report: null };
  }

  function aktivniId(p) {
    const h = honStav(p);
    return h.aktivni ? dekoduj(h.aktivni.k) : null;
  }

  function napoveda(p) {
    const h = honStav(p);
    if (!aktivniId(p)) throw Object.assign(new Error('Neběží žádné kolo.'), { status: 400 });
    h.aktivni.napovedy = Math.min(2, (h.aktivni.napovedy || 0) + 1);
  }

  function vzdat(p) {
    const h = honStav(p);
    const id = aktivniId(p);
    if (!id) throw Object.assign(new Error('Neběží žádné kolo.'), { status: 400 });
    h.aktivni.odhaleno = true;
    h.sbirka[id] = { ...(h.sbirka[id] || {}), odhaleno: new Date().toISOString(), report: h.aktivni.report || null };
  }

  function ulozReport(p, report) {
    const h = honStav(p);
    if (!aktivniId(p)) throw Object.assign(new Error('Neběží žádné kolo.'), { status: 400 });
    const r = {};
    for (const k of ['nazev', 'kroky', 'ocekavane', 'skutecne', 'zavaznost']) r[k] = String((report && report[k]) || '').slice(0, 4000);
    h.aktivni.report = r;
  }

  function pruzkum(p, zapnout) {
    honStav(p);
    const id = aktivniId(p);
    if (!id) throw Object.assign(new Error('Neběží žádné kolo.'), { status: 400 });
    if (zapnout) setGlobalBug(id, { hon: true });
    else vypniPruzkum();
  }

  /** Uzavře kolo jako chycené. */
  function chyceno(p, id, { sadou = false } = {}) {
    const h = honStav(p);
    const a = h.aktivni || {};
    h.sbirka[id] = {
      ...(h.sbirka[id] || {}),
      chyceno: new Date().toISOString(),
      napovedy: a.napovedy || 0,
      pokusy: (a.pokusy || 0),
      sadou,
      report: a.report || (h.sbirka[id] && h.sbirka[id].report) || null,
    };
    vypniPruzkum();
    h.aktivni = null;
  }

  /**
   * Ověří kolo: testy v cviceni/hon/ musí projít na zdravém e-shopu
   * a aspoň jeden musí zčervenat s tajnou chybou.
   * @param {() => any} nactiPostup
   * @param {(fn: (p: any) => void) => any} upravPostup
   */
  async function overKolo(nactiPostup, upravPostup) {
    const id = aktivniId(nactiPostup());
    if (!id) throw Object.assign(new Error('Neběží žádné kolo. Začni nové.'), { status: 400 });
    const kroky = [];
    if (!fs.existsSync(path.join(kurzDir, HON_SLOZKA))) {
      kroky.push({ nazev: 'Složka s testy existuje', ok: false, vysvetleni: `Složka ${HON_SLOZKA} neexistuje. Vytvoř ji a dej do ní soubor končící .spec.ts.` });
      return { chyceno: false, kroky };
    }
    const zdravy = await spustTest(HON_SLOZKA);
    const pocet = zdravy.testy.filter((t) => t.status !== 'skipped').length;
    let ok1 = zdravy.ok && pocet > 0;
    let v1;
    if (!zdravy.testy.length && zdravy.chybaBehu && /No tests found/i.test(zdravy.chybaBehu)) { ok1 = false; v1 = `V ${HON_SLOZKA} zatím není žádný test.`; }
    else if (!zdravy.testy.length && zdravy.chybaBehu) { ok1 = false; v1 = 'Testy se nepodařilo spustit, nejspíš je v souboru chyba v syntaxi. Podívej se na hlášku.'; }
    else if (!pocet) v1 = 'Ve složce není žádný spustitelný test (všechny jsou přeskočené).';
    else if (!ok1) v1 = 'Na zdravém e-shopu musí všechny testy projít. Některý spadl, takže by hlásil planý poplach. Oprav ho, než budeš lovit dál.';
    else v1 = `Všech ${pocet} test(ů) prošlo na zdravém e-shopu.`;
    kroky.push({ nazev: 'Testy projdou na zdravém e-shopu', ok: ok1, vysvetleni: v1, vysledek: zdravy });

    let ok2 = false;
    if (ok1) {
      const sBugem = await spustTest(HON_SLOZKA, { bug: id });
      ok2 = sBugem.testy.some(selhal);
      kroky.push({
        nazev: 'Aspoň jeden test zčervená s tajným bugem',
        ok: ok2,
        vysvetleni: ok2
          ? 'Chyceno. Tvůj test se zapnutou tajnou chybou zčervenal.'
          : 'S tajnou chybou všechny testy pořád prošly, takže ji zatím nic nehlídá. Najdi ji nejdřív ručně (průzkum v prohlížeči), pak ověř přesně to chování.',
        vysledek: sBugem,
      });
    }

    let odhaleni = null;
    upravPostup((p) => {
      const h = honStav(p);
      if (!h.aktivni || dekoduj(h.aktivni.k) !== id) return;
      h.aktivni.pokusy = (h.aktivni.pokusy || 0) + 1;
      if (ok1 && ok2) {
        odhaleni = { oblast: HON[id].oblast, text: HON[id].odhaleni, report: h.aktivni.report || null };
        chyceno(p, id);
      }
    });
    return { chyceno: ok1 && ok2, kroky, odhaleni };
  }

  /** Spustí celou sadu v cviceni/ zdravě a se zadanou chybou; vrátí testy, které se změnou spadly. */
  async function porovnejSadu(bug) {
    const zdravy = await spustTest('cviceni');
    const prosly = new Set(zdravy.testy.filter((t) => t.status === 'passed').map(klic));
    const sBugem = await spustTest('cviceni', { bug });
    const spadly = sBugem.testy.filter((t) => selhal(t) && prosly.has(klic(t)))
      .map((t) => ({ soubor: t.soubor, nazev: t.nazev, chyba: t.chyba }));
    return { zaklad: prosly.size, spadly, chybaBehu: zdravy.chybaBehu && !zdravy.testy.length ? zdravy.chybaBehu : null };
  }

  /** „Chytila by to moje stávající sada?“ – celá sada s tajnou chybou. */
  async function overSadou(nactiPostup, upravPostup) {
    const id = aktivniId(nactiPostup());
    if (!id) throw Object.assign(new Error('Neběží žádné kolo. Začni nové.'), { status: 400 });
    const r = await porovnejSadu(id);
    const chytila = r.spadly.length > 0;
    let odhaleni = null;
    upravPostup((p) => {
      const h = honStav(p);
      if (!h.aktivni || dekoduj(h.aktivni.k) !== id) return;
      if (chytila) {
        odhaleni = { oblast: HON[id].oblast, text: HON[id].odhaleni, report: h.aktivni.report || null };
        chyceno(p, id, { sadou: true });
      }
    });
    return { ...r, chytila, odhaleni };
  }

  /** Zkouška odolnosti: náhodná změna, celá sada; křehké = prošly zdravě, se změnou spadly. */
  async function zkouskaOdolnosti(nactiPostup, upravPostup) {
    const h = honStav(nactiPostup());
    const vyzkousene = new Set(h.odolnost.map((o) => o.zmena));
    const nove = ZMENY.filter((z) => !vyzkousene.has(z));
    const pool = nove.length ? nove : ZMENY;
    const zmena = pool[Math.floor(Math.random() * pool.length)];
    const r = await porovnejSadu(zmena);
    const b = BUGS[zmena];
    const zaznam = {
      datum: new Date().toISOString(),
      zmena,
      nazev: b.nazev,
      popis: b.popis,
      zaklad: r.zaklad,
      krehke: r.spadly.map((t) => ({ soubor: t.soubor, nazev: t.nazev })),
    };
    upravPostup((p) => { honStav(p).odolnost.push(zaznam); });
    return { ...zaznam, krehke: r.spadly, chybaBehu: r.chybaBehu };
  }

  function odemknout(p, uroven) {
    const h = honStav(p);
    if (!UROVNE.some((u) => u.id === uroven)) throw Object.assign(new Error('Neznámá úroveň.'), { status: 400 });
    h.odemceno[uroven] = new Date().toISOString();
  }

  return {
    HON, prehledHonu, noveKolo, aktivniId, napoveda, vzdat, ulozReport, pruzkum,
    overKolo, overSadou, zkouskaOdolnosti, odemknout,
  };
}
