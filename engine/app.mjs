/**
 * Express aplikace hubu (bez listen) – API per kurz, postup per kurz.
 * Engine vychází z učebnice kurzu Playwright (PlaywrightCourse/kurz).
 */
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {
  ROOT, ENGINE_DIR, loadKurz, modulyProOsnovu, loadLekce, loadSlovnicek,
  loadStranka, loadTerminy, verejnaLekce, osnovaBezDoplnku,
} from './lib/obsah.mjs';
import { sestavSprite } from './lib/ikony.mjs';
import { souboryPisem } from './lib/pisma.mjs';
import { KURZY_DIR, HUB_FILE, adresarKurzu, nactiHub, nactiUvodniStranku, kolizeStranek, seznamKurzu } from './lib/kurzy.mjs';
import { nactiPostup, ulozPostup, upravPostup, wrap } from './lib/postup.mjs';
import { hlidacPuvodu, hlidacSite } from './lib/sit.mjs';

/**
 * Načte serverové doplňky kurzů (kurz.yaml -> doplnky.server). Vrací mapu slug -> { router, upravLekci }.
 * Selhání (cesta mimo kurz, chyba importu, doplněk bez funkce) se nikdy neschová, vyhodí chybu s názvem kurzu.
 */
async function nactiDoplnky(kurzyDir, hubFile) {
  const doplnky = new Map();
  for (const slug of seznamKurzu(kurzyDir, hubFile)) {
    const kurzDir = adresarKurzu(slug, kurzyDir);
    const kurz = loadKurz(kurzDir);
    const klient = kurz.doplnky && kurz.doplnky.klient;
    if (klient) {
      const k = path.resolve(kurzDir, String(klient));
      const kor = path.resolve(kurzDir);
      if (k !== kor && !k.startsWith(kor + path.sep)) {
        throw new Error(`Kurz ${slug}: klient doplňku ${klient} leží mimo složku kurzu`);
      }
    }
    const rel = kurz.doplnky && kurz.doplnky.server;
    if (!rel) continue;
    const soubor = path.resolve(kurzDir, String(rel));
    const koren = path.resolve(kurzDir);
    if (soubor !== koren && !soubor.startsWith(koren + path.sep)) {
      throw new Error(`Kurz ${slug}: doplněk ${rel} leží mimo složku kurzu`);
    }
    const postupFile = path.join(kurzDir, 'postup.json');
    const ctx = {
      slug, kurzDir, root: ROOT, kurz, express, wrap,
      postup: { soubor: postupFile, nacti: () => nactiPostup(postupFile), uprav: (fn) => upravPostup(postupFile, fn) },
    };
    let vysledek;
    try {
      const modul = await import(pathToFileURL(soubor).href);
      vysledek = await modul.default(ctx);
    } catch (e) {
      throw new Error(`Kurz ${slug}: doplněk ${soubor} se nepodařilo načíst: ${e.message}`, { cause: e });
    }
    if (!vysledek || typeof vysledek.router !== 'function') {
      throw new Error(`Kurz ${slug}: doplněk ${soubor} nevrátil router`);
    }
    doplnky.set(slug, vysledek);
  }
  return doplnky;
}

export async function vytvorApp({ kurzyDir = KURZY_DIR, hubFile = HUB_FILE, jeMistni } = {}) {
  const doplnky = await nactiDoplnky(kurzyDir, hubFile);
  // Volitelná úvodní stránka (uvodni_stranka v hub.yaml); chybějící index.html nebo stránka zakrývající kurz vyhodí chybu
  const uvod = nactiUvodniStranku(hubFile);
  const kolize = uvod ? kolizeStranek(uvod, seznamKurzu(kurzyDir, hubFile)) : [];
  if (kolize.length) throw new Error(kolize[0]);
  const app = express();
  // Cizí stránka hub neovládá a klient ze sítě jen čte (engine/lib/sit.mjs); před parsováním těla, ať se data ani nečtou
  app.use(hlidacPuvodu());
  app.use(hlidacSite(jeMistni));
  app.use(express.json({ limit: '1mb' }));
  // Učebnice se vyvíjí – API ani stránky učebnice si prohlížeč nemá ukládat do mezipaměti
  app.use((req, res, next) => { if (req.path.startsWith('/api/') || /\.(html|js|css)$|\/$/.test(req.path)) res.set('Cache-Control', 'no-store'); next(); });
  if (uvod) app.use(express.static(uvod.dir));
  app.use(express.static(path.join(ENGINE_DIR, 'public'), { extensions: ['html'] }));
  app.use('/vendor/mermaid', express.static(path.join(ROOT, 'node_modules', 'mermaid', 'dist')));
  app.use('/vendor/hljs', express.static(path.join(ROOT, 'node_modules', 'highlight.js', 'styles')));
  // Písma (fontsource – lokálně, učebnice funguje i offline)
  for (const { url, soubor } of souboryPisem(path.join(ROOT, 'node_modules'))) app.use(`/vendor/fonts/${url}`, express.static(soubor));

  // Ikony Lucide (licence ISC) – sprite jen s ikonami, které učebnice používá (engine/lib/ikony.mjs)
  let spriteCache = null;
  app.get('/ikony.svg', (req, res) => {
    spriteCache ||= sestavSprite(path.join(ROOT, 'node_modules', 'lucide-static', 'icons'));
    res.type('image/svg+xml').set('Cache-Control', 'no-cache').send(spriteCache);
  });

  // Rozcestník: karty kurzů + postup z postup.json každého kurzu
  app.get('/api/kurzy', wrap((req, res) => {
    const data = nactiHub(kurzyDir, hubFile);
    // Klient ze sítě má postup ve svém prohlížeči, soubory postup.json mu nepatří
    if (!req.mistni) return res.json({ ...data, postupVProhlizeci: true });
    for (const k of data.kurzy) {
      if (k.slug) k.postup = { lekce: nactiPostup(path.join(adresarKurzu(k.slug, kurzyDir), 'postup.json')).lekce || {} };
    }
    res.json(data);
  }));

  // Verze hubu (commit) – hodí se při hlášení chyby v obsahu
  let verzeCache = null;
  app.get('/api/verze', wrap((req, res) => {
    if (!verzeCache) {
      const git = (cmd) => { try { return execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
      verzeCache = { commit: git('git rev-parse --short HEAD') || 'neznámý', datum: git('git log -1 --format=%cs') };
    }
    res.json(verzeCache);
  }));

  // Vše pod /api/:kurz/ – neznámý slug nebo pokus o traversal je 404
  const api = express.Router({ mergeParams: true });
  app.use('/api/:kurz', (req, res, next) => {
    const dir = adresarKurzu(req.params.kurz, kurzyDir);
    if (!dir) return res.status(404).json({ chyba: 'Kurz nenalezen' });
    req.kurzDir = dir;
    req.postupFile = path.join(dir, 'postup.json');
    next();
  }, api);

  api.get('/osnova', wrap((req, res) => {
    if (!req.mistni) return res.json({ ...osnovaBezDoplnku(req.kurzDir), postupVProhlizeci: true });
    const kurz = loadKurz(req.kurzDir);
    const odpoved = { kurz, moduly: modulyProOsnovu(req.kurzDir), postup: nactiPostup(req.postupFile) };
    // Klíč jen u kurzů, které mají v kurz.yaml doplnky (ostatním se odpověď nemění)
    if (Object.keys(kurz.doplnky || {}).length) odpoved.doplnekKlient = kurz.doplnky.klient ? `/${req.params.kurz}/doplnek.js` : null;
    res.json(odpoved);
  }));

  api.get('/lekce/:id', wrap(async (req, res) => {
    const lekce = loadLekce(req.kurzDir, req.params.id);
    if (!lekce) return res.status(404).json({ chyba: 'Lekce nenalezena' });
    // Doplněk do lekce přidává cesty na disku, ty jen místnímu klientovi
    const upravena = req.mistni ? doplnky.get(req.params.kurz)?.upravLekci : undefined;
    // Poslední krok vždy verejnaLekce: řešení cvičení se nikdy neposílají prohlížeči
    res.json(verejnaLekce(upravena ? await upravena(lekce) : lekce));
  }));

  api.get('/slovnicek', wrap((req, res) => res.json(loadSlovnicek(req.kurzDir))));
  api.get('/terminy', wrap((req, res) => res.json(loadTerminy(req.kurzDir))));

  api.get('/stranka/:nazev', wrap((req, res) => {
    const stranka = loadStranka(req.kurzDir, req.params.nazev);
    if (!stranka) return res.status(404).json({ chyba: 'Stránka nenalezena' });
    res.json(stranka);
  }));

  api.post('/postup/lekce/:id', wrap((req, res) => {
    const p = upravPostup(req.postupFile, (p) => {
      if (req.body.hotovo) p.lekce[req.params.id] = { hotovo: true, datum: new Date().toISOString() };
      else delete p.lekce[req.params.id];
    });
    res.json(p);
  }));

  api.post('/postup/kviz/:id', wrap((req, res) => {
    const { spravne, celkem } = req.body;
    const p = upravPostup(req.postupFile, (p) => {
      const prev = p.kvizy[req.params.id] || { pokusy: 0 };
      p.kvizy[req.params.id] = {
        pokusy: prev.pokusy + 1,
        prvniPokus: prev.prvniPokus || { spravne, celkem },
        posledni: { spravne, celkem, datum: new Date().toISOString() },
      };
    });
    res.json(p);
  }));

  // Sebehodnocení v checkpointu: texty zaškrtnutých položek (stejně jako Lhub.ulozSebehodnoceni v prohlížeči)
  api.post('/postup/sebehodnoceni/:id', wrap((req, res) => {
    const { zaskrtnuto } = req.body;
    const texty = Array.isArray(zaskrtnuto) ? zaskrtnuto.filter((t) => typeof t === 'string') : [];
    const p = upravPostup(req.postupFile, (p) => {
      if (!p.sebehodnoceni || typeof p.sebehodnoceni !== 'object') p.sebehodnoceni = {};
      if (texty.length) p.sebehodnoceni[req.params.id] = texty;
      else delete p.sebehodnoceni[req.params.id];
    });
    res.json(p);
  }));

  api.post('/postup/poznamka/:id', wrap((req, res) => {
    const p = upravPostup(req.postupFile, (p) => {
      const text = String(req.body.text || '');
      if (text.trim()) p.poznamky[req.params.id] = text;
      else delete p.poznamky[req.params.id];
    });
    res.json({ ok: true, aktualizovano: p.aktualizovano });
  }));

  // Doplněk kurzu až za trasami enginu: engine má přednost a doplněk ho nepřepíše
  api.use((req, res, next) => {
    const doplnek = doplnky.get(req.params.kurz);
    return doplnek ? doplnek.router(req, res, next) : next();
  });

  // Neznámá cesta pod existujícím kurzem je API 404
  api.use((req, res) => res.status(404).json({ chyba: 'Nenalezeno' }));

  // Klient doplňku kurzu: vydá se jen soubor z doplnky.klient, nic jiného z doplnek/
  app.get('/:kurz/doplnek.js', (req, res, next) => {
    const dir = adresarKurzu(req.params.kurz, kurzyDir);
    if (!dir) return next();
    const rel = loadKurz(dir).doplnky?.klient;
    if (!rel) return res.status(404).type('text/plain').send('Nenalezeno');
    const soubor = path.resolve(dir, String(rel));
    if (!soubor.startsWith(path.resolve(dir) + path.sep) || !fs.existsSync(soubor)) return res.status(404).type('text/plain').send('Nenalezeno');
    res.type('text/javascript').set('Cache-Control', 'no-store').send(fs.readFileSync(soubor));
  });
  // Ostatní soubory doplňku (server.mjs apod.) se nevydávají, ani jako SPA stránka
  app.use('/:kurz/doplnek', (req, res) => res.status(404).type('text/plain').send('Nenalezeno'));

  // Obrázky lekcí: kurzy/<slug>/obrazky/ na /<slug>/obrazky/ (v Markdownu relativní cesta obrazky/x.png)
  app.use('/:kurz/obrazky', (req, res) => {
    const nenalezeno = () => res.status(404).type('text/plain').send('Nenalezeno');
    const dir = adresarKurzu(req.params.kurz, kurzyDir);
    if (!dir) return nenalezeno();
    express.static(path.join(dir, 'obrazky'), { index: false, redirect: false })(req, res, nenalezeno);
  });

  // Adresa kurzu bez lomítka -> s lomítkem
  app.get('/:kurz', (req, res, next) => {
    if (req.path.endsWith('/') || !adresarKurzu(req.params.kurz, kurzyDir)) return next();
    res.redirect(301, `/${req.params.kurz}/`);
  });

  // SPA fallback
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(ENGINE_DIR, 'public', 'index.html')));

  return app;
}
