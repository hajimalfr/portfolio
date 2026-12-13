/* ==========================================================================
   js/awwwards-fx.js — Révélation des titres caractère par caractère au scroll
   down et décodage télémétrique discret (compatible PC #stage & mobile window)
   ========================================================================== */
(function () {
  const CONFIG = {
    scrambleDurationMs: 360,
    mobileBreakpoint: 640
  };

  const GLYPHS = '0123456789ABCDEF/+·';

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageEl = document.getElementById('stage');
    if (reducedMotion || !stageEl) {
      document.querySelectorAll('.station').forEach((st) => st.classList.add('aw-visible'));
      return;
    }

    const isMobileScroll = () => window.innerWidth <= CONFIG.mobileBreakpoint;

    /* ----------------------------------------------------------------------
       1. RÉORDONNANCEMENT CARACTÈRE PAR CARACTÈRE DES TITRES AU SCROLL DOWN
       ---------------------------------------------------------------------- */
    const TITLE_SELECTOR = '.station .st-title-compact, .station .st6-title';
    const activeTitleRafs = new WeakMap();

    function getTitleTextNodes(titleEl) {
      const nodes = [];
      const walk = (n) => {
        if (n.nodeType === 3) {
          if (n.nodeValue && n.nodeValue.length > 0) nodes.push(n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          Array.from(n.childNodes).forEach(walk);
        }
      };
      walk(titleEl);
      return nodes;
    }

    function snapshotTitle(titleEl) {
      const nodes = getTitleTextNodes(titleEl);
      titleEl._awOrigNodes = nodes;
      titleEl._awOrigTexts = nodes.map((n) => n.nodeValue);
    }

    function restoreTitle(titleEl) {
      const prevRaf = activeTitleRafs.get(titleEl);
      if (prevRaf) {
        cancelAnimationFrame(prevRaf);
        activeTitleRafs.delete(titleEl);
      }
      if (titleEl._awOrigNodes && titleEl._awOrigTexts) {
        titleEl._awOrigNodes.forEach((n, i) => {
          if (n.isConnected) n.nodeValue = titleEl._awOrigTexts[i];
        });
      }
    }

    function resolveTitleUnscramble(titleEl) {
      if (!titleEl) return;
      restoreTitle(titleEl);
      snapshotTitle(titleEl);

      const nodes = titleEl._awOrigNodes;
      const originals = titleEl._awOrigTexts;
      if (!nodes.length) return;

      const full = originals.join('');
      const upperPool = Array.from(full).filter((c) => /[A-ZÀ-ÖØ-Þ]/.test(c));
      const lowerPool = Array.from(full).filter((c) => /[a-zà-öø-ÿ]/.test(c));
      const fallbackUpper = upperPool.length ? upperPool : ['A', 'E', 'R', 'T', 'N', 'S', 'I', 'O'];
      const fallbackLower = lowerPool.length ? lowerPool : ['a', 'e', 'r', 't', 'n', 's', 'i', 'o'];

      const totalLen = full.length;
      const duration = Math.min(920, Math.max(520, totalLen * 32));
      const start = performance.now();

      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 1.85);
        const lockedCount = Math.floor(eased * totalLen);
        const step = Math.floor((now - start) / 40);

        let globalIdx = 0;
        for (let ni = 0; ni < nodes.length; ni++) {
          const orig = originals[ni];
          let out = '';
          for (let ci = 0; ci < orig.length; ci++) {
            const ch = orig[ci];
            const isFixed = globalIdx < lockedCount || /[\s.,&'’\-–·:!?]/.test(ch);

            if (isFixed) {
              out += ch;
            } else {
              const isUp = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
              const pool = isUp ? fallbackUpper : fallbackLower;
              const pick = (globalIdx * 5 + step * 3) % pool.length;
              out += pool[pick];
            }
            globalIdx++;
          }
          if (nodes[ni].isConnected) nodes[ni].nodeValue = out;
        }

        if (p < 1) {
          activeTitleRafs.set(titleEl, requestAnimationFrame(tick));
        } else {
          restoreTitle(titleEl);
        }
      }

      activeTitleRafs.set(titleEl, requestAnimationFrame(tick));
    }

    document.addEventListener('portfolio:langchange', () => {
      document.querySelectorAll(TITLE_SELECTOR).forEach((el) => {
        const prevRaf = activeTitleRafs.get(el);
        if (prevRaf) {
          cancelAnimationFrame(prevRaf);
          activeTitleRafs.delete(el);
        }
        el._awOrigNodes = null;
        el._awOrigTexts = null;
      });
      document.querySelectorAll('[data-aw-text]').forEach((el) => el.removeAttribute('data-aw-text'));
    });

    /* ----------------------------------------------------------------------
       2. DÉCODAGE TÉLÉMÉTRIQUE MONOSPACE
       ---------------------------------------------------------------------- */
    function scrambleText(el) {
      if (!el || el.children.length > 0) return;
      const finalText = el.getAttribute('data-aw-text') || el.textContent.trim();
      if (!finalText) return;
      el.setAttribute('data-aw-text', finalText);

      const start = performance.now();
      const dur = CONFIG.scrambleDurationMs;

      function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const locked = Math.floor(p * finalText.length);
        let out = '';
        for (let i = 0; i < finalText.length; i++) {
          const ch = finalText[i];
          if (ch === ' ' || ch === '·' || ch === '/' || i < locked) {
            out += ch;
          } else {
            out += GLYPHS[(i + Math.floor(now / 28)) % GLYPHS.length];
          }
        }
        el.textContent = out;
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = finalText;
        }
      }
      requestAnimationFrame(tick);
    }

    /* ----------------------------------------------------------------------
       3. CHORÉGRAPHIE PAR STATION AU SCROLL DOWN (PC #stage & mobile window)
       ---------------------------------------------------------------------- */
    const stations = Array.from(document.querySelectorAll('.station'));
    const revealedSet = new WeakSet();
    let lastScrollY = isMobileScroll() ? window.scrollY : stageEl.scrollTop;
    let isScrollingDown = true;

    function trackDirection(y) {
      if (Math.abs(y - lastScrollY) > 1) {
        isScrollingDown = y >= lastScrollY;
        lastScrollY = y;
      }
    }

    stageEl.addEventListener('scroll', () => {
      if (!isMobileScroll()) trackDirection(stageEl.scrollTop);
    }, { passive: true });

    window.addEventListener('scroll', () => {
      if (isMobileScroll()) trackDirection(window.scrollY);
    }, { passive: true });

    function triggerStationReveal(st) {
      st.classList.add('aw-visible');
      const firstTime = !revealedSet.has(st);
      if (firstTime) {
        revealedSet.add(st);
        const labels = st.querySelectorAll('.traj-code');
        labels.forEach((lbl, idx) => {
          setTimeout(() => scrambleText(lbl), idx * 55);
        });
      }

      if (firstTime || isScrollingDown) {
        st.querySelectorAll('.st-title-compact, .st6-title').forEach((titleEl) => {
          resolveTitleUnscramble(titleEl);
        });
      }
    }

    let revObs = null;
    function setupRevealObserver() {
      if (revObs) revObs.disconnect();
      if (typeof IntersectionObserver !== 'undefined') {
        revObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                triggerStationReveal(entry.target);
              }
            });
          },
          { root: isMobileScroll() ? null : stageEl, threshold: 0.14 }
        );
        stations.forEach((st) => revObs.observe(st));
      } else {
        stations.forEach(triggerStationReveal);
      }
    }
    setupRevealObserver();

    let prevMobile = isMobileScroll();
    window.addEventListener('resize', () => {
      const nowMobile = isMobileScroll();
      if (nowMobile !== prevMobile) {
        prevMobile = nowMobile;
        setupRevealObserver();
      }
    });
  });
})();
