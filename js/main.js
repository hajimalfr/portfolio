/* ==========================================================================
   js/main.js — Preloader vertical, Animation lettre-par-lettre sbwebdesign.ch,
   Navigation par stations 100dvh, Boutons magnétiques, Rognage photo & CV
   ========================================================================== */
(function () {
  /* ========================================================================
     PARAMÈTRES FACILES À MODIFIER — NAVIGATION, PRELOADER & INTERACTIONS
     ======================================================================== */
  const CONFIG = {
    preloaderDurationMs: 860, // Durée du chargement initial (ms)
    desktopWheelFactor: 0.56, // Vitesse posée du défilé continu sur PC
    desktopWheelLerp: 0.11,   // Douceur de l'inertie sur PC
    emailFallback: 'victorvalroff@hotmail.com'
  };

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------------------------------------------------
       00. THÈME UNIQUE CLAIR (BLANC CASSÉ GALERIE #F7F5F0)
       ---------------------------------------------------------------------- */
    document.documentElement.setAttribute('data-theme', 'light');
    try { localStorage.removeItem('portfolio_theme'); } catch (_) {}

    /* ----------------------------------------------------------------------
       0. PRELOADER SIGNATURE AU FEUTRE ("Valroff Chhun") -> GLISSEMENT EN-TÊTE
       1) Tracé continu au feutre : "V" -> "alroff" -> "Chhun"
       2) Paraphe orange vif #FF4D1C en dessous
       3) Glissement FLIP fluide vers la signature en haut à gauche
          pendant que le Hero apparaît en douceur au centre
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
      const EASE_PEN = 'cubic-bezier(0.36, 0.04, 0.24, 1)';
      const EASE_FLIP = 'cubic-bezier(0.65, 0, 0.35, 1)';

      document.body.classList.add('is-preloading');

      const strokes = [
        { el: preSigV, duration: 220, delay: 100, ease: 'cubic-bezier(0.32, 0, 0.22, 1)' },
        { el: preSigAlroff, duration: 760, delay: 320, ease: EASE_PEN },
        { el: preSigChhun, duration: 760, delay: 1120, ease: EASE_PEN },
        { el: preAccent, duration: 260, delay: 1920, ease: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      ];

      strokes.forEach((s) => {
        const len = s.el.getTotalLength();
        s.len = len;
        s.el.style.strokeDasharray = `${len}`;
        s.el.style.strokeDashoffset = `${len}`;
      });

      function computeSigFlip() {
        const rect = headerSig.getBoundingClientRect();
        preStage.style.left = `${rect.left}px`;
        preStage.style.top = `${rect.top}px`;
        preStage.style.width = `${rect.width}px`;
        preStage.style.height = `${rect.height}px`;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const startW = Math.min(vw * (vw <= 640 ? 0.86 : 0.50), 580);
        const startScale = Math.max(1.5, startW / Math.max(rect.width, 1));
        const dx = vw / 2 - (rect.left + rect.width / 2);
        const dy = vh / 2 - (rect.top + rect.height / 2);
        return `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${startScale.toFixed(4)})`;
      }

      let startTransform = computeSigFlip();
      preStage.style.transform = startTransform;

      function cleanupListeners() {
        window.removeEventListener('pointerdown', skipPreloader);
        window.removeEventListener('keydown', skipPreloader);
        window.removeEventListener('wheel', skipPreloader);
      }

      function skipPreloader() {
        if (skipped) return;
        skipped = true;
        cleanupListeners();
        document.body.classList.remove('is-preloading');
        if (headerSig) headerSig.style.opacity = '';
        preloader.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => {
          preloader.classList.add('done');
        };
      }

      window.addEventListener('pointerdown', skipPreloader, { once: true });
      window.addEventListener('keydown', skipPreloader, { once: true });
      window.addEventListener('wheel', skipPreloader, { once: true, passive: true });

      // Lancer la chorégraphie des 4 traits au feutre
      let lastAnim = null;
      strokes.forEach((s) => {
        lastAnim = s.el.animate(
          [{ strokeDashoffset: s.len }, { strokeDashoffset: 0 }],
          { duration: s.duration, delay: s.delay, easing: s.ease, fill: 'forwards' }
        );
      });

      // Une fois le paraphe orange tracé : courte pause puis glissement FLIP vers l'en-tête
      lastAnim.onfinish = () => {
        if (skipped) return;
        setTimeout(() => {
          if (skipped) return;
          startTransform = computeSigFlip();

          preloader.animate(
            [{ backgroundColor: '#F7F5F0' }, { backgroundColor: 'rgba(247, 245, 240, 0)' }],
            { duration: 480, delay: 80, easing: 'ease', fill: 'forwards' }
          );

          setTimeout(() => {
            if (!skipped) document.body.classList.remove('is-preloading');
            if (headerSig) headerSig.style.opacity = '0';
          }, 120);

          const glide = preStage.animate(
            [
              { transform: startTransform },
              { transform: 'translate3d(0, 0, 0) scale(1)' }
            ],
            { duration: 640, easing: EASE_FLIP, fill: 'forwards' }
          );

          glide.onfinish = () => {
            if (skipped) return;
            cleanupListeners();
            if (headerSig) headerSig.style.opacity = '';
            requestAnimationFrame(() => {
              preloader.classList.add('done');
            });
          };
        }, 160);
      };
    } else if (preloader) {
      preloader.classList.add('done');
    }

    /* ----------------------------------------------------------------------
       1. PHYSIQUE MAGNÉTIQUE SUR LES BOUTONS CLÉS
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
       2. NAVIGATION FLUIDE PAR SECTIONS & SCROLL CONTINU
       ---------------------------------------------------------------------- */
    const stations = Array.from(document.querySelectorAll('.station'));
    let currentIndex = 0;

    const stageEl = document.getElementById('stage');
    const isDesktopPointer = () => window.matchMedia('(pointer: fine)').matches && window.innerWidth > 640;

    let smoothTargetY = 0;
    let smoothRaf = null;

    function stopSmoothWheel() {
      if (smoothRaf) {
        cancelAnimationFrame(smoothRaf);
        smoothRaf = null;
      }
      if (stageEl) smoothTargetY = stageEl.scrollTop;
    }

    function runSmoothWheel() {
      if (!stageEl) return;
      const diff = smoothTargetY - stageEl.scrollTop;
      if (Math.abs(diff) < 0.6) {
        stageEl.scrollTop = smoothTargetY;
        smoothRaf = null;
        return;
      }
      stageEl.scrollTop += diff * CONFIG.desktopWheelLerp;
      smoothRaf = requestAnimationFrame(runSmoothWheel);
    }

    function updateAltimeterUi(idx) {
      currentIndex = idx;
      stations.forEach((st, i) => {
        st.classList.toggle('active', i === currentIndex);
      });
    }

    function goToStation(nextIndex, immediate = false) {
      const clamped = Math.max(0, Math.min(stations.length - 1, nextIndex));
      stopSmoothWheel();
      updateAltimeterUi(clamped);

      if (stageEl && stations[clamped]) {
        const destTop = stations[clamped].offsetTop;
        if (immediate) {
          stageEl.scrollTop = destTop;
          smoothTargetY = destTop;
        } else {
          stageEl.scrollTo({ top: destTop, behavior: 'smooth' });
          smoothTargetY = destTop;
        }
      }
    }

    // Transition continue façon Apple sur PC uniquement (sur mobile, js/mobile-awwwards.js pilote le motion design)
    function updateAppleTransitions() {
      if (!stageEl || reducedMotion || window.innerWidth <= 640) return;
      const vh = stageEl.clientHeight || window.innerHeight;
      const stageRect = stageEl.getBoundingClientRect();
      const isPhone = window.innerWidth <= 640;

      stations.forEach((st) => {
        // Ne pas transformer les pistes sticky (ST.02 carrousel 3D & ST.04 manifeste)
        if (st.id === 'station-2' || st.id === 'station-4') return;
        const inner = st.querySelector('.station-inner');
        if (!inner) return;

        const rect = st.getBoundingClientRect();
        const centerOffset = (rect.top - stageRect.top + rect.height / 2 - vh / 2) / vh;
        const dist = Math.min(1, Math.abs(centerOffset));

        // Transition très légère et lumineuse (opacité 0.84 -> 1.0, scale 0.975 -> 1.0)
        const ease = 1 - Math.pow(dist, 1.5);
        const opacity = 0.84 + ease * 0.16;
        const scale = 0.975 + ease * 0.025;
        const shiftY = centerOffset * 14;

        inner.style.opacity = opacity.toFixed(3);
        inner.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      });
    }

    if (stageEl) {
      const mobileProgFill = document.getElementById('mobileProgressFill');
      let appleRaf = null;
      const scheduleApple = () => {
        if (!appleRaf) {
          appleRaf = requestAnimationFrame(() => {
            updateAppleTransitions();
            if (mobileProgFill) {
              const maxScroll = Math.max(1, stageEl.scrollHeight - stageEl.clientHeight);
              const pct = Math.min(100, Math.max(0, (stageEl.scrollTop / maxScroll) * 100));
              mobileProgFill.style.width = `${pct.toFixed(2)}%`;
            }
            appleRaf = null;
          });
        }
      };
      stageEl.addEventListener('scroll', scheduleApple, { passive: true });
      window.addEventListener('resize', scheduleApple);
      updateAppleTransitions();
    }

    // Synchronisation continue de la station active pendant le défilé (PC & téléphone)
    if (stageEl && typeof IntersectionObserver !== 'undefined') {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = parseInt(entry.target.getAttribute('data-index'), 10);
              if (!Number.isNaN(idx)) updateAltimeterUi(idx, true);
            }
          });
        },
        { root: stageEl, threshold: 0.35 }
      );
      stations.forEach((st) => obs.observe(st));
    }

    document.querySelectorAll('[data-goto]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-goto'), 10);
        if (!Number.isNaN(idx)) goToStation(idx);
      });
    });

    // Appui sur la molette (clic milieu) => remonte directement tout en haut (ST.00)
    window.addEventListener('mousedown', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        goToStation(0);
      }
    });

    // Interaction 4 cercles Ikigai <-> cartes (ST.05)
    function setIkigaiPole(pole) {
      document.querySelectorAll('.venn-circle, .ikigai-venn-cards .iki-mini-cell, .m-iki-tab').forEach((el) => {
        el.classList.toggle('active', el.getAttribute('data-pole') === pole);
      });
    }

    document.querySelectorAll('.venn-circle, .ikigai-venn-cards .iki-mini-cell').forEach((el) => {
      const pole = el.getAttribute('data-pole');
      if (!pole) return;
      el.addEventListener('click', () => setIkigaiPole(pole));
      el.addEventListener('pointerenter', () => setIkigaiPole(pole));
    });

    const cvModal = document.getElementById('cvModal');

    // Défilement vertical continu ralenti et doux sur PC (façon Lenis)
    window.addEventListener(
      'wheel',
      (e) => {
        if (!stageEl || (cvModal && cvModal.classList.contains('open'))) return;
        if (!isDesktopPointer() || reducedMotion) return;

        e.preventDefault();
        if (!smoothRaf) smoothTargetY = stageEl.scrollTop;
        const maxScroll = Math.max(0, stageEl.scrollHeight - stageEl.clientHeight);
        smoothTargetY = Math.max(0, Math.min(maxScroll, smoothTargetY + e.deltaY * CONFIG.desktopWheelFactor));
        if (!smoothRaf) smoothRaf = requestAnimationFrame(runSmoothWheel);
      },
      { passive: false }
    );

    window.addEventListener('keydown', (e) => {
      if (cvModal && cvModal.classList.contains('open')) {
        if (e.key === 'Escape') closeCvModal();
        return;
      }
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
       4. ROGNAGE INTELLIGENT DES PHOTOS
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.smart-photo').forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;

      const focal = frame.getAttribute('data-focal');
      if (focal) img.style.objectPosition = focal;

      const fixedRatio = frame.getAttribute('data-fixed-ratio');
      const card = frame.closest('.photo-card');
      const ratioLabel = card ? card.querySelector('[data-ratio-label]') : null;

      function handleLoaded() {
        if (!img.naturalWidth || !img.naturalHeight) return;
        frame.classList.add('is-loaded');

        if (!fixedRatio) {
          const r = img.naturalWidth / img.naturalHeight;
          frame.classList.remove('is-landscape', 'is-portrait', 'is-square');
          if (r > 1.12) {
            frame.classList.add('is-landscape');
            if (ratioLabel) ratioLabel.textContent = `16:10 · ${img.naturalWidth}×${img.naturalHeight}`;
          } else if (r < 0.88) {
            frame.classList.add('is-portrait');
            if (ratioLabel) ratioLabel.textContent = `3:4 · ${img.naturalWidth}×${img.naturalHeight}`;
          } else {
            frame.classList.add('is-square');
            if (ratioLabel) ratioLabel.textContent = `1:1 · ${img.naturalWidth}×${img.naturalHeight}`;
          }
        }
      }

      img.addEventListener('load', handleLoaded);
      if (img.complete && img.naturalWidth > 0) handleLoaded();
    });

    /* Sélecteur multi-photos (ST.02 Voyages & ST.03 Breaking) */
    document.querySelectorAll('.photo-sw-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-swap-target');
        const nextSrc = btn.getAttribute('data-swap-src');
        const img = targetId ? document.getElementById(targetId) : null;
        if (!img || !nextSrc) return;

        const group = btn.closest('.photo-switcher');
        if (group) {
          group.querySelectorAll('.photo-sw-btn').forEach((b) => b.classList.toggle('active', b === btn));
        }

        img.style.opacity = '0.25';
        img.src = nextSrc;
        img.onload = () => {
          img.style.opacity = '';
        };
      });
    });

    /* ----------------------------------------------------------------------
       5. MODALE CV & COPIE E-MAIL
       ---------------------------------------------------------------------- */
    function openCvModal() {
      if (!cvModal) return;
      cvModal.classList.add('open');
      cvModal.setAttribute('aria-hidden', 'false');
    }

    function closeCvModal() {
      if (!cvModal) return;
      cvModal.classList.remove('open');
      cvModal.setAttribute('aria-hidden', 'true');
    }

    ['openCvHeader', 'openCvFooter'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', openCvModal);
    });

    const closeCvBtn = document.getElementById('closeCvBtn');
    const printCvBtn = document.getElementById('printCvBtn');
    if (closeCvBtn) closeCvBtn.addEventListener('click', closeCvModal);
    if (printCvBtn) {
      printCvBtn.addEventListener('click', () => {
        window.open('VALROFF_Victor_CV.pdf', '_blank', 'noopener,noreferrer');
      });
    }

    if (cvModal) {
      cvModal.addEventListener('click', (e) => {
        if (e.target === cvModal) closeCvModal();
      });
    }

    const copyEmailBtn = document.getElementById('copyEmailBtn');
    const copyEmailTag = document.getElementById('copyEmailTag');

    if (copyEmailBtn && copyEmailTag) {
      copyEmailBtn.addEventListener('click', async () => {
        const email = copyEmailBtn.getAttribute('data-email') || 'victorvalroff@hotmail.com';
        try {
          await navigator.clipboard.writeText(email);
        } catch (_) {
          const tmp = document.createElement('input');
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

    /* ----------------------------------------------------------------------
       6. INTERACTIVITÉ TACTILE & FOCUS AU SCROLL SUR TÉLÉPHONE (100 % PASSIVE)
       ---------------------------------------------------------------------- */
    const isTouchUi = window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 640;
    if (isTouchUi && !reducedMotion) {
      const mobileBlocks = Array.from(document.querySelectorAll('.cote-block, .hover-card, .dim-frame'));

      if (stageEl && typeof IntersectionObserver !== 'undefined') {
        const blockObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              entry.target.classList.toggle('is-inview', entry.isIntersecting);
            });
          },
          { root: stageEl, rootMargin: '-18% 0px -18% 0px', threshold: 0.25 }
        );
        mobileBlocks.forEach((el) => blockObs.observe(el));
      }

      mobileBlocks.forEach((el) => {
        let touchTimer = null;
        el.addEventListener(
          'touchstart',
          () => {
            el.classList.add('is-touched');
            clearTimeout(touchTimer);
            touchTimer = setTimeout(() => el.classList.remove('is-touched'), 420);
          },
          { passive: true }
        );
      });
    }

    goToStation(0, true);
  });
})();
