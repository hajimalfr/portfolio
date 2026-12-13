/* ==========================================================================
   js/awwwards-fx.js — Chorégraphie & micro-interactions primées Awwwards
   1. Révélation typographique masquée mot par mot (ST.01, ST.02, ST.04, ST.06)
   2. Décodage télémétrique monospace (scramble CAO) à l'entrée de chaque station
   3. Cascade rythmée : spec-chips (ST.01), jalons S1->S6 & Ikigai auto-pulse (ST.02),
      rideau cinéma + parallaxe opposée (ST.04), tuiles contact (ST.06)
   4. Curseur de précision architectural (anneau fluide + label contextuel PC)
   ========================================================================== */
(function () {
  /* ========================================================================
     PARAMÈTRES FACILES À MODIFIER — EFFETS AWWWARDS
     ======================================================================== */
  const CONFIG = {
    scrambleDurationMs: 360,   // Durée du décodage télémétrique monospace (ms)
    ikigaiCycleMs: 3200,       // Rythme du projecteur doux sur l'Ikigai au repos (ms)
    st4ParallaxPx: 18,         // Amplitude de la parallaxe opposée ST.04 (px)
    cursorLerp: 0.16,          // Fluidité de l'anneau du curseur de précision
    enableCustomCursor: false  // Désactivé : pas d'animation de curseur flottant
  };

  const GLYPHS = '0123456789ABCDEF/+·—';

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageEl = document.getElementById('stage');
    if (reducedMotion || !stageEl) {
      document.querySelectorAll('.station').forEach((st) => st.classList.add('aw-visible'));
      return;
    }

    /* ----------------------------------------------------------------------
       1. RÉORDONNANCEMENT CARACTÈRE PAR CARACTÈRE DES TITRES AU SCROLL DOWN
       Les lettres du titre se remettent dans le bon ordre une par une
       (tout en préservant les <span class="accent-text"> et FR/EN).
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
      const originals = nodes.map((n) => n.nodeValue);
      titleEl._awOrigNodes = nodes;
      titleEl._awOrigTexts = originals;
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
        // Progression fluide caractère par caractère de gauche à droite
        const eased = 1 - Math.pow(1 - p, 1.85);
        const lockedCount = Math.floor(eased * totalLen);
        const step = Math.floor((now - start) / 40);

        let globalIdx = 0;
        for (let ni = 0; ni < nodes.length; ni++) {
          const orig = originals[ni];
          let out = '';
          for (let ci = 0; ci < orig.length; ci++) {
            const ch = orig[ci];
            const isFixed =
              globalIdx < lockedCount ||
              /[\s.,&'’\-–—·:!?]/.test(ch);

            if (isFixed) {
              out += ch;
            } else {
              const isUp = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
              const pool = isUp ? fallbackUpper : fallbackLower;
              // Mélange déterministe propre donnant l'impression que les lettres se remettent en ordre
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
       2. DÉCODAGE TÉLÉMÉTRIQUE MONOSPACE (SCRAMBLE CAO)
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
       3. CHORÉGRAPHIE PAR STATION AU SCROLL DOWN
       ---------------------------------------------------------------------- */
    const stations = Array.from(document.querySelectorAll('.station'));
    const revealedSet = new WeakSet();
    let lastStageScroll = stageEl.scrollTop;
    let isScrollingDown = true;

    stageEl.addEventListener('scroll', () => {
      const y = stageEl.scrollTop;
      if (Math.abs(y - lastStageScroll) > 1) {
        isScrollingDown = y >= lastStageScroll;
        lastStageScroll = y;
      }
    }, { passive: true });

    function triggerStationReveal(st) {
      st.classList.add('aw-visible');
      const firstTime = !revealedSet.has(st);
      if (firstTime) {
        revealedSet.add(st);
        const labels = st.querySelectorAll('.st-tag, .st-dim, .traj-code, .dim-top > span:first-child');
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

    if (typeof IntersectionObserver !== 'undefined') {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              triggerStationReveal(entry.target);
            }
          });
        },
        { root: stageEl, threshold: 0.14 }
      );
      stations.forEach((st) => revObs.observe(st));
    } else {
      stations.forEach(triggerStationReveal);
    }

    /* ----------------------------------------------------------------------
       4. PROJECTEUR AUTOMATIQUE DOUX SUR L'IKIGAI AU REPOS (ST.02)
       ---------------------------------------------------------------------- */
    const ikigaiBlock = document.querySelector('.st5-iki-block');
    const vennCircles = Array.from(document.querySelectorAll('.venn-circle'));
    const ikiCells = Array.from(document.querySelectorAll('.iki-mini-cell'));

    if (ikigaiBlock && vennCircles.length === 4) {
      const poles = ['passion', 'talents', 'mission', 'profession'];
      let poleIdx = 0;
      let userPaused = false;
      let pauseTimer = null;

      function setIkigaiPole(pole) {
        vennCircles.forEach((c) => c.classList.toggle('active', c.getAttribute('data-pole') === pole));
        ikiCells.forEach((c) => c.classList.toggle('active', c.getAttribute('data-pole') === pole));
        document.querySelectorAll('.m-iki-tab').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-pole') === pole);
        });
      }

      const pauseCycle = () => {
        userPaused = true;
        clearTimeout(pauseTimer);
        pauseTimer = setTimeout(() => {
          userPaused = false;
        }, 6500);
      };

      ikigaiBlock.addEventListener('pointerenter', pauseCycle);
      ikigaiBlock.addEventListener('click', pauseCycle);

      setInterval(() => {
        if (userPaused || document.hidden) return;
        const rect = ikigaiBlock.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        poleIdx = (poleIdx + 1) % poles.length;
        setIkigaiPole(poles[poleIdx]);
      }, CONFIG.ikigaiCycleMs);
    }

    /* ----------------------------------------------------------------------
       5. PARALLAXE SCULPTURALE OPPOSÉE SUR LE TRIO ST.04 (BREAKING / TSUNAMI)
       ---------------------------------------------------------------------- */
    const st3El = document.getElementById('station-3');
    const st3Photos = st3El ? Array.from(st3El.querySelectorAll('.st3-trio-photo')) : [];
    const st3Center = st3El ? st3El.querySelector('.st3-trio-3d') : null;

    if (st3El && st3Photos.length && window.innerWidth > 980) {
      let paraRaf = null;
      function updateSt3Parallax() {
        paraRaf = null;
        if (window.innerWidth <= 980) return;
        const rect = st3El.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh; // -1 .. +1
        const shift = Math.max(-1, Math.min(1, progress)) * CONFIG.st4ParallaxPx;

        if (st3Photos[0]) st3Photos[0].style.transform = `translate3d(0, ${(-shift).toFixed(1)}px, 0)`;
        if (st3Center) st3Center.style.transform = `translate3d(0, ${(shift * 0.65).toFixed(1)}px, 0)`;
        if (st3Photos[1]) st3Photos[1].style.transform = `translate3d(0, ${(-shift * 0.85).toFixed(1)}px, 0)`;
      }

      stageEl.addEventListener('scroll', () => {
        if (!paraRaf) paraRaf = requestAnimationFrame(updateSt3Parallax);
      }, { passive: true });
      updateSt3Parallax();
    }

    /* ----------------------------------------------------------------------
       6. CURSEUR ARCHITECTURAL DE PRÉCISION (PC UNIQUEMENT)
       ---------------------------------------------------------------------- */
    const isDesktopFine =
      CONFIG.enableCustomCursor &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      window.innerWidth > 900;

    if (isDesktopFine) {
      const ring = document.createElement('div');
      ring.className = 'aw-cursor-ring';
      ring.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'aw-cursor-label mono';
      ring.appendChild(label);
      document.body.appendChild(ring);

      let mx = -100, my = -100, rx = -100, ry = -100;
      let cursorRaf = null;
      let visible = false;

      function stepCursor() {
        rx += (mx - rx) * CONFIG.cursorLerp;
        ry += (my - ry) * CONFIG.cursorLerp;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;

        if (Math.abs(mx - rx) > 0.25 || Math.abs(my - ry) > 0.25) {
          cursorRaf = requestAnimationFrame(stepCursor);
        } else {
          cursorRaf = null;
        }
      }

      window.addEventListener('pointermove', (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!visible) {
          visible = true;
          rx = mx;
          ry = my;
          ring.classList.add('is-visible');
        }
        if (!cursorRaf) cursorRaf = requestAnimationFrame(stepCursor);

        const target = e.target;
        if (!target || !target.closest) return;

        if (target.closest('.helmet-canvas-wrap, .tsunami-canvas-wrap')) {
          ring.className = 'aw-cursor-ring is-visible is-label';
          label.textContent = '360°';
        } else if (target.closest('.cad-viewport')) {
          ring.className = 'aw-cursor-ring is-visible is-label';
          label.textContent = 'PAN';
        } else if (target.closest('.v-card')) {
          ring.className = 'aw-cursor-ring is-visible is-label';
          label.textContent = 'VIEW';
        } else if (target.closest('button, a, .venn-circle, .contact-tile')) {
          ring.className = 'aw-cursor-ring is-visible is-active';
          label.textContent = '';
        } else {
          ring.className = 'aw-cursor-ring is-visible';
          label.textContent = '';
        }
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        visible = false;
        ring.classList.remove('is-visible');
      });
    }
  });
})();
