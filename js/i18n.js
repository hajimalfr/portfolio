/* ==========================================================================
   js/i18n.js - Bilingue automatique FR / EN selon navigator.language
   ========================================================================== */
(function () {
  const DICT = {
    fr: {
      'nav.cv': 'CV COMPLET',
      'nav.prev': 'Précédent',
      'nav.next': 'Suivant',
      'alt.label': 'COTE',
      'st0.nav': 'Ouverture',
      'st1.nav': 'Parcours & Formation',
      'st2.nav': 'Ouverture & Mobilité',
      'st3.nav': 'Mon Engagement',
      'st4.nav': 'Manifeste',
      'st5.nav': 'Parcours & Formation',
      'st5.heading': 'Parcours <span class="accent-text">&amp; Formation.</span>',
      'st6.nav': 'Contact & CV',
      'st6.kicker': 'CONTACT & CURRICULUM VITAE',
      'st6.title': 'Échanger <span class="accent-text">&amp; Consulter mon CV.</span>',
      'st6.rowCv': 'CURRICULUM VITAE',
      'st6.rowMail': 'E-MAIL',
      'st6.actPreview': 'APERÇU ↗',
      'st6.actProfile': 'PROFIL ↗',
      'st6.parcoursLink': 'PARCOURS & IKIGAI ↗',
      'st6.privacy': 'CONFIDENTIALITÉ ↗',
      'st6.terms': 'CGU ↗',
      'footer.copy': '© 2026 Victor Valroff Chhun · Tous droits réservés.',
      'st6.cvTag': 'DOC // CV COMPLET',
      'st6.cvSub1': 'IMPRESSION 1 PAGE A4',
      'st6.cvSub2': 'FORMAT OFFICIEL',
      'st6.mailSub1': 'CLIC POUR COPIER',
      'st6.mailSub2': 'RÉPONSE RAPIDE',
      'st6.liTag': 'RÉSEAU // PRO',
      'st6.liSub1': 'PROFIL PROFESSIONNEL',
      'st6.liSub2': 'EXTERNE',
      'st6.telTag': 'TÉL // MOBILE',
      'st6.telSub1': 'PERMIS B & VÉHICULE',
      'st6.downloadPdf': 'TÉLÉCHARGER LE CV (PDF) ↓',
      'st6.legal': 'MENTIONS LÉGALES ↗',
      'edu.c1Code': '01 · 2025',
      'edu.c1Title': 'Baccalauréat Général Scientifique',
      'edu.c1Text':
        'Lycée Notre-Dame Saint Sigisbert, Nancy. Section Européenne, Mention Assez Bien, First Cambridge B2.',
      'edu.c2Code': '02 · 2025',
      'edu.c2Title': 'CPGE PCSI (Scientifique)',
      'edu.c2Text':
        'Lycée Henri Loritz, Nancy. Socle scientifique en physique, chimie et sciences de l’ingénieur.',
      'edu.c3Code': '03 · EN COURS · 2026–2029',
      'edu.c3Title': 'BUT Génie Civil - Construction Durable',
      'edu.c3Text':
        'IUT de Nancy-Brabois. Mécanique des structures, matériaux, topographie, plans AutoDesk et conduite de projet.',
      'edu.detailsBtn': 'Voir les détails de ma formation ↗',
      'traj.s1Code': '01 · S1 ACTUEL',
      'traj.s2Code': '02 · S2 MAI–JUIN',
      'iki.header': 'IKIGAI · DIAGRAMME 4 CERCLES',
      'iki.hint': 'CLIC / SURVOL SUR UN CERCLE',
      'iki.vLove': "CE QUE J'AIME",
      'iki.vLoveSub': '3D · PLANS',
      'iki.vTalents': 'TALENTS',
      'iki.vTalentsSub': 'PCSI · CAO',
      'iki.vMissionSub': 'DURABLE',
      'iki.vProfSub': 'INGÉNIEUR',
      'iki.vCoreSub': 'GÉNIE CIVIL',

      'st0.kicker': 'OUVERTURE',
      'st0.cursorPill': 'BUT GCCD · NANCY',
      'st0.subline': 'GÉNIE CIVIL · NANCY',
      'st0.ctaCircle': 'PORTFOLIO',
      'st0.lead':
        '19 ans · Étudiant en génie civil (ex-PCSI Loritz) · Recherche un stage de 4 semaines (mai–juin), objectif ingénieur.',
      'st0.ctaExplore': 'Explorer les stations',
      'st0.ctaManifesto': 'Manifeste CAO',
      'st0.idSub': '19 ans · Permis B',
      'st0.kForm': 'FORMATION',
      'st0.vForm': 'BUT GCCD · 1ère année',
      'st0.kInst': 'IUT',
      'st0.kPrev': 'PARCOURS',
      'st0.kGoal': 'OBJECTIF',
      'st0.vGoal': 'Ingénieur Génie Civil',
      'st0.kStage': 'STAGE S2',
      'st0.vStage': '4 sem. · Mai–Juin',
      'st0.avail': 'DISPO STAGE',

      'st1.kicker': 'CONCEPTION & FABRICATION',
      'st1.figTitle': 'FIG.01 // MODÉLISATION 3D · PONT À HAUBANS',
      'st1.title': 'Impression 3D<br><span class="accent-text">&amp; Précision.</span>',
      'st1.p1':
        'Esquisse paramétrique sous <strong>Fusion 360</strong> et pièces utiles imprimées sur <strong>Bambu Lab</strong>. Cotation et tolérances au service d’AutoCAD.',
      'st1.capLeft': "OUVRAGE D'ART · FILAIRE CAO",
      'st1.capRight': 'L:320m · H:110m · HAUBANS',

      'st2.kicker': 'OUVERTURE & MOBILITÉ',
      'st2.title': 'Voyages <span class="accent-text">&amp; Horizon.</span>',
      'st2.p1':
        'Observer d’autres villes et cultures, porté par un <strong>anglais B2 (First Cambridge)</strong> et l’envie d’exercer à l’international.',
      'st2.rulerLabel': 'ÉCH. 1:1 · USA · LUX · CHN · FRA',
      'st2.chip1': 'SECTION EURO',
      'st2.chip2': 'MOBILITÉ INTL.',
      'st2.capLeft': 'CAMBRIDGE FIRST · B2',

      'st3.kicker': 'MON ENGAGEMENT',
      'st3.title': 'Mon <span class="accent-text">Engagement.</span>',
      'st3.orgSub': 'Nancy · Depuis 2024 · Breaking &amp; Flamme JO',
      'st3.figB': 'FIG.04B // COLLECTIF',
      'st3.p1':
        'Président &amp; cofondateur de l’<strong>Association Tsunami</strong> à Nancy (breaking, événements, Relais de la Flamme JO).',
      'st3.quote':
        '« Rien ne se monte seul : que ce soit au sein de l’Association Tsunami, en session de breaking ou en déplacement, c’est l’énergie du collectif et la confiance entre amis qui donnent du relief à ce que j’entreprends. »',
      'st3.chip1': 'PRÉSIDENT · COFONDATEUR',
      'st3.chip2': 'FLAMME OLYMPIQUE',
      'st3.reset3d': 'RESET 360°',
      'st3.dragHint': 'GLISSER 360° · SURVOLER',

      'cad.tabManifesto': 'Manifeste',
      'cad.tabTrajectory': 'S1 → S6',
      'cad.tabIkigai': 'Ikigai',
      'cad.browser': 'ARBORESCENCE',
      'cad.nReal': 'Réalisation',
      'cad.nUtil': 'Utilité concrète',
      'cad.nDesign': 'Design & Forme',
      'cad.nChoix': 'Choix Génie Civil',
      'cad.mScale': 'ÉCHELLE',
      'cad.mWeight': 'GRAISSE',
      'cad.mTrack': 'APPROCHE',
      'cad.cReal': 'Du plan au réel ✓',
      'cad.cUtil': 'Utile au quotidien',
      'cad.cDesign': 'Forme & justesse',
      'cad.cChoix': 'Cap Génie Civil ✓',
      'cad.noteLabel': "NOTE D'ATELIER",
      'cad.noteDefault':
        'Molette vers le bas pour zoomer · Glisser pour déplacer · Double-clic pour recentrer.',
      'cad.noteReal':
        'Passer du plan à la matière : comprendre comment un objet ou une structure tient dans le réel.',
      'cad.noteUtil':
        'Une forme n’a de valeur durable que si elle répond à un besoin précis et fiable au quotidien.',
      'cad.noteDesign':
        'L’esthétique compte : la justesse des proportions et la clarté technique vont de pair.',
      'cad.noteChoix':
        'Entre esthétique pure et exécution concrète, le génie civil réunit conception et réalité de terrain.',
      'cad.quoteKicker': 'MANIFESTE // GÉNIE CIVIL VS ARCHITECTURE',
      'cad.segDesign': 'Le design d’un objet est une chose très importante pour moi,',
      'cad.segReal': 'mais sa réalisation',
      'cad.segUtil': 'et son utilité concrète me paraissent nécessaires à son appréciation.',
      'cad.segChoix': 'C’est pourquoi j’ai préféré le génie civil à l’architecture.',
      'cad.hudTip': 'MOLETTE = ZOOM · GLISSER = PAN · 2×CLIC = RESET',

      'traj.s1Title': 'Socle GCCD',
      'traj.s1Text':
        'Plans AutoDesk, matériaux, mécanique des structures, topographie et identité pro.',
      'traj.s2Title': 'Stage 4 semaines',
      'traj.s2Text':
        'Immersion professionnelle de 4 semaines en entreprise pour relier théorie académique et réalité opérationnelle.',
      'traj.s3Title': 'Approfondissement BUT',
      'traj.s3Text':
        'Dimensionnement d’ouvrages, BIM, conduite de projet, stages longs, puis poursuite en école d’ingénieurs après le BUT (INSA, ESTP, ENTPE).',

      'iki.p1': 'Conception 3D, plans techniques et design fonctionnel.',
      'iki.p2': 'Bases PCSI, AutoDesk, méthode et gestion de collectif.',
      'iki.p3': 'Bâtir durablement des ouvrages utiles et fiables.',
      'iki.p4': '<strong>Ingénieur en génie civil</strong>, ouvert à l’international.',

      'st4.openCv': 'Consulter le CV (A4)',
      'st4.copy': 'COPIER',
      'st4.copied': 'COPIÉ ✓',

      'cv.sub': 'victorvalroff@hotmail.com · Nancy, France · Permis B',
      'cv.print': 'Imprimer PDF',
      'cv.pdf': 'PDF ↓',
      'cv.close': 'Fermer',
      'cv.profileLabel': 'Profil :',
      'cv.profileText':
        'Étudiant en première année de BUT Génie Civil - Construction Durable, je recherche un stage de 4 semaines (mai–juin) en entreprise. Rigoureux, impliqué et doté d’une première expérience concrète en environnement professionnel, je souhaite observer la gestion technique et opérationnelle d’un projet pour consolider mon parcours vers les écoles d’ingénieurs.',
      'cv.expTitle': 'EXPÉRIENCES PROFESSIONNELLES & ASSOCIATIVES',
      'cv.exp1Title': 'Président Associatif - Association Tsunami (Cofondateur)',
      'cv.exp1Meta': 'Nancy | Depuis 2024',
      'cv.exp1L1': 'Gestion financière et organisation d’événements culturels',
      'cv.exp1L2': 'Tâches administratives et coordination d’équipe',
      'cv.exp1L3': 'Participation au Relais de la Flamme des Jeux Olympiques',
      'cv.exp2Title': 'Vendeur en Fromagerie - Les Frères Marchand',
      'cv.exp2Meta': 'Nancy | Juin, Novembre et Décembre 2026 (CDD)',
      'cv.exp2L1': 'Accueil, conseil personnalisé et vente au comptoir de produits laitiers',
      'cv.exp2L2': 'Gestion de la caisse, encaissement et entretien du stand',
      'cv.exp2L3': 'Réassort et respect strict des normes d’hygiène alimentaire',
      'cv.exp3Title': 'Préparateur de Commandes - Auchan Drive',
      'cv.exp3Meta': 'Laxou | Février – Mai 2026',
      'cv.exp3L1': 'Préparation cadencée de commandes via scanneur',
      'cv.exp3L2': 'Réception de la clientèle et chargement des commandes',
      'cv.exp4Title': 'Trieur - Chronopost (Intérim)',
      'cv.exp4Meta': 'Nancy | Janvier 2026',
      'cv.exp4L1': 'Déchargement de camions et utilisation de transpalettes',
      'cv.exp4L2': 'Tri de colis par zone géographique et scannage pour traçabilité',
      'cv.exp4L3': 'Respect des cadences et des procédures d’acheminement express',
      'cv.exp5Title': 'Opérateur de Production - Elis (CDD)',
      'cv.exp5Meta': 'Nancy | Décembre 2025',
      'cv.exp5L1': 'Tri et contrôle de vêtements industriels',
      'cv.exp5L2': 'Respect strict des consignes d’hygiène et de sécurité',
      'cv.exp5L3': 'Travail en équipe dans un environnement cadencé',
      'cv.eduTitle': 'FORMATION',
      'cv.edu1Title': 'BUT Génie Civil – Construction Durable',
      'cv.edu1Meta': 'IUT Nancy-Brabois | Depuis septembre 2026',
      'cv.edu3Title': 'Baccalauréat Général Scientifique',
      'cv.edu3Meta': 'Section Européenne · Mention Assez Bien · Lycée Notre-Dame Saint Sigisbert | 2025',
      'cv.skillsTitle': 'COMPÉTENCES',
      'cv.sk1': 'Maîtrise AutoDesk au niveau avancé',
      'cv.sk2': 'Maîtrise Pack Office au niveau avancé',
      'cv.sk3': 'Respect des consignes et règles de sécurité',
      'cv.sk4': 'Adaptabilité, endurance et fiabilité',
      'cv.sk5': 'Travail en équipe',
      'cv.certTitle': 'CERTIFICATIONS',
      'cv.langTitle': 'LANGUES',
      'cv.lg1': 'Français : langue maternelle',
      'cv.lg2': 'Anglais : niveau avancé attesté (B2)',
      'cv.lg3': 'Espagnol : notions',

      marquee: [
        'VICTOR VALROFF CHHUN',
        'BUT GÉNIE CIVIL & CONSTRUCTION DURABLE',
        'IUT NANCY-BRABOIS',
        'FUSION 360 · BAMBU LAB',
        'ASSOCIATION TSUNAMI'
      ]
    },

    en: {
      'nav.cv': 'FULL RESUME',
      'nav.prev': 'Previous',
      'nav.next': 'Next',
      'alt.label': 'ELEV',
      'st0.nav': 'Opening',
      'st1.nav': 'Path & Education',
      'st2.nav': 'Worldview & Mobility',
      'st3.nav': 'Engagement',
      'st4.nav': 'Manifesto',
      'st5.nav': 'Path & Education',
      'st5.heading': 'Path <span class="accent-text">&amp; Education.</span>',
      'st6.nav': 'Contact & CV',
      'st6.kicker': 'CONTACT & RESUME',
      'st6.title': 'Connect <span class="accent-text">&amp; View my Resume.</span>',
      'st6.rowCv': 'RESUME',
      'st6.rowMail': 'EMAIL',
      'st6.actPreview': 'PREVIEW ↗',
      'st6.actProfile': 'PROFILE ↗',
      'st6.parcoursLink': 'EDUCATION & IKIGAI ↗',
      'st6.privacy': 'PRIVACY ↗',
      'st6.terms': 'TERMS ↗',
      'footer.copy': '© 2026 Victor Valroff Chhun · All rights reserved.',
      'st6.cvTag': 'DOC // FULL RESUME',
      'st6.cvSub1': '1-PAGE A4 PRINT',
      'st6.cvSub2': 'OFFICIAL FORMAT',
      'st6.mailSub1': 'CLICK TO COPY',
      'st6.mailSub2': 'FAST REPLY',
      'st6.liTag': 'NETWORK // PRO',
      'st6.liSub1': 'PROFESSIONAL PROFILE',
      'st6.liSub2': 'EXTERNAL',
      'st6.telTag': 'PHONE // MOBILE',
      'st6.telSub1': 'DRIVER LICENSE & CAR',
      'st6.downloadPdf': 'DOWNLOAD RESUME (PDF) ↓',
      'st6.legal': 'LEGAL NOTICE ↗',
      'edu.c1Code': '01 · 2025',
      'edu.c1Title': 'French Scientific Baccalaureate',
      'edu.c1Text':
        'Lycée Notre-Dame Saint Sigisbert, Nancy. European Section, Honors, Cambridge First B2.',
      'edu.c2Code': '02 · 2025',
      'edu.c2Title': 'CPGE PCSI (Scientific Prep Track)',
      'edu.c2Text':
        'Lycée Henri Loritz, Nancy. Analytical foundation in physics, chemistry, and engineering sciences.',
      'edu.c3Code': '03 · CURRENT · 2026–2029',
      'edu.c3Title': 'BUT Civil Engineering - Sustainable Construction',
      'edu.c3Text':
        'IUT Nancy-Brabois. Structural mechanics, materials, topography, AutoDesk drafting, and project management.',
      'edu.detailsBtn': 'See my education details ↗',
      'traj.s1Code': '01 · S1 CURRENT',
      'traj.s2Code': '02 · S2 MAY–JUNE',
      'iki.header': 'IKIGAI · 4-CIRCLE DIAGRAM',
      'iki.hint': 'CLICK / HOVER A CIRCLE',
      'iki.vLove': 'WHAT I LOVE',
      'iki.vLoveSub': '3D · CAD',
      'iki.vTalents': 'SKILLS',
      'iki.vTalentsSub': 'MATH · CAD',
      'iki.vMissionSub': 'SUSTAINABLE',
      'iki.vProfSub': 'ENGINEER',
      'iki.vCoreSub': 'CIVIL ENG.',

      'st0.kicker': 'OPENING',
      'st0.cursorPill': 'CIVIL ENG. · NANCY',
      'st0.subline': 'CIVIL ENGINEERING · NANCY',
      'st0.ctaCircle': 'PORTFOLIO',
      'st0.lead':
        '19 y/o · Civil engineering student (ex-CPGE PCSI) · Looking for a 4-week internship (May–June), future civil engineer.',
      'st0.ctaExplore': 'Explore stations',
      'st0.ctaManifesto': 'CAD Manifesto',
      'st0.idSub': '19 y/o · Driver License',
      'st0.kForm': 'DEGREE',
      'st0.vForm': 'BUT Civil Eng. · Year 1',
      'st0.kInst': 'SCHOOL',
      'st0.kPrev': 'PATH',
      'st0.kGoal': 'GOAL',
      'st0.vGoal': 'Civil Engineer',
      'st0.kStage': 'INTERNSHIP',
      'st0.vStage': '4 wks · May–June',
      'st0.avail': 'OPEN TO INTERN',

      'st1.kicker': 'DESIGN & FABRICATION',
      'st1.figTitle': 'FIG.01 // 3D MODELING · CABLE-STAYED BRIDGE',
      'st1.title': '3D Printing<br><span class="accent-text">&amp; Precision.</span>',
      'st1.p1':
        'Parametric sketching in <strong>Fusion 360</strong> and functional parts printed on <strong>Bambu Lab</strong>. Tolerances that sharpen AutoCAD.',
      'st1.capLeft': 'CIVIL STRUCTURE · CAD WIREFRAME',
      'st1.capRight': 'L:320m · H:110m · STAY CABLES',

      'st2.kicker': 'WORLDVIEW & MOBILITY',
      'st2.title': 'Travel <span class="accent-text">&amp; Horizon.</span>',
      'st2.p1':
        'Exploring cities and cultures worldwide, backed by <strong>B2 English (Cambridge First)</strong> and an international engineering outlook.',
      'st2.rulerLabel': 'SCALE 1:1 · USA · LUX · CHN · FRA',
      'st2.chip1': 'EURO SECTION',
      'st2.chip2': 'GLOBAL MOBILITY',
      'st2.capLeft': 'CAMBRIDGE FIRST · B2',

      'st3.kicker': 'MY ENGAGEMENT',
      'st3.title': 'My <span class="accent-text">Engagement.</span>',
      'st3.orgSub': 'Nancy · Since 2024 · Breaking &amp; Olympic Torch',
      'st3.figB': 'FIG.04B // COLLECTIVE',
      'st3.p1':
        'President &amp; co-founder of the <strong>Tsunami Association</strong> in Nancy (breaking, events, Olympic Torch Relay).',
      'st3.quote':
        '“Nothing is built alone: whether within the Tsunami Association, in a breaking session, or on the road, it is the energy of the collective and trust among friends that give depth to everything I undertake.”',
      'st3.chip1': 'PRESIDENT · CO-FOUNDER',
      'st3.chip2': 'OLYMPIC TORCH RELAY',
      'st3.reset3d': 'RESET 360°',
      'st3.dragHint': 'DRAG 360° · HOVER',

      'cad.tabManifesto': 'Manifesto',
      'cad.tabTrajectory': 'S1 → S6',
      'cad.tabIkigai': 'Ikigai',
      'cad.browser': 'BROWSER TREE',
      'cad.nReal': 'Execution',
      'cad.nUtil': 'Practical Utility',
      'cad.nDesign': 'Design & Form',
      'cad.nChoix': 'Why Civil Eng.',
      'cad.mScale': 'SCALE',
      'cad.mWeight': 'WEIGHT',
      'cad.mTrack': 'TRACKING',
      'cad.cReal': 'Plan to reality ✓',
      'cad.cUtil': 'Built to be useful',
      'cad.cDesign': 'Form & precision',
      'cad.cChoix': 'Civil Eng. path ✓',
      'cad.noteLabel': 'WORKSHOP NOTE',
      'cad.noteDefault':
        'Scroll down inside frame to zoom in · Drag to pan · Double-click to reset.',
      'cad.noteReal':
        'Going from drawing to material reality: understanding how a piece or structure actually holds up.',
      'cad.noteUtil':
        'Form earns lasting value only when it solves a concrete, reliable everyday need.',
      'cad.noteDesign':
        'Aesthetics matter: clean proportions and technical clarity reinforce each other.',
      'cad.noteChoix':
        'Between pure aesthetics and concrete buildability, civil engineering bridges design and site reality.',
      'cad.quoteKicker': 'MANIFESTO // CIVIL ENGINEERING VS ARCHITECTURE',
      'cad.segDesign': 'The design of an object matters deeply to me,',
      'cad.segReal': 'but its realization',
      'cad.segUtil': 'and concrete utility feel essential to truly appreciating it.',
      'cad.segChoix': 'That is why I chose civil engineering over architecture.',
      'cad.hudTip': 'WHEEL = ZOOM · DRAG = PAN · 2×CLICK = RESET',

      'traj.s1Title': 'GCCD Foundations',
      'traj.s1Text':
        'AutoDesk drafting, construction materials, structural mechanics, topography, and career focus.',
      'traj.s2Title': '4-Week Internship',
      'traj.s2Text':
        '4-week industry internship in May–June to connect engineering theory with real-world project execution.',
      'traj.s3Title': 'BUT Specialization (S3–S6)',
      'traj.s3Text':
        'Structural design, BIM, project management, extended internships, followed by engineering school after the BUT (INSA, ESTP, ENTPE).',

      'iki.p1': '3D modeling, technical drawings, and functional design.',
      'iki.p2': 'PCSI math/physics base, AutoDesk, method, and team leadership.',
      'iki.p3': 'Building sustainable, useful, and reliable structures.',
      'iki.p4': '<strong>Civil Engineer</strong>, with an international outlook.',

      'st4.openCv': 'View Resume (A4)',
      'st4.copy': 'COPY',
      'st4.copied': 'COPIED ✓',

      'cv.sub': 'victorvalroff@hotmail.com · Nancy, France · Driver License',
      'cv.print': 'Print PDF',
      'cv.pdf': 'PDF ↓',
      'cv.close': 'Close',
      'cv.profileLabel': 'Profile:',
      'cv.profileText':
        'First-year Civil Engineering & Sustainable Construction (BUT GCCD) student looking for a 4-week internship (May–June). Rigorous, committed, and backed by hands-on professional experience, I aim to observe technical and operational project management on my path to engineering school.',
      'cv.expTitle': 'PROFESSIONAL & ASSOCIATIVE EXPERIENCE',
      'cv.exp1Title': 'Association President - Tsunami Association (Co-founder)',
      'cv.exp1Meta': 'Nancy | Since 2024',
      'cv.exp1L1': 'Financial management and cultural event organization',
      'cv.exp1L2': 'Administrative duties and team coordination',
      'cv.exp1L3': 'Participation in the Olympic Torch Relay',
      'cv.exp2Title': 'Cheese Counter Sales Associate - Les Frères Marchand',
      'cv.exp2Meta': 'Nancy | June, Nov & Dec 2026 (Fixed-term)',
      'cv.exp2L1': 'Customer service, tailored advice, and dairy counter sales',
      'cv.exp2L2': 'Cash register management and stand upkeep',
      'cv.exp2L3': 'Restocking and strict food hygiene compliance',
      'cv.exp3Title': 'Order Picker - Auchan Drive',
      'cv.exp3Meta': 'Laxou | Feb – May 2026',
      'cv.exp3L1': 'Fast-paced scanner-based order preparation',
      'cv.exp3L2': 'Customer reception and vehicle loading',
      'cv.exp4Title': 'Parcel Sorter - Chronopost (Temp)',
      'cv.exp4Meta': 'Nancy | Jan 2026',
      'cv.exp4L1': 'Unloading trucks and operating pallet jacks',
      'cv.exp4L2': 'Sorting parcels by geographic zone and barcode scanning for traceability',
      'cv.exp4L3': 'Meeting express logistics cadences and procedures',
      'cv.exp5Title': 'Production Operator - Elis (Fixed-term)',
      'cv.exp5Meta': 'Nancy | Dec 2025',
      'cv.exp5L1': 'Sorting and quality control of industrial garments',
      'cv.exp5L2': 'Strict compliance with hygiene and safety protocols',
      'cv.exp5L3': 'Teamwork in a fast-paced production environment',
      'cv.eduTitle': 'EDUCATION',
      'cv.edu1Title': 'BUT Civil Engineering – Sustainable Construction',
      'cv.edu1Meta': 'IUT Nancy-Brabois | Since Sept 2026',
      'cv.edu3Title': 'Scientific High School Baccalaureate',
      'cv.edu3Meta': 'European Section · Honors · Lycée Notre-Dame Saint Sigisbert | 2025',
      'cv.skillsTitle': 'SKILLS',
      'cv.sk1': 'Advanced AutoDesk proficiency',
      'cv.sk2': 'Advanced Microsoft Office proficiency',
      'cv.sk3': 'Strict safety & procedure compliance',
      'cv.sk4': 'Adaptability, stamina, and reliability',
      'cv.sk5': 'Teamwork',
      'cv.certTitle': 'CERTIFICATIONS',
      'cv.langTitle': 'LANGUAGES',
      'cv.lg1': 'French: Native',
      'cv.lg2': 'English: Certified Advanced (B2)',
      'cv.lg3': 'Spanish: Basic',

      marquee: [
        'VICTOR VALROFF CHHUN',
        'CIVIL ENGINEERING & SUSTAINABLE CONSTRUCTION',
        'IUT NANCY-BRABOIS',
        'FUSION 360 · BAMBU LAB',
        'TSUNAMI ASSOCIATION'
      ]
    }
  };

  function detectLang() {
    try {
      const saved = localStorage.getItem('vvc_lang');
      if (saved === 'fr' || saved === 'en') return saved;
    } catch (_) {}
    const navLang = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return navLang.startsWith('fr') ? 'fr' : 'en';
  }

  let currentLang = detectLang();

  function applyLang(lang, persist = false) {
    currentLang = lang === 'fr' ? 'fr' : 'en';
    document.documentElement.lang = currentLang;

    if (persist) {
      try {
        localStorage.setItem('vvc_lang', currentLang);
      } catch (_) {}
    }

    const pack = DICT[currentLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && pack[key] !== undefined) {
        el.innerHTML = pack[key];
      }
    });

    document.querySelectorAll('[data-cote-fr]').forEach((el) => {
      const val = el.getAttribute(currentLang === 'en' ? 'data-cote-en' : 'data-cote-fr');
      if (val) el.setAttribute('data-cote', val);
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-lang') === currentLang;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    document.dispatchEvent(new CustomEvent('portfolio:langchange', { detail: { lang: currentLang } }));
  }

  window.PortfolioI18n = {
    getLang: () => currentLang,
    t: (key) => (DICT[currentLang] && DICT[currentLang][key]) || key,
    setLang: (lang) => applyLang(lang, true)
  };

  document.addEventListener('DOMContentLoaded', () => {
    applyLang(currentLang, false);
    document.querySelectorAll('[data-cote-fr]').forEach((el) => {
      const val = el.getAttribute(currentLang === 'en' ? 'data-cote-en' : 'data-cote-fr');
      if (val) el.setAttribute('data-cote', val);
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyLang(btn.getAttribute('data-lang'), true);
      });
    });
  });
})();
