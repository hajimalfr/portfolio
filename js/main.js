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
       0. PRELOADER SIGNATURE UNIFIÉE (Caveat 600 + soulignement bleu) -> FLIP HEADER
       Même police, même graisse et même soulignement du début à la fin : zéro saut.
       ---------------------------------------------------------------------- */
    const preloader = document.getElementById('preloader');
    const preStage = document.getElementById('preSigStage');
    const preText = document.getElementById('preSigText');
    const preLine = document.getElementById('preSigLine');
    const headerSig = document.getElementById('headerSigSvg');

    if (preloader && !reducedMotion && preStage && preText && preLine && headerSig) {
      let skipped = false;
      const runningAnims = [];
      const EASE_PEN = 'cubic-bezier(0.32, 0.04, 0.22, 1)';
      const EASE_FLIP = 'cubic-bezier(0.65, 0, 0.35, 1)';

      document.body.classList.add('is-preloading');
      headerSig.style.opacity = '0';

      function computeSigEndTransform() {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        // Centre le stage exactement au milieu du viewport à scale(1)
        preStage.style.left = '50%';
        preStage.style.top = '50%';
        preStage.style.transform = 'translate3d(-50%, -50%, 0) scale(1)';

        const bigRect = preStage.getBoundingClientRect();
        const headRect = headerSig.getBoundingClientRect();
        const endScale = Math.max(0.15, headRect.width / Math.max(bigRect.width, 1));
        const dx = (headRect.left + headRect.width / 2) - (vw / 2);
        const dy = (headRect.top + headRect.height / 2) - (vh / 2);
        return `translate3d(calc(-50% + ${dx.toFixed(2)}px), calc(-50% + ${dy.toFixed(2)}px), 0) scale(${endScale.toFixed(4)})`;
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

      const startPreloader = () => {
        if (skipped) return;
        let endTransform = computeSigEndTransform();
        preStage.classList.add('is-ready');

        const writeAnim = preText.animate(
          [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
          { duration: 920, delay: 90, easing: EASE_PEN, fill: 'forwards' }
        );
        const lineAnim = preLine.animate(
          [
            { transform: 'rotate(-1.2deg) scaleX(0)' },
            { transform: 'rotate(-1.2deg) scaleX(1)' }
          ],
          { duration: 300, delay: 920, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
        );
        runningAnims.push(writeAnim, lineAnim);

        lineAnim.onfinish = () => {
          if (skipped) return;
          setTimeout(() => {
            if (skipped) return;
            endTransform = computeSigEndTransform();

            const bgFade = preloader.animate(
              [{ backgroundColor: '#F7F5F0' }, { backgroundColor: 'rgba(247, 245, 240, 0)' }],
              { duration: 460, delay: 70, easing: 'ease', fill: 'forwards' }
            );
            runningAnims.push(bgFade);

            setTimeout(() => {
              if (!skipped) document.body.classList.remove('is-preloading');
            }, 120);

            const glide = preStage.animate(
              [
                { transform: 'translate3d(-50%, -50%, 0) scale(1)' },
                { transform: endTransform }
              ],
              { duration: 600, easing: EASE_FLIP, fill: 'forwards' }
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
          }, 140);
        };
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => requestAnimationFrame(startPreloader));
      } else {
        requestAnimationFrame(startPreloader);
      }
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

    let scrollRaf = null;
    const scheduleScrollUi = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(() => {
          updateDesktopTransitions();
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
