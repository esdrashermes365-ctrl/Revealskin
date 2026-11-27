/* Données et configuration du site. */
window.RS = window.RS || {};

RS.CONFIG = {
  brand: 'RevealSkin',
  siteUrl: 'https://revealskin.example', // à remplacer par le vrai domaine
  currency: 'F CFA',                // monnaie à confirmer
  images: ['gel-nettoyant-doux', 'huile-nettoyante', 'creme-hydratante-legere', 'serum-vitamine-c', 'serum-acide-hyaluronique', 'masque-argile', 'fluide-solaire-spf50', 'baume-corps-nourrissant', 'lait-corps-leger', 'gommage-corps', 'gel-rasage-homme', 'baume-apres-rasage'], // produits ayant assets/img/products/<id>-1.webp (une photo par produit)
  shipping: { flat: 2000, freeFrom: 30000 }, // à ajuster
  deliveryModes: [
    { id: 'domicile', label: 'Livraison à domicile', note: 'Délai communiqué à la confirmation', price: 'flat' },
    { id: 'retrait', label: 'Retrait sur rendez-vous', note: 'Lieu communiqué à la confirmation', price: 0 }
  ],
  /* Points de connexion backend. Vides : les formulaires affichent un message honnête. */
  contactEmail: '',
  formEndpoint: '',        // POST JSON { name, email, message }
  newsletterEndpoint: '',  // POST JSON { email }
  promoEndpoint: '',       // POST JSON { code, subtotal } -> { ok, type:'percent'|'fixed', value, message }
  socials: [],             // [{ label:'Instagram', url:'https://...' }]
  commitments: [           // à valider par la marque avant mise en ligne
    { title: 'Composition affichée', text: 'Chaque fiche produit liste les ingrédients, le mode d’emploi et les précautions.' },
    { title: 'Aucune promesse médicale', text: 'Nous décrivons nos soins, nous ne leur attribuons pas d’effet thérapeutique.' }
  ]
};

RS.CATEGORIES = [
  { id: 'nettoyants', label: 'Nettoyants' },
  { id: 'hydratants', label: 'Hydratants' },
  { id: 'serums', label: 'Sérums et traitements' },
  { id: 'solaire', label: 'Protection solaire' },
  { id: 'homme', label: 'Soins pour homme' }
];

(function () {
  const v = (id, label, price, stock, old) => ({ id, label, price, stock, old: old || 0 });
  RS.PRODUCTS = [
    { id: 'gel-nettoyant-doux', name: 'Gel nettoyant doux', zone: 'visage', cat: 'nettoyants', public: 'mixte', tone: 'a', pop: 96, date: '2026-05-10',
      short: 'Nettoie sans tirailler, matin et soir.',
      desc: 'Un gel transparent qui mousse légèrement. Il retire le sébum, la crème solaire et les résidus de la journée, puis se rince à l’eau.',
      ingredients: 'Aqua, glycérine, cocamidopropyl bétaïne, panthénol, acide citrique, parfum.',
      usage: 'Sur peau humide, masser 30 secondes en évitant le contour des yeux. Rincer abondamment.',
      caution: 'Usage externe. Éviter le contact avec les yeux. Tester sur le poignet en cas de peau réactive.',
      variants: [v('150', '150 ml', 7500, 24)] },
    { id: 'huile-nettoyante', name: 'Huile nettoyante', zone: 'visage', cat: 'nettoyants', public: 'mixte', tone: 'b', pop: 71, date: '2026-07-02',
      short: 'Retire le maquillage et l’écran solaire.',
      desc: 'Une huile qui se transforme en lait au contact de l’eau. À utiliser le soir, avant le gel nettoyant.',
      ingredients: 'Helianthus annuus seed oil, polyglyceryl-4 oleate, tocophérol, parfum.',
      usage: 'Appliquer 2 à 3 pressions sur peau sèche, masser, ajouter un peu d’eau, rincer.',
      caution: 'Usage externe. Éviter le contact avec les yeux.',
      variants: [v('100', '100 ml', 9800, 3)] },
    { id: 'creme-hydratante-legere', name: 'Crème hydratante légère', zone: 'visage', cat: 'hydratants', public: 'mixte', tone: 'c', pop: 100, date: '2026-04-18',
      short: 'Texture fluide, fini non gras.',
      desc: 'Une crème pour le matin et le soir. Elle se glisse sous la crème solaire sans laisser de film.',
      ingredients: 'Aqua, glycérine, squalane, niacinamide, alcool cétylique, allantoïne, phénoxyéthanol.',
      usage: 'Appliquer une noisette sur visage et cou propres.',
      caution: 'Usage externe. Arrêter en cas de rougeur persistante.',
      variants: [v('50', '50 ml', 12500, 18, 14000)] },
    { id: 'serum-vitamine-c', name: 'Sérum vitamine C', zone: 'visage', cat: 'serums', public: 'mixte', tone: 'a', pop: 88, date: '2026-08-21',
      short: 'Un sérum du matin, à appliquer avant la crème.',
      desc: 'Un sérum fluide à base de vitamine C stabilisée. À utiliser le matin, sous la crème hydratante et la protection solaire.',
      ingredients: 'Aqua, ascorbyl glucoside, glycérine, acide férulique, tocophérol, phénoxyéthanol.',
      usage: 'Quelques gouttes sur peau propre et sèche, avant la crème. Reboucher après usage.',
      caution: 'Usage externe. Conserver à l’abri de la lumière. Éviter le contact avec les yeux.',
      variants: [v('30', '30 ml', 16500, 12)] },
    { id: 'serum-acide-hyaluronique', name: 'Sérum acide hyaluronique', zone: 'visage', cat: 'serums', public: 'mixte', tone: 'd', pop: 64, date: '2026-09-05',
      short: 'Un sérum d’appoint pour les peaux qui tiraillent.',
      desc: 'Un sérum aqueux, sans parfum. Il s’applique sur peau légèrement humide, avant la crème.',
      ingredients: 'Aqua, sodium hyaluronate, glycérine, panthénol, phénoxyéthanol.',
      usage: 'Appliquer sur peau humide matin et soir, puis recouvrir d’une crème.',
      caution: 'Usage externe.',
      variants: [v('30', '30 ml', 14800, 0)] },
    { id: 'masque-argile', name: 'Masque à l’argile', zone: 'visage', cat: 'serums', public: 'mixte', tone: 'b', pop: 52, date: '2026-03-12',
      short: 'Un masque hebdomadaire, texture crème.',
      desc: 'Un masque à l’argile blanche, à poser dix minutes. À réserver à un usage hebdomadaire.',
      ingredients: 'Aqua, kaolin, glycérine, alcool cétéarylique, huile de jojoba, phénoxyéthanol.',
      usage: 'Appliquer en couche fine, laisser poser 10 minutes, rincer à l’eau tiède.',
      caution: 'Usage externe. Ne pas laisser sécher complètement.',
      variants: [v('75', '75 ml', 9200, 15)] },
    { id: 'fluide-solaire-spf50', name: 'Fluide solaire visage SPF 50', zone: 'visage', cat: 'solaire', public: 'mixte', tone: 'a', pop: 93, date: '2026-06-01',
      short: 'Fluide invisible, à renouveler dans la journée.',
      desc: 'Un fluide solaire visage à fini naturel, sans traces blanches. Il se porte seul ou sur la crème hydratante.',
      ingredients: 'Aqua, filtres UV organiques (liste complète sur l’emballage), glycérine, tocophérol, phénoxyéthanol.',
      usage: 'Appliquer en dernière étape de la routine du matin. Renouveler toutes les deux heures en cas d’exposition.',
      caution: 'Ne dispense pas d’une exposition raisonnable. Éviter le contact avec les yeux.',
      variants: [v('50', '50 ml', 13500, 20)] },
    { id: 'baume-corps-nourrissant', name: 'Baume corps nourrissant', zone: 'corps', cat: 'hydratants', public: 'mixte', tone: 'c', pop: 79, date: '2026-02-20',
      short: 'Un baume riche pour les zones sèches.',
      desc: 'Un baume dense au beurre de karité. Il se travaille entre les mains avant de s’appliquer sur coudes, genoux et jambes.',
      ingredients: 'Butyrospermum parkii butter, aqua, glycérine, huile de coco, tocophérol, phénoxyéthanol.',
      usage: 'Réchauffer entre les paumes et appliquer sur peau propre, de préférence après la douche.',
      caution: 'Usage externe. Ne pas appliquer sur une peau lésée.',
      variants: [v('200', '200 ml', 11000, 14), v('400', '400 ml', 18000, 6)] },
    { id: 'lait-corps-leger', name: 'Lait corps léger', zone: 'corps', cat: 'hydratants', public: 'mixte', tone: 'd', pop: 68, date: '2026-07-19',
      short: 'Pénètre vite, convient aux climats chauds.',
      desc: 'Un lait fluide qui s’étale facilement sur de grandes surfaces et laisse la peau confortable sans film gras.',
      ingredients: 'Aqua, glycérine, caprylic/capric triglyceride, squalane, parfum, phénoxyéthanol.',
      usage: 'Appliquer sur tout le corps après la douche.',
      caution: 'Usage externe.',
      variants: [v('250', '250 ml', 9500, 22, 11000)] },
    { id: 'gommage-corps', name: 'Gommage corps', zone: 'corps', cat: 'nettoyants', public: 'mixte', tone: 'b', pop: 45, date: '2026-01-30',
      short: 'Un gommage doux, une fois par semaine.',
      desc: 'Un gommage au sucre et à l’huile de tournesol. Il s’utilise sous la douche, sur peau mouillée.',
      ingredients: 'Sucrose, helianthus annuus seed oil, glycérine, tocophérol, parfum.',
      usage: 'Masser en mouvements circulaires, rincer. Une fois par semaine.',
      caution: 'Ne pas utiliser sur le visage ni sur une peau irritée.',
      variants: [v('200', '200 g', 10500, 9)] },
    { id: 'gel-rasage-homme', name: 'Gel de rasage', zone: 'visage', cat: 'homme', public: 'homme', tone: 'a', pop: 74, date: '2026-06-24',
      short: 'Un gel transparent pour un rasage net.',
      desc: 'Un gel qui mousse peu et laisse voir la zone à raser. Il se rince facilement et ne laisse pas de résidu.',
      ingredients: 'Aqua, glycérine, sodium laureth sulfate, panthénol, aloe barbadensis leaf juice, parfum.',
      usage: 'Appliquer sur peau humide, raser, rincer à l’eau.',
      caution: 'Usage externe. Éviter le contact avec les yeux.',
      variants: [v('150', '150 ml', 8200, 16)] },
    { id: 'baume-apres-rasage', name: 'Baume après-rasage', zone: 'visage', cat: 'homme', public: 'homme', tone: 'c', pop: 61, date: '2026-09-14',
      short: 'Apaise et hydrate après le rasoir.',
      desc: 'Un baume crème, sans alcool. Il s’applique après le rasage et peut aussi servir de crème de jour.',
      ingredients: 'Aqua, glycérine, squalane, panthénol, allantoïne, alcool cétylique, phénoxyéthanol.',
      usage: 'Appliquer en fine couche sur peau propre après le rasage.',
      caution: 'Usage externe. Éviter le contact avec les yeux.',
      variants: [v('75', '75 ml', 9000, 11)] }
  ];

  /* Vidéos du hero : assets/video/hero-<id>.mp4 et .webp (affiche). Chaque id est le produit montré. */
  RS.HERO_VIDEOS = ['huile-nettoyante', 'gel-nettoyant-doux', 'creme-hydratante-legere', 'baume-corps-nourrissant', 'lait-corps-leger', 'masque-argile', 'baume-apres-rasage'];

  RS.ROUTINES = [
    { id: 'matin', title: 'Routine du matin', steps: ['gel-nettoyant-doux', 'serum-vitamine-c', 'creme-hydratante-legere', 'fluide-solaire-spf50'] },
    { id: 'soir', title: 'Routine du soir', steps: ['huile-nettoyante', 'gel-nettoyant-doux', 'serum-acide-hyaluronique', 'creme-hydratante-legere'] }
  ];
})();
