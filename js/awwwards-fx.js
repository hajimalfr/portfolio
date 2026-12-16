/* ==========================================================================
   js/awwwards-fx.js — Révélation sobre des stations au scroll (PC & mobile)
   Sans effet de brouillage/décodage de caractères.
   ========================================================================== */
(function () {
  const MOBILE_BREAKPOINT = 640;

  document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stageEl = document.getElementById('stage');
    const stations = Array.from(document.querySelectorAll('.station'));

    if (reducedMotion || !stageEl || typeof IntersectionObserver === 'undefined') {
      stations.forEach((st) => st.classList.add('aw-visible'));
      return;
    }

    const isMobileScroll = () => window.innerWidth <= MOBILE_BREAKPOINT;
    let revObs = null;

    function setupRevealObserver() {
      if (revObs) revObs.disconnect();
      revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('aw-visible');
            }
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
  });
})();
