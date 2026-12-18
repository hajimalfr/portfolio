/* ==========================================================================
   js/legal.js — Bilingue FR / EN et retour bfcache pour les pages annexes
   (mentions-legales.html, politique-confidentialite.html, cgu.html, 404.html)
   100 % compatible CSP script-src 'self'
   ========================================================================== */
(function () {
  const PAGES = {
    mentions: {
      fr: {
        pageTitle: 'Mentions légales | Victor Valroff Chhun',
        metaDesc: 'Mentions légales du portfolio personnel de Victor Valroff Chhun (BUT Génie Civil – Construction Durable, Nancy).',
        back: 'portfolio',
        title: 'Mentions <span class="accent-text">légales.</span>',
        lead: 'Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN) et au Règlement Général sur la Protection des Données (RGPD).',
        s1Title: 'Édition et publication',
        s1Text: 'Le site <strong>victor-chhun.pages.dev</strong> est un portfolio personnel et étudiant à but strictement non commercial, édité à titre particulier par <strong>Victor Valroff Chhun</strong>, étudiant en BUT Génie Civil – Construction Durable à l’IUT de Nancy-Brabois (Université de Lorraine, France).',
        s1Contact: 'Contact :',
        s1Note: 'Conformément à l’article 6 III-2 de la LCEN applicable aux particuliers, les coordonnées personnelles complètes de l’éditeur sont conservées par l’hébergeur.',
        s2Title: 'Hébergement',
        s2Text: 'Ce site statique est hébergé via <strong>Cloudflare Pages</strong> par la société Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, États-Unis.',
        s3Title: 'Propriété intellectuelle',
        s3Text: 'Les textes, photographies personnelles (voyages, ateliers pratiques, breaking), signature calligraphique, mise en page et code source de ce portfolio appartiennent à <strong>Victor Valroff Chhun</strong>, à l’exception des éléments tiers suivants : le logo de l’<strong>Association Tsunami</strong>, la bibliothèque <strong>Three.js</strong> (licence MIT), les modèles 3D et textures PBR <strong>Poly Haven</strong> (licence CC0), ainsi que les reproductions d’œuvres tombées dans le <strong>domaine public</strong> exposées dans le studio 3D (Katsushika Hokusai, <em>La Grande Vague de Kanagawa</em>, v. 1831 ; Piet Mondrian, <em>Composition II en rouge, bleu et jaune</em>, 1930 ; Wassily Kandinsky, <em>Composition VIII</em>, 1923 ; Kazimir Malevich, <em>Composition suprématiste</em>, 1916 ; Hilma af Klint, <em>Le Cygne, n° 17</em>, 1915 ; Vincent van Gogh, <em>La Nuit étoilée</em>, 1889 — sources Wikimedia Commons, droits patrimoniaux expirés).',
        s3Note: 'Toute reproduction ou réutilisation des contenus originaux sans autorisation écrite préalable est interdite.',
        s4Title: 'Données personnelles et formulaire',
        s4Text: 'Ce site ne comporte aucune base de données, aucun cookie publicitaire ni outil d’analyse comportementale tiers. Le formulaire de contact utilise le relais <strong>FormSubmit</strong> afin de transmettre directement votre message par e-mail, uniquement pour vous répondre.',
        s4Note: 'Seuls deux réglages techniques locaux (<code>localStorage</code> pour la langue FR/EN et <code>sessionStorage</code> pour le retour rapide dans le studio 3D) sont stockés dans votre navigateur. Les typographies Archivo et DM Sans sont servies par Google Fonts.',
        updated: 'Mise à jour en décembre 2026',
        backBtn: 'Retour au portfolio'
      },
      en: {
        pageTitle: 'Legal Notice | Victor Valroff Chhun',
        metaDesc: 'Legal notice for the personal portfolio of Victor Valroff Chhun (Civil Engineering student, Nancy, France).',
        back: 'portfolio',
        title: 'Legal <span class="accent-text">Notice.</span>',
        lead: 'In accordance with French Law No. 2004-575 of June 21, 2004 on Confidence in the Digital Economy (LCEN) and the EU General Data Protection Regulation (GDPR).',
        s1Title: 'Publisher',
        s1Text: 'This website (<strong>victor-chhun.pages.dev</strong>) is a personal, strictly non-commercial student portfolio published individually by <strong>Victor Valroff Chhun</strong>, BUT Civil Engineering & Sustainable Construction student at IUT Nancy-Brabois (University of Lorraine, France).',
        s1Contact: 'Contact:',
        s1Note: 'Pursuant to Article 6 III-2 of the French LCEN applicable to non-professional individuals, full personal address details are held privately by the hosting provider.',
        s2Title: 'Hosting',
        s2Text: 'This static website is hosted on <strong>Cloudflare Pages</strong> by Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, United States.',
        s3Title: 'Intellectual property',
        s3Text: 'All original text, personal photography (travel, workshops, breaking), calligraphic signature, layout, and source code on this portfolio belong to <strong>Victor Valroff Chhun</strong>, except the following third-party or public-domain elements: the <strong>Tsunami Association</strong> logo, <strong>Three.js</strong> (MIT license), <strong>Poly Haven</strong> 3D models and PBR textures (CC0 license), and reproductions of <strong>public-domain artworks</strong> displayed in the 3D studio (Katsushika Hokusai, <em>The Great Wave off Kanagawa</em>, c. 1831; Piet Mondrian, <em>Composition II in Red, Blue, and Yellow</em>, 1930; Wassily Kandinsky, <em>Composition VIII</em>, 1923; Kazimir Malevich, <em>Suprematist Composition</em>, 1916; Hilma af Klint, <em>The Swan, No. 17</em>, 1915; Vincent van Gogh, <em>The Starry Night</em>, 1889 — via Wikimedia Commons, copyright expired).',
        s3Note: 'Any reproduction or reuse of original content without prior written permission is prohibited.',
        s4Title: 'Personal data and contact form',
        s4Text: 'This website uses no database, no advertising cookies, and no third-party behavioral analytics. The contact form uses <strong>FormSubmit</strong> solely to forward your message directly by email so I can reply to you.',
        s4Note: 'Only two strictly local technical preferences (<code>localStorage</code> for FR/EN language and <code>sessionStorage</code> for instant return in the 3D studio) are stored in your browser. Archivo and DM Sans fonts are served via Google Fonts.',
        updated: 'Updated December 2026',
        backBtn: 'Back to portfolio'
      }
    },

    privacy: {
      fr: {
        pageTitle: 'Politique de confidentialité | Victor Valroff Chhun',
        metaDesc: 'Politique de confidentialité et gestion des données personnelles (RGPD) du portfolio de Victor Valroff Chhun.',
        back: 'portfolio',
        title: 'Politique de <span class="accent-text">confidentialité.</span>',
        lead: 'Ce portfolio respecte le Règlement Général sur la Protection des Données (RGPD). Aucune donnée n’est suivie à des fins publicitaires, vendue ou cédée à des tiers.',
        s1Title: 'Formulaire de contact',
        s1Text: 'Lorsque vous envoyez un message depuis la section Contact, les informations saisies volontairement (nom, adresse e-mail, message) sont acheminées par le service <strong>FormSubmit</strong> directement vers ma boîte de réception. Elles servent exclusivement à vous répondre et ne sont stockées dans aucune base de données commerciale.',
        s2Title: 'Stockage local et zéro cookie',
        s2Text: 'Aucun cookie de suivi, pixel publicitaire ni outil d’analyse comportementale n’est déployé sur ce site. Seules la langue choisie (<code>localStorage</code>) et la position de navigation dans le studio 3D (<code>sessionStorage</code>) restent en mémoire locale de votre navigateur.',
        s3Title: 'Vos droits',
        s3Text: 'Conformément au RGPD, vous pouvez demander l’accès, la rectification ou la suppression de tout échange transmis par formulaire ou par courriel en écrivant directement à l’adresse ci-dessous.',
        s3Contact: 'Contact :',
        updated: 'Mise à jour en décembre 2026',
        backBtn: 'Retour au portfolio'
      },
      en: {
        pageTitle: 'Privacy Policy | Victor Valroff Chhun',
        metaDesc: 'Privacy policy and personal data management (GDPR) for Victor Valroff Chhun’s portfolio.',
        back: 'portfolio',
        title: 'Privacy <span class="accent-text">Policy.</span>',
        lead: 'This portfolio complies with the EU General Data Protection Regulation (GDPR). No data is tracked for advertising, sold, or shared with third parties.',
        s1Title: 'Contact form',
        s1Text: 'When you submit a message from the Contact section, the details you voluntarily provide (name, email address, message) are relayed via <strong>FormSubmit</strong> directly to my inbox. They are used solely to reply to you and are never stored in any commercial database.',
        s2Title: 'Local storage and zero cookies',
        s2Text: 'No tracking cookies, advertising pixels, or third-party behavioral analytics are used on this site. Only your selected language (<code>localStorage</code>) and 3D studio navigation state (<code>sessionStorage</code>) remain locally in your browser.',
        s3Title: 'Your rights',
        s3Text: 'Under the GDPR, you may request access to, correction of, or deletion of any correspondence sent via the form or email by writing directly to the address below.',
        s3Contact: 'Contact:',
        updated: 'Updated December 2026',
        backBtn: 'Back to portfolio'
      }
    },

    cgu: {
      fr: {
        pageTitle: "Conditions Générales d'Utilisation | Victor Valroff Chhun",
        metaDesc: "Conditions Générales d'Utilisation (CGU) du portfolio personnel de Victor Valroff Chhun.",
        back: 'portfolio',
        title: 'Conditions Générales <span class="accent-text">d’Utilisation.</span>',
        lead: 'Les présentes conditions encadrent la consultation et l’utilisation du portfolio personnel de Victor Valroff Chhun (victor-chhun.pages.dev).',
        s1Title: 'Objet et accès',
        s1Text: 'Ce site présente le parcours universitaire, les certifications, les réalisations en génie civil, l’engagement associatif et le CV de <strong>Victor Valroff Chhun</strong>. La consultation est libre, gratuite et sans création de compte. L’affichage 3D interactif requiert un navigateur récent compatible WebGL, avec bascule automatique en version éditoriale 2D le cas échéant.',
        s2Title: 'Propriété intellectuelle',
        s2Text: 'Les textes, photographies personnelles, signature, interfaces interactives et code source sont protégés par le droit d’auteur. Toute reproduction, extraction ou réutilisation sans autorisation écrite préalable est interdite.',
        s3Title: 'Liens sortants et responsabilité',
        s3Text: 'Ce portfolio inclut des liens vers des plateformes externes (LinkedIn, Credly, Pix) dont le contenu relève de leurs éditeurs respectifs. Pour toute question relative au site, vous pouvez écrire à <a href="mailto:victorvalroff@hotmail.com">victorvalroff@hotmail.com</a>.',
        updated: 'Mise à jour en décembre 2026',
        backBtn: 'Retour au portfolio'
      },
      en: {
        pageTitle: 'Terms of Use | Victor Valroff Chhun',
        metaDesc: 'Terms of Use for the personal portfolio of Victor Valroff Chhun.',
        back: 'portfolio',
        title: 'Terms <span class="accent-text">of Use.</span>',
        lead: 'These terms govern access to and use of Victor Valroff Chhun’s personal portfolio (victor-chhun.pages.dev).',
        s1Title: 'Purpose and access',
        s1Text: 'This website presents the academic background, certifications, civil engineering work, associative initiatives, and resume of <strong>Victor Valroff Chhun</strong>. Access is free and requires no account. The interactive 3D studio requires a modern WebGL-compatible browser and gracefully falls back to a 2D editorial view when unavailable.',
        s2Title: 'Intellectual property',
        s2Text: 'All text, personal photography, signature, interactive interfaces, and source code are protected by copyright. Any reproduction, extraction, or reuse without prior written permission is prohibited.',
        s3Title: 'External links and liability',
        s3Text: 'This portfolio links to external platforms (LinkedIn, Credly, Pix) whose content remains the responsibility of their respective publishers. For any site inquiry, contact <a href="mailto:victorvalroff@hotmail.com">victorvalroff@hotmail.com</a>.',
        updated: 'Updated December 2026',
        backBtn: 'Back to portfolio'
      }
    },

    '404': {
      fr: {
        pageTitle: '404 — Page introuvable | Victor Valroff Chhun',
        metaDesc: 'Page introuvable (404) — Portfolio de Victor Valroff Chhun.',
        back: 'portfolio',
        title: 'Page introuvable.',
        lead: 'L’adresse demandée n’existe pas ou a été déplacée. Vous pouvez revenir directement au studio du portfolio ou consulter les mentions légales.',
        homeBtn: 'Retour au portfolio',
        legalBtn: 'Mentions légales'
      },
      en: {
        pageTitle: '404 — Page Not Found | Victor Valroff Chhun',
        metaDesc: 'Page not found (404) — Victor Valroff Chhun Portfolio.',
        back: 'portfolio',
        title: 'Page not found.',
        lead: 'The page you are looking for does not exist or has been moved. You can return directly to the portfolio studio or view the legal notice.',
        homeBtn: 'Back to portfolio',
        legalBtn: 'Legal notice'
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

    // Mode intégré (?embed=1 / iframe du studio 3D) : croix × minimaliste en haut à droite pour quitter d'un tap (mobile & desktop)
    const isEmbedded = window.parent && window.parent !== window;
    if (isEmbedded) {
      document.body.classList.add('is-embedded-subpage');
      const headerBack = document.querySelector('.floating-hud .hud-contact-btn[data-back-portfolio]');
      if (headerBack) {
        headerBack.removeAttribute('data-legal-i18n');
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
