/**
 * ============================================
 * Kontrola prostředí – „je všechno připravené?“
 * ============================================
 * Spuštění (v kořeni projektu):  npm run kontrola
 *
 * Projde, co učebnice potřebuje (Node.js, balíčky, volný port, zápis postupu),
 * a u každého problému napíše, jak ho opravit. Nic neinstaluje ani nemění.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

let chyb = 0;
let varovani = 0;
const ok = (text) => console.log(`  [OK]    ${text}`);
const pozor = (text, rada) => { varovani++; console.log(`  [!]     ${text}`); if (rada) console.log(`          -> ${rada}`); };
const chyba = (text, rada) => { chyb++; console.log(`  [CHYBA] ${text}`); if (rada) console.log(`          -> ${rada}`); };
const sekce = (nazev) => console.log(`\n${nazev}`);
const prikaz = (cmd) => {
  try {
    return execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 }).toString().trim();
  } catch {
    return null;
  }
};

console.log('Kontrola prostředí pro učebnici');
console.log(`Složka projektu: ${ROOT}`);

// ---------------------------------------------------------------
sekce('1. Node.js a npm');
const [major] = process.versions.node.split('.').map(Number);
if (major >= 22) ok(`Node.js ${process.versions.node}`);
else if (major >= 20) pozor(`Node.js ${process.versions.node} je starší, než s jakým je učebnice vyzkoušená`, 'Nainstaluj aktuální verzi LTS z https://nodejs.org.');
else chyba(`Node.js ${process.versions.node} je moc starý`, 'Nainstaluj aktuální verzi LTS z https://nodejs.org.');
const npmVerze = prikaz('npm --version');
if (npmVerze) ok(`npm ${npmVerze}`);
else chyba('Příkaz npm nejde spustit', 'npm se instaluje spolu s Node.js. Po instalaci zavři a znovu otevři terminál.');

// ---------------------------------------------------------------
sekce('2. Balíčky projektu (npm install)');
let pkg = {};
try {
  pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
} catch {
  chyba('V téhle složce není package.json', 'Spusť kontrolu v kořeni projektu (ve složce, kde je README.md).');
}
const potrebne = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) });
const chybi = potrebne.filter((b) => !fs.existsSync(path.join(ROOT, 'node_modules', ...b.split('/'), 'package.json')));
if (!fs.existsSync(path.join(ROOT, 'node_modules'))) chyba('Balíčky nejsou nainstalované (chybí složka node_modules)', 'Spusť v terminálu: npm install');
else if (chybi.length) chyba(`Chybí balíčky: ${chybi.join(', ')}`, 'Spusť v terminálu: npm install');
else ok(`Všech ${potrebne.length} balíčků je nainstalovaných`);

// ---------------------------------------------------------------
const port = Number(process.env.KURZ_PORT || 4000);
sekce(`3. Port ${port} (učebnice)`);
const obsazeny = () => chyba(`Port ${port} zabírá jiný program`, `Zavři ho, nebo spusť učebnici na jiném portu: $env:KURZ_PORT=${port + 1}; npm run kurz`);
try {
  const r = await fetch(`http://localhost:${port}/api/kurzy`, { signal: AbortSignal.timeout(1500) });
  const data = r.ok ? await r.json().catch(() => null) : null;
  if (data && Array.isArray(data.kurzy)) ok(`Na portu ${port} už učebnice běží`);
  else obsazeny();
} catch {
  ok(`Port ${port} je volný (učebnice se spustí přes npm run kurz)`);
}

// ---------------------------------------------------------------
sekce('4. Zápis postupu');
try {
  const zkus = path.join(ROOT, 'kurzy', '.kontrola-zapisu');
  fs.writeFileSync(zkus, 'ok');
  fs.unlinkSync(zkus);
  ok('Učebnice může ukládat postup do kurzy/<kurz>/postup.json');
} catch {
  chyba('Do složky kurzy/ nejde zapisovat', 'Projekt nesmí být ve složce jen pro čtení (např. v Program Files). Přesuň ho do Dokumentů.');
}

// ---------------------------------------------------------------
console.log('');
if (chyb) {
  console.log(`Výsledek: ${chyb} ${chyb === 1 ? 'chyba' : chyb < 5 ? 'chyby' : 'chyb'}${varovani ? `, ${varovani} upozornění` : ''}. Oprav chyby podle rad výš a spusť kontrolu znovu.`);
  process.exitCode = 1;
} else if (varovani) {
  console.log(`Výsledek: učebnice poběží. Upozornění výš (${varovani}) je dobré vyřešit, ale nebrání začít.`);
} else {
  console.log('Výsledek: všechno je připravené. Spusť učebnici: npm run kurz');
}
