/* ==========================================================================
   js/parcours.js — Ikigai interactif & bilingue FR/EN pour parcours.html
   ========================================================================== */
(function () {
  const DICT = {
    fr: {
      pageTitle: 'Détails de ma formation | Victor Valroff Chhun',
      metaDesc: "Détails de la formation BUT Génie Civil - Construction Durable (S1 à S6), poursuite en école d'ingénieurs et démarche Ikigai de Victor Valroff Chhun.",
      back: 'portfolio',
      backBtn: 'RETOUR AU PORTFOLIO',
      title: 'Détails de <span class="accent-text">ma formation.</span>',
      lead: 'Progression semestrielle en BUT Génie Civil - Construction Durable (IUT de Nancy-Brabois), poursuite en école d’ingénieurs et démarche Ikigai.',
      s1Code: 'S1 · ACTUEL',
      s1Title: 'Socle GCCD',
      s1Text: 'Plans AutoDesk, matériaux, mécanique des structures, topographie et méthodes d’ingénierie.',
      s2Code: 'S2 · MAI–JUIN',
      s2Title: 'Stage 4 semaines',
      s2Text: 'Immersion professionnelle de 4 semaines en entreprise pour relier théorie académique et réalité opérationnelle.',
      s3Code: 'S3 → S6',
      s3Title: 'Approfondissement BUT',
      s3Text: 'Dimensionnement d’ouvrages, BIM, conduite de projet, économie de la construction et stages longs.',
      s4Code: 'APRÈS LE BUT',
      s4Title: 'École d’Ingénieurs',
      s4Text: 'Poursuite en cycle ingénieur après le BUT (INSA, ESTP, ENTPE), avec ouverture vers la finance de projet et l’international.',
      ikiTitle: 'Démarche <span class="accent-text">Ikigai.</span>',
      ikiHint: 'Cliquer ou survoler un cercle',
      vLove: "CE QUE J'AIME",
      vLoveSub: 'CONCEPTION · PLANS',
      vTalents: 'TALENTS',
      vTalentsSub: 'PCSI · CAO',
      vMissionSub: 'DURABLE',
      vProfSub: 'INGÉNIEUR',
      vCoreSub: 'GÉNIE CIVIL',
      r1Text: 'Conception, plans techniques, structuration et design fonctionnel.',
      r2Title: 'Talents',
      r2Text: 'Bases PCSI, AutoDesk, méthode analytique et gestion de collectif.',
      r3Text: 'Bâtir et financer durablement des ouvrages utiles et fiables.',
      r4Title: 'Profession',
      r4Text: 'Ingénieur en génie civil, ouvert à la finance de projet et à l’international.'
    },
    en: {
      pageTitle: 'Education Details | Victor Valroff Chhun',
      metaDesc: 'Semester breakdown of the BUT Civil Engineering & Sustainable Construction (S1 to S6), engineering school goal, and Ikigai approach.',
      back: 'portfolio',
      backBtn: 'BACK TO PORTFOLIO',
      title: 'Education <span class="accent-text">Details.</span>',
      lead: 'Semester progression in BUT Civil Engineering & Sustainable Construction (IUT Nancy-Brabois), engineering school goal, and Ikigai framework.',
      s1Code: 'S1 · CURRENT',
      s1Title: 'GCCD Foundations',
      s1Text: 'AutoDesk drafting, construction materials, structural mechanics, topography, and engineering fundamentals.',
      s2Code: 'S2 · MAY–JUNE',
      s2Title: '4-Week Internship',
      s2Text: '4-week company internship connecting academic theory with real-world project operations.',
      s3Code: 'S3 → S6',
      s3Title: 'BUT Specialization',
      s3Text: 'Structural sizing, BIM, project management, construction economics, and extended internships.',
      s4Code: 'AFTER THE BUT',
      s4Title: 'Engineering School',
      s4Text: 'Continuing into a Master of Engineering degree after the BUT (INSA, ESTP, ENTPE), with an outlook toward project finance and international work.',
      ikiTitle: 'Ikigai <span class="accent-text">Approach.</span>',
      ikiHint: 'Click or hover a circle',
      vLove: 'WHAT I LOVE',
      vLoveSub: 'DESIGN · CAD',
      vTalents: 'SKILLS',
      vTalentsSub: 'MATH · CAD',
      vMissionSub: 'SUSTAINABLE',
      vProfSub: 'ENGINEER',
      vCoreSub: 'CIVIL ENG.',
      r1Text: 'Design, technical drawings, structuring, and functional engineering.',
      r2Title: 'Skills',
      r2Text: 'CPGE PCSI foundations, AutoDesk, analytical rigor, and team leadership.',
      r3Text: 'Building and financing useful, reliable, and sustainable structures.',
      r4Title: 'Career',
      r4Text: 'Civil engineer, open to project finance and international opportunities.'
    }
  };

  document.documentElement.setAttribute('data-theme', 'light');
  try { localStorage.removeItem('portfolio_theme'); } catch (_) {}

  document.addEventListener('DOMContentLoaded', () => {
    const circles = document.querySelectorAll('.venn-circle[data-pole]');
    const rows = document.querySelectorAll('.iki-clean-row[data-pole]');

    function setActive(pole) {
      circles.forEach((c) => c.classList.toggle('active', c.getAttribute('data-pole') === pole));
      rows.forEach((r) => r.classList.toggle('active', r.getAttribute('data-pole') === pole));
    }

    [...circles, ...rows].forEach((el) => {
      const pole = el.getAttribute('data-pole');
      el.addEventListener('mouseenter', () => setActive(pole));
      el.addEventListener('click', () => setActive(pole));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setActive(pole);
        }
      });
    });

    function detectLang() {
      try {
        const saved = localStorage.getItem('vvc_lang');
        if (saved === 'fr' || saved === 'en') return saved;
      } catch (_) {}
      return (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    }

    function applyLang(lang, persist) {
      const cur = lang === 'fr' ? 'fr' : 'en';
      document.documentElement.lang = cur;
      if (persist) {
        try { localStorage.setItem('vvc_lang', cur); } catch (_) {}
      }
      const pack = DICT[cur];
      document.title = pack.pageTitle;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && pack.metaDesc) metaDesc.setAttribute('content', pack.metaDesc);

      document.querySelectorAll('[data-p-i18n]').forEach((el) => {
        const key = el.getAttribute('data-p-i18n');
        if (key && pack[key] !== undefined) {
          if (el.namespaceURI === 'http://www.w3.org/2000/svg') {
            el.textContent = pack[key];
          } else {
            el.innerHTML = pack[key];
          }
        }
      });

      document.querySelectorAll('.lang-btn').forEach((btn) => {
        const match = btn.getAttribute('data-lang') === cur;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-pressed', String(match));
      });
    }

    applyLang(detectLang(), false);
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.getAttribute('data-lang'), true));
    });

    // Mode intégré (?embed=1 / iframe du studio 3D) : croix × minimaliste en haut à droite pour quitter d'un tap (mobile & desktop)
    const isEmbedded = window.parent && window.parent !== window;
    if (isEmbedded) {
      document.body.classList.add('is-embedded-subpage');
      const headerBack = document.querySelector('.floating-hud .hud-contact-btn[data-back-portfolio]');
      if (headerBack) {
        headerBack.removeAttribute('data-p-i18n');
        headerBack.className = 'hud-close-x';
        headerBack.textContent = '×';
        headerBack.setAttribute('aria-label', detectLang() === 'en' ? 'Close' : 'Fermer');
      }
    }

    // Retour instantané sans rechargement (overlay postMessage si intégré, sinon bfcache via history.back)
    document.querySelectorAll('[data-back-portfolio]').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        try {
          if (isEmbedded) {
            e.preventDefault();
            window.parent.postMessage('vvc:close-subpage', window.location.origin);
            return;
          }
          sessionStorage.setItem('vvc_entered', '1');
          if (document.referrer && window.history.length > 1) {
            const ref = new URL(document.referrer);
            const fromIndex = ref.origin === window.location.origin && (ref.pathname === '/' || /\/index\.html?$/i.test(ref.pathname));
            if (fromIndex) {
              e.preventDefault();
              window.history.back();
            }
          }
        } catch (_) {}
      });
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && window.parent && window.parent !== window) {
        window.parent.postMessage('vvc:close-subpage', window.location.origin);
      }
    });
  });
})();
