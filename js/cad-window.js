/* ==========================================================================
   js/cad-window.js — Fenêtre Manifeste CAO façon Fusion 360 × sbwebdesign.ch
   - Courbe en arche au scroll : zoom vectoriel 100 % -> 195 % -> retour 100 %
     en fin de scroll (zéro pixellisation, font-size vectoriel réel)
   - Retour libre vers ST.03 en scrollant vers le haut depuis le début (0 %)
   - Animations synchronisées : étapes 01/04→04/04, curseur orange & inspecteur
   ========================================================================== */
(function () {
  /* ========================================================================
     PARAMÈTRES FACILES À MODIFIER — FENÊTRE MANIFESTE CAO (ST.04)
     ======================================================================== */
  const CONFIG = {
    peakExtraScale: 0.72,       // Zoom max grand écran (172 %, zéro rognage)
    peakExtraScaleLaptop: 0.52, // Zoom max écran 720p (152 %, reste au-dessus du HUD)
    peakExtraScaleMobile: 0.30, // Zoom max téléphone (130 %, reste dans le cadre)
    baseFontDesktop: 24,        // Taille de base sur ordinateur (px)
    baseFontMobile: 14.5,       // Taille de base sur mobile (px)
    wheelStep: 0.16,            // Pas par cran de molette
    swipeStep: 0.34             // Pas par swipe sur téléphone
  };

  document.addEventListener('DOMContentLoaded', () => {
    const viewport = document.getElementById('cadViewport');
    const content = document.getElementById('cadContent');
    const manifestoText = document.getElementById('cadManifestoText');
    const zoomReadout = document.getElementById('cadZoomReadout');
    const coordsReadout = document.getElementById('cadCoords');
    const resetBtn = document.getElementById('cadResetBtn');
    const noteText = document.getElementById('cadNoteText');
    const stepCounter = document.getElementById('cadStepCounter');
    const quoteBadge = document.getElementById('cadQuoteBadge');
    const metricScale = document.getElementById('cadMetricScale');
    const metricWeight = document.getElementById('cadMetricWeight');
    const metricTrack = document.getElementById('cadMetricTrack');
    const liveCursor = document.getElementById('cadLiveCursor');
    const cursorComment = document.getElementById('cadCursorComment');

    if (!viewport || !content || !manifestoText) return;

    function getMetrics() {
      const mobile = window.innerWidth <= 768;
      const in3dMonitor = document.body.classList.contains('warehouse-css3d-active');
      const inPortrait3d = document.body.classList.contains('wh-portrait-3d');
      const shortScreen = window.innerHeight <= 760;
      if (inPortrait3d) {
        return { peak: 0.24, base: 16.5 };
      }
      if (in3dMonitor) {
        return { peak: 0.34, base: 20.5 };
      }
      if (mobile) {
        return { peak: 0.18, base: 15.0 };
      }
      return {
        peak: shortScreen ? CONFIG.peakExtraScaleLaptop : CONFIG.peakExtraScale,
        base: CONFIG.baseFontDesktop
      };
    }

    let PEAK_EXTRA_SCALE = getMetrics().peak;
    let BASE_FONT_PX = getMetrics().base;

    window.addEventListener('resize', () => {
      const m = getMetrics();
      PEAK_EXTRA_SCALE = m.peak;
      BASE_FONT_PX = m.base;
      manifestoText.style.fontSize = `${(BASE_FONT_PX * scale).toFixed(2)}px`;
    });

    let progress = 0; // 0.0 -> 1.0
    let targetProgress = 0;
    let scale = 1.0;
    let panX = 0;
    let panY = 0;
    let targetPanX = 0;
    let targetPanY = 0;

    let isPanning = false;
    let startX = 0;
    let startY = 0;
    let originPanX = 0;
    let originPanY = 0;
    let rafId = null;

    const STEPS = [
      {
        key: 'realisation',
        step: '01/04',
        noteKey: 'cad.noteReal',
        commentKey: 'cad.cReal',
        weight: 640,
        track: '-0.015em',
        cursorPos: 'translate3d(0px, 0px, 0)'
      },
      {
        key: 'utilite',
        step: '02/04',
        noteKey: 'cad.noteUtil',
        commentKey: 'cad.cUtil',
        weight: 700,
        track: '-0.024em',
        cursorPos: 'translate3d(-180px, 118px, 0)'
      },
      {
        key: 'design',
        step: '03/04',
        noteKey: 'cad.noteDesign',
        commentKey: 'cad.cDesign',
        weight: 760,
        track: '-0.030em',
        cursorPos: 'translate3d(-310px, 4px, 0)'
      },
      {
        key: 'choix',
        step: '04/04',
        noteKey: 'cad.noteChoix',
        commentKey: 'cad.cChoix',
        weight: 800,
        track: '-0.022em',
        cursorPos: 'translate3d(-30px, 128px, 0)'
      }
    ];

    let activeStepKey = 'realisation';

    function clamp(v, min, max) {
      return Math.min(max, Math.max(min, v));
    }

    function applyStep(key) {
      const cfg = STEPS.find((s) => s.key === key) || STEPS[0];
      activeStepKey = cfg.key;

      document.querySelectorAll('.cad-node').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-highlight') === cfg.key);
      });

      document.querySelectorAll('.m-seg').forEach((seg) => {
        seg.classList.toggle('is-highlighted', seg.getAttribute('data-seg') === cfg.key);
      });

      if (stepCounter) stepCounter.textContent = cfg.step;
      if (metricWeight) metricWeight.textContent = String(cfg.weight);
      if (metricTrack) metricTrack.textContent = cfg.track;

      manifestoText.style.fontVariationSettings = `'wght' ${cfg.weight}`;
      manifestoText.style.letterSpacing = cfg.track;

      if (liveCursor) {
        liveCursor.style.transform = cfg.cursorPos;
      }

      if (window.PortfolioI18n) {
        if (noteText) noteText.textContent = window.PortfolioI18n.t(cfg.noteKey);
        if (cursorComment) cursorComment.textContent = window.PortfolioI18n.t(cfg.commentKey);
      }
    }

    function syncStepFromProgress(p) {
      let nextKey = 'realisation';
      if (p >= 0.78) nextKey = 'choix';
      else if (p >= 0.5) nextKey = 'design';
      else if (p >= 0.24) nextKey = 'utilite';

      if (nextKey !== activeStepKey) {
        applyStep(nextKey);
      }
    }

    function updateReadouts() {
      const pct = Math.round(scale * 100);
      const px = Math.round(BASE_FONT_PX * scale);

      if (zoomReadout) zoomReadout.textContent = `${pct}%`;
      if (metricScale) metricScale.textContent = `${pct}%`;
      if (quoteBadge) quoteBadge.textContent = `Archivo · ${px} px · ${pct}%`;

      if (coordsReadout) {
        const xStr = panX.toFixed(1).padStart(6, ' ');
        const yStr = (-panY).toFixed(1).padStart(6, ' ');
        coordsReadout.textContent = `X:${xStr} · Y:${yStr}`;
      }
    }

    let lastAnimTs = 0;

    function animate(ts) {
      const dt = lastAnimTs ? Math.min((ts - lastAnimTs) / 1000, 0.08) : 0.016;
      lastAnimTs = ts;
      const alpha = 1 - Math.exp(-16.5 * dt);
      progress += (targetProgress - progress) * alpha;
      panX += (targetPanX - panX) * alpha;
      panY += (targetPanY - panY) * alpha;

      const m = getMetrics();
      PEAK_EXTRA_SCALE = m.peak;
      BASE_FONT_PX = m.base;

      // Arche sinusoïdale : 100% au début -> pic adapté à l'écran -> retour propre à 100%
      scale = 1.0 + Math.sin(progress * Math.PI) * PEAK_EXTRA_SCALE;

      // Zoom vectoriel pur (font-size réel) : zéro pixellisation
      manifestoText.style.fontSize = `${(BASE_FONT_PX * scale).toFixed(2)}px`;
      content.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0)`;

      syncStepFromProgress(progress);
      updateReadouts();

      const done =
        Math.abs(targetProgress - progress) < 0.0015 &&
        Math.abs(targetPanX - panX) < 0.2 &&
        Math.abs(targetPanY - panY) < 0.2;

      if (!done) {
        rafId = requestAnimationFrame(animate);
      } else {
        progress = targetProgress;
        scale = 1.0 + Math.sin(progress * Math.PI) * PEAK_EXTRA_SCALE;
        panX = targetPanX;
        panY = targetPanY;
        manifestoText.style.fontSize = `${(BASE_FONT_PX * scale).toFixed(2)}px`;
        content.style.transform = `translate3d(${panX}px, ${panY}px, 0)`;
        syncStepFromProgress(progress);
        updateReadouts();
        rafId = null;
        lastAnimTs = 0;
      }
    }

    function kickAnim() {
      if (!rafId) rafId = requestAnimationFrame(animate);
    }

    function resetView() {
      targetProgress = 0;
      targetPanX = 0;
      targetPanY = 0;
      applyStep('realisation');
      kickAnim();
    }

    /* Scrollytelling sticky synchronisé sur le défilement continu (PC #stage & mobile window)
       => Zoom 100 % -> pic -> retour 100 % au fil du scroll, zéro blocage possible */
    const stageEl = document.getElementById('stage');
    const st4El = document.getElementById('station-4');

    let lastExtProgress = -1;

    function setProgress(p) {
      const nextP = clamp(p, 0, 1);
      if (lastExtProgress >= 0 && Math.abs(nextP - lastExtProgress) < 0.0015) return;
      lastExtProgress = nextP;
      if (Math.abs(nextP - targetProgress) > 0.0015) {
        targetProgress = nextP;
        if (targetProgress <= 0.04 || targetProgress >= 0.96) {
          targetPanX = 0;
          targetPanY = 0;
        }
        kickAnim();
      }
    }

    function syncFromScroll() {
      if (!st4El) return;
      if (window.WarehouseNav && window.WarehouseNav.isSpatialActive()) return;
      const mobile = window.innerWidth <= 768;
      if (mobile && st4El.offsetHeight <= window.innerHeight * 1.15) return;
      let rawP = 0;
      if (mobile) {
        const track = Math.max(1, st4El.offsetHeight - window.innerHeight);
        const scrolled = -st4El.getBoundingClientRect().top;
        rawP = clamp(scrolled / track, 0, 1);
      } else if (stageEl) {
        const track = Math.max(1, st4El.offsetHeight - stageEl.clientHeight);
        const scrolled = stageEl.scrollTop - st4El.offsetTop;
        rawP = clamp(scrolled / track, 0, 1);
      }
      setProgress(clamp(rawP / (mobile ? 0.92 : 0.82), 0, 1));
    }

    if (stageEl) {
      stageEl.addEventListener('scroll', syncFromScroll, { passive: true });
    }
    window.addEventListener('scroll', syncFromScroll, { passive: true });
    window.addEventListener('resize', syncFromScroll);

    window.CadManifestoController = {
      syncFromScroll,
      setProgress
    };

    /* Pan au glisser (souris/trackpad — sur téléphone le swipe vertical pilote l'arche) */
    viewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.pointerType === 'touch') return;
      isPanning = true;
      startX = e.clientX;
      startY = e.clientY;
      originPanX = targetPanX;
      originPanY = targetPanY;
      viewport.setPointerCapture(e.pointerId);
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!isPanning) return;
      targetPanX = clamp(originPanX + (e.clientX - startX), -280, 280);
      targetPanY = clamp(originPanY + (e.clientY - startY), -180, 180);
      kickAnim();
    });

    function endPan(e) {
      if (!isPanning) return;
      isPanning = false;
      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch (_) {}
    }

    viewport.addEventListener('pointerup', endPan);
    viewport.addEventListener('pointercancel', endPan);
    viewport.addEventListener('dblclick', resetView);

    if (resetBtn) {
      resetBtn.addEventListener('click', resetView);
    }

    /* Clic direct dans l'arborescence Fusion 360 */
    const stepProgressMap = {
      realisation: 0.0,
      utilite: 0.34,
      design: 0.62,
      choix: 1.0
    };

    document.querySelectorAll('.cad-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-highlight');
        if (stepProgressMap[key] !== undefined) {
          targetProgress = stepProgressMap[key];
          if (targetProgress === 0 || targetProgress === 1) {
            targetPanX = 0;
            targetPanY = 0;
          }
          kickAnim();
        }
        applyStep(key);
      });
    });

    document.addEventListener('portfolio:langchange', () => {
      applyStep(activeStepKey);
    });

    manifestoText.style.fontSize = `${BASE_FONT_PX}px`;
    applyStep('realisation');
    updateReadouts();
  });
})();
