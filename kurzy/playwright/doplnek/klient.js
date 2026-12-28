/**
 * Klientský doplněk kurzu Playwright (kurz.yaml -> doplnky.klient).
 *
 * Přidává do učebnice kartu cvičení (ověřování přes Playwright), stránku Bug mód a stránku Hon na bugy.
 * S enginem se baví jen přes Lhub.doplnek({ trasy, menu, cviceni }) a přes `ctx` (slug, api, postup,
 * obnovPostup, staticky, ikona, toast, hydratujKod). Na vnitřní funkce app.js nesahá.
 * Serverová část: doplnek/server.mjs (trasy /api/playwright/...).
 *
 * Port z PlaywrightCourse (kurz/public/app.js, renderCviceni, stranaBugy, stranaHon).
 *
 * Soubor je klasický skript (načítá ho engine přes <script src>). Čistá logika a skládání HTML jsou
 * dostupné i v Node přes `globalThis.PlaywrightDoplnek` (jen pro test/playwright-klient.test.mjs);
 * registrace do učebnice se provede, jen když existuje `Lhub`.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------
  // Pomocné funkce
  // ---------------------------------------------------------------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ikonaBezCtx = () => '';
  const datum = (iso) => (iso ? new Date(iso).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '');
  const datumCas = (iso) => (iso ? new Date(iso).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
  const ESHOP_URL = 'http://localhost:3000';

  // ---------------------------------------------------------------
  // Čistá logika (bez DOM, testuje se v Node)
  // ---------------------------------------------------------------

  /** Souhrn jednoho běhu jako v reporteru Playwrightu: „2 passed · 1 failed · 3,4 s“. */
  function souhrnBehu(v) {
    if (!v) return '';
    const testy = v.testy || [];
    if (!testy.length) return v.chybaBehu ? 'nespustil se' : 'žádný test';
    const pocty = {};
    testy.forEach((t) => { pocty[t.status] = (pocty[t.status] || 0) + 1; });
    const ms = testy.reduce((s, t) => s + (t.trvani || 0), 0);
    const casti = Object.entries(pocty).map(([s, n]) => `${n} ${s === 'timedOut' ? 'timed out' : s}`);
    if (ms) casti.push(`${(ms / 1000).toFixed(1).replace('.', ',')} s`);
    return casti.join(' · ');
  }

  /** Krátká chybová hláška Playwrightu z prvního selhaného testu (nebo chyba spuštění). */
  function kratkaChyba(v) {
    if (!v) return '';
    const t = (v.testy || []).find((x) => x.chyba);
    const text = (t && t.chyba) || v.chybaBehu || '';
    const radky = text.trim().split('\n').filter((r) => r.trim()).slice(0, 6).join('\n');
    return radky.length > 480 ? radky.slice(0, 480) + '…' : radky;
  }

  /**
   * Odpověď serveru (POST /overit/:id, /hon/overit) -> výsledek pro zobrazení.
   * `selhane` jsou jen testy v krocích, které nevyšly (selhání v kroku s bugem je očekávané).
   */
  function vyhodnotOvereni(r, def) {
    const kroky = r && Array.isArray(r.kroky) ? r.kroky : [];
    const radky = kroky.map((k, i) => ({
      cislo: i + 1,
      ok: !!k.ok,
      nazev: k.nazev || '',
      souhrn: souhrnBehu(k.vysledek),
      chyba: k.ok ? '' : kratkaChyba(k.vysledek),
    }));
    const selhane = [];
    kroky.forEach((k, i) => {
      if (k.ok || !k.vysledek) return;
      for (const t of k.vysledek.testy || []) {
        if (t.status === 'failed' || t.status === 'timedOut') selhane.push({ krok: i + 1, nazevTestu: t.nazev, status: t.status, chyba: t.chyba || '' });
      }
    });
    const problem = kroky.find((k) => !k.ok);
    const posledni = kroky[kroky.length - 1];
    // Běh s bugem se spouští, jen když prošel první běh; i tak ho ukážeme, ať je vidět, co ještě čeká
    const preskoceno = !!(def && def.bugInfo && kroky.length === 1 && !kroky[0].ok);
    return {
      stav: r && r.splneno ? 'proslo' : 'neproslo',
      radky,
      selhane,
      preskoceno,
      problem: problem ? (problem.vysvetleni || '') : '',
      zaver: posledni ? (posledni.vysvetleni || '') : '',
      kroky,
    };
  }

  /** Stav karty cvičení z postupu (`cviceni[id]`). `bezi` ho přebije, ověřování právě probíhá. */
  function stavKarty(p, { bezi = false } = {}) {
    if (bezi) return 'bezi';
    if (p && (p.splneno || p.hotovo)) return 'proslo';
    if (p && p.pokusy > 0) return 'neproslo';
    return 'nezacato';
  }

  /** Chyba od serveru: 409 = běží jiné ověřování (stav se změní), jiná chyba stav nemění. */
  function stavPoChybe(err) {
    const hlaska = (err && err.message) || 'Něco se pokazilo';
    return { stav: err && err.status === 409 ? 'bezi-jine' : null, hlaska };
  }

  const jeRucni = (def) => !def.soubor;

  /** Která tlačítka karta ukáže. Řešení až po prvním pokusu (nebo po splnění). */
  function tlacitkaKarty(def, p) {
    if (jeRucni(def)) return ['rucne'];
    const t = ['otevrit', 'overit'];
    if (p && (p.pokusy > 0 || p.splneno)) t.push('reseni');
    return t;
  }

  const STITKY = { nezacato: 'nezačato', bezi: 'běží', proslo: 'splněno', neproslo: 'neprošlo' };

  // ---------------------------------------------------------------
  // Skládání HTML (čisté funkce; ikony dostávají jako `ik`)
  // ---------------------------------------------------------------

  /** Výsledek ověření jako výstup reporteru: řádek na každý běh, pod panelem co dál. */
  function renderVysledekOvereni(r, def, ik = ikonaBezCtx, texty = {}) {
    const v = vyhodnotOvereni(r, def);
    const radky = v.radky.map((k) => `<div class="report-radek ${k.ok ? 'ok' : 'ne'}"><span class="report-znak" aria-label="${k.ok ? 'v pořádku' : 'nesplněno'}">${k.ok ? '✓' : '✘'}</span><span>Běh ${k.cislo} · ${esc(k.nazev)}</span><em>${esc(k.souhrn)}</em></div>
        ${k.chyba ? `<div class="report-chyba">${esc(k.chyba)}</div>` : ''}`);
    if (v.preskoceno) {
      radky.push(`<div class="report-radek preskoceno"><span class="report-znak">–</span><span>Běh 2 · ${def.bugInfo.typ === 'stabilita' ? 'se změnou' : 's bugem'} „${esc(def.bugInfo.nazev || 'skrytá chyba')}“</span><em>čeká na běh 1</em></div>`);
    }
    const dal = v.stav === 'proslo'
      ? `<p class="report-dal ok">${ik('party-popper')} ${esc(texty.ok ?? 'Cvičení splněno.')} ${esc(v.zaver)}</p>`
      : `<p class="report-dal">${esc(v.problem)}${esc(texty.znovu ?? ' Pak klikni na „Ověřit znovu“.')}</p>`;
    const detail = v.kroky.filter((k) => k.vysledek && ((k.vysledek.testy || []).length || k.vysledek.chybaBehu));
    return `<div class="report" role="group" aria-label="Výsledek ověření">${radky.join('')}</div>
      ${dal}
      ${detail.length ? `<details class="testy-detail"><summary>Jednotlivé testy a celé chybové hlášky</summary>
        ${detail.map((k, i) => `<div class="testy-beh"><b>Běh ${i + 1}</b>
          ${(k.vysledek.testy || []).map((t) => `<div class="test-radek"><span class="test-tecka ${esc(t.status)}" title="${esc(t.status)}"></span>${esc(t.nazev)}${t.chyba ? `<div class="test-chyba">${esc(t.chyba)}</div>` : ''}</div>`).join('')}
          ${k.vysledek.chybaBehu ? `<div class="test-chyba">${esc(k.vysledek.chybaBehu)}</div>` : ''}</div>`).join('')}
      </details>` : ''}`;
  }

  function bugInfoHtml(bug, ik) {
    if (!bug) return '';
    const obsah = bug.skryty
      ? `${ik('bug')}<div><strong>Kontrola skrytou chybou:</strong> ověření spustí sadu ještě jednou se zapnutou chybou, kterou neznáš. Dobrá sada musí <strong>zčervenat</strong>. Co to bylo, se dozvíš, až ji chytí.</div>`
      : bug.typ === 'chyba'
        ? `${ik('bug')}<div><strong>Kontrola bugem:</strong> ověření spustí tvůj test ještě jednou se zapnutou chybou „${esc(bug.nazev)}“. Dobrý test musí <strong>zčervenat</strong>.</div>`
        : `${ik('shield-check')}<div><strong>Kontrola odolnosti:</strong> ověření spustí tvůj test ještě jednou se změnou „${esc(bug.nazev)}“. Dobrý test musí <strong>zůstat zelený</strong>.</div>`;
    return `<div class="cviceni-bug ${esc(bug.typ)}">${obsah}</div>`;
  }

  /**
   * Karta cvičení. `volby`: ik, bezi (null | 'ja' | 'jine'), hlaska (text pro 'jine'),
   * vysledek (HTML výsledku), reseni (HTML řešení nebo potvrzení).
   */
  function kartaHtml(def, p, volby = {}) {
    const ik = volby.ik || ikonaBezCtx;
    p = p || {};
    const stav = stavKarty(p, { bezi: !!volby.bezi });
    const bezi = volby.bezi === 'ja';
    const tl = tlacitkaKarty(def, p);
    const stitek = volby.bezi === 'jine' ? 'běží jiné ověřování'
      : volby.bezi === 'ja' ? 'běží ověřování'
        : stav === 'proslo' ? `${ik('check')}splněno`
          : stav === 'neproslo' ? `neprošlo · pokusů: ${p.pokusy}`
            : STITKY[stav];
    const tlacitko = {
      otevrit: `<button class="btn" type="button" data-akce="otevrit">${ik('folder-open')}Otevřít v editoru</button>`,
      overit: `<button class="btn btn-primary" type="button" data-akce="overit"${bezi ? ' disabled' : ''}>${bezi ? '<span class="spinner"></span>Spouštím testy…' : `${ik('play')}${p.pokusy ? 'Ověřit znovu' : 'Ověřit'}`}</button>`,
      reseni: `<button class="btn btn-maly" type="button" data-akce="reseni">${ik('key-round')}Řešení</button>`,
      rucne: `<button class="btn ${stav === 'proslo' ? '' : 'btn-ok'}" type="button" data-akce="rucne">${stav === 'proslo' ? `${ik('rotate-ccw')}Označit jako nesplněné` : `${ik('check')}Hotovo`}</button>`,
    };
    const zadani = def.zadani ? `<p class="cviceni-zadani">${esc(def.zadani)}</p>` : '';
    return `<div class="cviceni-pw" data-stav="${stav}" data-cviceni-id="${esc(def.id)}">
      <div class="cviceni-hlava">
        ${ik('target')}
        <h3>Cvičení: ${esc(def.nazev || def.id)}</h3>
        <span class="cviceni-stav ${stav}" aria-live="polite">${stitek}</span>
      </div>
      <div class="cviceni-telo">
        ${zadani}
        ${def.soubor ? `<div class="cviceni-soubor">${ik('file-code')}${esc(def.soubor)}</div>` : ''}
        ${def.od_ai ? `<p class="cviceni-zadani cviceni-od-ai">Soubor je připravený výstup AI. Než ho opravíš, zjisti, co opravdu ověřuje.</p>` : ''}
        ${bugInfoHtml(def.bugInfo, ik)}
        <div class="btn-row">${tl.map((k) => tlacitko[k]).join('')}</div>
        <div class="cviceni-vysledek" aria-live="polite"${bezi ? ' aria-busy="true"' : ''}>${bezi
    ? `<p class="cviceni-bezi">Spouštím <code>npx playwright test ${esc(def.soubor)}</code>${def.bugInfo ? ' a pak ještě jednou s bugem' : ''}. Trvá to pár sekund, u pomalého počítače i minutu. <span class="cviceni-cas">Běží 0 s.</span></p>`
    : volby.bezi === 'jine' ? `<div class="upozorneni">${ik('triangle-alert')}<div>${esc(volby.hlaska || 'Právě běží jiné ověřování, chvilku počkej.')} Zkus to za chvíli znovu.</div></div>`
      : (volby.vysledek || '')}</div>
        <div class="cviceni-reseni">${volby.reseni || ''}</div>
      </div>
    </div>`;
  }

  /** Tvar slova „skrytá chyba“ podle počtu (1 skrytá chyba, 2 až 4 skryté chyby, 5 a více skrytých chyb). */
  function skrytychChyb(n) {
    if (n === 1) return `${n} <strong>skrytá chyba</strong>`;
    if (n >= 2 && n <= 4) return `${n} <strong>skryté chyby</strong>`;
    return `${n} <strong>skrytých chyb</strong>`;
  }

  /** Odstavec o skrytých chybách; `podle` = { m13, m14 } (bez něj obecný text jen s celkovým počtem). */
  function skryteText(n, podle) {
    const m13 = (podle && podle.m13) || 0;
    const m14 = (podle && podle.m14) || 0;
    const kde = [];
    if (m13) kde.push(`${m13} potkáš v modulu Důvěra v testy a AI`);
    if (m14) kde.push(`${m14} v závěrečném projektu`);
    const odkud = kde.length ? `: ${kde.join(', ')}` : '';
    return `<p>Kromě chyb níže má e-shop ještě ${skrytychChyb(n)}${odkud}. Ověří, jestli tvoje sada hlídá chování podle zadání, a ne jen chyby, které už znáš. Tady je proto nenajdeš.</p>`;
  }

  /** Bug mód. `volby`: ik, eshopBezi (true/false/null = neznámo). */
  function bugyHtml(d, volby = {}) {
    const ik = volby.ik || ikonaBezCtx;
    const { bugy, skrytych, aktivni, honAktivni } = d;
    const eshop = volby.eshopBezi === true ? '<span class="eshop-radek bezi">e-shop běží</span>'
      : volby.eshopBezi === false ? '<span class="eshop-radek nebezi">e-shop neběží</span>' : '';
    return `<div class="obsah-sloupec">
      <h1>Bug mód</h1>
      <p>Test, který nikdy neselže, nic nehlídá. Proto umí cvičný e-shop na povel „onemocnět“ konkrétní chybou. Tady můžeš chybu zapnout <strong>globálně</strong> a podívat se na ni v prohlížeči na <a href="${ESHOP_URL}" target="_blank" rel="noopener">localhost:3000</a> – stejně jako se chyby hledají při manuálním testování.</p>
      ${eshop ? `<p class="eshop-stav-radek">${eshop}</p>` : ''}
      <section class="blok blok-tip"><div class="blok-titulek"><span class="blok-ikona">${ik('lightbulb')}</span>Dva typy „bugů“</div><div class="blok-obsah">
        <p><span class="bug-typ">chyba</span> – skutečná regrese. Dobrý test ji musí <strong>chytit</strong> (zčervenat).<br>
        <span class="bug-typ stabilita">stabilita</span> – změna, která uživateli nic nerozbije (pomalejší server, přejmenované CSS třídy). Dobrý test musí <strong>zůstat zelený</strong>. Když spadne, je křehký.</p>
        <p>Pro jeden běh testů v terminálu (bez globálního přepínače) použij proměnnou prostředí:</p>
        <div class="code-block"><div class="code-top"><span class="code-lang">PowerShell</span><button class="copy-btn" type="button">${ik('copy')}<span>Kopírovat</span></button></div><pre><code>$env:ESHOP_BUG="kosik-soucet"; npx playwright test cviceni/m06
Remove-Item Env:ESHOP_BUG   # vypnutí</code></pre></div>
        ${skrytych ? skryteText(skrytych, d.skrytychPodle) : ''}
      </div></section>
      ${honAktivni ? `<div class="upozorneni">${ik('triangle-alert')}<div>V e-shopu je zapnutá tajná chyba z <a href="#/hon">Honu na bugy</a> (průzkum). Vypneš ji tam, nebo se vypne sama, až ji chytíš. Když tady zapneš jiný bug, průzkum se tím přepíše.</div></div>` : ''}
      ${aktivni ? `<div class="upozorneni">${ik('triangle-alert')}<div>Globálně je zapnutý bug <strong>${esc((bugy.find((b) => b.id === aktivni) || {}).nazev)}</strong>. Nezapomeň ho po zkoumání vypnout, jinak ti budou selhávat i správné testy. <button class="btn btn-maly" type="button" id="bug-vypnout">Vypnout</button></div></div>` : ''}
      ${bugy.map((b) => `<div class="bug-karta ${b.id === aktivni ? 'aktivni' : ''}">
        <div class="bug-karta-telo">
          <h3>${esc(b.nazev)} <span class="bug-typ ${esc(b.typ)}">${esc(b.typ)}</span></h3>
          <p>${esc(b.popis)}</p>
          <p class="bug-karta-meta">Oblast: ${esc(b.oblast)} · id: <code>${esc(b.id)}</code></p>
        </div>
        <button class="btn btn-maly ${b.id === aktivni ? '' : 'btn-primary'}" type="button" data-bug="${b.id === aktivni ? '' : esc(b.id)}">${b.id === aktivni ? 'Vypnout' : 'Zapnout'}</button>
      </div>`).join('')}
    </div>`;
  }

  // ---------------------------------------------------------------
  // Hon na bugy
  // ---------------------------------------------------------------
  const ZAVAZNOST = ['', 'kritická', 'vysoká', 'střední', 'nízká'];

  function honReportHtml(r) {
    if (!r || !Object.values(r).some((x) => String(x || '').trim())) return '<p class="hon-ticho">K tomuhle kolu není sepsaný žádný bug report.</p>';
    const pole = [['Název', r.nazev], ['Kroky k reprodukci', r.kroky], ['Očekávaný výsledek', r.ocekavane], ['Skutečný výsledek', r.skutecne], ['Závažnost', r.zavaznost]];
    return `<dl class="hon-report">${pole.filter(([, v]) => String(v || '').trim()).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  }

  function honOdhaleniHtml(o, ik, { nadpis = 'Chyceno', ikona = 'trophy' } = {}) {
    return `<div class="hon-chyceno">
      <div class="hon-chyceno-hlava">${ik(ikona)}<div><b>${esc(nadpis)}</b><span>Oblast: ${esc(o.oblast)}</span></div></div>
      <p>${esc(o.text)}</p>
      <div class="hon-porovnani">
        <div><h4>Tvůj bug report</h4>${honReportHtml(o.report)}</div>
        <div><h4>Zkontroluj si ho</h4><ul class="hon-checklist">
          <li>Je z názvu jasné, <b>co</b> je špatně a <b>kde</b>?</li>
          <li>Zopakoval by chybu podle kroků někdo, kdo e-shop nezná?</li>
          <li>Je oddělený očekávaný a skutečný výsledek?</li>
          <li>Odpovídá závažnost dopadu na zákazníka?</li>
          <li>Hlídá tvůj test právě to chování, které report popisuje?</li>
        </ul></div>
      </div>
    </div>`;
  }

  function honSbirkaHtml(d, ik) {
    const zamcene = new Set(d.urovne.filter((u) => !u.odemceno).map((u) => u.id));
    return d.urovne.map((u) => `<div class="hon-uroven-sbirka">
      <div class="hon-uroven-hlava"><b>${esc(u.nazev)}</b><span>${u.chyceno} z ${u.pocet} chyceno</span></div>
      <div class="hon-sbirka">${d.sbirka.filter((b) => b.uroven === u.id).map((b) => {
    const zamceno = zamcene.has(b.uroven) && b.stav === 'neznamy';
    const ikona = b.stav === 'chyceno' ? 'circle-check' : b.stav === 'odhaleno' ? 'eye' : zamceno ? 'lock' : 'crosshair';
    const popis = b.stav === 'chyceno'
      ? `<span class="hon-karta-oblast">${esc(b.oblast)}</span><span class="hon-karta-meta">${b.sadou ? 'chytila ho tvoje sada' : `chyceno ${datum(b.chyceno)}`}${b.napovedy ? ` · nápovědy: ${b.napovedy}` : ''}</span>`
      : b.stav === 'odhaleno' ? `<span class="hon-karta-oblast">${esc(b.oblast)}</span><span class="hon-karta-meta">odhaleno, zatím nechyceno</span>`
        : `<span class="hon-karta-oblast">${zamceno ? 'zamčeno' : 'zatím neznámý'}</span>`;
    const detail = b.odhaleni ? `<details class="hon-karta-detail"><summary>Co to bylo</summary><p>${esc(b.odhaleni)}</p></details>` : '';
    return `<div class="hon-karta ${esc(b.stav)}${zamceno ? ' zamceno' : ''}">
          <div class="hon-karta-cislo">#${String(b.cislo).padStart(2, '0')}${ik(ikona)}</div>${popis}${detail}</div>`;
  }).join('')}</div></div>`).join('');
  }

  function honOdolnostHtml(d, ik) {
    if (!d.odolnost.length) return '<p class="hon-ticho">Zatím žádná zkouška.</p>';
    return `<div class="hon-historie">${d.odolnost.slice().reverse().map((o) => `<div class="hon-historie-radek ${o.krehke.length ? 'ne' : 'ok'}">
      ${ik(o.krehke.length ? 'shield-alert' : 'shield-check')}
      <div><b>${esc(o.nazev)}</b><span>${datumCas(o.datum)} · ${o.zaklad} testů prošlo na zdravém e-shopu · ${o.krehke.length ? `křehkých: ${o.krehke.length}` : 'žádný křehký'}</span>
      ${o.krehke.length ? `<ul>${o.krehke.map((t) => `<li><code>${esc(String(t.soubor || '').replace(/\\/g, '/'))}</code> › ${esc(t.nazev)}</li>`).join('')}</ul>` : ''}</div>
    </div>`).join('')}</div>`;
  }

  function honKoloHtml(d, ik) {
    const a = d.aktivni;
    const r = a.report || {};
    const zbyva = 2 - a.napovedy.length;
    return `<section class="hon-kolo" aria-label="Aktuální kolo">
      <div class="hon-kolo-hlava">
        <span class="hon-puls" aria-hidden="true"></span>
        <div><b>V e-shopu je tajná regrese</b><span>Kolo běží od ${datumCas(a.od)} · úroveň ${esc((d.urovne.find((u) => u.id === a.uroven) || {}).nazev || '')}${a.pokusy ? ` · pokusů o ověření: ${a.pokusy}` : ''}</span></div>
      </div>

      <div class="hon-krok">
        <div class="hon-krok-cislo">1</div>
        <div class="hon-krok-telo">
          <h3>Najdi ji ručně</h3>
          <p>Zapni tajnou chybu v e-shopu a projdi ho, jako když tam nakupuješ. Nehledej v kódu, hledej v chování.</p>
          ${a.globalne
    ? `<div class="upozorneni">${ik('triangle-alert')}<div>Průzkum je zapnutý: chyba je teď vidět na <a href="${ESHOP_URL}" target="_blank" rel="noopener">localhost:3000</a> a proti ní běží i testy spuštěné z editoru. Po chycení se vypne sama.
              <div class="btn-row"><a class="btn btn-maly btn-primary" href="${ESHOP_URL}" target="_blank" rel="noopener">${ik('external-link')}Otevřít e-shop</a><button class="btn btn-maly" type="button" data-hon="pruzkum-vyp">Vypnout průzkum</button></div></div></div>`
    : `<div class="btn-row"><button class="btn btn-primary" type="button" data-hon="pruzkum-zap">${ik('search')}Zapnout tajnou chybu v e-shopu</button></div>`}
        </div>
      </div>

      <div class="hon-krok">
        <div class="hon-krok-cislo">2</div>
        <div class="hon-krok-telo">
          <h3>Sepiš bug report</h3>
          <p>Jako do Jiry. Ukládá se průběžně. Po chycení ho porovnáš se skutečností.</p>
          <form class="hon-formular" id="hon-report" autocomplete="off">
            <label>Název<input name="nazev" value="${esc(r.nazev || '')}" placeholder="Co je špatně a kde (např. Košík: …)"></label>
            <label>Kroky k reprodukci<textarea name="kroky" rows="4" placeholder="1. Přihlas se jako tester&#10;2. …">${esc(r.kroky || '')}</textarea></label>
            <div class="hon-dva">
              <label>Očekávaný výsledek<textarea name="ocekavane" rows="3">${esc(r.ocekavane || '')}</textarea></label>
              <label>Skutečný výsledek<textarea name="skutecne" rows="3">${esc(r.skutecne || '')}</textarea></label>
            </div>
            <label class="hon-zavaznost">Závažnost<select name="zavaznost">${ZAVAZNOST.map((z) => `<option value="${z}" ${z === (r.zavaznost || '') ? 'selected' : ''}>${z || 'vyber…'}</option>`).join('')}</select></label>
            <span class="hon-ulozeno" id="hon-ulozeno" aria-live="polite"></span>
          </form>
        </div>
      </div>

      <div class="hon-krok">
        <div class="hon-krok-cislo">3</div>
        <div class="hon-krok-telo">
          <h3>Napiš test, který ji chytí</h3>
          <p>Ulož ho do <code>${esc(d.slozka)}/</code>, pojmenuj soubor podle chování. Ověření spustí všechny testy ve složce dvakrát: na zdravém e-shopu musí projít, s tajnou chybou musí aspoň jeden zčervenat.</p>
          <div class="btn-row">
            <button class="btn btn-primary" type="button" data-hon="overit">${ik('play')}Ověřit test</button>
            <button class="btn" type="button" data-hon="otevrit">${ik('file-code')}Otevřít v editoru</button>
            <button class="btn" type="button" data-hon="sada" title="Spustí celou tvoji sadu v cviceni/ zdravě a s tajnou chybou. Trvá asi 2 minuty.">${ik('list-checks')}Chytila by ji moje sada?</button>
          </div>
          <div id="hon-vysledek" aria-live="polite"></div>
        </div>
      </div>

      <div class="hon-zaseknuta">
        ${a.napovedy.length ? `<ul class="hon-napovedy">${a.napovedy.map((n) => `<li>${ik('lightbulb')}${esc(n)}</li>`).join('')}</ul>` : ''}
        ${a.odhaleno ? honOdhaleniHtml({ ...a.odhaleno, report: a.report }, ik, { nadpis: 'Odhaleno', ikona: 'eye' }) + '<p class="hon-ticho">Teď už víš, co hledat. Dopiš test a ověř ho, ať chybu hlídá.</p>' : ''}
        <div class="btn-row">
          ${zbyva > 0 && !a.odhaleno ? `<button class="btn btn-maly" type="button" data-hon="napoveda">${ik('lightbulb')}Nápověda (zbývá ${zbyva})</button>` : ''}
          ${!a.odhaleno ? `<button class="btn btn-maly" type="button" data-hon="vzdat">${ik('eye')}Vzdát a ukázat chybu</button>` : ''}
        </div>
      </div>
    </section>`;
  }

  /** Stránka Hon na bugy. `volby`: ik, posledni ({ odhaleni, vysledekHtml } z posledního ověření nebo null). */
  function honHtml(d, volby = {}) {
    const ik = volby.ik || ikonaBezCtx;
    const posledni = volby.posledni || null;
    const odemcene = d.urovne.filter((u) => u.odemceno);
    const vse = d.sbirka.length;
    const chyceno = d.sbirka.filter((b) => b.stav === 'chyceno').length;
    return `<div class="obsah-sloupec hon">
      <h1>Hon na bugy</h1>
      <p class="hon-uvod">Vývojáři nasadili novou verzi e-shopu a někde v ní je regrese. Nevíš, kde. Najdi ji ručním testováním, sepiš bug report a napiš test, který ji chytí. Přesně tohle tě čeká v práci: chyby nikdo předem nepojmenuje.</p>

      <div class="hon-skore">
        <div><b>${chyceno}</b><span>z ${vse} chyb chyceno</span></div>
        <div><b>${d.sbirka.filter((b) => b.stav === 'chyceno' && !b.napovedy).length}</b><span>bez nápovědy</span></div>
        <div><b>${d.odolnost.length}</b><span>zkoušek odolnosti</span></div>
      </div>

      ${posledni && posledni.odhaleni && !d.aktivni ? honOdhaleniHtml(posledni.odhaleni, ik) : ''}

      ${d.aktivni ? honKoloHtml(d, ik) : `<section class="hon-start">
        ${odemcene.length
    ? `<p>${chyceno === vse ? 'Máš chycené všechny chyby. Zkus ještě zkoušku odolnosti níž.' : 'Až budeš mít chvilku (počítej s 30–60 minutami), začni nové kolo. Učebnice vybere náhodnou chybu z odemčených úrovní.'}</p>
             <div class="btn-row">
               <button class="btn btn-primary" type="button" data-hon="nove" ${chyceno === vse ? 'disabled' : ''}>${ik('crosshair')}Začít nové kolo</button>
               ${odemcene.length > 1 ? `<label class="hon-vyber">z úrovně <select id="hon-uroven"><option value="">všech odemčených</option>${odemcene.map((u) => `<option value="${esc(u.id)}">${esc(u.nazev)}</option>`).join('')}</select></label>` : ''}
             </div>`
    : '<p>První úroveň se odemkne po checkpointu <b>M6 · Akce a aserce</b>. Do té doby by ti chyběly nástroje: potřebuješ umět klikat, vyplňovat a ověřovat.</p>'}
      </section>`}

      <h2>Sbírka</h2>
      <p>Deset chyb ve třech úrovních. Úroveň se odemyká po checkpointu modulu, který k ní dává nástroje.</p>
      <div class="hon-urovne">${d.urovne.map((u) => `<div class="hon-uroven ${u.odemceno ? 'odemceno' : ''}">
        ${ik(u.odemceno ? 'lock-open' : 'lock')}
        <div><b>${esc(u.nazev)}</b><span>${u.odemceno ? (u.predcasne ? 'odemčeno dřív' : 'odemčeno') : `po checkpointu ${esc(u.modul)}`}</span></div>
        ${u.odemceno ? '' : `<button class="btn btn-maly" type="button" data-hon="odemknout" data-uroven="${esc(u.id)}">Odemknout dřív</button>`}
      </div>`).join('')}</div>
      ${honSbirkaHtml(d, ik)}

      <h2>Zkouška odolnosti</h2>
      <p>Opak honu. Učebnice zapne náhodnou změnu, která zákazníkovi nic nerozbije (pomalejší server, přejmenované CSS třídy, nový prvek na stránce…), a spustí celou tvoji sadu v <code>cviceni/</code>. Dobře napsané testy zůstanou zelené. Ty, které na zdravém e-shopu prošly a se změnou spadly, jsou <b>křehké</b>: v týmu by hlásily planý poplach.</p>
      <div class="btn-row"><button class="btn" type="button" data-hon="odolnost">${ik('shield-check')}Spustit zkoušku odolnosti</button><span class="hon-ticho">Trvá asi 2 minuty (celá sada běží dvakrát).</span></div>
      <div id="hon-odolnost-vysledek" aria-live="polite"></div>
      ${honOdolnostHtml(d, ik)}
    </div>`;
  }

  function odolnostVysledekHtml(r, ik) {
    return `<div class="hon-chyceno ${r.krehke.length ? 'krehke' : ''}">
              <div class="hon-chyceno-hlava">${ik(r.krehke.length ? 'shield-alert' : 'shield-check')}<div><b>${r.krehke.length ? `Křehkých testů: ${r.krehke.length}` : 'Sada vydržela'}</b><span>Změna: ${esc(r.nazev)}</span></div></div>
              <p>${esc(r.popis || '')}</p>
              ${r.krehke.length ? `<p>Tyhle testy na zdravém e-shopu prošly a se změnou spadly. Na co se spoléhají? Jak by je šlo napsat tak, aby změnu přežily?</p>
                ${r.krehke.map((t) => `<div class="test-radek"><span class="test-tecka failed"></span><code>${esc(String(t.soubor || '').replace(/\\/g, '/'))}</code> › ${esc(t.nazev)}${t.chyba ? `<div class="test-chyba">${esc(t.chyba)}</div>` : ''}</div>`).join('')}`
    : `<p>${r.zaklad} testů prošlo na zdravém e-shopu a všechny vydržely i změnu. Takhle vypadá sada, které tým věří.</p>`}
              ${r.chybaBehu ? `<div class="test-chyba">${esc(r.chybaBehu)}</div>` : ''}
            </div>`;
  }

  // ---------------------------------------------------------------
  // Karta cvičení v lekci (DOM)
  // ---------------------------------------------------------------
  async function cviceni(el, def, ctx) {
    const postupCviceni = () => ((ctx.postup() || {}).cviceni || {})[def.id] || {};
    // Stav, který přežije překreslení karty
    const st = { bezi: null, hlaska: '', vysledek: '', reseni: '', reseniPotvrzeno: false };
    let casovac = null;
    const zastavCas = () => { if (casovac) { clearInterval(casovac); casovac = null; } };

    const vykresli = () => {
      el.innerHTML = kartaHtml(def, postupCviceni(), { ik: ctx.ikona, bezi: st.bezi, hlaska: st.hlaska, vysledek: st.vysledek, reseni: st.reseni });
      ctx.hydratujKod(el);
    };
    const reseniPotvrzeni = () => `<div class="reseni-potvrzeni">Než se podíváš: máš za sebou aspoň dva pokusy a přečtenou chybovou hlášku? Nejvíc se naučíš právě v momentě, kdy se zasekneš a hledáš cestu. Pokud opravdu nevíš, jak dál, je v pořádku řešení otevřít, jen ho pak zkus napsat znovu z hlavy, bez koukání.
            <div class="btn-row"><button class="btn btn-maly" type="button" data-akce="reseni">${ctx.ikona('key-round')}Ano, ukaž mi řešení</button></div></div>`;

    const akce = {
      async otevrit() {
        try {
          await ctx.api('/api/otevrit', { method: 'POST', body: { soubor: def.soubor } });
          ctx.toast('Otevírám v editoru…');
        } catch (e) { ctx.toast(e.message); }
      },
      async rucne() {
        const hotovo = stavKarty(postupCviceni()) !== 'proslo';
        try {
          await ctx.api(`/api/cviceni/${encodeURIComponent(def.id)}/hotovo`, { method: 'POST', body: { hotovo } });
          await ctx.obnovPostup();
        } catch (e) { ctx.toast(e.message); }
        vykresli();
      },
      async overit() {
        st.bezi = 'ja';
        st.vysledek = '';
        vykresli();
        const zacatek = Date.now();
        zastavCas();
        casovac = setInterval(() => {
          const c = el.querySelector('.cviceni-cas');
          if (c) c.textContent = `Běží ${Math.round((Date.now() - zacatek) / 1000)} s.`;
        }, 1000);
        try {
          const r = await ctx.api('/api/overit/' + encodeURIComponent(def.id), { method: 'POST' });
          st.bezi = null;
          st.vysledek = renderVysledekOvereni(r, def, ctx.ikona);
          try { await ctx.obnovPostup(); } catch { /* výsledek už je k dispozici, stav v postupu se dočte při dalším načtení */ }
          if (r.splneno) ctx.toast('Cvičení splněno.');
        } catch (err) {
          const s = stavPoChybe(err);
          st.bezi = s.stav === 'bezi-jine' ? 'jine' : null;
          st.hlaska = s.hlaska;
          st.vysledek = s.stav === 'bezi-jine' ? '' : `<div class="upozorneni">${ctx.ikona('triangle-alert')}<div>${esc(s.hlaska)}</div></div>`;
        }
        zastavCas();
        vykresli();
      },
      async reseni() {
        if (!st.reseniPotvrzeno && stavKarty(postupCviceni()) !== 'proslo') {
          st.reseniPotvrzeno = true;
          st.reseni = reseniPotvrzeni();
          vykresli();
          return;
        }
        try {
          const r = await ctx.api('/api/reseni/' + encodeURIComponent(def.id));
          st.reseni = `<p class="cviceni-reseni-uvod">Vzorové řešení (<code>${esc(r.soubor)}</code>): tvoje řešení může vypadat jinak a být stejně správné. Rozhoduje, jestli projde ověřením.</p>
            <div class="code-block"><div class="code-top"><span class="code-lang">TypeScript</span><button class="copy-btn" type="button">${ctx.ikona('copy')}<span>Kopírovat</span></button></div><pre><code class="hljs">${esc(r.obsah)}</code></pre></div>`;
        } catch (err) {
          st.reseni = `<div class="upozorneni">${ctx.ikona('triangle-alert')}<div>${esc(err.message)}</div></div>`;
        }
        vykresli();
      },
    };

    // Jeden posluchač na kartě; po překreslení zůstává, protože sedí na samotném prvku `el`
    el.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-akce]');
      if (!btn || btn.disabled || !akce[btn.dataset.akce]) return;
      await akce[btn.dataset.akce]();
    });
    vykresli();
  }

  // ---------------------------------------------------------------
  // Bug mód (stránka)
  // ---------------------------------------------------------------
  async function stranaBugy(main, ctx) {
    document.title = 'Bug mód – Playwright od základů';
    const d = await ctx.api('/api/bugy');
    let eshopBezi = null;
    try { eshopBezi = !!(await ctx.api('/api/eshop')).bezi; } catch { /* stav e-shopu je jen informace navíc */ }
    main.innerHTML = bugyHtml(d, { ik: ctx.ikona, eshopBezi });
    ctx.hydratujKod(main);
    const prepni = async (bug) => {
      try {
        await ctx.api('/api/bugmode', { method: 'POST', body: { bug: bug || null } });
        ctx.toast(bug ? 'Bug zapnut, obnov stránku e-shopu (F5)' : 'Bug vypnut');
      } catch (e) { ctx.toast(e.message); return; }
      await stranaBugy(main, ctx);
    };
    main.querySelectorAll('[data-bug]').forEach((btn) => btn.addEventListener('click', () => prepni(btn.dataset.bug)));
    const v = main.querySelector('#bug-vypnout');
    if (v) v.addEventListener('click', () => prepni(null));
  }

  // ---------------------------------------------------------------
  // Hon na bugy (stránka)
  // ---------------------------------------------------------------
  let honPosledni = null; // výsledek posledního ověření (zůstane vidět po překreslení)

  async function stranaHon(main, ctx) {
    document.title = 'Hon na bugy – Playwright od základů';
    const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const plynule = reduceMotion ? 'auto' : 'smooth';
    const d = await ctx.api('/api/hon');
    main.innerHTML = honHtml(d, { ik: ctx.ikona, posledni: honPosledni });
    const koren = main.querySelector('.hon');
    if (honPosledni && honPosledni.vysledekHtml && d.aktivni) main.querySelector('#hon-vysledek').innerHTML = honPosledni.vysledekHtml;
    honPosledni = null;
    const znovu = () => stranaHon(main, ctx);

    // Bug report: průběžné ukládání
    const form = main.querySelector('#hon-report');
    if (form) {
      let casovac;
      const stavUlozeni = main.querySelector('#hon-ulozeno');
      const uloz = async () => {
        const data = Object.fromEntries(new FormData(form).entries());
        try {
          await ctx.api('/api/hon/report', { method: 'POST', body: { report: data } });
          stavUlozeni.textContent = 'Uloženo';
        } catch (e) { stavUlozeni.textContent = e.message; }
      };
      form.addEventListener('input', () => { stavUlozeni.textContent = ''; clearTimeout(casovac); casovac = setTimeout(uloz, 700); });
      form.addEventListener('submit', (e) => e.preventDefault());
    }

    // Dlouhý běh: všechna tlačítka se zablokují, na spuštěném je vidět běh
    const dlouhyBeh = async (btn, url, text, hotovo) => {
      const tlacitka = [...koren.querySelectorAll('[data-hon]')];
      tlacitka.forEach((b) => { b.disabled = true; });
      const puvodni = btn.innerHTML;
      btn.innerHTML = `<span class="spinner"></span>${text}`;
      try {
        await hotovo(await ctx.api(url, { method: 'POST' }));
      } catch (e) {
        ctx.toast(e.message);
        btn.innerHTML = puvodni;
        tlacitka.forEach((b) => { b.disabled = false; });
      }
    };

    koren.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-hon]');
      if (!btn || btn.disabled) return;
      const akce = btn.dataset.hon;
      const prost = async (url, body = {}) => { await ctx.api(url, { method: 'POST', body }); await znovu(); };
      try {
        if (akce === 'nove') {
          const sel = main.querySelector('#hon-uroven');
          await prost('/api/hon/nove-kolo', { uroven: sel ? sel.value : '' });
          ctx.toast('Kolo začalo. V e-shopu je tajná chyba.');
        } else if (akce === 'odemknout') {
          if (!confirm('Odemknout úroveň dřív? Bez nástrojů z modulu se chyba hledá i testuje hůř. Ale zkusit to můžeš.')) return;
          await prost('/api/hon/odemknout', { uroven: btn.dataset.uroven });
        } else if (akce === 'pruzkum-zap') {
          await prost('/api/hon/pruzkum', { zapnout: true });
          ctx.toast('Tajná chyba je v e-shopu zapnutá. Obnov e-shop (F5).');
        } else if (akce === 'pruzkum-vyp') {
          await prost('/api/hon/pruzkum', { zapnout: false });
        } else if (akce === 'napoveda') {
          await prost('/api/hon/napoveda');
        } else if (akce === 'vzdat') {
          if (!confirm('Opravdu ukázat, co je za chybou? Kolo zůstane otevřené, test můžeš dopsat i potom.')) return;
          await prost('/api/hon/vzdat');
        } else if (akce === 'otevrit') {
          try { await ctx.api('/api/otevrit', { method: 'POST', body: { soubor: 'cviceni/hon/hon.spec.ts' } }); ctx.toast('Otevírám v editoru…'); }
          catch { await ctx.api('/api/otevrit', { method: 'POST', body: { soubor: 'cviceni/hon/README.md' } }); ctx.toast('Otevírám v editoru…'); }
        } else if (akce === 'overit') {
          await dlouhyBeh(btn, '/api/hon/overit', 'Spouštím testy…', async (r) => {
            if (r.chyceno) { honPosledni = { odhaleni: r.odhaleni }; ctx.toast('Chyceno.'); await znovu(); window.scrollTo({ top: 0, behavior: plynule }); return; }
            honPosledni = { vysledekHtml: renderVysledekOvereni({ splneno: r.chyceno, kroky: r.kroky }, null, ctx.ikona, { ok: 'Chyceno.', znovu: '' }) };
            await znovu();
            main.querySelector('#hon-vysledek').scrollIntoView({ block: 'nearest', behavior: plynule });
          });
        } else if (akce === 'sada') {
          await dlouhyBeh(btn, '/api/hon/sada', 'Běží celá sada (asi 2 minuty)…', async (r) => {
            if (r.chytila) { honPosledni = { odhaleni: r.odhaleni }; ctx.toast('Tvoje sada chybu chytila sama.'); await znovu(); window.scrollTo({ top: 0, behavior: plynule }); return; }
            honPosledni = { vysledekHtml: `<div class="report"><div class="report-radek ne"><span class="report-znak">✘</span><span>Celá sada s tajnou chybou</span><em>${r.zaklad} testů prošlo zdravě, žádný nespadl</em></div></div><p class="report-dal">Tvoje stávající sada tuhle chybu nehlídá. To je normální: chyba je nová. Napiš na ni test do <code>${esc(d.slozka)}/</code>.</p>` };
            await znovu();
          });
        } else if (akce === 'odolnost') {
          await dlouhyBeh(btn, '/api/hon/odolnost', 'Běží celá sada (asi 2 minuty)…', async (r) => {
            await znovu();
            const misto = main.querySelector('#hon-odolnost-vysledek');
            misto.innerHTML = odolnostVysledekHtml(r, ctx.ikona);
            misto.scrollIntoView({ block: 'nearest', behavior: plynule });
          });
        }
      } catch (err) {
        ctx.toast(err.message);
      }
    });
  }

  // ---------------------------------------------------------------
  // Export pro test a registrace do učebnice
  // ---------------------------------------------------------------
  globalThis.PlaywrightDoplnek = {
    logika: { vyhodnotOvereni, stavKarty, stavPoChybe, tlacitkaKarty, souhrnBehu, kratkaChyba },
    renderVysledekOvereni, kartaHtml, bugyHtml, honHtml,
  };

  if (typeof Lhub !== 'undefined' && typeof Lhub.doplnek === 'function') {
    Lhub.doplnek({
      trasy: { bugy: stranaBugy, hon: stranaHon },
      menu: [
        { nazev: 'Bug mód', trasa: 'bugy', ikona: 'bug' },
        { nazev: 'Hon na bugy', trasa: 'hon', ikona: 'crosshair' },
      ],
      cviceni,
    });
  }
})();
