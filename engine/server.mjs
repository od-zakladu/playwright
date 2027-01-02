/**
 * ============================================
 * Hub kurzů – server
 * ============================================
 * Spuštění:  npm run kurz   → hub na http://localhost:4000
 *            npm run hub:sit → navíc dostupný v domácí síti (--sit nebo KURZ_HOST=0.0.0.0)
 *
 * Tohle je "zákulisí" učebnice – pro samotný kurz ho číst nemusíš.
 * Aplikace je v engine/app.mjs; tady se jen spouští.
 * Kurz s doplňkem `doplnky.eshop` dostane e-shop jako podproces (vypne se `--bez-eshopu`).
 */
import { exec } from 'node:child_process';
import { vytvorApp } from './app.mjs';
import { loadKurz } from './lib/obsah.mjs';
import { KURZY_DIR, HUB_FILE, adresarKurzu, seznamKurzu } from './lib/kurzy.mjs';
import { zajistiEshop } from './lib/eshop.mjs';
import { hostZArgv, jeSitovyHost, adresyVSiti } from './lib/sit.mjs';

const PORT = Number(process.env.KURZ_PORT || 4000);
const HOST = hostZArgv(process.argv, process.env);
const SIT = jeSitovyHost(HOST);
// Firewall povolí celý Node.js, e-shop (poslouchá na všech rozhraních) proto sám odmítne klienty ze sítě
if (SIT) process.env.ESHOP_JEN_MISTNI = '1';
// JEN PRO TESTY: KURZ_TEST_VZDALENY=1 bere každý požadavek jako požadavek ze sítě, takže se chování
// vzdáleného klienta dá ověřit bez naslouchání v síti. Jen zpřísňuje, nic navíc nepovolí.
const app = await vytvorApp(process.env.KURZ_TEST_VZDALENY === '1' ? { jeMistni: () => false } : {});
const eshopy = [];

function zastavEshopy() {
  for (const e of eshopy) {
    try { e.zastav(); } catch { /* ukončení nesmí spadnout */ }
  }
}

async function spustEshopy() {
  if (process.argv.includes('--bez-eshopu')) return;
  for (const slug of seznamKurzu(KURZY_DIR, HUB_FILE)) {
    const kurzDir = adresarKurzu(slug, KURZY_DIR);
    const cfg = loadKurz(kurzDir).doplnky?.eshop;
    if (!cfg) continue;
    try {
      eshopy.push(await zajistiEshop({ kurzDir, soubor: cfg.soubor, port: Number(cfg.port || 3000) }));
    } catch (e) {
      console.error(`E-shop kurzu ${slug} se nepodařilo spustit: ${e.message}`);
    }
  }
}

process.on('exit', zastavEshopy);
// SIGHUP je zavřené okno terminálu. Úklid doplňků (běžící ověření) visí na události exit, bez obsluhy signálu neproběhne.
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { zastavEshopy(); process.exit(0); });

const server = app.listen(PORT, HOST, async () => {
  try {
    await spustEshopy();
  } catch (e) {
    console.error(`E-shop se nepodařilo spustit: ${e.message}`);
  }
  const url = `http://${SIT && HOST !== '0.0.0.0' && HOST !== '::' ? HOST : 'localhost'}:${PORT}`;
  console.log('');
  console.log('  ============================================');
  console.log('   Hub kurzů – učebnice běží');
  console.log(`   Hub:       ${url}`);
  if (SIT) {
    const adresy = HOST === '0.0.0.0' || HOST === '::' ? adresyVSiti() : [HOST];
    for (const a of adresy) console.log(`   V síti:    http://${a}:${PORT}`);
    console.log('   Klienti ze sítě jen čtou; postup mají ve svém prohlížeči.');
  }
  console.log('   Ukončení:  Ctrl+C');
  console.log('  ============================================');
  console.log('');
  if (!process.argv.includes('--neotevirat')) {
    const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
    exec(cmd);
  }
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} je obsazený, hub už nejspíš běží. Nic jsem neukončil. Jiný port (PowerShell): $env:KURZ_PORT=${PORT + 1}; npm run kurz`);
  } else {
    console.error(`Server se nepodařilo spustit: ${e.message}`);
  }
  process.exit(1);
});
