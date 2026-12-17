/* ==========================================================================
   js/legal.js — Bilingue automatique FR / EN pour toutes les pages annexes
   (mentions-legales.html, politique-confidentialite.html, cgu.html, 404.html)
   100 % compatible CSP script-src 'self'
   ========================================================================== */
(function () {
  const PAGES = {
    mentions: {
      fr: {
        pageTitle: 'Mentions légales | Victor Valroff Chhun',
        metaDesc: 'Mentions légales du portfolio personnel de Victor Valroff Chhun (BUT Génie Civil - Construction Durable, Nancy).',
        back: 'portfolio',
        kicker: 'DOC // MENTIONS LÉGALES &amp; RGPD',
        dim: 'LCEN · FR',
        title: 'Mentions <span class="accent-text">légales.</span>',
        lead: 'Conformément aux dispositions de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN) et du Règlement Général sur la Protection des Données (RGPD).',
        s1Tag: 'ÉDITEUR DU SITE',
        s1Title: 'Édition &amp; publication',
        s1Text: 'Le présent site (<strong>victor-chhun.pages.dev</strong>) est un portfolio personnel et étudiant à but <strong>strictement non commercial</strong>, édité à titre particulier par <strong>Victor Valroff Chhun</strong> (étudiant en BUT Génie Civil - Construction Durable, Nancy, France).',
        s1Contact: 'Contact :',
        s1Note: 'Conformément à l’article 6 III-2 de la LCEN applicable aux éditeurs non professionnels, les coordonnées personnelles complètes de l’éditeur sont conservées par l’hébergeur.',
        s2Tag: 'HÉBERGEMENT',
        s2Title: 'Infrastructure &amp; hébergeur',
        s2Text: 'Ce site statique est hébergé via le service <strong>Cloudflare Pages</strong> par la société :',
        s2Country: 'États-Unis',
        s3Tag: 'PROPRIÉTÉ INTELLECTUELLE',
        s3Title: 'Contenus, photos &amp; code',
        s3Text: 'L’ensemble des textes, photographies personnelles (voyages, breaking), créations interactives, mise en page et code source présents sur ce portfolio sont la propriété exclusive de <strong>Victor Valroff Chhun</strong>, sauf mention contraire (notamment le logo et l’identité visuelle de l’<strong>Association Tsunami</strong>).',
        s3Note: 'Toute reproduction, représentation ou réutilisation sans autorisation écrite préalable est interdite.',
        s4Tag: 'DONNÉES PERSONNELLES &amp; COOKIES',
        s4Title: 'Vie privée &amp; zéro traceur',
        s4Text: 'Ce portfolio est un <strong>site 100 % statique</strong> : il ne comporte aucune base de données, aucun formulaire serveur, aucun cookie publicitaire ni outil d’analyse comportementale tiers.',
        s4Note: 'Seule une préférence technique strictement locale (<code>localStorage</code> : langue <code>FR/EN</code>) est enregistrée dans votre navigateur (dispensée de bandeau de consentement selon les recommandations de la CNIL). Les polices d’écriture sont chargées via Google Fonts.',
        updated: 'DERNIÈRE MISE À JOUR · 2026',
        backBtn: 'RETOUR AU PORTFOLIO'
      },
      en: {
        pageTitle: 'Legal Notice | Victor Valroff Chhun',
        metaDesc: 'Legal notice for the personal portfolio of Victor Valroff Chhun (Civil Engineering student, Nancy, France).',
        back: 'portfolio',
        kicker: 'DOC // LEGAL NOTICE &amp; GDPR',
        dim: 'LCEN · FR',
        title: 'Legal <span class="accent-text">Notice.</span>',
        lead: 'In accordance with French Law No. 2004-575 of June 21, 2004 on Confidence in the Digital Economy (LCEN) and the EU General Data Protection Regulation (GDPR).',
        s1Tag: 'PUBLISHER',
        s1Title: 'Site publisher',
        s1Text: 'This website (<strong>victor-chhun.pages.dev</strong>) is a personal, <strong>strictly non-commercial</strong> student portfolio published individually by <strong>Victor Valroff Chhun</strong> (BUT Civil Engineering &amp; Sustainable Construction student, Nancy, France).',
        s1Contact: 'Contact:',
        s1Note: 'Pursuant to Article 6 III-2 of the French LCEN applicable to non-professional individuals, full personal address details are held privately by the hosting provider.',
        s2Tag: 'HOSTING',
        s2Title: 'Hosting provider',
        s2Text: 'This static website is hosted on <strong>Cloudflare Pages</strong> by:',
        s2Country: 'United States',
        s3Tag: 'INTELLECTUAL PROPERTY',
        s3Title: 'Content, photography &amp; code',
        s3Text: 'All text, personal photographs (travel, breaking), interactive components, layout, and source code on this portfolio are the exclusive property of <strong>Victor Valroff Chhun</strong>, unless stated otherwise (including the <strong>Tsunami Association</strong> logo and visual identity).',
        s3Note: 'Any reproduction, representation, or reuse without prior written permission is prohibited.',
        s4Tag: 'PRIVACY &amp; COOKIES',
        s4Title: 'Privacy &amp; zero tracking',
        s4Text: 'This portfolio is a <strong>100% static website</strong>: it uses no database, no server-side forms, no advertising cookies, and no third-party behavioral analytics.',
        s4Note: 'Only one strictly local technical preference (<code>localStorage</code>: <code>FR/EN</code> language) is stored in your browser (exempt from cookie consent banners under CNIL/ePrivacy guidelines). Web fonts are served via Google Fonts.',
        updated: 'LAST UPDATED · 2026',
        backBtn: 'BACK TO PORTFOLIO'
      }
    },

    privacy: {
      fr: {
        pageTitle: 'Politique de confidentialité | Victor Valroff Chhun',
        metaDesc: 'Politique de confidentialité et gestion des données personnelles (RGPD) du portfolio de Victor Valroff Chhun.',
        back: 'portfolio',
        kicker: 'DOC // CONFIDENTIALITÉ',
        dim: 'RGPD · UE',
        title: 'Politique de <span class="accent-text">confidentialité.</span>',
        lead: 'Ce portfolio personnel respecte le Règlement Général sur la Protection des Données (RGPD). Aucune donnée personnelle n’est collectée, vendue ou cédée à des tiers.',
        s1Tag: 'COLLECTE DES DONNÉES',
        s1Title: 'Aucun formulaire ni traceur',
        s1Text: 'Le site <strong>victor-chhun.pages.dev</strong> est un site statique sans compte utilisateur, sans formulaire de collecte et sans outil de suivi publicitaire ou analytique tiers.',
        s2Tag: 'STOCKAGE LOCAL',
        s2Title: 'Préférence de langue uniquement',
        s2Text: 'Seule votre préférence de langue (<code>FR/EN</code>) peut être mémorisée dans le <code>localStorage</code> de votre navigateur. Aucune donnée n’est envoyée à un serveur.',
        s3Tag: 'CONTACT DIRECT &amp; DROITS',
        s3Title: 'Exercer vos droits',
        s3Text: 'Si vous me contactez directement par e-mail, vos coordonnées ne servent qu’à vous répondre dans le cadre d’un échange professionnel ou d’une recherche de stage.',
        s3Contact: 'Contact :',
        updated: 'DERNIÈRE MISE À JOUR · 2026',
        backBtn: 'RETOUR AU PORTFOLIO'
      },
      en: {
        pageTitle: 'Privacy Policy | Victor Valroff Chhun',
        metaDesc: 'Privacy policy and personal data management (GDPR) for Victor Valroff Chhun’s portfolio.',
        back: 'portfolio',
        kicker: 'DOC // PRIVACY POLICY',
        dim: 'GDPR · EU',
        title: 'Privacy <span class="accent-text">Policy.</span>',
        lead: 'This personal portfolio complies with the EU General Data Protection Regulation (GDPR). No personal data is collected, sold, or shared with third parties.',
        s1Tag: 'DATA COLLECTION',
        s1Title: 'No forms or trackers',
        s1Text: 'The website <strong>victor-chhun.pages.dev</strong> is a static site with no user accounts, no data collection forms, and no advertising or third-party analytics trackers.',
        s2Tag: 'LOCAL STORAGE',
        s2Title: 'Language preference only',
        s2Text: 'Only your language preference (<code>FR/EN</code>) may be saved in your browser’s <code>localStorage</code>. None of this data is ever transmitted to a server.',
        s3Tag: 'DIRECT CONTACT &amp; RIGHTS',
        s3Title: 'Exercising your rights',
        s3Text: 'If you contact me directly by email, your contact details are used solely to reply to you regarding professional inquiries or internship opportunities.',
        s3Contact: 'Contact:',
        updated: 'LAST UPDATED · 2026',
        backBtn: 'BACK TO PORTFOLIO'
      }
    },

    cgu: {
      fr: {
        pageTitle: "Conditions Générales d'Utilisation (CGU) | Victor Valroff Chhun",
        metaDesc: "Conditions Générales d'Utilisation (CGU) du portfolio personnel de Victor Valroff Chhun.",
        back: 'portfolio',
        kicker: 'DOC // CGU',
        dim: 'ACCÈS &amp; USAGE',
        title: 'Conditions Générales <span class="accent-text">d’Utilisation.</span>',
        lead: 'Les présentes conditions encadrent la consultation et l’utilisation du portfolio personnel de Victor Valroff Chhun (victor-chhun.pages.dev).',
        s1Tag: 'OBJET DU SITE',
        s1Title: 'Présentation personnelle et académique',
        s1Text: 'Ce site a pour unique vocation de présenter le parcours académique, les projets en génie civil, les engagements associatifs et le CV de <strong>Victor Valroff Chhun</strong>. L’accès est libre, gratuit et sans inscription.',
        s2Tag: 'PROPRIÉTÉ INTELLECTUELLE',
        s2Title: 'Respect des contenus',
        s2Text: 'Les textes, photographies personnelles, animations interactives et éléments graphiques présents sur ce site sont protégés par le droit d’auteur. Toute reproduction ou réutilisation sans autorisation écrite préalable est interdite.',
        s3Tag: 'LIENS EXTERNES &amp; RESPONSABILITÉ',
        s3Title: 'Disponibilité et liens sortants',
        s3Text: 'Le site peut contenir des liens vers des plateformes externes (LinkedIn, etc.) dont l’éditeur ne contrôle pas le contenu. Pour toute question, contactez <a href="mailto:victorvalroff@hotmail.com">victorvalroff@hotmail.com</a>.',
        updated: 'DERNIÈRE MISE À JOUR · 2026',
        backBtn: 'RETOUR AU PORTFOLIO'
      },
      en: {
        pageTitle: 'Terms of Use | Victor Valroff Chhun',
        metaDesc: 'Terms of Use for the personal portfolio of Victor Valroff Chhun.',
        back: 'portfolio',
        kicker: 'DOC // TERMS OF USE',
        dim: 'ACCESS &amp; USE',
        title: 'Terms <span class="accent-text">of Use.</span>',
        lead: 'These terms govern access to and browsing of Victor Valroff Chhun’s personal portfolio (victor-chhun.pages.dev).',
        s1Tag: 'SITE PURPOSE',
        s1Title: 'Personal &amp; academic presentation',
        s1Text: 'This website solely presents the academic background, civil engineering projects, associative initiatives, and resume of <strong>Victor Valroff Chhun</strong>. Access is free and requires no registration.',
        s2Tag: 'INTELLECTUAL PROPERTY',
        s2Title: 'Content protection',
        s2Text: 'All text, personal photographs, interactive visuals, and graphic assets on this site are protected by copyright. Any reproduction or reuse without prior written permission is prohibited.',
        s3Tag: 'EXTERNAL LINKS &amp; LIABILITY',
        s3Title: 'Availability &amp; outbound links',
        s3Text: 'This site may contain links to external platforms (LinkedIn, etc.) whose content is outside the publisher’s control. For any inquiry, contact <a href="mailto:victorvalroff@hotmail.com">victorvalroff@hotmail.com</a>.',
        updated: 'LAST UPDATED · 2026',
        backBtn: 'BACK TO PORTFOLIO'
      }
    },

    '404': {
      fr: {
        pageTitle: '404 | Page introuvable | Victor Valroff Chhun',
        metaDesc: 'Page introuvable (404) | Portfolio de Victor Valroff Chhun.',
        back: 'portfolio',
        kicker: 'ERR // 404',
        dim: 'PAGE INTROUVABLE',
        title: 'Page <span class="accent-text">introuvable.</span>',
        lead: 'La page que vous recherchez n’existe pas ou a été déplacée. Vous pouvez revenir à l’accueil du portfolio ou consulter les mentions légales.',
        homeBtn: 'Retour à l’accueil ↗',
        legalBtn: 'Mentions légales'
      },
      en: {
        pageTitle: '404 | Page Not Found | Victor Valroff Chhun',
        metaDesc: 'Page not found (404) | Victor Valroff Chhun Portfolio.',
        back: 'portfolio',
        kicker: 'ERR // 404',
        dim: 'PAGE NOT FOUND',
        title: 'Page <span class="accent-text">not found.</span>',
        lead: 'The page you are looking for does not exist or has been moved. You can return to the portfolio homepage or view the legal notice.',
        homeBtn: 'Back to homepage ↗',
        legalBtn: 'Legal Notice'
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    try { localStorage.removeItem('portfolio_theme'); } catch (_) {}

    const pageKey = (document.body && document.body.getAttribute('data-legal-page')) || 'mentions';
    const pageDict = PAGES[pageKey] || PAGES.mentions;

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
      const pack = pageDict[cur];
      if (!pack) return;

      document.title = pack.pageTitle;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && pack.metaDesc) metaDesc.setAttribute('content', pack.metaDesc);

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

    // Retour instantané sans rechargement (bfcache via history.back si issu du portfolio)
    document.querySelectorAll('[data-back-portfolio]').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        try {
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
  });
})();
