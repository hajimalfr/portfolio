/* ==========================================================================
   js/awwwards-fx.js — Moteur d'animations scroll Awwwards (Vanilla JS, 60fps)
   Périmètre strict : #station-5 (Parcours), #station-cert (Certifications),
   #station-3 (Engagement Tsunami), #station-6 (Contact & CV).
   Ne touche NI au Hero (#station-0), NI au Manifeste (#station-4),
   NI à la section Voyages (#station-2).
   ========================================================================== */
(function () {
  const MOBILE_BREAKPOINT = 640;

  function damp(cur, target, lambda, dt) {
    return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const stageEl = document.getElementById('stage');
    const stations = Array.from(document.querySelectorAll('.station'));
    const isMobileScroll = () => window.innerWidth <= MOBILE_BREAKPOINT;

    // ------------------------------------------------------------------------
    // 0. Révélation sobre .aw-visible (comportement existant conservé)
    // ------------------------------------------------------------------------
    if (reducedMotion || !stageEl || typeof IntersectionObserver === 'undefined') {
      stations.forEach((st) => st.classList.add('aw-visible'));
    } else {
      let revObs = null;
      function setupRevealObserver() {
        if (revObs) revObs.disconnect();
        revObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) entry.target.classList.add('aw-visible');
            });
          },
          { root: isMobileScroll() ? null : stageEl, threshold: 0.12 }
        );
        stations.forEach((st) => revObs.observe(st));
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
    }

    if (reducedMotion) return;

    // ------------------------------------------------------------------------
    // 1. KINETIC SLOT-ROLL (textes qui glissent verticalement au hover, sync i18n)
    // ------------------------------------------------------------------------
    const slotTargets = document.querySelectorAll(
      '#station-5 .st5-subpage-link, #station-cert .cert-row-link .cert-action, #station-cert .workshop-link, #station-6 .contact-row-action, #station-6 #cfSubmit'
    );

    function syncSlotLabels() {
      slotTargets.forEach((el) => {
        const raw = (el.textContent || '').trim();
        if (!raw) return;
        if (!el.querySelector('.aw-slot-wrap')) {
          el.classList.add('aw-slot-trigger');
          el.innerHTML =
            `<span class="aw-slot-wrap">` +
            `<span class="aw-slot-line aw-slot-a">${raw}</span>` +
            `<span class="aw-slot-line aw-slot-b" aria-hidden="true">${raw}</span>` +
            `</span>`;
        }
      });
    }

    syncSlotLabels();
    const langObs = new MutationObserver(() => {
      requestAnimationFrame(() => {
        syncSlotLabels();
        initQuoteWords();
      });
    });
    langObs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    const copyTag = document.getElementById('copyEmailTag');
    if (copyTag) {
      const copyObs = new MutationObserver(() => {
        if (!copyTag.querySelector('.aw-slot-wrap')) syncSlotLabels();
      });
      copyObs.observe(copyTag, { childList: true, characterData: true, subtree: false });
    }

    // ------------------------------------------------------------------------
    // 2. DIRECTIONAL CURTAIN HOVER + MAGNETIC MICRO-ATTRACTION (Desktop)
    // ------------------------------------------------------------------------
    const magnetics = [];
    if (finePointer) {
      document.querySelectorAll('#station-cert .cert-row, #station-6 .contact-row').forEach((row) => {
        row.classList.add('aw-dir-row');
        row.addEventListener('pointerenter', (e) => {
          const r = row.getBoundingClientRect();
          row.dataset.enterDir = e.clientY - r.top < r.height * 0.5 ? 'top' : 'bottom';
          row.classList.add('is-hovered');
        });
        row.addEventListener('pointerleave', (e) => {
          const r = row.getBoundingClientRect();
          row.dataset.leaveDir = e.clientY - r.top < r.height * 0.5 ? 'top' : 'bottom';
          row.classList.remove('is-hovered');
        });
      });

      document.querySelectorAll('#station-3 .st3-org-lockup, #station-6 #cfSubmit').forEach((el) => {
        el.classList.add('aw-magnetic');
        const state = { el, tx: 0, ty: 0, cx: 0, cy: 0 };
        const strength = el.id === 'cfSubmit' ? 7 : 6;
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          state.tx = (((e.clientX - r.left) / r.width) * 2 - 1) * strength;
          state.ty = (((e.clientY - r.top) / r.height) * 2 - 1) * strength;
          ensureLoop();
        });
        el.addEventListener('pointerleave', () => {
          state.tx = 0;
          state.ty = 0;
          ensureLoop();
        });
        magnetics.push(state);
      });
    }

    // ------------------------------------------------------------------------
    // 3. SCROLL-SCRUBBED EDITORIAL READING HIGHLIGHT (#station-3 .st3-quote-clean)
    // ------------------------------------------------------------------------
    const quoteEl = document.querySelector('#station-3 .st3-quote-clean');
    let quoteWords = [];

    function initQuoteWords() {
      if (!quoteEl) return;
      if (quoteEl.querySelector('.aw-word')) {
        quoteWords = Array.from(quoteEl.querySelectorAll('.aw-word'));
        return;
      }
      const text = (quoteEl.textContent || '').trim();
      if (!text) return;
      quoteEl.innerHTML = text
        .split(/(\s+)/)
        .map((tok) => (tok.trim() ? `<span class="aw-word">${tok}</span>` : tok))
        .join('');
      quoteWords = Array.from(quoteEl.querySelectorAll('.aw-word'));
    }
    initQuoteWords();

    // ------------------------------------------------------------------------
    // 4. RÉFÉRENCES SCROLL-DRIVEN (STRICTEMENT #station-5, #station-cert, #station-3, #station-6)
    // ------------------------------------------------------------------------
    const st5 = document.getElementById('station-5');
    const st5Grid = st5 ? st5.querySelector('.traj-grid') : null;
    const st5Steps = st5 ? Array.from(st5.querySelectorAll('.traj-step')) : [];
    const st5Title = st5 ? st5.querySelector('.st-title-compact') : null;

    const stCert = document.getElementById('station-cert');
    const certTitle = stCert ? stCert.querySelector('.st-title-compact') : null;
    const certColLeft = stCert ? stCert.querySelector('.cert-col-list') : null;
    const certColRight = stCert ? stCert.querySelector('.workshop-card') : null;
    const wkFrames = stCert ? Array.from(stCert.querySelectorAll('.workshop-photo')) : [];
    const wkImgs = stCert ? Array.from(stCert.querySelectorAll('.workshop-photo img')) : [];

    const st3 = document.getElementById('station-3');
    const st3Title = st3 ? st3.querySelector('.st-title-compact') : null;
    const st3LeadPhoto = st3 ? st3.querySelector('.st3-lead-photo') : null;
    const st3SmartPhoto = st3 ? st3.querySelector('.st3-lead-photo .smart-photo') : null;
    const st3Img = st3 ? st3.querySelector('.st3-lead-photo .smart-photo img') : null;
    const st3RightCol = st3 ? st3.querySelector('.st3-right-col') : null;

    const st6 = document.getElementById('station-6');
    const st6Title = st6 ? st6.querySelector('.st6-title') : null;
    const st6Ledger = st6 ? st6.querySelector('.contact-ledger') : null;
    const st6Form = st6 ? st6.querySelector('.contact-form') : null;

    // Kinetic velocity skew targets (Locomotive / Obys signature elastic scroll feel)
    const skewTargets = [st5Grid, ...wkFrames, st3SmartPhoto, st6Ledger].filter(Boolean);

    function getScrollPos() {
      return isMobileScroll() ? window.scrollY : (stageEl ? stageEl.scrollTop : window.scrollY);
    }

    function getViewportProgress(el) {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      return clamp01((vh - r.top) / (vh + r.height));
    }

    // Distance from viewport center: -1 (entering from bottom) -> 0 (centered) -> +1 (leaving top)
    function getCenterDelta(el) {
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const elCenter = r.top + r.height * 0.5;
      return clamp((vh * 0.5 - elCenter) / (vh * 0.85), -1, 1);
    }

    let lastScrollPos = getScrollPos();
    let targetSkew = 0;
    let curSkew = 0;

    const anim = {
      st5Prog: 0,
      st5Delta: 0,
      certProg: 0.5,
      certDelta: 0,
      st3Prog: 0,
      st3Delta: 0,
      quoteProg: 0,
      st6Delta: 0
    };

    let rafId = null;
    let lastTime = 0;

    function onScrollInput() {
      const pos = getScrollPos();
      const delta = pos - lastScrollPos;
      lastScrollPos = pos;
      // Instant velocity impulse clamped to refined editorial range (±2.2deg)
      const maxSkew = isMobileScroll() ? 1.3 : 2.2;
      targetSkew = clamp(delta * 0.045, -maxSkew, maxSkew);
      ensureLoop();
    }

    function ensureLoop() {
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      if (document.body.classList.contains('warehouse-css3d-active')) {
        rafId = null;
        return;
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.08) : 0.016;
      lastTime = now;
      const desktopSplit = window.innerWidth > 900;
      let needsMore = false;

      // 4A. Velocity Skew — decays elastically back to 0 when scroll slows/stops
      targetSkew = damp(targetSkew, 0, 12.0, dt);
      curSkew = damp(curSkew, targetSkew, 8.5, dt);
      const skewStr = Math.abs(curSkew) > 0.015 ? curSkew.toFixed(3) : '0';
      for (let i = 0; i < skewTargets.length; i++) {
        skewTargets[i].style.setProperty('--aw-skew', `${skewStr}deg`);
      }
      if (Math.abs(curSkew) > 0.015 || Math.abs(targetSkew) > 0.015) needsMore = true;

      // 4B. #station-5 (Parcours & Formation)
      // - Structural blue hairline draw + staggered elevation cascade + kinetic heading drift
      if (st5) {
        const raw = getViewportProgress(st5);
        const delta = getCenterDelta(st5);
        const lineTarget = clamp01((raw - 0.12) / 0.42);
        anim.st5Prog = damp(anim.st5Prog, lineTarget, 7.5, dt);
        anim.st5Delta = damp(anim.st5Delta, delta, 6.5, dt);

        if (st5Grid) st5Grid.style.setProperty('--aw-line-p', anim.st5Prog.toFixed(4));

        // Staggered architectural cascade: steps rise in wave as section enters, settle flat at center
        const enterAmt = clamp01(-anim.st5Delta);
        st5Steps.forEach((step, idx) => {
          const y = enterAmt * (14 + idx * 16); // 14px, 30px, 46px smooth wave settling to 0
          step.style.setProperty('--aw-step-y', `${y.toFixed(2)}px`);
        });

        if (st5Title) {
          const tx = anim.st5Delta * -14;
          st5Title.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
        }

        if (Math.abs(anim.st5Prog - lineTarget) > 0.002 || Math.abs(anim.st5Delta - delta) > 0.002) {
          needsMore = true;
        }
      }

      // 4C. #station-cert (Certifications & Terrain)
      // - Clip-path architectural curtain open on workshop photos
      // - Counter-parallax inside frames + split-column depth parallax + heading drift
      if (stCert) {
        const raw = getViewportProgress(stCert);
        const delta = getCenterDelta(stCert);
        anim.certProg = damp(anim.certProg, raw, 6.5, dt);
        anim.certDelta = damp(anim.certDelta, delta, 6.5, dt);

        // Clip-path curtain: opens smoothly from inset(9% 3%) -> inset(0% 0%) as section enters view
        const openP = clamp01((anim.certProg - 0.08) / 0.36);
        const clipV = (1 - openP) * 9.0;
        const clipH = (1 - openP) * 3.0;
        wkFrames.forEach((frame, i) => {
          const staggerV = Math.max(0, clipV + (i === 1 ? (1 - openP) * 4.5 : 0));
          frame.style.clipPath = `inset(${staggerV.toFixed(2)}% ${clipH.toFixed(2)}% ${staggerV.toFixed(2)}% ${clipH.toFixed(2)}% round 2px)`;
        });

        if (wkImgs.length >= 2) {
          const offset = (anim.certProg - 0.5) * 26;
          wkImgs[0].style.transform = `scale(1.10) translate3d(0, ${(-offset).toFixed(2)}px, 0)`;
          wkImgs[1].style.transform = `scale(1.10) translate3d(0, ${(offset).toFixed(2)}px, 0)`;
        }

        // Split-column editorial depth parallax on desktop
        if (certColLeft && certColRight) {
          const colShift = desktopSplit ? anim.certDelta * 18 : 0;
          certColLeft.style.transform = `translate3d(0, ${(-colShift * 0.6).toFixed(2)}px, 0)`;
          certColRight.style.transform = `translate3d(0, ${(colShift).toFixed(2)}px, 0)`;
        }

        if (certTitle) {
          certTitle.style.transform = `translate3d(${(anim.certDelta * 14).toFixed(2)}px, 0, 0)`;
        }

        if (Math.abs(anim.certProg - raw) > 0.002 || Math.abs(anim.certDelta - delta) > 0.002) {
          needsMore = true;
        }
      }

      // 4D. #station-3 (Mon Engagement — Association Tsunami)
      // - Architectural clip-path reveal + scale-settle parallax on lead breaking photo
      // - Split-column parallax + word-by-word reading highlight on quote
      if (st3) {
        const raw = getViewportProgress(st3);
        const delta = getCenterDelta(st3);
        anim.st3Prog = damp(anim.st3Prog, raw, 6.0, dt);
        anim.st3Delta = damp(anim.st3Delta, delta, 6.0, dt);

        if (st3SmartPhoto) {
          const openP = clamp01((anim.st3Prog - 0.06) / 0.34);
          const insetV = (1 - openP) * 10.0;
          const insetH = (1 - openP) * 4.0;
          st3SmartPhoto.style.clipPath = `inset(${insetV.toFixed(2)}% ${insetH.toFixed(2)}% ${insetV.toFixed(2)}% ${insetH.toFixed(2)}% round 2px)`;
        }

        if (st3Img) {
          const scale = 1.13 - anim.st3Prog * 0.11;
          const shiftY = (anim.st3Prog - 0.5) * -32;
          st3Img.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
        }

        if (st3LeadPhoto && st3RightCol) {
          const colShift = desktopSplit ? anim.st3Delta * 20 : 0;
          st3LeadPhoto.style.transform = `translate3d(0, ${(-colShift * 0.55).toFixed(2)}px, 0)`;
          st3RightCol.style.transform = `translate3d(0, ${(colShift * 0.85).toFixed(2)}px, 0)`;
        }

        if (st3Title) {
          st3Title.style.transform = `translate3d(${(anim.st3Delta * -14).toFixed(2)}px, 0, 0)`;
        }

        if (quoteWords.length) {
          const qTarget = clamp01((raw - 0.18) / 0.42);
          anim.quoteProg = damp(anim.quoteProg, qTarget, 7.0, dt);
          const litCount = anim.quoteProg * quoteWords.length;
          for (let i = 0; i < quoteWords.length; i++) {
            quoteWords[i].style.opacity = clamp01(0.26 + (litCount - i) * 0.74).toFixed(2);
          }
          if (Math.abs(anim.quoteProg - qTarget) > 0.002) needsMore = true;
        }

        if (Math.abs(anim.st3Prog - raw) > 0.002 || Math.abs(anim.st3Delta - delta) > 0.002) {
          needsMore = true;
        }
      }

      // 4E. #station-6 (Contact & CV)
      // - Split-column parallax (ledger vs editorial form) + kinetic heading drift
      if (st6) {
        const delta = getCenterDelta(st6);
        anim.st6Delta = damp(anim.st6Delta, delta, 6.5, dt);

        if (st6Ledger && st6Form) {
          const colShift = desktopSplit ? anim.st6Delta * 16 : 0;
          st6Ledger.style.transform = `translate3d(0, ${(-colShift * 0.6).toFixed(2)}px, 0) skewY(${skewStr}deg)`;
          st6Form.style.transform = `translate3d(0, ${(colShift * 0.85).toFixed(2)}px, 0)`;
        }

        if (st6Title) {
          st6Title.style.transform = `translate3d(${(anim.st6Delta * 12).toFixed(2)}px, 0, 0)`;
        }

        if (Math.abs(anim.st6Delta - delta) > 0.002) needsMore = true;
      }

      // 4F. Magnetic micro-attraction
      for (let i = 0; i < magnetics.length; i++) {
        const m = magnetics[i];
        m.cx = damp(m.cx, m.tx, 9.5, dt);
        m.cy = damp(m.cy, m.ty, 9.5, dt);
        m.el.style.transform = `translate3d(${m.cx.toFixed(2)}px, ${m.cy.toFixed(2)}px, 0)`;
        if (Math.abs(m.cx - m.tx) > 0.05 || Math.abs(m.cy - m.ty) > 0.05) needsMore = true;
      }

      if (needsMore) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    if (stageEl) stageEl.addEventListener('scroll', onScrollInput, { passive: true });
    window.addEventListener('scroll', onScrollInput, { passive: true });
    window.addEventListener('resize', ensureLoop, { passive: true });

    ensureLoop();
  });
})();
