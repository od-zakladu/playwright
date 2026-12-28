/**
 * Ověřování cvičení: spustí Playwright test (normálně a případně s bugem)
 * a vyhodnotí, jestli cvičení splňuje podmínky.
 *
 * Port z PlaywrightCourse (kurz/lib/overeni.mjs). Cesty se berou z `kurzDir` (složka kurzu)
 * a `root` (kořen hubu, kde je node_modules a playwright.config.ts), žádné globální konstanty.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const stripAnsi = (s) => String(s || '').replace(/\u001b\[[0-9;]*m/g, '');
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** E-shopové moduly jsou CommonJS ve složce eshop/ kurzu. */
export function nactiEshop(kurzDir) {
  const require = createRequire(path.join(kurzDir, 'eshop/'));
  return {
    ...require('./bugs.js'),
    SKRYTE: require('./bugs-skryte.js').SKRYTE,
    HON: require('./bugs-hon.js').HON,
    ZMENY_HON: require('./bugs-hon.js').ZMENY_HON,
  };
}

/**
 * Všechna cvičení kurzu podle frontmatteru lekcí: mapa id -> definice (s `modul` a `lekce`).
 * Parsování lekcí bere z enginu, který doplňku zpřístupňuje `root`.
 */
export async function nactiVsechnaCviceni({ kurzDir, root }) {
  const { loadModuly, parseFrontmatter } = await import(pathToFileURL(path.join(root, 'engine', 'lib', 'obsah.mjs')).href);
  const mapa = {};
  for (const modul of loadModuly(kurzDir)) {
    for (const l of modul.lekce) {
      if (l.typ === 'chyba') continue;
      let meta;
      try {
        const full = path.join(root, l.soubor);
        ({ meta } = parseFrontmatter(fs.readFileSync(full, 'utf8'), full));
      } catch {
        continue;
      }
      for (const c of meta.cviceni || []) mapa[c.id] = { ...c, modul: modul.id, lekce: l.id };
    }
  }
  return mapa;
}

/**
 * Kontrola startovního souboru cvičení `od_ai`: soubor od AI musí ověřením neprojít,
 * jinak by cvičení nic nenaučilo. `overeni` je výsledek `vytvorOvereni`.
 * @returns {Promise<{ ok: boolean, radek: string }>}
 */
export async function kontrolaStartuOdAi(def, overeni) {
  const r = await overeni.overCviceni(def, { soubor: def.soubor });
  return r.splneno
    ? { ok: false, radek: `startovní soubor ${def.id} projde ověřením, cvičení nic neučí` }
    : { ok: true, radek: `start ${def.id}: neprojde (správně)` };
}

/**
 * @param {{ kurzDir: string, root: string, spawnFn?: typeof spawn, spustTest?: Function }} volby
 *   `spustTest` je jen pro testy: nahradí spouštění Playwrightu.
 * @returns {{ spustTest: Function, overCviceni: Function, overReseni: Function }}
 */
export function vytvorOvereni({ kurzDir, root, spawnFn = spawn, spustTest: vlastniSpustTest } = {}) {
  const { BUGS, SKRYTE } = nactiEshop(kurzDir);
  const PW_CLI = path.join(root, 'node_modules', '@playwright', 'test', 'cli.js');
  const reseniDir = path.join(kurzDir, 'reseni');

  /** Spustí `playwright test <soubor>` (cesta vůči kurzDir) a vrátí shrnutí výsledků. */
  function spustTestPw(soubor, { bug = null, grep = null, reseni } = {}) {
    return new Promise((resolve) => {
      // Každý běh má vlastní výstupní složku, aby se souběžné běhy nepřepisovaly
      const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-overeni-'));
      const plna = path.resolve(kurzDir, soubor);
      // Filtr ukotvený na absolutní cestu, jinak by "projekt" chytil i složku "Projekty" výš v cestě
      const abs = plna.split(path.sep).join('/').replace(/\/+$/, '');
      const jeSlozka = fs.existsSync(plna) && fs.statSync(plna).isDirectory();
      const filtr = `/^${esc(abs)}${jeSlozka ? '/' : '$'}/i`;
      const args = [PW_CLI, 'test', filtr, '--reporter=json', '--project=chromium', `--output=${outDir}`];
      if (grep) args.push('--grep', grep);
      if (process.env.OVERENI_WORKERS) args.push(`--workers=${process.env.OVERENI_WORKERS}`);
      const env = { ...process.env };
      // Bez bugu posíláme "zadny": potlačí i globálně zapnutý bug z učebnice,
      // takže krok "na zdravém e-shopu" opravdu běží proti zdravému e-shopu.
      env.ESHOP_BUG = bug || 'zadny';
      // JSON reporter vypisuje na stdout; HTML report při ověřování nechceme přepisovat
      env.PLAYWRIGHT_HTML_OPEN = 'never';
      // Vzorová řešení jsou v playwright.config.ts skrytá (kvůli Testing panelu). Tady je potřebujeme.
      const jeReseni = reseni ?? (plna === reseniDir || plna.startsWith(reseniDir + path.sep));
      if (jeReseni) env.KURZ_RESENI = '1';
      else delete env.KURZ_RESENI;

      const child = spawnFn(process.execPath, args, { cwd: root, env });
      let out = '';
      let err = '';
      child.stdout.on('data', (d) => { out += d; });
      child.stderr.on('data', (d) => { err += d; });
      child.on('error', (e) => {
        fs.rm(outDir, { recursive: true, force: true }, () => {});
        resolve({ ok: false, chybaBehu: `Playwright se nepodařilo spustit: ${e.message}`, testy: [] });
      });
      child.on('close', (code) => {
        fs.rm(outDir, { recursive: true, force: true }, () => {});
        let report;
        try {
          report = JSON.parse(out.slice(out.indexOf('{')));
        } catch {
          return resolve({ ok: false, chybaBehu: stripAnsi(err || out).slice(0, 4000), testy: [] });
        }
        const testy = [];
        const walk = (suite, prefix) => {
          for (const spec of suite.specs || []) {
            for (const t of spec.tests || []) {
              const last = (t.results || [])[t.results.length - 1] || {};
              const status = t.status === 'skipped' ? 'skipped'
                : (last.status === 'passed' ? 'passed' : (last.status || 'failed'));
              testy.push({
                nazev: [...prefix, spec.title].filter(Boolean).join(' › '),
                status,
                chyba: last.error ? stripAnsi(last.error.message).slice(0, 1500) : null,
                trvani: Number(last.duration) || 0,
                radek: spec.line,
                soubor: spec.file,
              });
            }
          }
          for (const s of suite.suites || []) walk(s, s.title && !s.title.endsWith('.ts') ? [...prefix, s.title] : prefix);
        };
        for (const s of report.suites || []) walk(s, []);
        const chybyBehu = (report.errors || []).map((e) => stripAnsi(e.message)).join('\n');
        resolve({
          ok: code === 0,
          testy,
          chybaBehu: chybyBehu ? chybyBehu.slice(0, 4000) : null,
        });
      });
    });
  }

  const spustTest = vlastniSpustTest || spustTestPw;

  /**
   * Ověří cvičení podle definice z frontmatteru lekce.
   * Vrací { splneno, kroky: [{ nazev, ok, vysvetleni, vysledek }] }
   */
  async function overCviceni(def, { soubor } = {}) {
    const cil = soubor || def.soubor;
    const kroky = [];
    if (!fs.existsSync(path.join(kurzDir, cil))) {
      return { splneno: false, kroky: [{ nazev: 'Soubor existuje', ok: false, vysvetleni: `Soubor ${cil} neexistuje.` }] };
    }

    // Krok 1: test musí projít na zdravém e-shopu
    const normal = await spustTest(cil, { grep: def.grep });
    const pocet = normal.testy.filter((t) => t.status !== 'skipped').length;
    let ok1 = normal.ok && pocet > 0;
    let vysv1;
    if (normal.testy.length === 0 && /No tests found/i.test(normal.chybaBehu || '')) {
      vysv1 = `V ${cil} zatím není žádný test (soubor končící .spec.ts s alespoň jedním test(...)).`;
      ok1 = false;
    } else if (normal.chybaBehu && normal.testy.length === 0) {
      vysv1 = 'Test se nepodařilo ani spustit – nejspíš je v souboru chyba v syntaxi (překlep, chybějící závorka). Podívej se na hlášku níže.';
      ok1 = false;
    } else if (pocet === 0) {
      vysv1 = 'V souboru není žádný spustitelný test (všechny jsou přeskočené nebo chybí).';
    } else if (!normal.ok) {
      vysv1 = 'Na zdravém e-shopu by měl test projít, ale selhal. Přečti si chybovou hlášku – co test čekal a co dostal?';
    } else {
      vysv1 = `Všech ${pocet} test(ů) prošlo na zdravém e-shopu.`;
    }
    kroky.push({ nazev: 'Test projde na zdravém e-shopu', ok: ok1, vysvetleni: vysv1, vysledek: normal });

    // Krok 2: bug mód
    if (def.bug && ok1) {
      const bug = BUGS[def.bug];
      const sBugem = await spustTest(cil, { bug: def.bug, grep: def.grep });
      let ok2;
      let vysv2;
      if (bug.skryty) {
        // Skrytá chyba: před chycením prozradíme jen oblast, po chycení i co to bylo
        const detail = SKRYTE[def.bug];
        ok2 = sBugem.testy.some((t) => t.status === 'failed' || t.status === 'timedOut');
        vysv2 = ok2
          ? `Výborně – sada tuhle skrytou chybu chytila. Co to bylo: ${detail.odhaleni}`
          : `Tuhle skrytou chybu sada nechytila – všechny testy prošly. Nápověda, jako hlášení z produkce: něco je špatně v oblasti „${detail.oblast}“. Projdi scope zadání pro tuhle oblast: co by zákazník udělal a co by mu vadilo?`;
      } else if (bug.typ === 'chyba') {
        ok2 = sBugem.testy.some((t) => t.status === 'failed' || t.status === 'timedOut');
        vysv2 = ok2
          ? `Výborně – se zapnutým bugem „${bug.nazev}“ test zčervenal. Tvůj test opravdu hlídá to, co má.`
          : `Pozor: se zapnutým bugem „${bug.nazev}“ test pořád prošel. Tvůj test tuhle chybu nechytí – co přesně ověřuje? Chybí mu aserce (expect) na to podstatné?`;
      } else {
        ok2 = sBugem.ok && sBugem.testy.every((t) => t.status === 'passed' || t.status === 'skipped');
        vysv2 = ok2
          ? `Výborně – i se změnou „${bug.nazev}“ test zůstal zelený. Je odolný vůči změnám, které uživatel nevidí.`
          : `Se změnou „${bug.nazev}“ test spadl, přestože se z pohledu uživatele nic nerozbilo. Test je křehký – na co se v něm spoléháš?`;
      }
      const nazevKroku = bug.skryty ? `Sada chytí: ${bug.nazev.toLowerCase()}`
        : bug.typ === 'chyba' ? `Test chytí bug „${bug.nazev}“` : `Test přežije změnu „${bug.nazev}“`;
      kroky.push({ nazev: nazevKroku, ok: ok2, vysvetleni: vysv2, vysledek: sBugem });
    }

    // Krok 3: žádný test nesmí být přeskočený (test.skip / test.fixme); posuzuje se běh na zdravém e-shopu
    if (def.bez_preskocenych && ok1) {
      const preskocene = normal.testy.filter((t) => t.status === 'skipped');
      const okP = preskocene.length === 0;
      kroky.push({
        nazev: 'Žádný test není přeskočený',
        ok: okP,
        vysvetleni: okP
          ? 'Žádný test není přeskočený.'
          : `Přeskočený test nic nehlídá. Přeskočené testy: ${preskocene.map((t) => `„${t.nazev}“`).join(', ')}. Oprav je, nebo smaž skip.`,
        vysledek: normal,
      });
    }

    const potrebnoKroku = 1 + (def.bug ? 1 : 0) + (def.bez_preskocenych ? 1 : 0);
    return { splneno: kroky.every((k) => k.ok) && kroky.length >= potrebnoKroku, kroky };
  }

  /** Vzorové řešení cvičení musí projít zdravě a (je-li u cvičení bug) chytit svůj bug. */
  const overReseni = (def) => overCviceni(def, { soubor: def.reseni });

  return { spustTest, overCviceni, overReseni };
}
