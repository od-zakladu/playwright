/* ============================================
   Grafiky lekcí (vizuální vzhled)
   - animované SVG se spustí při doscrollování a mimo výhled se zastaví,
   - čtenář je může zastavit tlačítkem (posun stránky je pak nespustí),
   - při omezeném pohybu stojí ve statickém stavu a tlačítko chybí.
   ============================================ */
(function () {
  'use strict';

  const ik = (n) => `<svg class="i" aria-hidden="true"><use href="/ikony.svg#${n}"/></svg>`;

  /** Má SVG nějakou animaci (SMIL nebo prvek s třídou anim)? */
  function jeAnimovana(svg) {
    return !!svg.querySelector('animate, animateMotion, animateTransform, .anim');
  }

  /** Je figura ve výhledu? Vysoká figura (vyšší než okno) se počítá, jakmile se okna dotýká. */
  function jeVeVyhledu(z, vyskaOkna) {
    if (!z.isIntersecting) return false;
    if (z.intersectionRatio >= 0.4) return true;
    return z.boundingClientRect.height > vyskaOkna;
  }

  function hydratuj(root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('figure.grafika').forEach((fig) => {
      if (fig.dataset.hydratovano) return;
      const svg = fig.querySelector('svg');
      if (!svg || !jeAnimovana(svg)) return;
      fig.dataset.hydratovano = '1';
      const smil = typeof svg.pauseAnimations === 'function';
      if (smil) svg.pauseAnimations();

      if (reduce) {
        if (smil) svg.setCurrentTime(Number(svg.dataset.statickyCas) || 0);
        return;
      }

      const tlacitko = document.createElement('button');
      tlacitko.type = 'button';
      tlacitko.className = 'grafika-ovladani';
      const popis = (bezi) => {
        tlacitko.innerHTML = bezi ? `${ik('pause')}Zastavit` : `${ik('play')}Spustit`;
      };
      let zastavil = false;
      let veVyhledu = false;
      const prehraj = (ano) => {
        fig.classList.toggle('hraje', ano);
        if (smil) { if (ano) svg.unpauseAnimations(); else svg.pauseAnimations(); }
        popis(ano);
      };
      popis(false);
      tlacitko.addEventListener('click', () => {
        const bezi = fig.classList.contains('hraje');
        zastavil = bezi;
        prehraj(!bezi);
      });
      const platno = fig.querySelector('.grafika-platno') || fig;
      platno.after(tlacitko);

      const io = new IntersectionObserver((zaznamy) => {
        for (const z of zaznamy) {
          veVyhledu = jeVeVyhledu(z, window.innerHeight);
          if (!fig.isConnected) { io.disconnect(); return; }
          if (veVyhledu && !zastavil) prehraj(true);
          else if (!veVyhledu) prehraj(false);
        }
      }, { threshold: [0, 0.4] });
      io.observe(fig);
    });
  }

  globalThis.Grafiky = { hydratuj, jeAnimovana, jeVeVyhledu };
})();
