/* ============================================
   Učebnice – klientská logika (vychází z PlaywrightCourse/kurz/public/app.js)
   ============================================ */
(function () {
  'use strict';

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const main = $('#obsah');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stav = {
    kurz: { nazev: 'Kurz', podtitul: '', osloveni: '' },
    moduly: [],
    postup: { lekce: {}, kvizy: {}, poznamky: {} },
    lokalniTrasy: [], // statický web: trasy doplňku jen pro lokální verzi
    poradi: [], // ploché pole lekcí v pořadí kurzu
  };

  // ---------------------------------------------------------------
  // Pomocné funkce
  // ---------------------------------------------------------------
  // Statická verze (Cloudflare, viz engine/sestavit-web.mjs): obsah se čte
  // z předgenerovaných /data/*.json a postup se ukládá do localStorage prohlížeče.
  const STATICKY = !!window.KURZ_STATICKY;
  // Postup v prohlížeči má statická verze a klient hubu ze sítě (server pošle příznak postupVProhlizeci).
  let postupVProhlizeci = STATICKY;
  // Kurz se určuje z adresy: /<slug>/ ('' = rozcestník, '?' = neplatná adresa).
  const SLUG = Lhub.slugZCesty(location.pathname);
  window.KURZ_SLUG = SLUG;
  const POSTUP_KLIC = Lhub.klicPostupu(SLUG);
  const VYCHOZI_KURZ = 'it-od-zakladu';
  // Postup ze staré statické verze (klíč `kurz-postup`) převezme výchozí kurz, než se cokoli načte.
  if (STATICKY) { try { Lhub.prevedStaryPostup(localStorage, VYCHOZI_KURZ); } catch { /* úložiště nedostupné */ } }
  const NEKURZOVA_API = ['/api/kurzy', '/api/verze'];

  /** Postup z localStorage; poškozený obsah nebo nedostupné úložiště = prázdný postup. */
  function lokalniPostup() {
    let text = null;
    try { text = localStorage.getItem(POSTUP_KLIC); } catch { /* úložiště nedostupné */ }
    return Lhub.nactiPostup(text);
  }

  /** /api/<x> -> /api/<slug>/<x> (kromě /api/kurzy a /api/verze). */
  function adresaApi(url) {
    if (NEKURZOVA_API.includes(url) || !url.startsWith('/api/')) return url;
    return '/api/' + SLUG + '/' + url.slice('/api/'.length);
  }

  /** Zapíše postup do prohlížeče a vrátí čas zápisu. */
  function zapisLokalniPostup(p) {
    p.aktualizovano = new Date().toISOString();
    try {
      localStorage.setItem(POSTUP_KLIC, JSON.stringify(p));
    } catch {
      throw new Error('prohlížeč nedovolil uložení (anonymní režim?)');
    }
    return p.aktualizovano;
  }

  /** Stejná logika jako POST /api/postup/* v server.mjs, jen nad localStorage. Zápis doplňku provede jeho `doProhlizece(postup)`. */
  function ulozLokalne(url, body = {}, doProhlizece = null) {
    if (doProhlizece) {
      const p = lokalniPostup();
      doProhlizece(p);
      return { ok: true, aktualizovano: zapisLokalniPostup(p) };
    }
    const m = url.match(/^\/api\/[^/]+\/postup\/(lekce|kviz|poznamka|sebehodnoceni)\/(.+)$/);
    if (!m) throw new Error('Ve statické verzi se tohle uložit nedá.');
    const druh = m[1];
    const id = decodeURIComponent(m[2]);
    const p = lokalniPostup();
    const ted = new Date().toISOString();
    if (druh === 'lekce') {
      if (body.hotovo) p.lekce[id] = { hotovo: true, datum: ted };
      else delete p.lekce[id];
    } else if (druh === 'kviz') {
      const prev = p.kvizy[id] || { pokusy: 0 };
      p.kvizy[id] = {
        pokusy: prev.pokusy + 1,
        prvniPokus: prev.prvniPokus || { spravne: body.spravne, celkem: body.celkem },
        posledni: { spravne: body.spravne, celkem: body.celkem, datum: ted },
      };
    } else if (druh === 'sebehodnoceni') {
      Lhub.ulozSebehodnoceni(p, id, body.zaskrtnuto);
    } else {
      const text = String(body.text || '');
      if (text.trim()) p.poznamky[id] = text;
      else delete p.poznamky[id];
    }
    const aktualizovano = zapisLokalniPostup(p);
    return druh === 'poznamka' ? { ok: true, aktualizovano } : p;
  }

  async function api(url0, { doProhlizece, ...opts } = {}) {
    const url = adresaApi(url0);
    if (postupVProhlizeci && opts.method === 'POST') return ulozLokalne(url, opts.body, doProhlizece);
    if (STATICKY) {
      const res = await fetch('/data/' + decodeURIComponent(url.slice('/api/'.length)) + '.json');
      const status = Lhub.stavDat(res.status, res.headers.get('content-type'));
      if (status !== 200) {
        const chyba = new Error(status === 404 ? 'Nenalezeno' : `Chyba ${status}`);
        chyba.status = status;
        throw chyba;
      }
      const data = await res.json();
      if (url === '/api/' + SLUG + '/osnova') data.postup = lokalniPostup();
      return data;
    }
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const chyba = new Error(data.chyba || `Chyba ${res.status}`);
      chyba.status = res.status;
      throw chyba;
    }
    if (data.postupVProhlizeci) {
      postupVProhlizeci = true;
      if (url === '/api/' + SLUG + '/osnova') data.postup = lokalniPostup();
    }
    return data;
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /** Ikona ze spritu Lucide (/ikony.svg). */
  const ik = (nazev, cls = '') => `<svg class="i${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="/ikony.svg#${nazev}"/></svg>`;

  // ---------------------------------------------------------------
  // Doplněk kurzu (kurz.yaml: doplnky.klient) – Lhub.doplnek({ trasy, menu, cviceni })
  // ---------------------------------------------------------------
  // Trasy jsou objekt bez prototypu: `#/constructor` ani `#/toString` tak nenajdou funkci z Object.prototype
  const doplnek = { trasy: Object.create(null), menu: [], cviceni: null };
  Lhub.doplnek = (d = {}) => {
    for (const [nazev, fn] of Object.entries(d.trasy || {})) if (typeof fn === 'function') doplnek.trasy[nazev] = fn;
    if (Array.isArray(d.menu)) doplnek.menu.push(...d.menu);
    if (typeof d.cviceni === 'function') doplnek.cviceni = d.cviceni;
  };
  const doplnekCtx = () => ({
    slug: SLUG,
    api,
    postup: () => stav.postup,
    obnovPostup: async () => {
      const data = await api('/api/osnova');
      stav.postup = Object.assign(Lhub.prazdnyPostup(), data.postup);
      for (const k of ['lekce', 'kvizy', 'poznamky']) stav.postup[k] ||= {};
      renderOsnova();
      return stav.postup;
    },
    staticky: STATICKY,
    maStranku: (nazev) => stav.kurz.odkazy.some((o) => o.stranka === nazev),
    maLekci: (id) => stav.poradi.some((l) => l.id === id),
    ikona: ik,
    toast,
    hydratujKod,
    zeptejSe,
  });
  /** Trasy mimo základní (stránky z odkazů kurzu, trasy doplňku a ve statickém webu lokální trasy doplňku) pro Lhub.jeTrasa. */
  const extraTrasy = () => Lhub.trasyKurzu({
    odkazy: stav.kurz.odkazy, trasyDoplnku: Object.keys(doplnek.trasy), lokalniTrasy: stav.lokalniTrasy, staticky: postupVProhlizeci,
  });
  function nactiSkript(url) {
    return new Promise((resolve) => {
      const el = document.createElement('script');
      el.src = url;
      el.onload = () => resolve(true);
      el.onerror = () => { console.error('Skript se nepodařilo načíst: ' + url); resolve(false); };
      document.head.appendChild(el);
    });
  }

  /** Karty cvičení v lekci: obslouží je doplněk, při výpadku doplňku hláška, bez doplňku statická karta s odkazem na lokální verzi. */
  async function hydratujCviceni(root, m) {
    const ctx = doplnekCtx();
    for (const el of $$('.cviceni[data-cviceni]', root)) {
      const def = (m.cviceni || []).find((c) => c.id === el.dataset.cviceni);
      if (!def) continue;
      if (doplnek.cviceni) {
        try { await doplnek.cviceni(el, def, ctx); } catch (e) { el.textContent = 'Cvičení se nepodařilo načíst: ' + e.message; }
        continue;
      }
      if (stav.doplnekKlient) { el.textContent = 'Cvičení se nepodařilo načíst. Obnov stránku.'; continue; }
      const lokalne = stav.kurz.odkazy.some((o) => o.stranka === 'lokalne');
      el.innerHTML = `<div class="cviceni-karta"><span class="cviceni-ikona">${ik('file-code')}</span>
        <div><strong>${esc(def.nazev || def.id)}</strong>
        <p>Cvičení spustíš v lokální verzi kurzu.${lokalne ? ' <a href="#/lokalne">Jak na to</a>' : ''}</p></div></div>`;
    }
  }

  let toastTimer;
  function toast(text) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.add('zobrazit');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('zobrazit'), 2600);
  }

  function datum(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' });
  }

  function lekceHotova(id) {
    return !!(stav.postup.lekce && stav.postup.lekce[id] && stav.postup.lekce[id].hotovo);
  }

  /** Postupné odhalování prvků při scrollu. */
  let revealObserver = null;
  function odhalujPriScrollu(root) {
    if (revealObserver) revealObserver.disconnect();
    const prvky = $$('.rv', root);
    if (reduceMotion || !('IntersectionObserver' in window)) { prvky.forEach((el) => el.classList.add('in')); return; }
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.08 });
    prvky.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i, 6) * 40}ms`; revealObserver.observe(el); });
  }

  // ---------------------------------------------------------------
  // Téma (výchozí tmavé nastavuje skript v index.html, barvy jsou ve vzhled.css)
  // ---------------------------------------------------------------
  function aktualizujPopisTematu() {
    const tmave = document.documentElement.dataset.tema !== 'svetle';
    $('#tema-btn').title = tmave ? 'Přepnout na světlý režim' : 'Přepnout na tmavý režim';
  }
  function nastavTema(t) {
    document.documentElement.dataset.tema = t;
    try { localStorage.setItem('tema', t); } catch { /* úložiště nedostupné, téma platí jen do zavření stránky */ }
    aktualizujPopisTematu();
    initMermaid();
    renderDiagramy(true);
  }
  $('#tema-btn').addEventListener('click', () => {
    nastavTema(document.documentElement.dataset.tema === 'svetle' ? 'tmave' : 'svetle');
  });
  aktualizujPopisTematu();

  function initMermaid() {
    if (!window.mermaid) return;
    // Barvy podle aktuálního tématu z CSS proměnných; mermaid neumí color-mix, proto jen přímé hodnoty z vzhled.css
    const styl = getComputedStyle(document.documentElement);
    const token = (nazev) => styl.getPropertyValue(nazev).trim();
    const [plocha, tint, text, tlumeny] = ['--surface', '--tint', '--text', '--muted'].map(token);
    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'loose',
      fontFamily: token('--f-body'),
      flowchart: { htmlLabels: true, curve: 'basis' },
      themeVariables: {
        fontSize: '15px', background: plocha, textColor: text, lineColor: tlumeny, edgeLabelBackground: plocha,
        primaryColor: tint, primaryTextColor: text, primaryBorderColor: tlumeny, secondaryColor: plocha, tertiaryColor: plocha,
        clusterBkg: plocha, noteBkgColor: plocha, noteTextColor: text, noteBorderColor: tlumeny,
        actorBkg: tint, actorTextColor: text, actorBorder: tlumeny, signalColor: text, signalTextColor: text,
        labelBoxBkgColor: tint, labelTextColor: text, loopTextColor: text,
      },
    });
  }

  // Na úzkém displeji by se vodorovný vývojový diagram zmenšil na nečitelné písmo, proto se vykreslí svisle.
  const uzkyDisplej = matchMedia('(max-width: 600px)');
  const proUzky = (zdroj) => (uzkyDisplej.matches
    ? zdroj.replace(/^(\s*(?:flowchart|graph)\s+)(?:LR|RL)\b/m, '$1TB').replace(/\bdirection\s+(?:LR|RL)\b/g, 'direction TB')
    : zdroj);
  // Mermaid měří text před vykreslením: písma musí být načtená, jinak se popisky oříznou.
  const pismaDiagramu = () => Promise.all(['500 15px "Onest Variable"', '13px "Martian Mono Variable"', '700 15px "Bricolage Grotesque Variable"']
    .map((pismo) => document.fonts.load(pismo, 'ažř')))
    .catch((e) => console.warn('Písma diagramů se nenačetla, měří se náhradním písmem', e));
  // Přechod přes hranici úzkého displeje (otočení telefonu, změna okna): diagramy se vykreslí znovu
  uzkyDisplej.addEventListener('change', () => renderDiagramy(true));

  // Vykreslení jdou po sobě: souběžné by četlo hotové SVG předchozího jako zdroj diagramu
  let vykreslovani = Promise.resolve();
  function renderDiagramy(znovu = false) {
    const dalsi = () => vykresliDiagramy(znovu);
    return (vykreslovani = vykreslovani.then(dalsi, dalsi));
  }

  async function vykresliDiagramy(znovu) {
    if (znovu) $$('pre.mermaid[data-zdroj]').forEach((el) => el.removeAttribute('data-processed'));
    if (!window.mermaid || !$('pre.mermaid:not([data-processed])')) return;
    await pismaDiagramu();
    const nodes = $$('pre.mermaid:not([data-processed])');
    nodes.forEach((n) => {
      if (!n.dataset.zdroj) n.dataset.zdroj = n.innerHTML;
      n.innerHTML = window.DiagramKroky.oznacPrikazy(proUzky(n.dataset.zdroj));
    });
    if (!nodes.length) return;
    try {
      await window.mermaid.run({ nodes });
    } catch (e) {
      console.warn('Diagram se nepodařilo vykreslit', e);
    }
    // vzhled kláves, přehrávání a zvětšení (diagramy.js)
    if (window.Diagramy) nodes.forEach((n) => window.Diagramy.priprav(n));
  }

  // ---------------------------------------------------------------
  // Menu (mobil) a hledání (Ctrl+K)
  // ---------------------------------------------------------------
  // Do 1279 px je obsah kurzu vysouvací panel pod hlavičkou: závoj za ním ho zavře klepnutím,
  // Escape klávesnicí, stránka pod ním se mezitím neposouvá a nejde do ní přejít klávesou Tab.
  const uzkeOkno = matchMedia('(max-width: 1279px)');
  const zavoj = document.createElement('div');
  zavoj.className = 'menu-zavoj';
  document.querySelector('.layout').appendChild(zavoj);
  let otevrelo = null; // tlačítko, na které se po zavření vrátí fokus
  function nastavMenu(otevrit, tlacitko) {
    if (otevrit && !uzkeOkno.matches) return;
    if (otevrit) otevrelo = tlacitko;
    $('#sidebar').classList.toggle('otevreno', otevrit);
    document.body.classList.toggle('menu-otevreno', otevrit);
    $('#menu-btn').setAttribute('aria-expanded', otevrit);
    main.inert = otevrit;
    $('.paticka').inert = otevrit;
    if (otevrit) ukazAktualni();
  }
  const menuOtevrene = () => $('#sidebar').classList.contains('otevreno');
  /** Zavření bez přechodu na jinou stránku (Escape, křížek, klik mimo): fokus se vrátí na tlačítko, které panel otevřelo. */
  function zavriPanel() {
    const zpet = $('#hledat-pole').hidden ? otevrelo : $('#hledat-btn');
    zavriHledani();
    nastavMenu(false);
    zpet.focus();
  }
  $('#menu-btn').addEventListener('click', (e) => (menuOtevrene() ? zavriPanel() : nastavMenu(true, e.currentTarget)));
  zavoj.addEventListener('click', zavriPanel);
  // Odkaz na stránku, na které čtenář už je, hashchange nevyvolá
  $('#sidebar').addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a && menuOtevrene() && a.getAttribute('href') === (location.hash || '#/')) zavriPanel();
  });
  // Přes hranici šířky zmizí panel, nebo tlačítko, které ho otevřelo; fokus z nich přejde na to, co zůstalo vidět
  uzkeOkno.addEventListener('change', () => {
    const vPanelu = menuOtevrene() || $('#sidebar').contains(document.activeElement);
    zavriHledani();
    nastavMenu(false);
    if (vPanelu) (uzkeOkno.matches ? $('#menu-btn') : $('#sidebar .side-link')).focus({ preventScroll: true });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (!$('#hledat-pole').hidden || menuOtevrene())) zavriPanel();
  });

  // „Přeskočit na obsah“: adresa v kurzu je trasa, kotva by ji přepsala a po obnovení stránky ztratila lekci.
  document.addEventListener('click', (e) => {
    if (!e.target.closest('a[href="#obsah"]')) return;
    e.preventDefault();
    nastavMenu(false);
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });

  // Pole hledání se ukáže nad obsahem kurzu, až když ho čtenář otevře ikonou nebo zkratkou.
  const hledatLekci = $('#hledat-lekci');
  function otevriHledani() {
    if (document.body.classList.contains('rezim-hub')) return; // bez kurzu není v čem hledat
    nastavMenu(true, $('#hledat-btn'));
    $('#hledat-pole').hidden = false;
    hledatLekci.focus();
    hledatLekci.select();
  }
  function zavriHledani() {
    hledatLekci.value = '';
    filtrujOsnovu('');
    $('#hledat-pole').hidden = true;
  }
  $('#hledat-btn').addEventListener('click', otevriHledani);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      otevriHledani();
    }
  });
  hledatLekci.addEventListener('input', () => filtrujOsnovu(hledatLekci.value));
  hledatLekci.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const prvni = $('.lekce-list li:not([hidden]) a', $('#osnova')) || $('.modul-sekce:not([hidden]) > a', $('#osnova'));
      if (prvni) { location.hash = prvni.getAttribute('href'); zavriHledani(); nastavMenu(false); }
    }
  });

  $('#hledat-nic').addEventListener('click', (e) => {
    if (!e.target.closest('a')) return;
    zavriHledani(); // na slovníčku se adresa nezmění, hashchange by hledání nezavřel
    nastavMenu(false);
  });

  function filtrujOsnovu(text) {
    const f = Lhub.bezDiakritiky(text.trim());
    let nalezeno = false;
    $$('.modul-sekce', $('#osnova')).forEach((sekce) => {
      const modulShoda = Lhub.bezDiakritiky(sekce.querySelector('.modul-nazev').textContent).includes(f);
      let shoda = modulShoda;
      $$('.lekce-list li', sekce).forEach((li) => {
        const ok = !f || modulShoda || Lhub.bezDiakritiky(li.querySelector('.lekce-nazev').textContent).includes(f);
        li.hidden = !ok;
        if (ok) shoda = true;
      });
      sekce.hidden = !!f && !shoda;
      sekce.querySelector('.lekce-list').hidden = !f && !sekce.classList.contains('otevreny'); // hledá se i v ostatních modulech
      if (shoda) nalezeno = true;
    });
    const hlaska = f && !nalezeno ? 'Nic nenalezeno. Zkus <a href="#/slovnicek">slovníček</a>.' : '';
    if ($('#hledat-nic').innerHTML !== hlaska) $('#hledat-nic').innerHTML = hlaska;
  }

  // ---------------------------------------------------------------
  // Osnova (sidebar)
  // ---------------------------------------------------------------
  async function nactiOsnovu() {
    const data = await api('/api/osnova');
    stav.kurz = data.kurz;
    stav.kurz.odkazy = Array.isArray(stav.kurz.odkazy) ? stav.kurz.odkazy : [];
    stav.moduly = data.moduly;
    stav.doplnekKlient = data.doplnekKlient || null;
    stav.oknoPodpory = data.oknoPodpory || null; // jen sestavený web se zapnutou podporou
    // Statický web: trasy doplňku, které existují jen v lokální verzi (kurz.yaml: doplnky.trasy)
    stav.lokalniTrasy = Array.isArray(data.lokalniTrasy) ? data.lokalniTrasy.filter((t) => typeof t === 'string') : [];
    stav.postup = Object.assign(Lhub.prazdnyPostup(), data.postup);
    for (const k of ['lekce', 'kvizy', 'poznamky']) stav.postup[k] ||= {};
    stav.poradi = data.moduly.flatMap((m) => m.lekce.map((l) => ({ ...l, modulCislo: m.cislo, modulNazev: m.nazev, nepovinny: !!m.nepovinny })));
  }

  /** Jediný zdroj ikon a popisů stavu: značky v panelu i řádky na přehledu a na stránce modulu. */
  const STAVY = {
    hotovo: ['check', 'Hotovo'], rozecteno: ['circle-dot', 'Rozečteno'], dalsi: ['circle-dot', 'Tady pokračuj'],
    nezacato: ['circle', 'Nezačato'], prazdny: [null, 'Zatím bez lekcí'],
  };
  function znackaStavu(nazev, sTextem) {
    const [ikona, popis] = STAVY[nazev];
    if (sTextem) return `<span class="radek-stav">${ikona ? `<span class="stav-znacka stav-${nazev}">${ik(ikona)}</span>` : ''}${popis}</span>`;
    return `<span class="stav-znacka stav-${nazev}" title="${popis}">${ikona ? ik(ikona) : ''}<span class="jen-ctecka">${popis}</span></span>`;
  }

  /**
   * Obsah kurzu v levém panelu: všechny moduly, lekce jen pod aktuálním (mimo modul pod tím, kde čtenář pokračuje).
   * Volá se i po uložení postupu; beze změny se nic nepřekresluje.
   */
  let osnovaHtml = '';
  function renderOsnova() {
    const ted = Lhub.aktualniPolozka(location.hash, stav.moduly);
    const stavy = Lhub.stavyObsahu(stav.moduly, stav.postup);
    const otevreny = ted.modul || (stavy.dalsi && stavy.dalsi.modul);
    const html = stav.moduly.map((m) => {
      const zde = m.id === ted.modul;
      const naModulu = zde && !ted.lekce;
      return `<li class="modul-sekce${m.id === otevreny ? ' otevreny' : ''}" data-modul="${m.id}">
        <a href="#/modul/${m.id}" class="modul-odkaz${naModulu ? ' aktivni' : ''}"${zde ? ` aria-current="${naModulu ? 'page' : 'true'}"` : ''}><span class="modul-cislo">M${m.cislo}</span><span class="modul-nazev">${esc(m.nazev)}</span>${m.nepovinny ? '<span class="stitek">Nepovinné</span>' : ''}${znackaStavu(stavy.moduly[m.id])}</a>
        <ol class="lekce-list"${m.id === otevreny ? '' : ' hidden'}>
          ${m.lekce.map((l) => {
            const cls = [l.id === ted.lekce && 'aktivni', l.typ === 'checkpoint' && 'checkpoint', stavy.lekce[l.id] === 'dalsi' && 'ted'].filter(Boolean).join(' ');
            return `<li><a href="#/lekce/${l.id}" class="${cls}"${l.id === ted.lekce ? ' aria-current="page"' : ''}><span class="lekce-nazev">${esc(l.nazev)}</span>${znackaStavu(stavy.lekce[l.id])}</a></li>`;
          }).join('')}
        </ol>
      </li>`;
    }).join('');
    if (html === osnovaHtml) return;
    osnovaHtml = html;
    const el = $('#osnova');
    const sFokusem = el.contains(document.activeElement) ? document.activeElement.getAttribute('href') : null;
    el.innerHTML = html;
    if (hledatLekci.value) filtrujOsnovu(hledatLekci.value);
    if (sFokusem) $$('a', el).find((a) => a.getAttribute('href') === sFokusem)?.focus({ preventScroll: true });
  }

  /** Posune panel (ne stránku), aby v něm byla vidět aktuální položka: lekce, modul, nebo odkaz na stránku kurzu. */
  function ukazAktualni() {
    const panel = $('#sidebar');
    const polozka = $(':is(.side-link, #osnova a)[aria-current="page"]', panel);
    if (!polozka) return;
    const okno = panel.getBoundingClientRect();
    const cil = polozka.getBoundingClientRect();
    if (cil.top < okno.top || cil.bottom > okno.bottom) panel.scrollTop += cil.top - okno.top - (okno.height - cil.height) / 2;
  }
  // Písma se načítají až po prvním vykreslení a názvy modulů se kvůli nim přelámou
  document.fonts?.ready.then(ukazAktualni);

  /** Stránky kurzu mimo lekce a slovníček: odkazy z kurz.yaml a menu doplňku. */
  function odkazyKurzu() {
    return [...stav.kurz.odkazy.map((o) => ({ ...o, trasa: o.stranka })), ...doplnek.menu];
  }

  function renderOdkazyKurzu() {
    $('#odkazy-doplnku').innerHTML = odkazyKurzu().map((o) =>
      `<a href="#/${esc(o.trasa)}" class="side-link" data-route="${esc(o.trasa)}">${ik(o.ikona || 'book-open')}<span>${esc(o.nazev)}</span></a>`).join('');
  }

  /** Cesta v hlavičce: Kurzy / kurz / modul nebo stránka. */
  function renderMisto(hash) {
    const misto = Lhub.mistoVKurzu(hash, stav.poradi, [{ trasa: 'slovnicek', nazev: 'Slovníček' }, ...odkazyKurzu()], stav.moduly);
    const el = $('#drobek-misto');
    el.hidden = !misto;
    el.innerHTML = misto ? `${misto.cislo === undefined ? '' : `<span class="drobek-cislo">M${misto.cislo}</span>`}<span>${esc(misto.nazev)}</span>` : '';
    if (hash === '/') $('#drobek-kurz').setAttribute('aria-current', 'page');
    else $('#drobek-kurz').removeAttribute('aria-current');
  }

  function oznacSideLink(route) {
    $$('.side-link').forEach((a) => {
      const zde = a.dataset.route === route;
      a.classList.toggle('aktivni', zde);
      if (zde) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    ukazAktualni();
  }

  // ---------------------------------------------------------------
  // Router
  // ---------------------------------------------------------------
  // Přechod mezi stránkami: stará stránka krátce zmizí (posun nahoru + zprůhlednění),
  // nová naběhne po částech zdola. Při „omezit pohyb“ v systému se nic neanimuje.
  let routeId = 0;
  let prvniVykresleni = true;
  const pauza = (ms) => new Promise((r) => setTimeout(r, ms));

  function animujVstup() {
    if (reduceMotion) return;
    const sloupec = main.firstElementChild;
    if (!sloupec) return;
    const kandidati = [];
    // obal bez vlastního boxu se animovat nedá, místo něj jeho děti
    const sBoxem = (el) => (getComputedStyle(el).display === 'contents' ? [...el.children].flatMap(sBoxem) : [el]);
    for (const el of sloupec.children) {
      // tělo lekce je jeden velký blok – animujeme až jeho jednotlivé odstavce/boxy
      if (el.classList.contains('lekce-telo')) kandidati.push(...el.children);
      else if (el.classList.contains('lekce-hlava')) kandidati.push(...[...el.children].flatMap(sBoxem));
      else kandidati.push(el);
    }
    let i = 0;
    for (const el of kandidati) {
      if (i >= 10) break;
      if (el.classList.contains('rv')) continue; // ty má na starosti odhalování při scrollu
      if (el.getBoundingClientRect().top > window.innerHeight) break; // pod okrajem obrazovky nic neanimujeme
      el.style.setProperty('--vi', i++);
      el.classList.add('vstup');
      const hotovo = (e) => {
        if (e.target !== el) return; // animationend probublává i z vnořených animací
        el.classList.remove('vstup');
        el.style.removeProperty('--vi');
        el.removeEventListener('animationend', hotovo);
      };
      el.addEventListener('animationend', hotovo);
    }
  }

  const zobrazenaLekce = () => main.querySelector('article.lekce')?.dataset.lekce ?? null;

  /**
   * Doskroluje na nadpis oddílu (odsazení pod hlavičku a filmový pás dává scroll-margin-top).
   * Po otevření lekce (`hned`) skočí bez animace a chvíli cíl drží, protože diagramy, widgety
   * a cvičení nad ním ještě rostou; první zásah čtenáře držení ukončí.
   */
  let dorovnani = null;
  function ukonciDorovnani() {
    if (dorovnani) dorovnani();
    dorovnani = null;
  }
  function doskrolujNaOddil(kotva, hned) {
    ukonciDorovnani();
    const cil = $$('article.lekce h2[id], article.lekce h3[id]', main).find((h) => h.id === kotva);
    if (!cil) return;
    for (let d = cil.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    const skoc = (behavior) => cil.scrollIntoView({ block: 'start', behavior });
    skoc(hned || reduceMotion ? 'instant' : 'smooth');
    if (!hned || !window.ResizeObserver) return;
    const hlidac = new ResizeObserver(() => skoc('instant'));
    hlidac.observe(main);
    const zasahy = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const casovac = setTimeout(ukonciDorovnani, 2000);
    zasahy.forEach((z) => window.addEventListener(z, ukonciDorovnani, { passive: true }));
    dorovnani = () => {
      hlidac.disconnect();
      clearTimeout(casovac);
      zasahy.forEach((z) => window.removeEventListener(z, ukonciDorovnani));
    };
  }
  // Klik na odkaz s kotvou, na které už adresa stojí, hashchange nevyvolá
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#/lekce/"]');
    const trasa = a && a.getAttribute('href') === location.hash && Lhub.trasaLekce(location.hash);
    if (trasa && trasa.kotva && !e.defaultPrevented) doskrolujNaOddil(trasa.kotva, false);
  });

  /** Hash `/<stranka>` patřící mezi odkazy kurzu -> název stránky, jinak null. */
  function stranaZOdkazu(hash) {
    const m = hash.match(/^\/([^/]+)$/);
    return m && stav.kurz.odkazy.some((o) => o.stranka === m[1]) ? m[1] : null;
  }

  async function route() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const moje = ++routeId;
    nastavMenu(false);
    zavriHledani();
    renderMisto(hash);
    // data lekce stahujeme už během mizení staré stránky, ať nová naběhne hned
    const trasaL = Lhub.trasaLekce(hash);
    const lekceId = trasaL ? decodeURIComponent(trasaL.id) : null;
    const kotva = trasaL ? trasaL.kotva : '';
    ukonciDorovnani();
    // Jiný oddíl téže lekce: jen doskrolovat, ať zůstanou odpovědi v kvízu a rozepsané poznámky
    if (kotva && lekceId === zobrazenaLekce()) {
      main.classList.remove('odchazi'); // mohla zbýt po přerušeném přechodu
      doskrolujNaOddil(kotva, false);
      nabidniPodporu(); // „Hotovo“ v poslední lekci otevřené s kotvou zůstává na místě
      return;
    }
    const dataLekce = lekceId ? api('/api/lekce/' + encodeURIComponent(lekceId)) : null;
    if (dataLekce) dataLekce.catch(() => {});
    if (!prvniVykresleni && !reduceMotion) {
      main.classList.add('odchazi');
      await pauza(170);
      if (moje !== routeId) return; // mezitím se klikalo dál
    }
    prvniVykresleni = false;
    window.scrollTo(0, 0);
    renderOsnova();
    try {
      if (hash.startsWith('/lekce/')) {
        oznacSideLink(null);
        await stranaLekce(lekceId, dataLekce);
      } else if (Lhub.trasaModulu(hash)) {
        oznacSideLink(null);
        stranaModul(Lhub.trasaModulu(hash));
      } else if (hash === '/slovnicek') {
        oznacSideLink('slovnicek');
        await stranaSlovnicek();
      } else if (Lhub.najdiTrasuDoplnku(hash, doplnek.trasy)) {
        const trasa = Lhub.najdiTrasuDoplnku(hash, doplnek.trasy);
        oznacSideLink(trasa);
        main.innerHTML = '';
        await doplnek.trasy[trasa](main, doplnekCtx());
      } else if (Lhub.najdiLokalniTrasu(hash, stav.lokalniTrasy)) {
        oznacSideLink(null);
        stranaJenLokalne();
      } else if (stranaZOdkazu(hash)) {
        const stranka = stranaZOdkazu(hash);
        oznacSideLink(stranka);
        await stranaStatic(stranka);
      } else if (hash.startsWith('/') && hash !== '/') {
        oznacSideLink(null);
        stranaNenalezena();
      } else {
        oznacSideLink('home');
        stranaPrehled();
      }
    } catch (e) {
      if (e.status === 404) stranaNenalezena();
      else main.innerHTML = `<div class="obsah-sloupec"><h1>Něco se pokazilo</h1><p>${esc(e.message)}</p><p><a href="#/">Zpět na přehled</a></p></div>`;
    }
    if (moje !== routeId) return;
    main.classList.remove('odchazi');
    // S kotvou se nic neanimuje od horního okraje, posun animace by rozhodil cíl skrolu
    if (!kotva) animujVstup();
    odhalujPriScrollu(main);
    main.focus({ preventScroll: true });
    if (kotva) doskrolujNaOddil(kotva, true);
    nabidniPodporu();
  }

  const OKNO_PODPORY_KLIC = 'okno-podpory'; // společný pro všechny kurzy
  let postupPredHotovo = null; // postup před posledním „Hotovo“, dokud se nerozhodne o okně podpory

  /** Nad lekcí, na kterou se přešlo po „Hotovo“, případně jednou ukáže okno s nabídkou podpory. */
  async function nabidniPodporu() {
    if (!postupPredHotovo || !zobrazenaLekce()) return;
    const pred = postupPredHotovo;
    const moje = routeId;
    postupPredHotovo = null;
    let zobrazeno = true; // bez úložiště by se okno ukazovalo pořád dokola
    try { zobrazeno = localStorage.getItem(OKNO_PODPORY_KLIC) !== null; } catch { /* úložiště nedostupné */ }
    if (!Lhub.ukazatOknoPodpory({ moduly: stav.moduly, pred, po: stav.postup, zobrazeno, podpora: !!stav.oknoPodpory, kurz: stav.kurz })) return;
    if (!await nactiSkript(stav.oknoPodpory) || !window.OknoPodpory) return;
    if (moje !== routeId) { postupPredHotovo ||= pred; return; } // čtenář mezitím odešel, okno počká na další lekci
    try { localStorage.setItem(OKNO_PODPORY_KLIC, new Date().toISOString()); } catch { return; /* úložiště nedostupné */ }
    window.OknoPodpory.ukaz(SLUG);
  }
  // Rozcestník a „Kurz nenalezen“ nemají trasy; v kurzu se kotvy mimo trasy (#obsah) nechají na prohlížeči.
  window.addEventListener('hashchange', () => {
    if (SLUG === '') { presmerujStarouAdresu(); return; }
    if (SLUG === '?') return;
    // I neznámá adresa „#/…“ se vykreslí (stránka nenalezena); kotvy jako #obsah nechá prohlížeči.
    if (!Lhub.jeTrasa(location.hash, extraTrasy()) && !location.hash.startsWith('#/')) return;
    route();
  });

  // ---------------------------------------------------------------
  // Přehled kurzu a stránka modulu
  // ---------------------------------------------------------------
  /** „Ahoj, <oslovení>.“ / „Ahoj.“ – oslovení je nepovinné (kurz.yaml), statická verze ho nemá. */
  const osloveni = (pozdrav) => (stav.kurz.osloveni ? `${pozdrav}, ${esc(stav.kurz.osloveni)}.` : `${pozdrav}.`);

  const pocet = (n, jeden, par, vic) => `${n} ${n === 1 ? jeden : n >= 2 && n <= 4 ? par : vic}`;

  /** Klávesa s číslem modulu. Je to ozdoba: číslo je vždycky i v textu vedle, takže bez kresby nic nechybí. */
  const klavesa = (m) => `<svg class="klavesa" viewBox="0 0 80 74" aria-hidden="true"><use href="/obrazky/znacka.svg#klavesa"/><text transform="rotate(-9 40 37)" x="39" y="37">M${m.cislo}</text></svg>`;

  /** Hlavní akce, na obrazovce jen jedna. */
  const hlavniAkce = (text, l) => `<a class="btn btn-primary" href="#/lekce/${l.id}" aria-label="${text}: ${esc(l.nazev)}">${text} ${ik('arrow-right')}</a>`;

  /** Řádek seznamu lekcí nebo modulů: číslo, název, stav a čas. */
  function radek({ adresa, cislo, nazev, stitek, stav: s, minut, ted }) {
    return `<li><a href="${adresa}" class="radek${ted ? ' ted' : ''}"><span class="radek-cislo">${cislo}</span><span class="radek-nazev">${esc(nazev)}${stitek ? ` <span class="stitek">${stitek}</span>` : ''}</span>${znackaStavu(s, true)}${minut ? `<span class="radek-cas">${ik('clock')}${Lhub.delka(minut)}</span>` : ''}${ik('chevron-right', 'radek-sipka')}</a></li>`;
  }

  /** Dílky postupu, jeden za modul nebo lekci. Totéž říká text vedle, proto jsou pro čtečku skryté. */
  const dilky = (polozky) => `<div class="dilky" aria-hidden="true">${polozky.map(([hotovo, ted]) => `<span${hotovo ? ' class="hotovo"' : ted ? ' class="ted"' : ''}></span>`).join('')}</div>`;

  function stranaPrehled() {
    document.title = stav.kurz.nazev;
    const stavy = Lhub.stavyObsahu(stav.moduly, stav.postup);
    const p = Lhub.postupKurzu(stav.moduly, stavy);
    const lekce = (id) => stav.poradi.find((l) => l.id === id);
    const l = stavy.dalsi && lekce(stavy.dalsi.lekce);
    const nepovinne = stav.moduly.some((m) => m.nepovinny && m.lekce.length);

    let karta; // hodnoty jsou hotové HTML, text z kurzu se escapuje už tady
    if (p.stav === 'bezLekci') {
      karta = { stitek: osloveni('Ahoj'), nadpis: 'Kurz se právě píše', info: 'Moduly už mají názvy, lekce přibývají postupně.' };
    } else if (l) {
      const vyzva = p.stav === 'nezacato' ? 'Začni první lekcí' : l.typ === 'checkpoint' ? 'Zbývá checkpoint modulu' : 'Pokračuj ve čtení';
      karta = {
        modul: stav.moduly.find((m) => m.id === stavy.dalsi.modul), stitek: `${osloveni(p.stav === 'nezacato' ? 'Ahoj' : 'Vítej zpátky')} ${vyzva}`, nadpis: esc(l.nazev),
        info: `M${l.modulCislo} · ${esc(l.modulNazev)}${Number(l.cas) ? ` · ${Lhub.delka(Number(l.cas))}` : ''}`, akce: hlavniAkce(p.stav === 'nezacato' ? 'Začít' : 'Pokračovat', l),
      };
    } else {
      const navic = p.navic && Lhub.postupModulu(p.navic, stavy).dalsi;
      karta = {
        modul: p.navic, stitek: osloveni(p.piseSe ? 'Vítej zpátky' : 'Gratuluju'), nadpis: p.piseSe ? 'Zatím máš všechno hotové' : 'Kurz máš hotový',
        info: navic ? `Navíc je tu nepovinný modul M${p.navic.cislo} · ${esc(p.navic.nazev)}.` : p.piseSe ? 'Další lekce se právě píšou.' : 'Lekce, poznámky i slovníček tu zůstávají, kdykoli se k nim můžeš vrátit.',
        akce: navic ? hlavniAkce('Otevřít nepovinný modul', navic) : hlavniAkce('Projít kurz znovu', stav.poradi.find((x) => !x.nepovinny)),
      };
    }

    main.innerHTML = `<div class="obsah-sloupec prehled">
      <h1>${esc(stav.kurz.nazev)}</h1>
      <p class="perex">${esc(stav.kurz.uvod || stav.kurz.podtitul)}</p>
      ${p.lekci ? `<p class="tlumene">${pocetLekci(p.lekci)}${p.minut ? ` na ${Lhub.delka(p.minut)}` : ''}${p.checkpointu ? ` · ${pocet(p.checkpointu, 'checkpoint', 'checkpointy', 'checkpointů')} navíc` : ''}</p>
      <section class="postup-kurzu">
        <div class="radek-nadpisu"><h2>Tvůj postup</h2><span class="tlumene">Hotovo ${p.hotovo} ${Lhub.zCelku(p.moduly.length, nepovinne ? 'povinného modulu' : 'modulu', nepovinne ? 'povinných modulů' : 'modulů')}</span></div>
        ${dilky(p.moduly.map((id) => [stavy.moduly[id] === 'hotovo', stavy.dalsi && stavy.dalsi.modul === id]))}
      </section>` : ''}
      <section class="dalsi-krok">
        ${karta.modul ? klavesa(karta.modul) : ''}
        <div class="dalsi-krok-text"><p class="dalsi-krok-stitek">${karta.stitek}</p><h2>${karta.nadpis}</h2><p class="tlumene">${karta.info}</p></div>
        ${karta.akce || ''}
      </section>
      <section class="prehled-moduly">
        <h2>Moduly</h2>
        <ol class="radky">${stav.moduly.map((m) => radek({
          adresa: `#/modul/${m.id}`, cislo: `M${m.cislo}`, nazev: m.nazev, stitek: m.nepovinny ? 'Nepovinné' : '', stav: stavy.moduly[m.id],
          minut: Lhub.postupModulu(m, stavy).minut, ted: stavy.dalsi && stavy.dalsi.modul === m.id,
        })).join('')}</ol>
      </section>
    </div>`;
  }

  function stranaModul(id) {
    const m = stav.moduly.find((x) => x.id === id);
    if (!m) { stranaNenalezena(); return; }
    document.title = `${m.nazev} – ${stav.kurz.nazev}`;
    const stavy = Lhub.stavyObsahu(stav.moduly, stav.postup);
    const p = Lhub.postupModulu(m, stavy);
    // V nedokončeném modulu vede akce na jeho další lekci, z hotového a prázdného dál v kurzu
    const vKurzu = stavy.dalsi && stav.poradi.find((l) => l.id === stavy.dalsi.lekce);
    let akce = '<a class="btn btn-primary" href="#/">Přehled kurzu</a>';
    if (p.dalsi) akce = hlavniAkce(p.dalsi.typ === 'checkpoint' ? 'Otevřít checkpoint' : p.stav === 'nezacato' ? 'Začít modul' : 'Pokračovat', p.dalsi);
    else if (vKurzu) akce = hlavniAkce(`${Lhub.postupKurzu(stav.moduly, stavy).stav === 'nezacato' ? 'Začít' : 'Pokračovat'} v M${vKurzu.modulCislo}`, vKurzu);

    main.innerHTML = `<div class="obsah-sloupec modul">
      <header class="modul-uvod">
        <p class="modul-stitek">${esc(stav.kurz.nazev)} · <span class="modul-cislo">M${m.cislo}</span>${m.nepovinny ? ' <span class="stitek">Nepovinné</span>' : ''}</p>
        ${klavesa(m)}
        <div class="modul-uvod-text"><h1>${esc(m.nazev)}</h1>${m.popis ? `<p class="perex">${esc(m.popis)}</p>` : ''}</div>
      </header>
      ${m.lekce.length ? `<section>
        <div class="radek-nadpisu"><h2>Lekce</h2><span class="tlumene">${pocetLekci(p.lekci)}${p.minut ? ` · ${Lhub.delka(p.minut)}` : ''}${p.checkpointu ? ' + checkpoint' : ''}</span></div>
        <ol class="radky">${m.lekce.map((l, i) => radek({
          adresa: `#/lekce/${l.id}`, cislo: l.typ === 'checkpoint' ? ik('flag') : String(i + 1).padStart(2, '0'), nazev: l.nazev, stav: stavy.lekce[l.id],
          minut: Number(l.cas) || 0, ted: stavy.lekce[l.id] === 'dalsi',
        })).join('')}</ol>
      </section>` : ''}
      <div class="modul-konec"><div class="tlumene">${Lhub.textModulu(p)}${m.lekce.length ? dilky(m.lekce.map((l) => [stavy.lekce[l.id] === 'hotovo', l === p.dalsi && p.stav === 'rozecteno'])) : ''}</div>${akce}</div>
    </div>`;
  }

  // ---------------------------------------------------------------
  // Lekce
  // ---------------------------------------------------------------
  async function stranaLekce(id, predem) {
    main.innerHTML = '<div class="nacitani">Načítám lekci…</div>';
    const data = await (predem || api('/api/lekce/' + encodeURIComponent(id)));
    const m = data.meta;
    const idx = stav.poradi.findIndex((l) => l.id === id);
    const prev = stav.poradi[idx - 1];
    const next = stav.poradi[idx + 1];
    const poradiVModulu = (stav.moduly.find((x) => x.id === data.modul.id) || { lekce: [] }).lekce.findIndex((l) => l.id === id) + 1;
    const checkpoint = m.typ === 'checkpoint';
    document.title = `${m.nazev} – ${stav.kurz.nazev}`;
    // Vizuální vzhled: lákavá otázka, štítky pojmů a sbalené souvislosti místo rámečku s cílem
    const hlavickaVizualni = stav.kurz.vzhled === 'vizualni' && !checkpoint && m.uvodniOtazka
      ? `<p class="lakava-otazka">${esc(m.uvodniOtazka)}</p>
      ${m.pojmy.length ? `<ul class="pojmy-stitky" aria-label="Pojmy z této lekce">${m.pojmy.map((p) => `<li class="stitek">${esc(p.pojem)}</li>`).join('')}</ul>` : ''}
      ${m.souvislostiHtml ? `<details class="souvislosti"><summary>Souvislosti a příběh</summary><div class="souvislosti-obsah">${m.souvislostiHtml}</div></details>` : ''}`
      : '';

    // Kresba lekce patří do hlavičky vedle cíle (nebo otázky), ať neodsouvá výklad; lekce bez hlavičky ji má v textu
    const { kresba, telo } = hlavickaVizualni || m.cil ? Lhub.oddelKresbu(data.html, id) : { kresba: '', telo: data.html };
    const sKresbou = (obsah) => (kresba ? `<div class="s-kresbou"><div class="s-kresbou-text">${obsah}</div>${kresba}</div>` : obsah);

    main.innerHTML = `<article class="obsah-sloupec lekce" data-lekce="${esc(id)}">
      ${kresba ? '<div class="lekce-hlava">' : ''}
      <div class="drobky">
        <span>Modul ${data.modul.cislo} · ${esc(data.modul.nazev)}</span>
        <span class="stitek">${checkpoint ? ik('diamond') + 'Checkpoint' : 'Lekce ' + poradiVModulu}</span>
        ${m.cas ? `<span class="stitek">${ik('clock')}~${m.cas} min</span>` : ''}
        ${lekceHotova(id) ? `<span class="stitek hotovo">${ik('check')}hotovo ${datum(stav.postup.lekce[id].datum)}</span>` : ''}
      </div>
      <h1>${esc(m.nazev)}</h1>
      <nav class="filmstrip" id="filmstrip" aria-label="Průběh čtení lekce"></nav>
      ${hlavickaVizualni && `<div class="uvod-lekce">${sKresbou(hlavickaVizualni)}</div>`}
      ${!hlavickaVizualni && m.cil ? `<div class="cil-box">${sKresbou(`<h2>${checkpoint ? 'K čemu checkpoint je' : 'Cíl lekce'}</h2>${m.cil}`)}</div>` : ''}
      ${kresba ? '</div>' : ''}
      <div class="lekce-telo">${telo}</div>
      ${checkpoint && m.otazky.length ? `<h2 id="sekce-otazky">Otázky na vysvětlení vlastními slovy</h2>
        <p>Odpověz si nahlas nebo písemně do poznámek níže. Pokud kurz procházíš s lektorem, proberete je spolu. Nejde o přesné definice, ale o to, jestli rozumíš <em>souvislostem</em>.</p>
        <ol class="otazky-checkpoint">${m.otazky.map((q, i) => `<li>${q}${m.vzory?.[i] ? `<details class="vzor"><summary>Porovnej se vzorem</summary>${m.vzory[i]}</details>` : ''}</li>`).join('')}</ol>` : ''}
      ${m.kviz.length ? renderKviz(id, m.kviz) : ''}
      ${m.pojmy.length ? `<section class="pojmy-lekce"><h2 class="nadpis-ikona">${ik('book-open')}Nové pojmy z této lekce</h2><dl>${m.pojmy.map((p) => `<div><dt>${esc(p.pojem)} ${Lhub.anglickyNavic(p.pojem, p.anglicky) ? `<span class="en">(${esc(p.anglicky)})</span>` : ''}</dt><dd>${p.vysvetleniHtml}</dd></div>`).join('')}</dl><p style="font-size:14px;color:var(--muted);margin-top:12px">Všechny pojmy najdeš ve <a href="#/slovnicek">slovníčku</a>.</p></section>` : ''}
      <section class="poznamky"><h2 class="nadpis-ikona">${ik('notebook-pen')}Moje poznámky</h2>
        <p style="font-size:15px;color:var(--muted)">Co ti nebylo jasné, na co se chceš zeptat, vlastní shrnutí… Ukládá se automaticky ${postupVProhlizeci ? 'v tomto prohlížeči' : 'do souboru <code>postup.json</code> kurzu'}.</p>
        <textarea id="poznamka" placeholder="Sem si piš…">${esc(stav.postup.poznamky[id] || '')}</textarea>
        <div class="poznamky-stav" id="poznamka-stav"></div>
      </section>
      <div class="lekce-telo lekce-zdroje"></div>
      <nav class="lekce-lista" aria-label="Navigace mezi lekcemi">
        ${prev ? `<a class="lista-odkaz" href="#/lekce/${prev.id}" title="${esc(prev.nazev)}" aria-label="Předchozí ${esc(prev.nazev)}">${ik('arrow-left')}<span><small>Předchozí</small>${esc(prev.nazev)}</span></a>` : '<span></span>'}
        <div class="lista-prubeh" id="lista-prubeh" hidden><span class="bar"><span id="lista-bar"></span></span><span id="lista-text"></span></div>
        ${lekceHotova(id)
          ? `<button class="btn btn-maly lista-hotovo hotova" id="btn-hotovo" data-hotovo="0" title="Hotovo ${datum(stav.postup.lekce[id].datum)} – kliknutím vrátíš mezi nedokončené">${ik('check')}Hotová</button>`
          : `<button class="btn btn-maly lista-hotovo" id="btn-hotovo" data-hotovo="1" title="${checkpoint ? 'Checkpoint mám za sebou' : 'Lekci i kvíz mám za sebou'}">${ik('check')}Hotovo</button>`}
        ${next ? `<a class="lista-odkaz dalsi" href="#/lekce/${next.id}" title="${esc(next.nazev)}" aria-label="Další ${esc(next.nazev)}"><span><small>Další</small>${esc(next.nazev)}</span>${ik('arrow-right')}</a>` : '<span></span>'}
      </nav>
    </article>`;
    // Zdroje patří až na konec lekce, za kvíz; v markdownu zůstávají posledním blokem
    $('.lekce-zdroje', main).append(...$$('.lekce-telo .blok-zdroje', main));

    hydratujKod(main);
    oznacTabulky(main);
    renderDiagramy();
    hydratujSebehodnoceni(id);
    oznacTerminy(main, id);
    if (window.Widgety) window.Widgety.hydratuj(main);
    if (window.Grafiky) window.Grafiky.hydratuj(main);
    hydratujCviceni(main, m); // chyby si ošetří uvnitř; pomalý doplněk nezdržuje zbytek lekce
    if (m.kviz.length) hydratujKviz(id, m.kviz);
    hydratujPoznamky(id);
    postavFilmstrip();
    hlidejHotovo();

    const tlacitkoHotovo = $('#btn-hotovo');
    const uloz = async (hotovo) => {
      const pred = stav.postup;
      stav.postup = await api('/api/postup/lekce/' + id, { method: 'POST', body: { hotovo } });
      renderOsnova();
      if (hotovo) {
        postupPredHotovo ||= pred; // druhý klik před přechodem nesmí přepsat stav před prvním
        toast(next ? 'Lekce je hotová. Pokračuješ další.' : 'Lekce je hotová.');
        if (next) { location.hash = '#/lekce/' + next.id; return; }
      } else {
        toast('Lekce je zpátky mezi nedokončenými.');
      }
      route();
    };
    tlacitkoHotovo.addEventListener('click', () => {
      if (tlacitkoHotovo.dataset.hotovo === '1') uloz(true);
      else zeptejSe(tlacitkoHotovo, 'Opravdu vrátit mezi nedokončené?', () => uloz(false));
    });
  }

  /** Vratná akce, která maže stav (odznačení lekce, nový pokus o kvíz): místo tlačítka se zeptá Ano / Ne. */
  function zeptejSe(tlacitko, otazka, ano) {
    const box = document.createElement('div');
    box.className = 'potvrzeni';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', otazka);
    box.innerHTML = `<span>${esc(otazka)}</span><button class="btn btn-maly" type="button" data-ano>Ano</button><button class="btn btn-maly" type="button" data-ne>Ne</button>`;
    const zrus = () => { box.remove(); tlacitko.hidden = false; };
    const ne = () => { zrus(); tlacitko.focus({ preventScroll: true }); };
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') ne(); });
    box.addEventListener('click', (e) => {
      if (e.target.closest('[data-ne]')) ne();
      else if (e.target.closest('[data-ano]')) { zrus(); ano(); }
    });
    tlacitko.hidden = true;
    tlacitko.after(box);
    $('[data-ne]', box).focus({ preventScroll: true });
  }

  /** Hotovo je vedlejší (obrysové), dokud čtenář nedoroluje ke kvízu, bez kvízu na konec lekce; pak plné zelené. */
  let hotovoHlidani = null;
  function hlidejHotovo() {
    if (hotovoHlidani) hotovoHlidani();
    hotovoHlidani = null;
    const btn = $('#btn-hotovo');
    const cil = $('#kviz') || $('.poznamky', main);
    if (!btn || !cil || btn.dataset.hotovo !== '1') return;
    const zkontroluj = () => {
      if (cil.isConnected) btn.classList.toggle('btn-ok', cil.getBoundingClientRect().top < window.innerHeight * 0.85);
    };
    window.addEventListener('scroll', zkontroluj, { passive: true });
    window.addEventListener('resize', zkontroluj);
    // diagramy, widgety a sbalené bloky mění výšku lekce i bez posunu stránky
    const ro = window.ResizeObserver ? new ResizeObserver(zkontroluj) : null;
    if (ro) ro.observe(main);
    zkontroluj();
    hotovoHlidani = () => {
      window.removeEventListener('scroll', zkontroluj);
      window.removeEventListener('resize', zkontroluj);
      if (ro) ro.disconnect();
    };
  }

  /** Filmový pás: jeden „snímek“ za každý nadpis h2 (a kvíz), plní se podle průběhu čtení. */
  let filmstripScroll = null;
  let listyHlidac = null;
  /** Výšky přilepených lišt pro scroll-padding (styles.css), ať fokus neskončí schovaný pod nimi. */
  function hlidejListy(poZmene) {
    if (listyHlidac) listyHlidac.disconnect();
    const styl = document.documentElement.style;
    const zmer = () => {
      const lista = $('.lekce-lista', main);
      const pas = $('#filmstrip');
      // Výška pásu se odečítá jen tam, kde je přilepený (úzký displej); na desktopu odroluje s textem.
      styl.setProperty('--pas-h', `${pas && getComputedStyle(pas).position === 'sticky' ? pas.offsetHeight : 0}px`);
      if (lista) styl.setProperty('--lista-h', `${lista.offsetHeight + (parseFloat(getComputedStyle(lista).bottom) || 0)}px`);
    };
    zmer();
    if (!window.ResizeObserver) return;
    // Po změně šířky okna se aktuální dlaždice pásu vrátí do zorného pole
    listyHlidac = new ResizeObserver(() => { zmer(); if (poZmene) poZmene(); });
    $$('#filmstrip, .lekce-lista', main).forEach((el) => listyHlidac.observe(el));
  }
  function postavFilmstrip() {
    const pas = $('#filmstrip');
    if (filmstripScroll) window.removeEventListener('scroll', filmstripScroll);
    if (!pas) return;
    const nadpisy = $$('.lekce-telo > h2, #sekce-otazky, #kviz > h2', main);
    if (nadpisy.length < 2) { pas.remove(); hlidejListy(); return; }
    nadpisy.forEach((h, i) => { if (!h.id) h.id = `sekce-${i + 1}`; });
    pas.innerHTML = nadpisy.map((h, i) => `<button type="button" class="frame" data-cil="${h.id}" title="${esc(h.textContent)}"><small>${String(i + 1).padStart(2, '0')}</small><span class="frame-txt">${esc(h.textContent.replace(/^Kvíz: /, 'Kvíz – '))}</span></button>`).join('');
    const ramecky = $$('.frame', pas);
    ramecky.forEach((f) => f.addEventListener('click', () => {
      const cil = document.getElementById(f.dataset.cil);
      if (cil) window.scrollTo({ top: cil.getBoundingClientRect().top + window.scrollY - $('.hlavicka').offsetHeight - (getComputedStyle(pas).position === 'sticky' ? pas.offsetHeight : 0) - 8, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    // Spodní lišta ukazuje, ve které sekci právě jsi, a celkový průběh čtení
    const prubeh = $('#lista-prubeh');
    const listaBar = $('#lista-bar');
    const listaText = $('#lista-text');
    if (prubeh) prubeh.hidden = false;
    let posledniAktualni = -1;
    filmstripScroll = () => {
      let aktualni = 0;
      let soucet = 0;
      const pozice = window.scrollY + window.innerHeight * 0.45;
      nadpisy.forEach((h, i) => {
        const zacatek = h.getBoundingClientRect().top + window.scrollY;
        const konec = nadpisy[i + 1] ? nadpisy[i + 1].getBoundingClientRect().top + window.scrollY : zacatek + 600;
        const p = Math.max(0, Math.min(1, (pozice - zacatek) / Math.max(konec - zacatek, 1)));
        ramecky[i].style.setProperty('--p', p.toFixed(3));
        ramecky[i].classList.toggle('precteno', p >= 1);
        if (pozice >= zacatek) aktualni = i;
        soucet += p;
      });
      if (listaBar) listaBar.style.width = `${Math.round((soucet / nadpisy.length) * 100)}%`;
      if (listaText) listaText.textContent = `Sekce ${aktualni + 1} z ${nadpisy.length}`;
      // Fajfka a zvýraznění i pro čtečku: „přečteno“ v popisku, aktuální oddíl přes aria-current
      ramecky.forEach((f, i) => {
        const popisek = `${$('small', f).textContent} ${$('.frame-txt', f).textContent}${f.classList.contains('precteno') ? ', přečteno' : ''}`;
        if (f.getAttribute('aria-label') !== popisek) f.setAttribute('aria-label', popisek);
        if (i !== aktualni) f.removeAttribute('aria-current');
        else if (!f.hasAttribute('aria-current')) f.setAttribute('aria-current', 'true');
      });
      // Pás je jeden posuvný řádek – aktuální sekci držíme v zorném poli
      if (aktualni !== posledniAktualni && pas.scrollWidth > pas.clientWidth) {
        const r = ramecky[aktualni];
        pas.scrollTo({ left: r.offsetLeft - (pas.clientWidth - r.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      posledniAktualni = aktualni;
    };
    window.addEventListener('scroll', filmstripScroll, { passive: true });
    filmstripScroll();
    let sirka = pas.clientWidth;
    hlidejListy(() => {
      if (!pas.isConnected || pas.clientWidth === sirka) return;
      sirka = pas.clientWidth;
      posledniAktualni = -1;
      filmstripScroll();
    });
  }

  /** Buňkám tabulek doplní popisek sloupce (data-label), aby šly na úzkém displeji skládat pod sebe (styles.css).
   *  Index buňky odpovídá indexu hlavičky: ignoruje colspan i th v těle tabulky, což se v markdownových tabulkách nevyskytuje. */
  function oznacTabulky(root) {
    $$('table', root).forEach((t) => {
      // Obal nese rámeček a vodorovný posuv; tabulka v něm zůstane display: table a vyplní celou šířku.
      if (!t.parentElement.classList.contains('tab-obal')) {
        const obal = document.createElement('div');
        obal.className = 'tab-obal';
        t.before(obal);
        obal.append(t);
      }
      const bunky = $$('thead th', t);
      const hlavicky = bunky.map((th) => th.textContent.trim());
      if (!hlavicky.length) return;
      t.classList.add('tab-skladaci');
      t.parentElement.classList.add('skladaci');
      $$('tbody tr', t).forEach((tr) => {
        $$(':scope > td', tr).forEach((td, i) => {
          if (i === 0 || !hlavicky[i]) return;
          td.dataset.label = hlavicky[i];
          // Kód rozlišuje velikost písmen, popisek s ním se proto nepřevádí na verzálky (styles.css).
          if (bunky[i].querySelector('code')) td.classList.add('popisek-kod');
        });
      });
    });
  }

  /** Telefon: blok kódu se posouvá do strany. Dokud vpravo něco zbývá, záhlaví to řekne. */
  function oznacPresahKodu(pre) {
    const blok = pre.closest('.code-block');
    const presahuje = pre.scrollWidth - pre.clientWidth > 1;
    if (presahuje) pre.tabIndex = 0; // posuvná oblast musí jít ovládat i klávesnicí
    else pre.removeAttribute('tabindex');
    const zbyva = pre.scrollWidth - pre.clientWidth - pre.scrollLeft > 1;
    let popisek = blok.querySelector('.code-dal');
    if (!zbyva) { popisek?.remove(); return; }
    if (popisek) return;
    popisek = document.createElement('span');
    popisek.className = 'code-dal';
    popisek.innerHTML = `pokračuje${ik('arrow-right')}`;
    blok.querySelector('.copy-btn').before(popisek);
  }
  const hlidacKodu = window.ResizeObserver ? new ResizeObserver((z) => z.forEach((e) => oznacPresahKodu(e.target))) : null;

  function hydratujKod(root) {
    $$('.code-block pre', root).forEach((pre) => {
      pre.addEventListener('scroll', () => oznacPresahKodu(pre), { passive: true });
      if (hlidacKodu) hlidacKodu.observe(pre);
    });
    $$('.copy-btn', root).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = btn.closest('.code-block').querySelector('code').innerText;
        const popisek = btn.querySelector('span');
        try {
          await navigator.clipboard.writeText(code);
          if (popisek) popisek.textContent = 'Zkopírováno';
          setTimeout(() => { if (popisek) popisek.textContent = 'Kopírovat'; }, 1500);
        } catch {
          toast('Kopírování se nepodařilo – označ text ručně.');
        }
      });
    });
  }

  /** Zaškrtávátka task listu v checkpointu: aktivní, v labelu přes celou položku, stav v postupu. */
  function hydratujSebehodnoceni(id) {
    if (!main.querySelector('article.lekce .lekce-telo li input[type="checkbox"]')) return;
    const ulozene = new Set((stav.postup.sebehodnoceni && stav.postup.sebehodnoceni[id]) || []);
    const polozky = $$('.lekce-telo li', main).map((li) => {
      const box = li.querySelector(':scope > input[type="checkbox"], :scope > p:first-child > input[type="checkbox"]');
      if (!box) return null;
      const label = document.createElement('label');
      const text = document.createElement('span');
      const obal = box.parentElement; // li, nebo odstavec u volného seznamu
      label.append(box, text);
      // vnořený seznam zůstane mimo label, jinak by klepnutí na jeho položku přepnulo nadřazenou
      while (obal.firstChild && !/^(UL|OL)$/.test(obal.firstChild.nodeName)) text.appendChild(obal.firstChild);
      obal.prepend(label);
      const klic = text.textContent.replace(/\s+/g, ' ').trim();
      box.disabled = false;
      box.checked = ulozene.has(klic);
      li.classList.add('sebehodnoceni');
      return { box, klic };
    }).filter(Boolean);
    if (!polozky.length) return;
    const hlaska = document.createElement('div');
    hlaska.className = 'poznamky-stav';
    hlaska.setAttribute('role', 'status');
    polozky.at(-1).box.closest('ul, ol').after(hlaska);
    polozky.forEach(({ box }) => box.addEventListener('change', async () => {
      const zaskrtnuto = polozky.filter((p) => p.box.checked).map((p) => p.klic);
      Lhub.ulozSebehodnoceni(stav.postup, id, zaskrtnuto);
      renderOsnova();
      try {
        await api('/api/postup/sebehodnoceni/' + id, { method: 'POST', body: { zaskrtnuto } });
        hlaska.textContent = '';
      } catch (e) {
        hlaska.textContent = 'Zaškrtnutí se nepodařilo uložit: ' + e.message;
      }
    }));
  }

  function hydratujPoznamky(id) {
    const ta = $('#poznamka');
    const st = $('#poznamka-stav');
    let timer;
    ta.addEventListener('input', () => {
      st.textContent = 'Ukládám…';
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          await api('/api/postup/poznamka/' + id, { method: 'POST', body: { text: ta.value } });
          stav.postup.poznamky[id] = ta.value;
          st.textContent = 'Uloženo ✓';
        } catch (e) {
          st.textContent = 'Nepodařilo se uložit: ' + e.message;
          return;
        }
        renderOsnova();
      }, 700);
    });
  }

  // ---------------------------------------------------------------
  // Termíny s vysvětlením (tooltip na místě výskytu)
  // ---------------------------------------------------------------
  let terminyCache = null;
  async function nactiTerminy() {
    if (terminyCache) return terminyCache;
    const seznam = await api('/api/terminy');
    const platne = [];
    for (const t of seznam) {
      for (const tvar of t.tvary || []) {
        if (!tvar) continue;
        try {
          // sticky varianta pro výběr nejdelší shody na dané pozici
          const sticky = new RegExp(`(?:${tvar})(?![\\p{L}\\p{N}_])`, 'iuy');
          platne.push({ tvar, t, sticky });
        } catch { /* neplatný tvar (např. starší prohlížeč) přeskočíme */ }
      }
    }
    // delší vzory dřív, aby „web-first aserce“ vyhrála nad „aserce“
    platne.sort((a, b) => b.tvar.length - a.tvar.length);
    const re = platne.length
      ? new RegExp(`(?<![\\p{L}\\p{N}_.-])(?:${platne.map((p) => `(${p.tvar})`).join('|')})(?![\\p{L}\\p{N}_])`, 'giu')
      : null;
    const podleNazvu = new Map(seznam.map((t) => [t.pojem.toLowerCase(), t]));
    terminyCache = { re, platne, podleNazvu };
    return terminyCache;
  }

  const NEOZNACOVAT = 'svg, pre, code, a, h1, h2, h3, h4, button, label input, .termin, .pojmy-lekce, .widget, .code-block, .diagram, .drobky, kbd, .poznamky, .otazky-checkpoint-ne, summary';

  async function oznacTerminy(root, aktualniLekce) {
    let data;
    try { data = await nactiTerminy(); } catch { return; }
    // ručně označené [[…]] – doplnit data
    $$('.termin[data-pojem]', root).forEach((el) => {
      const t = data.podleNazvu.get(el.dataset.pojem.toLowerCase());
      if (t) pripravTermin(el, t, aktualniLekce);
      else el.classList.add('termin-neznamy');
    });
    if (!data.re) return;

    // Každý pojem se v celé lekci označí jen při prvním výskytu. Velmi obecné pojmy se od modulu z kurz.yaml
    // neoznačují vůbec, jen v lekci, která je sama zavádí.
    const obecne = Lhub.neoznacovanePojmy(stav.kurz.obecne_pojmy, aktualniLekce);
    const videno = new Set(data.platne.map((p) => p.t)
      .filter((t) => obecne.has(t.pojem.toLowerCase()) && t.lekce !== aktualniLekce).map((t) => t.pojem));
    const oblasti = $$('.cil-box, .uvod-lekce figcaption, .lekce-telo, .kviz, .otazky-checkpoint', root);
    for (const oblast of oblasti) {
      const walker = document.createTreeWalker(oblast, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          if (n.nodeType === 1) {
            if (n.matches(NEOZNACOVAT)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_SKIP;
          }
          return n.nodeValue.trim().length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
        },
      });
      const uzly = [];
      const vse = [];
      const w2 = document.createTreeWalker(oblast, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let n2;
      while ((n2 = w2.nextNode())) vse.push(n2);
      let n;
      while ((n = walker.nextNode())) uzly.push(n);
      const textSet = new Set(uzly);
      for (const uzel of vse) {
        // ručně označený [[…|Pojem]] se v lekci počítá jako první výskyt pojmu
        if (uzel.nodeType === 1 && uzel._termin) { videno.add(uzel._termin.pojem); continue; }
        if (!textSet.has(uzel)) continue;
        oznacVUzlu(uzel, data, videno, aktualniLekce);
      }
    }
  }

  function oznacVUzlu(uzel, data, videno, aktualniLekce) {
    const text = uzel.nodeValue;
    data.re.lastIndex = 0;
    let m;
    let posledni = 0;
    const frag = document.createDocumentFragment();
    let zmena = false;
    // Blízkost pojmu k aktuální lekci: 2 = z této lekce, 1 = z tohoto modulu (id mNN-…), 0 = odjinud
    const modul = (id) => String(id || '').split('-')[0];
    const blizkost = (t) => (!t.lekce || !aktualniLekce ? 0
      : t.lekce === aktualniLekce ? 2 : modul(t.lekce) === modul(aktualniLekce) ? 1 : 0);
    while ((m = data.re.exec(text))) {
      // Alternace v regexu vrací první vzor, který pasuje – my chceme NEJDELŠÍ shodu na této pozici.
      // Při stejně dlouhé shodě vyhraje pojem blíž aktuální lekci (token v M11 vs. token v M12),
      // jinak vzor s delším zdrojovým textem (pořadí v data.platne).
      let nej = null;
      for (const kand of data.platne) {
        kand.sticky.lastIndex = m.index;
        const k = kand.sticky.exec(text);
        if (!k) continue;
        const b = blizkost(kand.t);
        if (!nej || k[0].length > nej.delka || (k[0].length === nej.delka && b > nej.blizkost)) {
          nej = { t: kand.t, delka: k[0].length, blizkost: b };
        }
      }
      if (!nej) continue;
      data.re.lastIndex = m.index + nej.delka;
      const t = nej.t;
      if (videno.has(t.pojem)) continue;
      videno.add(t.pojem);
      frag.appendChild(document.createTextNode(text.slice(posledni, m.index)));
      const span = document.createElement('span');
      span.className = 'termin';
      span.textContent = text.slice(m.index, m.index + nej.delka);
      pripravTermin(span, t, aktualniLekce);
      frag.appendChild(span);
      posledni = m.index + nej.delka;
      zmena = true;
    }
    if (!zmena) return;
    frag.appendChild(document.createTextNode(text.slice(posledni)));
    uzel.parentNode.replaceChild(frag, uzel);
  }

  function pripravTermin(el, t, aktualniLekce) {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${el.textContent} – zobrazit vysvětlení pojmu`);
    el._termin = t;
    el._lekce = aktualniLekce;
  }

  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.id = 'termin-tooltip';
  document.body.appendChild(tooltip);
  let tooltipTimer;
  let tooltipCil = null;
  // Dotyk pošle mouseover a hned click; klik do 400 ms od zobrazení bublinu nezavře.
  let tooltipOd = 0;

  // Odkazy na lekci v textu (např. „M4“) dostanou stejnou bublinu jako termíny: modul a název lekce.
  const ODKAZ_LEKCE = ['.lekce-telo', '.cil-box', '.otazky-checkpoint', '.souvislosti-obsah', '.pojmy-lekce']
    .map((s) => `${s} a[href^="#/lekce/"]`).join(', ');
  const bezHoveru = window.matchMedia('(hover: none)');
  const odkazLekce = (el) => (el && el.closest ? el.closest(ODKAZ_LEKCE) : null);
  /** Lekce, na kterou odkaz míří, s názvem oddílu, když má odkaz kotvu. */
  const lekceOdkazu = (el) => {
    const trasa = Lhub.trasaLekce(el.getAttribute('href'));
    const l = trasa && stav.poradi.find((x) => x.id === trasa.id);
    return l ? { ...l, oddil: (l.oddily || []).find((o) => o.kotva === trasa.kotva)?.nazev } : null;
  };

  function obsahTooltipu(el) {
    const t = el._termin;
    if (t) {
      const odkaz = t.lekce && t.lekce !== el._lekce
        ? `<a class="tooltip-odkaz" href="#/lekce/${t.lekce}">${lekceHotova(t.lekce) ? 'Připomenout v lekci' : 'Podrobně v lekci'}: M${t.modul ?? ''} · ${esc(t.lekceNazev || t.lekce)} →</a>`
        : (t.lekce === el._lekce ? '<span class="tooltip-odkaz">Podrobně vysvětleno v této lekci.</span>' : '');
      return `<div class="tooltip-hlava"><strong>${esc(t.pojem)}</strong>${Lhub.anglickyNavic(t.pojem, t.anglicky) ? ` <span class="en">${esc(t.anglicky)}</span>` : ''}</div>
      <div class="tooltip-telo">${t.vysvetleni}</div>${odkaz}`;
    }
    const l = odkazLekce(el) && lekceOdkazu(el);
    if (!l) return null;
    const stavLekce = lekceHotova(l.id) ? 'Lekci máš hotovou.' : (l.typ === 'checkpoint' ? 'Checkpoint modulu.' : '');
    return `<div class="tooltip-hlava"><strong>M${l.modulCislo} · ${esc(l.modulNazev)}</strong></div>
      <div class="tooltip-telo"><p>${esc(l.nazev)}</p>${l.oddil ? `<p>Oddíl: ${esc(l.oddil)}</p>` : ''}</div>${stavLekce ? `<span class="tooltip-odkaz">${stavLekce}</span>` : ''}${bezHoveru.matches ? `<a class="tooltip-odkaz" href="${esc(el.getAttribute('href'))}">Otevřít lekci →</a>` : ''}`;
  }

  function ukazTooltip(el) {
    const html = obsahTooltipu(el);
    // Fokus na odkazu uvnitř bubliny: najetí myší ji nesmí přepsat pod rukama
    if (!html || tooltip.contains(document.activeElement)) return;
    clearTimeout(tooltipTimer);
    if (tooltipCil && tooltipCil !== el) tooltipCil.removeAttribute('aria-describedby');
    odepniTooltip();
    if (tooltipCil !== el || !tooltip.classList.contains('zobrazit')) tooltipOd = performance.now();
    tooltipCil = el;
    // Na dotyku není kam „odjet myší“, proto má bublina zavírací tlačítko
    tooltip.innerHTML = (bezHoveru.matches ? `<button type="button" class="tooltip-zavrit" aria-label="Zavřít vysvětlení">${ik('x')}</button>` : '') + html;
    tooltip.classList.add('zobrazit');
    el.setAttribute('aria-describedby', 'termin-tooltip');
    const r = el.getBoundingClientRect();
    const tw = Math.min(380, window.innerWidth - 24);
    tooltip.style.width = tw + 'px';
    let left = r.left + r.width / 2 - tw / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - tw - 12));
    tooltip.style.left = left + window.scrollX + 'px';
    const th = tooltip.offsetHeight;
    const nahoru = r.bottom + th + 16 > window.innerHeight && r.top > th + 16;
    tooltip.style.top = (nahoru ? r.top - th - 10 : r.bottom + 10) + window.scrollY + 'px';
    tooltip.classList.toggle('nahoru', nahoru);
  }
  /** Bublina s fokusem uvnitř (otevřená klávesnicí) je dialog, jinak jen popisek pojmu. */
  function odepniTooltip() {
    tooltip.setAttribute('role', 'tooltip');
    tooltip.removeAttribute('aria-label');
  }
  // Vrácení fokusu na pojem po zavření bubliny ji nesmí otevřít znovu
  let bezOtevreni = false;
  function vratFokusNaPojem() {
    bezOtevreni = true;
    tooltipCil?.focus();
    bezOtevreni = false;
  }
  function skryjTooltip(hned) {
    clearTimeout(tooltipTimer);
    if (!hned && tooltip.contains(document.activeElement)) return;
    tooltipTimer = setTimeout(() => {
      odepniTooltip();
      tooltip.classList.remove('zobrazit');
      if (tooltipCil) tooltipCil.removeAttribute('aria-describedby');
      tooltipCil = null;
    }, hned ? 0 : 180);
  }
  const cilTooltipu = (n) => (n && n.closest ? n.closest('.termin') || odkazLekce(n) : null);
  document.addEventListener('mouseover', (e) => {
    const el = cilTooltipu(e.target);
    if (el) ukazTooltip(el);
    else if (e.target.closest && e.target.closest('.tooltip')) clearTimeout(tooltipTimer);
  });
  document.addEventListener('mouseout', (e) => {
    const el = cilTooltipu(e.target) || (e.target.closest && e.target.closest('.tooltip'));
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) skryjTooltip();
  });
  document.addEventListener('focusin', (e) => { if (!bezOtevreni && cilTooltipu(e.target) === e.target) ukazTooltip(e.target); });
  document.addEventListener('focusout', (e) => {
    if (tooltip.contains(e.relatedTarget)) return;
    if (tooltip.contains(e.target)) { if (e.relatedTarget && e.relatedTarget !== tooltipCil) skryjTooltip(true); return; }
    if (cilTooltipu(e.target) === e.target) skryjTooltip();
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('.tooltip-zavrit')) { vratFokusNaPojem(); skryjTooltip(true); return; }
    const el = cilTooltipu(e.target);
    // Odkaz na lekci myší rovnou naviguje; na dotykovém displeji první klepnutí ukáže bublinu s odkazem.
    if (el && !el.classList.contains('termin') && !bezHoveru.matches) { skryjTooltip(true); return; }
    if (el) { e.preventDefault(); if (tooltipCil === el && tooltip.classList.contains('zobrazit') && performance.now() - tooltipOd > 400) skryjTooltip(true); else ukazTooltip(el); return; }
    if (!(e.target.closest && e.target.closest('.tooltip'))) skryjTooltip(true);
  });
  // Klávesnice: Enter nebo mezerník na pojmu přesune fokus na odkaz v bublině, Esc ji zavře a vrátí ho na pojem.
  // Bublina leží na konci <body>, proto se z jejího kraje klávesou Tab pokračuje od pojmu.
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t.classList?.contains('termin') && t._termin && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      ukazTooltip(t);
      const odkaz = $('a[href]', tooltip);
      if (!odkaz) return;
      tooltip.setAttribute('role', 'dialog');
      tooltip.setAttribute('aria-label', t._termin.pojem);
      odkaz.focus({ preventScroll: true });
      return;
    }
    if (tooltip.contains(t)) {
      const odkazy = $$('a[href], button', tooltip);
      const ven = e.key === 'Tab' && t === odkazy.at(e.shiftKey ? 0 : -1);
      if (e.key !== 'Escape' && !ven) return;
      // Tab dopředu: fokus na pojem a výchozí akce klávesy pokračuje na další prvek za ním
      if (e.key === 'Escape' || e.shiftKey) e.preventDefault();
      if (ven && e.shiftKey) { vratFokusNaPojem(); odepniTooltip(); return; }
      vratFokusNaPojem();
      skryjTooltip(true);
      return;
    }
    if (e.key === 'Escape') skryjTooltip(true);
  });
  window.addEventListener('hashchange', () => skryjTooltip(true));

  // ---------------------------------------------------------------
  // Kvíz
  // ---------------------------------------------------------------
  const viceOdpovedi = (q) => !!q.vice || q.moznosti.filter((o) => o.spravne).length > 1;

  function renderKviz(id, kviz) {
    const k = stav.postup.kvizy[id];
    return `<section class="kviz" id="kviz">
      <h2 class="nadpis-ikona">${ik('circle-help')}Kvíz: ověř si pochopení</h2>
      <p>Po kliknutí na odpověď se hned dozvíš, jestli je správná, a <em>proč</em>.${k ? ` <br><small style="color:var(--muted)">Minule: ${k.posledni.spravne} / ${k.posledni.celkem} (pokusů: ${k.pokusy})</small>` : ''}</p>
      ${kviz.map((q, i) => `<div class="kviz-otazka" data-q="${i}" tabindex="-1" role="group" aria-labelledby="kviz-text-${i}" aria-describedby="kviz-pokyn-${i}">
        <div class="kviz-otazka-text" id="kviz-text-${i}">${i + 1}. ${q.otazka.replace(/^<p>/, '<p style="display:inline">')}</div>
        <div class="kviz-pokyn" id="kviz-pokyn-${i}">${viceOdpovedi(q) ? 'Vyber všechny správné odpovědi a dej Zkontrolovat.' : 'Vyber jednu odpověď.<span class="sr"> Šipkami procházíš možnosti, mezerníkem vybíráš.</span>'}</div>
        ${Lhub.poradiMoznosti(q.moznosti.length, id + q.otazka).map((j) => [q.moznosti[j], j]).map(([o, j]) => `<label class="kviz-moznost" data-i="${j}">
          <input type="${viceOdpovedi(q) ? 'checkbox' : 'radio'}" name="q${i}" value="${j}">
          <div class="moznost-text">${o.text}</div>
          <div class="moznost-proc"><div>${o.spravne ? `<span class="znamka ok" title="Správná odpověď">${ik('circle-check')}<span class="sr">Správná odpověď:</span></span>` : `<span class="znamka ne" title="Nesprávná odpověď">${ik('circle-x')}<span class="sr">Nesprávná odpověď:</span></span>`} ${o.proc.replace(/^<p>/, '<p style="display:inline">')}</div></div>
        </label>`).join('')}
        ${viceOdpovedi(q) ? `<button class="btn btn-maly kviz-zkontrolovat" type="button">${ik('check')}Zkontrolovat</button><div class="kviz-hlaska" role="status"></div>` : ''}
      </div>`).join('')}
      <div class="kviz-vysledek" id="kviz-vysledek" aria-live="polite"></div>
      <div class="btn-row"><button class="btn" id="kviz-znovu" type="button" hidden>${ik('rotate-ccw')}Zkusit znovu</button></div>
    </section>`;
  }

  /** Kvíz s okamžitou zpětnou vazbou: otázka se vyhodnotí hned po výběru odpovědi. */
  function hydratujKviz(id, kviz) {
    const sekce = $('#kviz');
    const vysledky = new Map(); // index otázky -> odpověděla správně?

    function vyhodnot(i) {
      const box = $(`.kviz-otazka[data-q="${i}"]`, sekce);
      const inputs = $$('input', box);
      const vybrane = inputs.filter((x) => x.checked).map((x) => Number(x.value));
      if (vysledky.has(i)) return;
      const hlaska = $('.kviz-hlaska', box);
      if (hlaska) hlaska.textContent = vybrane.length ? '' : 'Vyber aspoň jednu odpověď.';
      if (!vybrane.length) return;
      let ok = true;
      kviz[i].moznosti.forEach((o, j) => {
        const label = inputs.find((x) => Number(x.value) === j).closest('.kviz-moznost');
        const vybrano = vybrane.includes(j);
        if (vybrano && o.spravne) label.classList.add('spravne');
        else if (vybrano && !o.spravne) { label.classList.add('spatne'); ok = false; }
        else if (!vybrano && o.spravne) { label.classList.add('vynechane'); ok = false; }
      });
      box.classList.add('vyhodnoceno');
      // Vypnutá volba by fokus ztratila, proto ho převezme celá otázka
      const melFokus = box.contains(document.activeElement);
      inputs.forEach((x) => { x.disabled = true; });
      if (melFokus) box.focus({ preventScroll: true });
      const btn = $('.kviz-zkontrolovat', box);
      if (btn) btn.hidden = true;
      vysledky.set(i, ok);
      if (vysledky.size === kviz.length) dokonci();
    }

    async function dokonci() {
      const celkem = kviz.length;
      const spravne = [...vysledky.values()].filter(Boolean).length;
      const hodnoceni = spravne === celkem ? 'Výborně, všechno správně.'
        : spravne >= celkem * 0.7 ? 'Dobrá práce. Projdi si vysvětlení u chybných odpovědí.'
          : 'Vrať se k části lekce, která ti není jasná, a zkus to znovu. Opakování je součást učení.';
      $('#kviz-vysledek').textContent = `${spravne} / ${celkem} správně. ${hodnoceni}`;
      $('#kviz-znovu').hidden = false;
      // U špatně zodpovězené otázky odkaz na oddíl, kde se o věci mluví (klíč `oddil` u otázky; bez něj nic)
      for (const [i, ok] of vysledky) {
        const kotva = !ok && kviz[i].oddil;
        const nadpis = kotva && $$('article.lekce :is(h2, h3)[id]', main).find((h) => h.id === kotva);
        if (!nadpis) continue;
        $(`.kviz-otazka[data-q="${i}"]`, sekce).insertAdjacentHTML('beforeend',
          `<a class="kviz-oddil" href="#/lekce/${id}/${esc(kotva)}">${ik('arrow-left')}<span>Zpět k oddílu: ${esc(nadpis.textContent)}</span></a>`);
      }
      try {
        stav.postup = await api('/api/postup/kviz/' + id, { method: 'POST', body: { spravne, celkem } });
      } catch { /* neuložení kvízu nevadí */ }
      renderOsnova();
    }

    kviz.forEach((q, i) => {
      const box = $(`.kviz-otazka[data-q="${i}"]`, sekce);
      if (viceOdpovedi(q)) {
        $('.kviz-zkontrolovat', box).addEventListener('click', () => vyhodnot(i));
        box.addEventListener('change', () => { $('.kviz-hlaska', box).textContent = ''; });
      }
      else {
        const volby = $$('input', box);
        volby.forEach((x, j) => {
          x.addEventListener('change', () => vyhodnot(i));
          // Šipka by volbu rovnou vybrala, a tím vyhodnotila. Jen posune fokus, vybírá mezerník.
          x.addEventListener('keydown', (e) => {
            const cil = Lhub.moznostPoSipce(e.key, j, volby.length);
            if (cil === null || e.ctrlKey || e.altKey || e.metaKey) return;
            e.preventDefault();
            volby[cil].focus();
          });
        });
      }
    });

    const znovu = () => {
      $$('.kviz-oddil', sekce).forEach((a) => a.remove());
      vysledky.clear();
      $$('.kviz-otazka', sekce).forEach((box) => box.classList.remove('vyhodnoceno'));
      $$('input', sekce).forEach((x) => { x.disabled = false; x.checked = false; });
      $$('.kviz-moznost', sekce).forEach((l) => l.classList.remove('spravne', 'spatne', 'vynechane'));
      $$('.kviz-zkontrolovat', sekce).forEach((b) => { b.hidden = false; });
      $('#kviz-vysledek').textContent = '';
      $('#kviz-znovu').hidden = true;
      $('.kviz-otazka', sekce).focus({ preventScroll: true }); // tlačítko zmizelo, fokus by se ztratil
      sekce.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    $('#kviz-znovu').addEventListener('click', (e) => zeptejSe(e.currentTarget, 'Opravdu smazat odpovědi a začít znovu?', znovu));
  }

  // ---------------------------------------------------------------
  // Slovníček – vyhledávání + filtr podle počátečního písmene
  // ---------------------------------------------------------------
  const ABECEDA = ['A', 'B', 'C', 'Č', 'D', 'E', 'F', 'G', 'H', 'CH', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'Ř', 'S', 'Š', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'Ž'];
  const ZAKLAD = { Á: 'A', Ä: 'A', É: 'E', Ě: 'E', Í: 'I', Ó: 'O', Ö: 'O', Ú: 'U', Ů: 'U', Ü: 'U', Ý: 'Y', Ď: 'D', Ť: 'T', Ň: 'N' };

  /** Písmeno, pod které pojem patří (ignoruje úvodní tečku a jiné znaky, CH je samostatné písmeno). */
  function pismenoPojmu(pojem) {
    const t = String(pojem).replace(/^[^\p{L}\p{N}]+/u, '');
    if (/^ch/i.test(t)) return 'CH';
    const z = t.charAt(0).toUpperCase();
    if (/\p{N}/u.test(z)) return '#';
    return ZAKLAD[z] || z;
  }

  async function stranaSlovnicek() {
    document.title = `Slovníček – ${stav.kurz.nazev}`;
    const pojmy = (await api('/api/slovnicek')).map((p) => ({ ...p, pismeno: pismenoPojmu(p.pojem) }));
    const poradi = (p) => { const i = ABECEDA.indexOf(p); return i < 0 ? 999 : i; };
    pojmy.sort((a, b) => poradi(a.pismeno) - poradi(b.pismeno) || a.pojem.replace(/^[^\p{L}\p{N}]+/u, '').localeCompare(b.pojem.replace(/^[^\p{L}\p{N}]+/u, ''), 'cs'));
    const pocty = pojmy.reduce((m, p) => { m[p.pismeno] = (m[p.pismeno] || 0) + 1; return m; }, {});
    const pismena = [...ABECEDA, ...Object.keys(pocty).filter((x) => !ABECEDA.includes(x))];

    main.innerHTML = `<div class="obsah-sloupec">
      <h1>Slovníček pojmů</h1>
      <p>Všechny pojmy z kurzu na jednom místě. U každého je odkaz na lekci, kde se o něm mluví v souvislostech – ${pojmy.length} celkem.</p>
      <div class="slovnik-ovladani">
        <label class="hledat-box hledat-velke">${ik('search')}<input type="search" id="hledat" placeholder="${esc(Lhub.napovedaSlovnicku(stav.kurz.priklady_hledani))}" autocomplete="off" aria-label="Hledat pojem"></label>
        <div class="abeceda" role="group" aria-label="Filtr podle počátečního písmene">
          <button type="button" class="pismeno-btn vse" data-pismeno="" aria-pressed="true">Vše</button>
          ${pismena.map((x) => `<button type="button" class="pismeno-btn" data-pismeno="${esc(x)}" aria-pressed="false" ${pocty[x] ? '' : 'disabled'} title="${pocty[x] ? `${pocty[x]} pojmů` : 'Žádný pojem'}">${esc(x)}</button>`).join('')}
        </div>
        <div class="slovnik-pocet" id="slovnik-pocet" aria-live="polite"></div>
      </div>
      <div id="pojmy"></div>
    </div>`;

    let vybranePismeno = '';
    const vykresli = () => {
      const f = Lhub.bezDiakritiky($('#hledat').value.trim());
      const seznam = pojmy.filter((p) => (!vybranePismeno || p.pismeno === vybranePismeno)
        && (!f || [p.pojem, p.anglicky, p.vysvetleni].some((x) => Lhub.bezDiakritiky(x).includes(f))));
      let posledni = '';
      $('#pojmy').innerHTML = seznam.map((p, i) => {
        const hlavicka = p.pismeno !== posledni ? `<h2 class="pismeno">${esc(p.pismeno)}</h2>` : '';
        posledni = p.pismeno;
        return `${hlavicka}<div class="pojem-karta rv" style="transition-delay:${Math.min(i, 8) * 25}ms">
          <h3>${esc(p.pojem)} ${Lhub.anglickyNavic(p.pojem, p.anglicky) ? `<span class="en">(${esc(p.anglicky)})</span>` : ''}</h3>
          ${p.vysvetleni}
          <p class="zdroj">Lekce: <a href="#/lekce/${p.lekce}">M${p.modul} · ${esc(p.lekceNazev)}</a> ${lekceHotova(p.lekce) ? ik('check') : ''}</p>
        </div>`;
      }).join('') || `<p class="slovnik-prazdno">Nic nenalezeno${vybranePismeno ? ` pod písmenem ${esc(vybranePismeno)}` : ''}. Zkus jiné slovo${vybranePismeno ? ' nebo zruš filtr písmene (Vše)' : ''}.</p>`;
      $('#slovnik-pocet').textContent = vybranePismeno || f ? `Zobrazeno ${seznam.length} z ${pojmy.length} pojmů` : '';
      // karty se objeví hned (bez čekání na scroll)
      requestAnimationFrame(() => $$('#pojmy .rv').forEach((el) => el.classList.add('in')));
    };

    $$('.pismeno-btn', main).forEach((btn) => btn.addEventListener('click', () => {
      vybranePismeno = btn.dataset.pismeno === vybranePismeno ? '' : btn.dataset.pismeno;
      $$('.pismeno-btn', main).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pismeno === vybranePismeno)));
      vykresli();
    }));
    $('#hledat').addEventListener('input', vykresli);
    vykresli();
    $('#hledat').focus();
  }

  // ---------------------------------------------------------------
  // Část kurzu jen pro lokální verzi (statický web: trasy z doplnky.trasy)
  // ---------------------------------------------------------------
  function stranaJenLokalne() {
    document.title = `Jen v lokální verzi – ${stav.kurz.nazev}`;
    const lokalne = stav.kurz.odkazy.some((o) => o.stranka === 'lokalne');
    main.innerHTML = `<div class="obsah-sloupec">
      <h1>Jen v lokální verzi kurzu</h1>
      <div class="upozorneni">${ik('triangle-alert')}<div>Tahle část kurzu funguje jen v lokální verzi, kterou spustíš na svém počítači. Tady je k dispozici jen text lekcí.${lokalne ? ' <a href="#/lokalne">Jak na to</a>' : ''}</div></div>
      <p><a class="btn btn-primary" href="#/">${ik('arrow-left')} Zpět na přehled</a></p>
    </div>`;
  }

  // ---------------------------------------------------------------
  // Neznámá adresa v kurzu a chybějící lekce nebo stránka
  // ---------------------------------------------------------------
  function stranaNenalezena() {
    document.title = `Stránka nenalezena – ${stav.kurz.nazev}`;
    main.innerHTML = `<div class="obsah-sloupec">
      <h1>Stránka nenalezena</h1>
      <p>Na téhle adrese v kurzu nic není. Odkaz může být starý nebo překlepnutý.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="#/">${ik('arrow-left')}Zpět na přehled</a>
        <button class="btn" type="button" id="btn-osnova">${ik('list-checks')}Osnova kurzu</button>
      </div>
    </div>`;
    $('#btn-osnova').addEventListener('click', (e) => {
      nastavMenu(true, e.currentTarget); // na širokém displeji je osnova vidět pořád
      $('#osnova a')?.focus();
    });
  }

  // ---------------------------------------------------------------
  // Statické stránky (tahák)
  // ---------------------------------------------------------------
  async function stranaStatic(nazev) {
    const data = await api('/api/stranka/' + nazev);
    document.title = `${data.nazev} – ${stav.kurz.nazev}`;
    main.innerHTML = `<article class="obsah-sloupec"><h1>${esc(data.nazev)}</h1>${data.html}</article>`;
    hydratujKod(main);
    oznacTabulky(main);
    renderDiagramy();
  }

  // ---------------------------------------------------------------
  // Start
  // ---------------------------------------------------------------
  /** Stará záložka /#/lekce/… vložená na rozcestník vede do výchozího kurzu. Vrací true, když přesměrovala. */
  function presmerujStarouAdresu() {
    const cil = Lhub.presmerovaniStareAdresy(location.hash, VYCHOZI_KURZ);
    if (!cil) return false;
    location.replace(cil);
    return true;
  }

  function kurzNenalezen() {
    document.body.classList.add('rezim-hub');
    document.title = 'Kurz nenalezen';
    main.innerHTML = `<div class="obsah-sloupec"><h1>Kurz nenalezen</h1><p>Takový kurz tu není.</p><p><a class="btn btn-primary" href="/" data-rozcestnik>${ik('layout-grid')} Všechny kurzy</a></p></div>`;
  }

  /** Odkazům „Všechny kurzy“ nastaví adresu rozcestníku z hub.yaml. Při chybě zůstane `/`. */
  async function nastavOdkazRozcestniku() {
    try {
      const data = await api('/api/kurzy');
      const adresa = Lhub.adresaRozcestniku(data && data.hub);
      $$('[data-rozcestnik]').forEach((a) => { a.href = adresa; });
    } catch { /* zůstane výchozí `/` */ }
  }

  // ---------------------------------------------------------------
  // Rozcestník (adresa /)
  // ---------------------------------------------------------------
  function pocetLekci(n) {
    return pocet(n, 'lekce', 'lekce', 'lekcí');
  }

  function doba(minut) {
    if (minut < 60) return `${minut} min`;
    return `${String(Math.round((minut / 60) * 10) / 10).replace('.', ',')} h`;
  }

  /** Postup karty: server dává karta.postup, jinak se čte localStorage (chyba čtení = bez postupu). */
  function postupKartyZDat(k) {
    if (!k.slug) return Lhub.postupKarty(null, []);
    let postup = k.postup;
    if (postupVProhlizeci) {
      let text = null;
      try { text = localStorage.getItem(Lhub.klicPostupu(k.slug)); } catch { /* úložiště nedostupné */ }
      postup = Lhub.nactiPostup(text);
    }
    return Lhub.postupKarty(postup, k.lekceIds);
  }

  function kartaHtml(k) {
    const pripravujeme = !k.slug || k.lekci === 0;
    const rozpracovano = !pripravujeme && k.stav === 'rozpracovany';
    const p = postupKartyZDat(k);
    const stitek = pripravujeme ? 'Připravujeme' : rozpracovano ? 'Rozpracováno' : '';
    const pocty = k.lekci > 0
      ? `${pocetLekci(k.lekci)} · cca ${doba(k.minut)}${k.lekciNavic ? ` · + ${k.lekciNavic} navíc` : ''}`
      : '';
    let akce = '';
    let postupHtml = '';
    if (!pripravujeme) {
      const hotovo = p.celkem > 0 && p.hotovo === p.celkem;
      akce = hotovo ? 'Hotovo' : p.hotovo > 0 ? 'Pokračovat' : 'Začít';
      if (p.hotovo > 0) {
        postupHtml = `<span class="hub-postup"><span class="hub-postup-pruh" role="progressbar" aria-label="Postup v kurzu ${esc(k.nazev)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.procenta}"><span style="width:${p.procenta}%"></span></span><small>${p.hotovo} z ${p.celkem} lekcí · ${p.procenta} %</small></span>`;
      }
    }
    const obsah = `
      <span class="hub-karta-ikona">${ik(k.ikona || 'book-open')}</span>
      <span class="hub-karta-telo">
        <span class="hub-karta-hlava"><strong class="hub-karta-nazev">${esc(k.nazev)}</strong>${stitek ? `<span class="hub-stitek">${stitek}</span>` : ''}</span>
        <span class="hub-karta-podtitul">${esc(k.podtitul)}</span>
        ${k.pro_koho ? `<span class="hub-karta-komu">${esc(k.pro_koho)}</span>` : ''}
        ${pocty ? `<span class="hub-karta-pocty">${esc(pocty)}</span>` : ''}
        ${postupHtml}
      </span>
      ${akce ? `<span class="btn hub-karta-akce">${akce} ${ik('arrow-right')}</span>` : ''}`;
    if (pripravujeme) return `<li><div class="hub-karta hub-karta-neaktivni" aria-disabled="true">${obsah}</div></li>`;
    return `<li><a class="hub-karta" href="/${esc(k.slug)}/">${obsah}</a></li>`;
  }

  async function stranaHub() {
    if (presmerujStarouAdresu()) return;
    const data = await api('/api/kurzy');
    document.body.classList.add('rezim-hub');
    document.title = data.hub.nazev;
    main.innerHTML = `
      <div class="hub">
        <header class="hub-hlava">
          <h1>${esc(data.hub.nazev)}</h1>
          <p class="hub-podtitul">${esc(data.hub.podtitul)}</p>
          <p class="hub-uvod">${esc(data.hub.uvod)}</p>
        </header>
        <ul class="hub-karty">${data.kurzy.map(kartaHtml).join('')}</ul>
      </div>`;
  }

  (async function start() {
    if (SLUG === '') {
      try {
        await stranaHub();
      } catch (e) {
        main.innerHTML = `<div class="obsah-sloupec"><h1>Hub se nepodařilo načíst</h1><p>${esc(e.message)}</p></div>`;
      }
      return;
    }
    if (SLUG === '?') { kurzNenalezen(); nastavOdkazRozcestniku(); return; }
    initMermaid();
    try {
      await nactiOsnovu();
    } catch (e) {
      if (e.status === 404) { kurzNenalezen(); nastavOdkazRozcestniku(); return; }
      main.innerHTML = `<div class="obsah-sloupec"><h1>Učebnici se nepodařilo načíst</h1><p>${esc(e.message)}</p></div>`;
      return;
    }
    if (stav.doplnekKlient) await nactiSkript(stav.doplnekKlient);
    document.title = stav.kurz.nazev;
    $('#drobek-kurz').textContent = stav.kurz.nazev;
    renderOdkazyKurzu();
    nastavOdkazRozcestniku();
    route();
  })();
})();
