/**
 * Serverový doplněk kurzu Playwright (kurz.yaml -> doplnky.server).
 *
 * Přidává k učebnici to, co ostatní kurzy nepotřebují: ověřování cvičení přes Playwright,
 * Hon na bugy, přepínač bug módu, stav e-shopu, vzorová řešení a otevření souboru ve VS Code.
 * Router engine připojí pod /api/playwright/ až za své trasy, proto jsou cesty tady bez prefixu.
 * Postup (cviceni, hon) se zapisuje jen přes ctx.postup.uprav, doplněk do postup.json nepíše sám.
 *
 * Port z PlaywrightCourse (kurz/server.mjs).
 *
 * Doplněk exportuje továrnu `vytvorDoplnek({ spustTest })` (pro testy s falešným spouštěním
 * Playwrightu) a jako výchozí export její výsledek bez injekce.
 */
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { vytvorOvereni, nactiVsechnaCviceni, nactiEshop } from './overeni.mjs';
import { vytvorHon } from './hon.mjs';

const HLASKA_ZAMEK = 'Právě běží jiné ověřování, chvilku počkej.';

export function vytvorDoplnek({ spustTest } = {}) {
  return async function doplnek(ctx) {
    const kurzDir = path.resolve(ctx.kurzDir);
    const root = ctx.root;
    const { BUGS, setGlobalBug, readGlobalBug } = nactiEshop(kurzDir);
    const overeni = vytvorOvereni({ kurzDir, root, spustTest });
    const hon = vytvorHon({ kurzDir, spustTest: overeni.spustTest });
    const eshopUrl = `http://localhost:${(ctx.kurz.doplnky && ctx.kurz.doplnky.eshop && ctx.kurz.doplnky.eshop.port) || 3000}`;
    const nactiPostup = () => ctx.postup.nacti();
    const upravPostup = (fn) => ctx.postup.uprav(fn);
    const cviceni = async () => nactiVsechnaCviceni({ kurzDir, root });
    const uvnitrKurzu = (p) => p.startsWith(kurzDir + path.sep);

    const router = ctx.express.Router();

    // Vlastní obal místo ctx.wrap: chyba vyhozená synchronně (např. 400 z logiky Honu) se vrátí jako JSON
    // se správným stavem, ne jako HTML stránka Expressu. Stav bere z e.status.
    const wrapStatus = (fn) => (req, res) => {
      (async () => fn(req, res))().catch((e) => {
        if (!e.status) console.error(e);
        if (!res.headersSent) res.status(e.status || 500).json({ chyba: e.message });
      });
    };

    // Dlouhé běhy (Playwright) sdílí jeden zámek: souběžně běží nejvýš jeden
    let overeniBezi = false;
    const sZamkem = (fn) => wrapStatus(async (req, res) => {
      if (overeniBezi) return res.status(409).json({ chyba: HLASKA_ZAMEK });
      overeniBezi = true;
      try {
        res.json(await fn(req, res));
      } finally {
        overeniBezi = false;
      }
    });

    // ---------------------------------------------------------------
    // Bug mód a e-shop
    // ---------------------------------------------------------------
    router.get('/bugy', wrapStatus((req, res) => {
      const bugy = Object.entries(BUGS).filter(([, b]) => !b.skryty).map(([id, b]) => ({ id, ...b }));
      const skryte = Object.values(BUGS).filter((b) => b.skryty && !b.hon);
      const skrytych = skryte.length;
      const skrytychPodle = {};
      for (const b of skryte) skrytychPodle[b.skupina] = (skrytychPodle[b.skupina] || 0) + 1;
      const globalni = readGlobalBug();
      const honAktivni = !!(globalni && BUGS[globalni].hon);
      res.json({ bugy, skrytych, skrytychPodle, aktivni: honAktivni ? null : globalni, honAktivni });
    }));

    router.get('/bugmode', wrapStatus((req, res) => {
      res.json({ aktivni: readGlobalBug() });
    }));
    router.post('/bugmode', wrapStatus((req, res) => {
      res.json({ aktivni: setGlobalBug(req.body.bug || null) });
    }));

    router.get('/eshop', wrapStatus(async (req, res) => {
      try {
        const r = await fetch(eshopUrl + '/api/__bug', { signal: AbortSignal.timeout(1500) });
        res.json({ bezi: r.ok });
      } catch {
        res.json({ bezi: false });
      }
    }));

    // ---------------------------------------------------------------
    // Cvičení: ověření, ruční splnění, vzorové řešení
    // ---------------------------------------------------------------
    router.post('/overit/:id', wrapStatus(async (req, res) => {
      const def = (await cviceni())[req.params.id];
      if (!def) return res.status(404).json({ chyba: 'Cvičení nenalezeno' });
      if (!def.soubor) return res.status(400).json({ chyba: 'Toto cvičení se neověřuje automaticky.' });
      if (overeniBezi) return res.status(409).json({ chyba: HLASKA_ZAMEK });
      overeniBezi = true;
      try {
        const vysledek = await overeni.overCviceni(def);
        upravPostup((p) => {
          p.cviceni ??= {};
          const prev = p.cviceni[def.id] || { pokusy: 0 };
          p.cviceni[def.id] = {
            ...prev,
            pokusy: prev.pokusy + 1,
            splneno: prev.splneno || vysledek.splneno,
            posledniPokus: new Date().toISOString(),
            ...(vysledek.splneno && !prev.splneno ? { splnenoDatum: new Date().toISOString() } : {}),
          };
        });
        res.json(vysledek);
      } finally {
        overeniBezi = false;
      }
    }));

    router.post('/cviceni/:id/hotovo', wrapStatus((req, res) => {
      const p = upravPostup((p) => {
        p.cviceni ??= {};
        const prev = p.cviceni[req.params.id] || { pokusy: 0 };
        p.cviceni[req.params.id] = { ...prev, splneno: !!req.body.hotovo, splnenoDatum: new Date().toISOString() };
      });
      res.json(p);
    }));

    router.get('/reseni/:id', wrapStatus(async (req, res) => {
      const def = (await cviceni())[req.params.id];
      if (!def || !def.reseni) return res.status(404).json({ chyba: 'Řešení není k dispozici' });
      const full = path.resolve(kurzDir, def.reseni);
      if (!uvnitrKurzu(full) || !fs.existsSync(full)) return res.status(404).json({ chyba: 'Soubor s řešením chybí' });
      upravPostup((p) => {
        p.cviceni ??= {};
        const prev = p.cviceni[def.id] || { pokusy: 0 };
        p.cviceni[def.id] = { ...prev, reseniZobrazeno: prev.reseniZobrazeno || new Date().toISOString() };
      });
      res.json({ soubor: def.reseni, obsah: fs.readFileSync(full, 'utf8') });
    }));

    // ---------------------------------------------------------------
    // Hon na bugy (doplnek/hon.mjs a eshop/bugs-hon.js)
    // ---------------------------------------------------------------
    const honOdpoved = (res) => res.json(hon.prehledHonu(nactiPostup()));
    router.get('/hon', wrapStatus((req, res) => honOdpoved(res)));
    router.post('/hon/odemknout', wrapStatus((req, res) => { upravPostup((p) => hon.odemknout(p, req.body.uroven)); honOdpoved(res); }));
    router.post('/hon/nove-kolo', wrapStatus((req, res) => { upravPostup((p) => hon.noveKolo(p, req.body.uroven || null)); honOdpoved(res); }));
    router.post('/hon/napoveda', wrapStatus((req, res) => { upravPostup((p) => hon.napoveda(p)); honOdpoved(res); }));
    router.post('/hon/vzdat', wrapStatus((req, res) => { upravPostup((p) => hon.vzdat(p)); honOdpoved(res); }));
    router.post('/hon/report', wrapStatus((req, res) => { upravPostup((p) => hon.ulozReport(p, req.body.report)); res.json({ ok: true }); }));
    router.post('/hon/pruzkum', wrapStatus((req, res) => { upravPostup((p) => hon.pruzkum(p, !!req.body.zapnout)); honOdpoved(res); }));
    router.post('/hon/overit', sZamkem(() => hon.overKolo(nactiPostup, upravPostup)));
    router.post('/hon/sada', sZamkem(() => hon.overSadou(nactiPostup, upravPostup)));
    router.post('/hon/odolnost', sZamkem(() => hon.zkouskaOdolnosti(nactiPostup, upravPostup)));

    // ---------------------------------------------------------------
    // Otevření souboru ve VS Code (příkaz `code` musí být v PATH)
    // ---------------------------------------------------------------
    router.post('/otevrit', wrapStatus((req, res) => {
      const rel = String(req.body.soubor || '');
      const full = path.resolve(kurzDir, rel);
      // Jen soubor uvnitř složky kurzu a bez znaků, které by v příkazu s uvozovkami mohly dělat potíže.
      // Zpětné lomítko se odmítá všude: na Linuxu není oddělovač, „..\\“ by jinak prošlo jako název souboru.
      if (!rel || rel.includes('\\') || !uvnitrKurzu(full) || /["`$%\r\n]/.test(full)) return res.status(400).json({ chyba: 'Soubor leží mimo složku kurzu.' });
      if (!fs.existsSync(full)) return res.status(404).json({ chyba: 'Soubor neexistuje' });
      exec(`code "${full}"`, { cwd: kurzDir }, (err) => {
        if (err) return res.status(500).json({ chyba: 'Nepodařilo se spustit VS Code (příkaz „code“). Otevři soubor ručně.' });
        res.json({ ok: true });
      });
    }));

    // Lekce pro prohlížeč: absolutní cesta k souboru cvičení a informace o bugu.
    // Klíč `reseni` odstraní engine (verejnaLekce), řešení se načítá zvlášť přes /reseni/:id.
    // Vstup se nemění (stejně jako verejnaLekce): cvičení se mapují na kopie, prvky, které nejsou objekty, zůstávají.
    const upravLekci = (lekce) => {
      const cviceni = lekce.meta && lekce.meta.cviceni;
      if (!Array.isArray(cviceni)) return lekce;
      const upravene = cviceni.map((c) => {
        if (c === null || typeof c !== 'object' || Array.isArray(c)) return c;
        const kopie = { ...c, souborAbs: path.join(kurzDir, String(c.soubor || '')) };
        // BUGS obsahuje u skrytých bugů jen id, typ a neutrální název, nic víc se do prohlížeče nedostane
        if (c.bug) kopie.bugInfo = BUGS[c.bug] ? { id: c.bug, ...BUGS[c.bug] } : null;
        return kopie;
      });
      return { ...lekce, meta: { ...lekce.meta, cviceni: upravene } };
    };

    return { router, upravLekci };
  };
}

export default vytvorDoplnek();
