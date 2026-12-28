/**
 * E-shop kurzu jako podproces hubu (kurz.yaml -> doplnky.eshop).
 * Hub e-shop spustí jen tehdy, když na jeho portu nikdo neposlouchá, a ukončí jen vlastní proces.
 */
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';

/** Zjistí, zda na portu někdo poslouchá (TCP connect, timeout 1 s). */
export function portObsazeny(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const sock = net.connect({ port, host });
    let hotovo = false;
    const konec = (vysledek) => {
      if (hotovo) return;
      hotovo = true;
      sock.destroy();
      resolve(vysledek);
    };
    sock.setTimeout(1000);
    sock.once('connect', () => konec(true));
    sock.once('timeout', () => konec(false));
    sock.once('error', () => konec(false));
  });
}

/**
 * Zajistí běžící e-shop. Vrací { vlastni, proces, zastav() }.
 * Obsazený port = cizí e-shop, nic se nespouští ani neukončuje.
 */
export async function zajistiEshop({ kurzDir, soubor, port, spawnFn = spawn, log = console.log }) {
  if (typeof soubor !== 'string' || !soubor.trim()) {
    throw new Error('V kurz.yaml chybí doplnky.eshop.soubor (cesta k serveru e-shopu vůči složce kurzu)');
  }
  const koren = path.resolve(kurzDir);
  const abs = path.resolve(koren, String(soubor));
  if (abs !== koren && !abs.startsWith(koren + path.sep)) {
    throw new Error(`E-shop ${soubor} leží mimo složku kurzu`);
  }
  if (await portObsazeny(port)) {
    log(`E-shop na :${port} už běží, používám ho.`);
    return { vlastni: false, proces: null, zastav() {} };
  }
  const proces = spawnFn(process.execPath, [abs], {
    cwd: kurzDir,
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  // Bez posluchače by chyba spuštění (např. neexistující node) shodila celý hub.
  proces?.on?.('error', (e) => log(`E-shop (${soubor}) se nepodařilo spustit: ${e.message}`));
  return {
    vlastni: true,
    proces,
    zastav() {
      if (proces && proces.exitCode === null && !proces.killed) proces.kill();
    },
  };
}
