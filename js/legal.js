/* ==========================================================================
   js/legal.js — Thème automatique (clair/sombre) & bilingue FR/EN
   pour la page Mentions légales (100 % compatible CSP script-src 'self')
   ========================================================================== */
(function () {
  const LEGAL_DICT = {
    fr: {
      pageTitle: 'Mentions légales — Victor Valroff Chhun',
      back: '← RETOUR PORTFOLIO',
      kicker: 'DOC // MENTIONS LÉGALES &amp; RGPD',
      title: 'Mentions <span class="accent-text">légales.</span>',
      lead:
        'Conformément aux dispositions de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN) et du Règlement Général sur la Protection des Données (RGPD).',
      s1Tag: 'ÉDITEUR DU SITE',
      s1Title: 'Édition &amp; publication',
      s1Text:
        'Le présent site (<strong>victor-chhun.pages.dev</strong>) est un portfolio personnel et étudiant à but <strong>strictement non commercial</strong>, édité à titre particulier par <strong>Victor Valroff Chhun</strong> (étudiant en BUT Génie Civil – Construction Durable, Nancy, France).',
      s1Contact: 'Contact :',
      s1Note:
        'Conformément à l’article 6 III-2 de la LCEN applicable aux éditeurs non professionnels, les coordonnées personnelles complètes de l’éditeur sont conservées par l’hébergeur.',
      s2Tag: 'HÉBERGEMENT',
      s2Title: 'Infrastructure &amp; hébergeur',
      s2Text: 'Ce site statique est hébergé via le service <strong>Cloudflare Pages</strong> par la société :',
      s2Country: 'États-Unis',
      s3Tag: 'PROPRIÉTÉ INTELLECTUELLE',
      s3Title: 'Contenus, photos &amp; code',
      s3Text:
        'L’ensemble des textes, photographies personnelles (voyages, breaking), créations 3D interactives, mise en page et code source présents sur ce portfolio sont la propriété exclusive de <strong>Victor Valroff Chhun</strong>, sauf mention contraire (notamment le logo et l’identité visuelle de l’<strong>Association Tsunami</strong>).',
      s3Note: 'Toute reproduction, représentation ou réutilisation sans autorisation écrite préalable est interdite.',
      s4Tag: 'DONNÉES PERSONNELLES &amp; COOKIES',
      s4Title: 'Vie privée &amp; zéro traceur',
      s4Text:
        'Ce portfolio est un <strong>site 100 % statique</strong> : il ne comporte aucune base de données, aucun formulaire serveur, aucun cookie publicitaire ni outil d’analyse comportementale tiers.',
      s4Note:
        'Seules deux préférences techniques strictement locales (<code>localStorage</code> : langue <code>FR/EN</code> et thème <code>clair/sombre</code>) sont enregistrées dans votre navigateur (dispensées de bandeau de consentement selon les recommandations de la CNIL). Les polices d’écriture sont chargées via Google Fonts.',
      updated: 'DERNIÈRE MISE À JOUR · 2026',
      backBtn: '← RETOUR AU PORTFOLIO'
    },
    en: {
      pageTitle: 'Legal Notice — Victor Valroff Chhun',
      back: '← BACK TO PORTFOLIO',
      kicker: 'DOC // LEGAL NOTICE &amp; GDPR',
      title: 'Legal <span class="accent-text">Notice.</span>',
      lead:
        'In accordance with French Law No. 2004-575 of June 21, 2004 on Confidence in the Digital Economy (LCEN) and the EU General Data Protection Regulation (GDPR).',
      s1Tag: 'PUBLISHER',
      s1Title: 'Site publisher',
      s1Text:
        'This website (<strong>victor-chhun.pages.dev</strong>) is a personal, <strong>strictly non-commercial</strong> student portfolio published individually by <strong>Victor Valroff Chhun</strong> (BUT Civil Engineering &amp; Sustainable Construction student, Nancy, France).',
      s1Contact: 'Contact:',
      s1Note:
        'Pursuant to Article 6 III-2 of the French LCEN applicable to non-professional individuals, full personal address details are held privately by the hosting provider.',
      s2Tag: 'HOSTING',
      s2Title: 'Hosting provider',
      s2Text: 'This static website is hosted on <strong>Cloudflare Pages</strong> by:',
      s2Country: 'United States',
      s3Tag: 'INTELLECTUAL PROPERTY',
      s3Title: 'Content, photography &amp; code',
      s3Text:
        'All text, personal photographs (travel, breaking), interactive 3D models, design layout, and source code on this portfolio are the exclusive property of <strong>Victor Valroff Chhun</strong>, unless stated otherwise (including the <strong>Tsunami Association</strong> logo and visual identity).',
      s3Note: 'Any reproduction or reuse without prior written permission is prohibited.',
      s4Tag: 'PRIVACY &amp; COOKIES',
      s4Title: 'Privacy &amp; zero tracking',
      s4Text:
        'This portfolio is a <strong>100% static website</strong>: it uses no database, no server-side forms, no advertising cookies, and no third-party behavioral analytics.',
      s4Note:
        'Only two strictly local technical preferences (<code>localStorage</code>: <code>FR/EN</code> language and <code>light/dark</code> theme) are stored in your browser (exempt from cookie consent banners under CNIL/ePrivacy guidelines). Web fonts are served via Google Fonts.',
      updated: 'LAST UPDATED · 2026',
      backBtn: '← BACK TO PORTFOLIO'
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('themeToggle');
    const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#111214' : '#EFECE6');
      if (themeToggleBtn) {
        themeToggleBtn.textContent = isDark ? '☀' : '☾';
        themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      }
    }

    function readSavedTheme() {
      try { return localStorage.getItem('portfolio_theme'); } catch (_) { return null; }
    }

    applyTheme(readSavedTheme() || (darkMedia.matches ? 'dark' : 'light'));

    if (typeof darkMedia.addEventListener === 'function') {
      darkMedia.addEventListener('change', (e) => {
        if (!readSavedTheme()) applyTheme(e.matches ? 'dark' : 'light');
      });
    }

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        const sys = darkMedia.matches ? 'dark' : 'light';
        try {
          if (next === sys) localStorage.removeItem('portfolio_theme');
          else localStorage.setItem('portfolio_theme', next);
        } catch (_) {}
      });
    }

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
      const pack = LEGAL_DICT[cur];
      document.title = pack.pageTitle;
      document.querySelectorAll('[data-legal-i18n]').forEach((el) => {
        const key = el.getAttribute('data-legal-i18n');
        if (key && pack[key] !== undefined) el.innerHTML = pack[key];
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
  });
})();
