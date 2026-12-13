/* ==========================================================================
   js/main.js — Preloader signature au feutre (zéro flash), Navigation fluide
   PC (#stage) & mobile (scroll natif window), Magnétisme, Photos & Copie e-mail
   ========================================================================== */
(function () {
  const CONFIG = {
    desktopWheelFactor: 0.56, // Vitesse posée du défilé continu sur PC
    desktopWheelLerp: 0.11,   // Douceur de l'inertie sur PC
    mobileBreakpoint: 640,    // Seuil scroll natif téléphone (px)
    emailFallback: 'victorvalroff@hotmail.com'
  };

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------------------------------------------------
       00. THÈME UNIQUE CLAIR (#F7F5F0)
       ---------------------------------------------------------------------- */
    document.documentElement.setAttribute('data-theme', 'light');
    try { localStorage.removeItem('portfolio_theme'); } catch (_) {}

    /* ----------------------------------------------------------------------
       0. PRELOADER SIGNATURE AU FEUTRE ("Valroff Chhun") -> GLISSEMENT EN-TÊTE
       - #preSigStage démarre masqué en CSS (opacity: 0; visibility: hidden)
         pour éviter tout flash en haut à gauche avant le placement JS.
       - #headerSigSvg reste masqué jusqu'au raccord exact en fin de glissement.
       ---------------------------------------------------------------------- */
    const preloader = document.getElementById('preloader');
    const preStage = document.getElementById('preSigStage');
    const preSigV = document.getElementById('preSigV');
    const preSigAlroff = document.getElementById('preSigAlroff');
    const preSigChhun = document.getElementById('preSigChhun');
    const preAccent = document.getElementById('preSigAccent');
    const headerSig = document.getElementById('headerSigSvg');

    if (preloader && !reducedMotion && preStage && preSigV && preSigAlroff && preSigChhun && preAccent && headerSig) {
      let skipped = false;
      const runningAnims = [];
      const EASE_PEN = 'cubic-bezier(0.36, 0.04, 0.24, 1)';
      const EASE_FLIP = 'cubic-bezier(0.65, 0, 0.35, 1)';

      document.body.classList.add('is-preloading');
      headerSig.style.opacity = '0';

      const strokes = [
        { el: preSigV, duration: 220, delay: 90, ease: 'cubic-bezier(0.32, 0, 0.22, 1)' },
        { el: preSigAlroff, duration: 740, delay: 310, ease: EASE_PEN },
        { el: preSigChhun, duration: 740, delay: 1090, ease: EASE_PEN },
        { el: preAccent, duration: 250, delay: 1870, ease: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ];

      strokes.forEach((s) => {
        const len = s.el.getTotalLength();
        s.len = len;
        s.el.style.strokeDasharray = `${len}`;
        s.el.style.strokeDashoffset = `${len}`;
      });

      function computeSigFlip() {
        const rect = headerSig.getBoundingClientRect();
        const w = Math.max(rect.width, 1);
        const h = Math.max(rect.height, 1);
        preStage.style.left = `${rect.left}px`;
        preStage.style.top = `${rect.top}px`;
        preStage.style.width = `${w}px`;
        preStage.style.height = `${h}px`;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const startW = Math.min(vw * (vw <= CONFIG.mobileBreakpoint ? 0.84 : 0.50), 580);
        const startScale = Math.max(1.4, startW / w);
        const dx = vw / 2 - (rect.left + w / 2);
        const dy = vh / 2 - (rect.top + h / 2);
        return `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${startScale.toFixed(4)})`;
      }

      function cleanupListeners() {
        window.removeEventListener('pointerdown', skipPreloader);
        window.removeEventListener('keydown', skipPreloader);
        window.removeEventListener('wheel', skipPreloader);
      }

      function skipPreloader() {
        if (skipped) return;
        skipped = true;
        cleanupListeners();
        runningAnims.forEach((a) => {
          try { a.cancel(); } catch (_) {}
        });
        document.body.classList.remove('is-preloading');
        headerSig.style.opacity = '';
        preloader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).onfinish = () => {
          preloader.classList.add('done');
        };
      }

      window.addEventListener('pointerdown', skipPreloader, { once: true });
      window.addEventListener('keydown', skipPreloader, { once: true });
      window.addEventListener('wheel', skipPreloader, { once: true, passive: true });

      // Positionne la signature au centre AVANT de la rendre visible (zéro flash en haut à gauche)
      let startTransform = computeSigFlip();
      preStage.style.transform = startTransform;

      requestAnimationFrame(() => {
        if (skipped) return;
        preStage.classList.add('is-ready');

        let lastAnim = null;
        strokes.forEach((s) => {
          lastAnim = s.el.animate(
            [{ strokeDashoffset: s.len }, { strokeDashoffset: 0 }],
            { duration: s.duration, delay: s.delay, easing: s.ease, fill: 'forwards' }
          );
          runningAnims.push(lastAnim);
        });

        lastAnim.onfinish = () => {
          if (skipped) return;
          setTimeout(() => {
            if (skipped) return;
            startTransform = computeSigFlip();

            const bgFade = preloader.animate(
              [{ backgroundColor: '#F7F5F0' }, { backgroundColor: 'rgba(247, 245, 240, 0)' }],
              { duration: 480, delay: 80, easing: 'ease', fill: 'forwards' }
            );
            runningAnims.push(bgFade);

            setTimeout(() => {
              if (!skipped) document.body.classList.remove('is-preloading');
            }, 120);

            const glide = preStage.animate(
              [
                { transform: startTransform },
                { transform: 'translate3d(0, 0, 0) scale(1)' }
              ],
              { duration: 640, easing: EASE_FLIP, fill: 'forwards' }
            );
            runningAnims.push(glide);

            glide.onfinish = () => {
              if (skipped) return;
              cleanupListeners();
              headerSig.style.opacity = '';
              requestAnimationFrame(() => {
                preloader.classList.add('done');
              });
            };
          }, 150);
        };
      });
    } else if (preloader) {
      preloader.classList.add('done');
      if (headerSig) headerSig.style.opacity = '';
    }

    /* ----------------------------------------------------------------------
       1. PHYSIQUE MAGNÉTIQUE SUR LES BOUTONS CLÉS (PC UNIQUEMENT)
       ---------------------------------------------------------------------- */
    if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('.magnetic').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('pointerleave', () => {
          btn.style.transform = '';
        });
      });
    }

    /* ----------------------------------------------------------------------
       2. NAVIGATION FLUIDE : #stage SUR PC, SCROLL NATIF window SUR TÉLÉPHONE
       ---------------------------------------------------------------------- */
    const stations = Array.from(document.querySelectorAll('.station'));
    let currentIndex = 0;

    const stageEl = document.getElementById('stage');
    const isMobileScroll = () => window.innerWidth <= CONFIG.mobileBreakpoint;
    const isDesktopPointer = () => window.matchMedia('(pointer: fine)').matches && !isMobileScroll();

    let smoothTargetY = 0;
    let smoothRaf = null;

    function stopSmoothWheel() {
      if (smoothRaf) {
        cancelAnimationFrame(smoothRaf);
        smoothRaf = null;
      }
      if (stageEl && !isMobileScroll()) smoothTargetY = stageEl.scrollTop;
    }

    function runSmoothWheel() {
      if (!stageEl || isMobileScroll()) {
        smoothRaf = null;
        return;
      }
      const diff = smoothTargetY - stageEl.scrollTop;
      if (Math.abs(diff) < 0.6) {
        stageEl.scrollTop = smoothTargetY;
        smoothRaf = null;
        return;
      }
      stageEl.scrollTop += diff * CONFIG.desktopWheelLerp;
      smoothRaf = requestAnimationFrame(runSmoothWheel);
    }

    function updateStationActive(idx) {
      currentIndex = idx;
      stations.forEach((st, i) => {
        st.classList.toggle('active', i === currentIndex);
      });
    }

    function goToStation(nextIndex, immediate = false) {
      const clamped = Math.max(0, Math.min(stations.length - 1, nextIndex));
      stopSmoothWheel();
      updateStationActive(clamped);

      const target = stations[clamped];
      if (!target) return;

      if (isMobileScroll()) {
        const destY = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: destY, behavior: immediate ? 'auto' : 'smooth' });
      } else if (stageEl) {
        const destTop = target.offsetTop;
        if (immediate) {
          stageEl.scrollTop = destTop;
          smoothTargetY = destTop;
        } else {
          stageEl.scrollTo({ top: destTop, behavior: 'smooth' });
          smoothTargetY = destTop;
        }
      }
    }

    // Transition douce des stations sur PC uniquement (sur mobile : 0 transform JS pour scroll natif 60fps)
    function updateDesktopTransitions() {
      if (!stageEl || reducedMotion) return;
      if (isMobileScroll()) {
        stations.forEach((st) => {
          const inner = st.querySelector('.station-inner');
          if (inner && (inner.style.opacity || inner.style.transform)) {
            inner.style.opacity = '';
            inner.style.transform = '';
          }
        });
        return;
      }

      const vh = stageEl.clientHeight || window.innerHeight;
      const stageRect = stageEl.getBoundingClientRect();

      stations.forEach((st) => {
        if (st.id === 'station-2' || st.id === 'station-4') return;
        const inner = st.querySelector('.station-inner');
        if (!inner) return;

        const rect = st.getBoundingClientRect();
        const centerOffset = (rect.top - stageRect.top + rect.height / 2 - vh / 2) / vh;
        const dist = Math.min(1, Math.abs(centerOffset));

        const ease = 1 - Math.pow(dist, 1.5);
        const opacity = 0.84 + ease * 0.16;
        const scale = 0.975 + ease * 0.025;
        const shiftY = centerOffset * 14;

        inner.style.opacity = opacity.toFixed(3);
        inner.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      });
    }

    const mobileProgFill = document.getElementById('mobileProgressFill');
    let scrollRaf = null;
    const scheduleScrollUi = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(() => {
          updateDesktopTransitions();
          if (mobileProgFill && isMobileScroll()) {
            const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
            mobileProgFill.style.width = `${pct.toFixed(2)}%`;
          }
          scrollRaf = null;
        });
      }
    };

    if (stageEl) {
      stageEl.addEventListener('scroll', scheduleScrollUi, { passive: true });
    }
    window.addEventListener('scroll', scheduleScrollUi, { passive: true });
    window.addEventListener('resize', scheduleScrollUi);
    updateDesktopTransitions();

    // Synchronisation de la station active (s'adapte au mode PC ou mobile)
    let stationObs = null;
    function setupStationObserver() {
      if (stationObs) stationObs.disconnect();
      if (typeof IntersectionObserver === 'undefined') return;
      stationObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = parseInt(entry.target.getAttribute('data-index'), 10);
              if (!Number.isNaN(idx)) updateStationActive(idx);
            }
          });
        },
        { root: isMobileScroll() ? null : stageEl, threshold: 0.3 }
      );
      stations.forEach((st) => stationObs.observe(st));
    }
    setupStationObserver();

    let lastMobileState = isMobileScroll();
    window.addEventListener('resize', () => {
      const nowMobile = isMobileScroll();
      if (nowMobile !== lastMobileState) {
        lastMobileState = nowMobile;
        stopSmoothWheel();
        setupStationObserver();
      }
    });

    document.querySelectorAll('[data-goto]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-goto'), 10);
        if (!Number.isNaN(idx)) goToStation(idx);
      });
    });

    window.addEventListener('mousedown', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        goToStation(0);
      }
    });

    // Défilement vertical continu ralenti et doux sur PC uniquement
    window.addEventListener(
      'wheel',
      (e) => {
        if (!stageEl || !isDesktopPointer() || reducedMotion) return;

        e.preventDefault();
        if (!smoothRaf) smoothTargetY = stageEl.scrollTop;
        const maxScroll = Math.max(0, stageEl.scrollHeight - stageEl.clientHeight);
        smoothTargetY = Math.max(0, Math.min(maxScroll, smoothTargetY + e.deltaY * CONFIG.desktopWheelFactor));
        if (!smoothRaf) smoothRaf = requestAnimationFrame(runSmoothWheel);
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        goToStation(currentIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goToStation(currentIndex - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToStation(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToStation(stations.length - 1);
      }
    });

    /* ----------------------------------------------------------------------
       3. ROGNAGE INTELLIGENT DES PHOTOS
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.smart-photo').forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;

      const focal = frame.getAttribute('data-focal');
      if (focal) img.style.objectPosition = focal;

      const fixedRatio = frame.getAttribute('data-fixed-ratio');

      function handleLoaded() {
        if (!img.naturalWidth || !img.naturalHeight) return;
        frame.classList.add('is-loaded');

        if (!fixedRatio) {
          const r = img.naturalWidth / img.naturalHeight;
          frame.classList.remove('is-landscape', 'is-portrait', 'is-square');
          if (r > 1.12) frame.classList.add('is-landscape');
          else if (r < 0.88) frame.classList.add('is-portrait');
          else frame.classList.add('is-square');
        }
      }

      img.addEventListener('load', handleLoaded);
      if (img.complete && img.naturalWidth > 0) handleLoaded();
    });

    /* ----------------------------------------------------------------------
       4. COPIE E-MAIL (Clipboard API sécurisée)
       ---------------------------------------------------------------------- */
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyEmailTag = document.getElementById('copyEmailTag');

    if (copyEmailBtn && copyEmailTag) {
      copyEmailBtn.addEventListener('click', async () => {
        const email = copyEmailBtn.getAttribute('data-email') || CONFIG.emailFallback;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            throw new Error('Clipboard API unavailable');
          }
        } catch (_) {
          const tmp = document.createElement('input');
          tmp.setAttribute('readonly', '');
          tmp.style.position = 'fixed';
          tmp.style.opacity = '0';
          tmp.value = email;
          document.body.appendChild(tmp);
          tmp.select();
          document.execCommand('copy');
          document.body.removeChild(tmp);
        }

        const copiedText = window.PortfolioI18n ? window.PortfolioI18n.t('st4.copied') : 'COPIÉ ✓';
        const copyText = window.PortfolioI18n ? window.PortfolioI18n.t('st4.copy') : 'COPIER';
        copyEmailTag.textContent = copiedText;
        setTimeout(() => {
          copyEmailTag.textContent = copyText;
        }, 1800);
      });
    }

    goToStation(0, true);
  });
})();
