/* ==========================================================================
   Nutty Girl — Minimalist Editorial Storefront (Nuts, Seeds & Dry Fruits)
   ========================================================================== */

(() => {
  'use strict';

  // ------------------------------------------------------------------------
  // 1. Data: Offers, Bento Collections & Products
  // ------------------------------------------------------------------------

  const OFFERS = [
    {
      id: 'offer-orchard-nuts',
      image: 'assets/offer-nuts.jpg',
      alt: 'California almonds, jumbo cashews, walnut halves and green pistachios',
      eyebrow: 'Harvest Offer • 25% Off',
      title: 'Whole Orchard Nuts',
      action: { type: 'filterBestSeller', category: 'nuts', scrollTarget: 'bestSellingSection' }
    },
    {
      id: 'offer-seeds-dryfruits',
      image: 'assets/offer-dryfruits-real.jpg',
      alt: 'Platter of almonds, Medjool dates, dried figs, golden apricots, prunes and raisins',
      eyebrow: 'Buy 2 Get 1 Free',
      title: 'Dry Fruits & Super Seeds',
      action: { type: 'filterBestSeller', category: 'dryfruits', scrollTarget: 'bestSellingSection' }
    },
    {
      id: 'offer-rosemary-mix',
      image: 'assets/prod-mixed-nuts.jpg',
      alt: 'Rosemary Spiced Roasted Mixed Nuts glass jar',
      eyebrow: 'Chef Roast • 20% Off',
      title: 'Hearth-Roasted Gourmet Mix',
      action: { type: 'filterBestSeller', category: 'nuts', scrollTarget: 'bestSellingSection' }
    },
    {
      id: 'offer-medjool-dates',
      image: 'assets/prod-medjool-dates.jpg',
      alt: 'Glossy jumbo Medjool dates in white ceramic bowl',
      eyebrow: 'Fresh Harvest • No Added Sugar',
      title: 'Jumbo Medjool Dates',
      action: { type: 'filterBestSeller', category: 'dryfruits', scrollTarget: 'bestSellingSection' }
    },
    {
      id: 'offer-super-seeds',
      image: 'assets/prod-chia-seeds.jpg',
      alt: 'Organic black and white chia seeds close-up',
      eyebrow: 'Omega-3 Boost • Save 20%',
      title: 'Organic Chia & Pepitas',
      action: { type: 'filterBestSeller', category: 'seeds', scrollTarget: 'bestSellingSection' }
    },
    {
      id: 'offer-apricots',
      image: 'assets/prod-apricots.jpg',
      alt: 'Sun-dried golden Malatya apricots',
      eyebrow: 'Orchard Harvest • Save 20%',
      title: 'Sun-Dried Apricots & Figs',
      action: { type: 'filterBestSeller', category: 'dryfruits', scrollTarget: 'bestSellingSection' }
    }
  ];

  const BENTO_COLLECTIONS = [
    {
      id: 'dryfruits',
      category: 'dryfruits',
      eyebrow: 'Sun-Cured',
      title: 'Dry Fruits',
      image: 'assets/prod-medjool-dates.jpg',
      tall: true
    },
    {
      id: 'snacks',
      category: 'nuts',
      eyebrow: 'Hearth Roasted',
      title: 'Healthy Snacks',
      image: 'assets/prod-mixed-nuts.jpg',
      tall: false
    },
    {
      id: 'nuts',
      category: 'nuts',
      eyebrow: 'Single Origin',
      title: 'Nuts',
      image: 'assets/offer-nuts.jpg',
      tall: false
    },
    {
      id: 'seeds',
      category: 'seeds',
      eyebrow: 'Superfoods',
      title: 'Seeds',
      image: 'assets/prod-chia-seeds.jpg',
      tall: false
    }
  ];

  const PRODUCTS = [
    {
      id: 'california-almonds',
      name: 'Almond Reserve',
      category: 'nuts',
      badge: 'Bestseller',
      badgeType: '',
      rating: '4.9',
      reviews: 312,
      image: 'assets/prod-almonds.jpg',
      shortDesc: 'Crisp California nonpareil almonds rich in Vitamin E and plant protein.',
      macros: '21g Protein • 12g Fiber',
      origin: 'Central Valley, California • Vacuum Sealed',
      styles: ['Raw', 'Dry Roasted', 'Himalayan Salt'],
      variants: [
        { label: '250g', price: 450, compareAt: 520 },
        { label: '500g', price: 850, compareAt: 980 },
        { label: '1kg', price: 1550, compareAt: 1800 }
      ],
      isDeal: true,
      color: '#b87642'
    },
    {
      id: 'jumbo-cashews',
      name: 'Royal Cashews',
      category: 'nuts',
      badge: 'W180 Grade',
      badgeType: '',
      rating: '4.9',
      reviews: 245,
      image: 'assets/prod-cashews.jpg',
      shortDesc: 'Creamy whole king-size W180 cashews gently roasted without oil.',
      macros: '18g Protein • Magnesium',
      origin: 'Single-Origin Coastal Harvest',
      styles: ['Lightly Roasted', 'Raw Unsalted', 'Pepper Roast'],
      variants: [
        { label: '250g', price: 550, compareAt: 650 },
        { label: '500g', price: 1050, compareAt: 1250 },
        { label: '1kg', price: 1950, compareAt: 2300 }
      ],
      isDeal: false,
      color: '#dfa957'
    },
    {
      id: 'kashmiri-walnuts',
      name: 'Walnut Halves',
      category: 'nuts',
      badge: 'Omega-3',
      badgeType: '',
      rating: '5.0',
      reviews: 278,
      image: 'assets/prod-walnuts.jpg',
      shortDesc: 'Buttery snow-white & amber walnut halves packed with Omega-3.',
      macros: '9g Omega-3 • 15g Protein',
      origin: 'High-Altitude Orchard • Fresh Crop',
      styles: ['Raw Halves', 'Lightly Toasted'],
      variants: [
        { label: '250g', price: 580, compareAt: 690 },
        { label: '500g', price: 1100, compareAt: 1300 },
        { label: '1kg', price: 2050, compareAt: 2450 }
      ],
      isDeal: true,
      color: '#8f5932'
    },
    {
      id: 'green-pistachios',
      name: 'Green Pistachios',
      category: 'nuts',
      badge: '20% Off',
      badgeType: 'deal',
      rating: '4.9',
      reviews: 196,
      image: 'assets/prod-pistachios.jpg',
      shortDesc: 'Naturally open emerald pistachios kissed with Himalayan sea salt.',
      macros: '20g Protein • 10g Fiber',
      origin: 'Sun-Ripened • Naturally Opened',
      styles: ['Salted In-Shell', 'Unsalted Kernels'],
      variants: [
        { label: '250g', price: 620, compareAt: 750 },
        { label: '500g', price: 1180, compareAt: 1450 },
        { label: '1kg', price: 2200, compareAt: 2700 }
      ],
      isDeal: true,
      color: '#6b9950'
    },
    {
      id: 'pumpkin-seeds',
      name: 'Pumpkin Pepitas',
      category: 'seeds',
      badge: 'Super Seeds',
      badgeType: '',
      rating: '4.9',
      reviews: 184,
      image: 'assets/prod-pumpkin-seeds.jpg',
      shortDesc: 'Vibrant green AAA pepitas paired with raw hulled sunflower seeds.',
      macros: '30g Protein • High Zinc',
      origin: 'Unroasted Raw Harvest',
      styles: ['Raw Natural', 'Tamari Toasted'],
      variants: [
        { label: '250g', price: 350, compareAt: 420 },
        { label: '500g', price: 650, compareAt: 790 },
        { label: '1kg', price: 1200, compareAt: 1450 }
      ],
      isDeal: false,
      color: '#5e8747'
    },
    {
      id: 'chia-flax-seeds',
      name: 'Chia & Flax Blend',
      category: 'seeds',
      badge: 'High Fiber',
      badgeType: '',
      rating: '4.8',
      reviews: 152,
      image: 'assets/prod-chia-seeds.jpg',
      shortDesc: 'Raw black chia seeds & golden flax duo for oats and smoothies.',
      macros: '34g Fiber • Plant Omega-3',
      origin: 'Certified Organic • Raw',
      styles: ['Whole Raw', 'Sprouted Blend'],
      variants: [
        { label: '250g', price: 320, compareAt: null },
        { label: '500g', price: 590, compareAt: 690 },
        { label: '1kg', price: 1080, compareAt: 1290 }
      ],
      isDeal: false,
      color: '#80786f'
    },
    {
      id: 'medjool-dates-figs',
      name: 'Medjool Dates & Figs',
      category: 'dryfruits',
      badge: 'Pure Orchard',
      badgeType: '',
      rating: '5.0',
      reviews: 229,
      image: 'assets/prod-medjool-dates.jpg',
      shortDesc: 'Caramel-soft jumbo Medjool dates & honey-sweet dried Turkish figs.',
      macros: 'Natural Iron • Potassium',
      origin: 'Sun-Cured • Zero Added Sugar',
      styles: ['Whole Pitted', 'With Seed'],
      variants: [
        { label: '250g', price: 480, compareAt: 580 },
        { label: '500g', price: 920, compareAt: 1100 },
        { label: '1kg', price: 1750, compareAt: 2100 }
      ],
      isDeal: true,
      color: '#6e331e'
    },
    {
      id: 'apricots-cranberries',
      name: 'Apricots & Cranberries',
      category: 'dryfruits',
      badge: 'Antioxidant',
      badgeType: '',
      rating: '4.8',
      reviews: 141,
      image: 'assets/prod-apricots.jpg',
      shortDesc: 'Sun-dried golden apricots, ruby cranberries, and sweet black raisins.',
      macros: 'Vitamin A • Antioxidants',
      origin: 'Orchard Sun-Dried',
      styles: ['Apple-Juice Infused', 'Unsweetened'],
      variants: [
        { label: '250g', price: 450, compareAt: 550 },
        { label: '500g', price: 850, compareAt: 1050 },
        { label: '1kg', price: 1550, compareAt: 1900 }
      ],
      isDeal: false,
      color: '#c73242'
    },
    {
      id: 'rosemary-mixed-nuts',
      name: 'Rosemary Trail Trio',
      category: 'nuts',
      badge: 'Chef Roast',
      badgeType: 'deal',
      rating: '4.9',
      reviews: 164,
      image: 'assets/prod-mixed-nuts.jpg',
      shortDesc: 'Almonds, cashews, pecans & hazelnuts slow-roasted with fresh rosemary.',
      macros: '19g Protein • Low Carb',
      origin: 'Small-Batch Hearth Roast',
      styles: ['Rosemary Sea Salt', 'Smoked Paprika'],
      variants: [
        { label: '240g', price: 590, compareAt: 720 },
        { label: '480g', price: 1100, compareAt: 1350 }
      ],
      isDeal: true,
      color: '#9c6838'
    },
    {
      id: 'ruby-cranberries',
      name: 'Ruby Dried Cranberries',
      category: 'dryfruits',
      badge: 'Vitamin C',
      badgeType: '',
      rating: '4.9',
      reviews: 127,
      image: 'assets/prod-cranberries.jpg',
      shortDesc: 'Tart-sweet whole sun-dried cranberries ideal for trail mixes and salads.',
      macros: 'Antioxidants • Low Fat',
      origin: 'Orchard Harvest • Whole Berries',
      styles: ['Whole Berries', 'Unsweetened'],
      variants: [
        { label: '250g', price: 350, compareAt: 420 },
        { label: '500g', price: 650, compareAt: 790 },
        { label: '1kg', price: 1200, compareAt: 1450 }
      ],
      isDeal: false,
      color: '#a82c38'
    }
  ];

  // ------------------------------------------------------------------------
  // 2. State
  // ------------------------------------------------------------------------

  const state = {
    activeView: 'home',
    activeBentoId: null,
    offerIndex: 0,
    offerTimer: null,
    bestSellerCategory: 'all',
    bestSellerIndex: 0,
    bestSellerTimer: null,
    productsCategory: 'all',
    storeCategory: 'all',
    storeSearch: '',
    storeSort: 'featured',
    selectedVariants: {},
    selectedStyles: {},
    favorites: Array.from(new Set(loadJSON('nutty_girl_favs', []).filter(Boolean))),
    cart: loadJSON('nutty_girl_cart', []).map((item) => ({
      ...item,
      image: item.image && item.image.includes('assets/prod-')
        ? (item.image.startsWith('/') ? item.image.slice(1) : item.image)
        : (item.name && item.name.toLowerCase().includes('walnut')
            ? 'assets/prod-walnuts.jpg'
            : item.name && item.name.toLowerCase().includes('cashew')
              ? 'assets/prod-cashews.jpg'
              : (item.image && !item.image.includes('/assets/products/') ? item.image : 'assets/prod-almonds.jpg')),
    })),
    promoCode: '',
    mixSelection: ['california-almonds', 'pumpkin-seeds', 'medjool-dates-figs'],
    mixSize: '300g',
    aiMixPrompt: '',
    aiMixChef: null,
    aiMixLoading: false,
    aiMixError: '',
    aiMixImageUrl: '',
    aiMixImageLoading: false,
    aiMixImageError: '',
    aiChatMessages: [],
    aiChatLoading: false,
    aiChatError: '',
    aiInteractionId: '',
    aiStatus: { checked: false, online: false, configured: false },
    aiSessionKey: loadSessionValue('nutty_girl_gemini_key')
  };

  function loadSessionValue(key) {
    try {
      return sessionStorage.getItem(key) || '';
    } catch {
      return '';
    }
  }

  function saveSessionValue(key, val) {
    try {
      if (val) sessionStorage.setItem(key, val);
      else sessionStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage errors
    }
  }

  // ------------------------------------------------------------------------
  // 3. DOM Cache
  // ------------------------------------------------------------------------

  const dom = {
    loader: document.getElementById('nuttyLoader'),
    skipLoaderBtn: document.getElementById('skipLoaderBtn'),
    promoCountdown: document.getElementById('promoCountdown'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileNavDrawer: document.getElementById('mobileNavDrawer'),
    openSearchBtn: document.getElementById('openSearchBtn'),
    closeSearchBarBtn: document.getElementById('closeSearchBarBtn'),
    headerSearchBar: document.getElementById('headerSearchBar'),
    instantSearchInput: document.getElementById('instantSearchInput'),
    instantSearchResults: document.getElementById('instantSearchResults'),
    openWishlistFilterBtn: document.getElementById('openWishlistFilterBtn'),
    wishlistCountBadge: document.getElementById('wishlistCountBadge'),
    dualOffersGrid: document.getElementById('dualOffersGrid'),
    offerPrevBtn: document.getElementById('offerPrevBtn'),
    offerNextBtn: document.getElementById('offerNextBtn'),
    offerDots: document.getElementById('offerDots'),
    offersShopNowBtn: document.getElementById('offersShopNowBtn'),
    dealsOfferBanner: document.getElementById('dealsOfferBanner'),
    bentoCollectionsGrid: document.getElementById('bentoCollectionsGrid'),
    bestSellerFilters: document.getElementById('bestSellerFilters'),
    bestSellerTrack: document.getElementById('bestSellerTrack'),
    productsPageFilters: document.getElementById('productsPageFilters'),
    productsPageGrid: document.getElementById('productsPageGrid'),
    productsPageCount: document.getElementById('productsPageCount'),
    aboutProductsGrid: document.getElementById('aboutProductsGrid'),
    dealsProductsGrid: document.getElementById('dealsProductsGrid'),
    storeProductsGrid: document.getElementById('storeProductsGrid'),
    storeSearchInput: document.getElementById('storeSearchInput'),
    storeCategoryPills: document.getElementById('storeCategoryPills'),
    storeSortSelect: document.getElementById('storeSortSelect'),
    openCartBtn: document.getElementById('openCartBtn'),
    closeCartBtn: document.getElementById('closeCartBtn'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    shippingText: document.getElementById('shippingText'),
    shippingBarFill: document.getElementById('shippingBarFill'),
    promoCodeInput: document.getElementById('promoCodeInput'),
    applyPromoBtn: document.getElementById('applyPromoBtn'),
    discountLine: document.getElementById('discountLine'),
    discountAmount: document.getElementById('discountAmount'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    checkoutModal: document.getElementById('checkoutModal'),
    closeCheckoutModalBtn: document.getElementById('closeCheckoutModalBtn'),
    checkoutForm: document.getElementById('checkoutForm'),
    checkoutSubmitBtn: document.getElementById('checkoutSubmitBtn'),
    orderSuccessModal: document.getElementById('orderSuccessModal'),
    orderSuccessContent: document.getElementById('orderSuccessContent'),
    closeOrderSuccessBtn: document.getElementById('closeOrderSuccessBtn'),
    backdropOverlay: document.getElementById('backdropOverlay'),
    quickViewModal: document.getElementById('quickViewModal'),
    quickViewContent: document.getElementById('quickViewContent'),
    closeQuickViewBtn: document.getElementById('closeQuickViewBtn'),
    openMixBuilderBtn: document.getElementById('openMixBuilderBtn'),
    mixBuilderModal: document.getElementById('mixBuilderModal'),
    mixBuilderContent: document.getElementById('mixBuilderContent'),
    closeMixBuilderBtn: document.getElementById('closeMixBuilderBtn'),
    contactForm: document.getElementById('contactForm'),
    contactFormStatus: document.getElementById('contactFormStatus'),
    newsletterForm: document.getElementById('newsletterForm'),
    toastBanner: document.getElementById('toastBanner'),
    heroSearchForm: document.getElementById('heroSearchForm'),
    heroSearchInput: document.getElementById('heroSearchInput'),
    heroLiveSearchResults: document.getElementById('heroLiveSearchResults'),
    openAiConciergeHeaderBtn: document.getElementById('openAiConciergeHeaderBtn'),
    floatingAiConciergeBtn: document.getElementById('floatingAiConciergeBtn'),
    aiConciergeModal: document.getElementById('aiConciergeModal'),
    aiConciergeContent: document.getElementById('aiConciergeContent'),
    closeAiConciergeBtn: document.getElementById('closeAiConciergeBtn'),
    aiConciergeResetBtn: document.getElementById('aiConciergeResetBtn'),
    aiImageLightbox: document.getElementById('aiImageLightbox'),
    aiLightboxImg: document.getElementById('aiLightboxImg'),
    aiLightboxCaption: document.getElementById('aiLightboxCaption'),
    closeAiLightboxBtn: document.getElementById('closeAiLightboxBtn')
  };

  // ------------------------------------------------------------------------
  // 4. Pre-Homepage Peanut Bus Loader & Countdown
  // ------------------------------------------------------------------------

  let loaderHideTimer = null;
  let loaderCollapseTimer = null;

  function showLoader() {
    clearTimeout(loaderHideTimer);
    clearTimeout(loaderCollapseTimer);
    dom.loader.style.display = '';
    void dom.loader.offsetWidth;
    dom.loader.classList.remove('is-leaving');
    document.body.classList.add('loader-active');
    loaderHideTimer = setTimeout(dismissLoader, 2600);
  }

  function dismissLoader() {
    clearTimeout(loaderHideTimer);
    clearTimeout(loaderCollapseTimer);
    dom.loader.classList.add('is-leaving');
    document.body.classList.remove('loader-active');
    loaderCollapseTimer = setTimeout(() => {
      if (dom.loader.classList.contains('is-leaving')) {
        dom.loader.style.display = 'none';
      }
    }, 800);
  }

  function startCountdownTicker() {
    let sec = 4 * 3600 + 42 * 60 + 18;
    const fmt = (n) => {
      const h = String(Math.floor(n / 3600)).padStart(2, '0');
      const m = String(Math.floor((n % 3600) / 60)).padStart(2, '0');
      const s = String(n % 60).padStart(2, '0');
      return `Ends in ${h}:${m}:${s}`;
    };
    dom.promoCountdown.textContent = fmt(sec);
    setInterval(() => {
      sec = sec > 0 ? sec - 1 : 4 * 3600;
      dom.promoCountdown.textContent = fmt(sec);
    }, 1000);
  }

  // ------------------------------------------------------------------------
  // 5. Navigation & View Switching
  // ------------------------------------------------------------------------

  function navigateTo(navKey) {
    dom.mobileNavDrawer.classList.remove('is-open');
    dom.heroLiveSearchResults?.classList.remove('is-open');
    if (history.replaceState) {
      history.replaceState(null, '', `#${navKey}`);
    }

    if (navKey === 'contact') {
      switchView('home');
      setNavActive('contact');
      requestAnimationFrame(() => {
        document.getElementById('contactSection')?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    switchView(navKey);
    setNavActive(navKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchView(viewName) {
    const valid = ['home', 'about', 'products', 'deals', 'store'];
    const target = valid.includes(viewName) ? viewName : 'home';
    state.activeView = target;

    document.querySelectorAll('.page-view').forEach((el) => {
      el.classList.toggle('is-active', el.id === `view-${target}`);
    });

    if (target === 'products') renderProductsPage();
    if (target === 'about') renderAboutProducts();
    if (target === 'deals') renderDealsView();
    if (target === 'store') renderStoreProducts();
  }

  function setNavActive(navKey) {
    document.querySelectorAll('.nav-link[data-nav]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === navKey);
    });
  }

  // ------------------------------------------------------------------------
  // 6. Dynamic Dual Offer Images Showcase ("one after one")
  // ------------------------------------------------------------------------

  function renderDualOffers(targetEl, offerList, isHomeSlider = false) {
    if (!targetEl) return;
    // Clone first 2 slides onto the end of home slider for seamless one-after-one wrap
    const displayList = isHomeSlider ? [...offerList, offerList[0], offerList[1]] : offerList;

    targetEl.innerHTML = displayList
      .map(
        (offer, idx) => `
      <article class="offer-card" data-offer-action="${idx % offerList.length}" role="button" tabindex="0" aria-label="${escapeHtml(offer.title)}">
        <img src="${offer.image}" alt="${escapeHtml(offer.alt)}" />
        <div class="offer-card-content">
          <span class="offer-eyebrow">${escapeHtml(offer.eyebrow)}</span>
          <h2 class="offer-title">${escapeHtml(offer.title)}</h2>
        </div>
      </article>
    `
      )
      .join('');

    targetEl.querySelectorAll('[data-offer-action]').forEach((card) => {
      const trigger = () => {
        const offer = offerList[Number(card.dataset.offerAction)];
        handleOfferAction(offer.action);
      };
      card.addEventListener('click', trigger);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });

    if (isHomeSlider) {
      renderOfferDots();
      updateOfferCarouselPosition(false);
    }
  }

  function renderOfferDots() {
    if (!dom.offerDots) return;
    dom.offerDots.innerHTML = OFFERS.map(
      (_, i) =>
        `<button type="button" class="carousel-dot ${i === state.offerIndex % OFFERS.length ? 'is-active' : ''}" data-offer-dot="${i}" aria-label="Show offer ${i + 1}"></button>`
    ).join('');

    dom.offerDots.querySelectorAll('[data-offer-dot]').forEach((dot) => {
      dot.addEventListener('click', () => {
        state.offerIndex = Number(dot.dataset.offerDot);
        updateOfferCarouselPosition(true);
        startOfferAutoplay();
      });
    });
  }

  function shiftTrack(trackEl, cardSelector, index, animate = true) {
    const card = trackEl?.querySelector(cardSelector);
    if (!trackEl || !card) return;
    const gapPx = 16;
    const cardWidth = card.getBoundingClientRect().width;
    trackEl.style.transition = animate
      ? 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)'
      : 'none';
    trackEl.style.transform = `translateX(-${index * (cardWidth + gapPx)}px)`;
  }

  function updateOfferCarouselPosition(animate = true) {
    shiftTrack(dom.dualOffersGrid, '.offer-card', state.offerIndex, animate);

    const activeDotIdx = state.offerIndex % OFFERS.length;
    dom.offerDots?.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeDotIdx);
    });
  }

  function stepOfferCarousel(delta) {
    if (delta < 0 && state.offerIndex === 0) {
      state.offerIndex = OFFERS.length;
      updateOfferCarouselPosition(false);
      // Force layout flush before animating backward
      void dom.dualOffersGrid.offsetWidth;
    }

    state.offerIndex += delta;
    updateOfferCarouselPosition(true);

    if (state.offerIndex >= OFFERS.length) {
      setTimeout(() => {
        if (state.offerIndex >= OFFERS.length) {
          state.offerIndex = 0;
          updateOfferCarouselPosition(false);
        }
      }, 660);
    }
  }

  function startOfferAutoplay() {
    clearInterval(state.offerTimer);
    state.offerTimer = setInterval(() => {
      stepOfferCarousel(1);
    }, 3200);
  }

  function handleOfferAction(action) {
    if (!action) return;
    if (action.type === 'view') {
      navigateTo(action.view);
      return;
    }
    if (action.type === 'filterBestSeller') {
      switchView('home');
      setNavActive('home');
      setBestSellerCategory(action.category);
      document.getElementById(action.scrollTarget)?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // ------------------------------------------------------------------------
  // 7. Featured Collections Bento Grid ("Good things, in every handful.")
  // ------------------------------------------------------------------------

  function renderBentoCollections() {
    dom.bentoCollectionsGrid.innerHTML = BENTO_COLLECTIONS.map(
      (tile) => `
      <button
        type="button"
        class="pl-cat-card ${state.activeBentoId === tile.id ? 'is-active' : ''}"
        data-bento-id="${tile.id}"
        data-bento-cat="${tile.category}"
      >
        <div class="pl-cat-media">
          <img src="${tile.image}" alt="${escapeHtml(tile.title)}" />
        </div>
        <div class="pl-cat-body">
          <span class="pl-cat-eyebrow">${escapeHtml(tile.eyebrow)}</span>
          <span class="pl-cat-title">${escapeHtml(tile.title)}</span>
          <span class="pl-cat-cta">Explore &rarr;</span>
        </div>
      </button>
    `
    ).join('');

    dom.bentoCollectionsGrid.querySelectorAll('[data-bento-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeBentoId = btn.dataset.bentoId;
        renderBentoCollections();
        setBestSellerCategory(btn.dataset.bentoCat);
        document.getElementById('bestSellingSection')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  // ------------------------------------------------------------------------
  // 8. Clean 4-Column Product Card Component (Matches Reference Screenshot)
  // ------------------------------------------------------------------------

  function resolveProductImage(rawUrl, title = '', slug = '') {
    const url = String(rawUrl || '').trim();
    if (
      url &&
      (url.startsWith('assets/prod-') ||
        url.startsWith('/assets/prod-') ||
        url.startsWith('http://') ||
        url.startsWith('https://') ||
        url.startsWith('data:image/'))
    ) {
      return url.startsWith('/assets/') ? url.slice(1) : url;
    }

    const hint = `${title} ${slug}`.toLowerCase();
    if (hint.includes('almond')) return 'assets/prod-almonds.jpg';
    if (hint.includes('cashew')) return 'assets/prod-cashews.jpg';
    if (hint.includes('walnut')) return 'assets/prod-walnuts.jpg';
    if (hint.includes('pistachio')) return 'assets/prod-pistachios.jpg';
    if (hint.includes('date') || hint.includes('medjool')) return 'assets/prod-medjool-dates.jpg';
    if (hint.includes('fig')) return 'assets/prod-dried-figs.jpg';
    if (hint.includes('chia')) return 'assets/prod-chia-seeds.jpg';
    if (hint.includes('pumpkin')) return 'assets/prod-pumpkin-seeds.jpg';
    if (hint.includes('apricot')) return 'assets/prod-apricots.jpg';
    if (hint.includes('cranberr') || hint.includes('berr')) return 'assets/prod-cranberries.jpg';

    const urlHint = url.toLowerCase();
    if (urlHint.includes('almond')) return 'assets/prod-almonds.jpg';
    if (urlHint.includes('cashew')) return 'assets/prod-cashews.jpg';
    if (urlHint.includes('walnut')) return 'assets/prod-walnuts.jpg';
    if (urlHint.includes('pistachio')) return 'assets/prod-pistachios.jpg';
    if (urlHint.includes('date')) return 'assets/prod-medjool-dates.jpg';
    if (urlHint.includes('fig')) return 'assets/prod-dried-figs.jpg';
    if (urlHint.includes('chia')) return 'assets/prod-chia-seeds.jpg';
    if (urlHint.includes('pumpkin')) return 'assets/prod-pumpkin-seeds.jpg';
    if (urlHint.includes('apricot')) return 'assets/prod-apricots.jpg';
    if (urlHint.includes('berr')) return 'assets/prod-cranberries.jpg';

    return 'assets/prod-mixed-nuts.jpg';
  }

  function getSelectedOption(product) {
    const vIdx = state.selectedVariants[product.id] || 0;
    const sIdx = state.selectedStyles[product.id] || 0;
    const variant = product.variants[vIdx] || product.variants[0];
    const style = product.styles[sIdx] || product.styles[0];
    const cartKey = `${product.id}__${variant.label}__${style}`;
    return { vIdx, sIdx, variant, style, cartKey };
  }

  function createProductCardHTML(product) {
    const { vIdx, variant } = getSelectedOption(product);
    const isFav = state.favorites.includes(product.id);
    const badgeClass = product.badgeType === 'deal' ? 'product-badge--deal' : '';
    const safeImage = resolveProductImage(product.image, product.name, product.id);

    return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-media-wrap">
          <div class="product-media">
            <img
              src="${safeImage}"
              alt="${escapeHtml(product.name)}"
              data-quick-view="${product.id}"
              loading="lazy"
              onerror="this.onerror=null;this.src='assets/prod-almonds.jpg';"
            />
            <span class="pl-card-hover-text" data-quick-view="${product.id}">Quick View &rarr;</span>
          </div>
          ${product.badge ? `<span class="product-badge ${badgeClass}">${escapeHtml(product.badge)}</span>` : ''}
          <button
            type="button"
            class="fav-btn ${isFav ? 'is-faved' : ''}"
            data-fav-toggle="${product.id}"
            aria-label="Favorite ${escapeHtml(product.name)}"
          >
            ${isFav ? '&#9829;' : '&#9825;'}
          </button>
        </div>

        <div class="product-info">
          <span class="product-cat-label">${escapeHtml(formatCategoryLabel(product.category))}</span>
          <h3 class="product-title" data-quick-view="${product.id}">${escapeHtml(product.name)}</h3>
          <div class="product-rating-row">
            <span class="product-rating-star">&#9733;</span> ${product.rating}
            <span style="color: var(--text-muted);">(${product.reviews})</span>
          </div>
          <div class="pl-card-weights">
            ${product.variants
              .map(
                (v, i) => `
              <button
                type="button"
                class="mini-weight-chip ${i === vIdx ? 'is-selected' : ''}"
                data-variant-product="${product.id}"
                data-variant-idx="${i}"
              >
                ${escapeHtml(v.label)}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="product-footer">
            <div class="price-group">
              <span class="price-current">₹${Math.round(variant.price).toLocaleString('en-IN')}</span>
              ${
                variant.compareAt
                  ? `<span class="price-compare">₹${Math.round(variant.compareAt).toLocaleString('en-IN')}</span>`
                  : ''
              }
            </div>
            <button
              type="button"
              class="add-pill-btn"
              data-add-cart="${product.id}"
              aria-label="Add ${escapeHtml(product.name)} to bag"
              title="Add to Bag"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function bindProductCardEvents(container) {
    if (!container) return;

    container.querySelectorAll('[data-variant-product]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.selectedVariants[btn.dataset.variantProduct] = Number(btn.dataset.variantIdx);
        refreshAllVisibleProductGrids();
      });
    });

    container.querySelectorAll('[data-fav-toggle]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(btn.dataset.favToggle);
      });
    });

    container.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.addCart));
    });

    container.querySelectorAll('[data-quick-view]').forEach((el) => {
      el.addEventListener('click', () => openQuickView(el.dataset.quickView));
    });
  }

  function formatCategoryLabel(cat) {
    const map = {
      nuts: 'Nuts',
      seeds: 'Seeds',
      dryfruits: 'Dry Fruits'
    };
    return map[cat] || 'Pantry';
  }

  function toggleFavorite(productId) {
    const idx = state.favorites.indexOf(productId);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast('Removed from favorites');
    } else {
      state.favorites.push(productId);
      showToast('Saved to favorites');
    }
    state.favorites = Array.from(new Set(state.favorites));
    saveJSON('nutty_girl_favs', state.favorites);
    updateWishlistBadge(true);
    refreshAllVisibleProductGrids();
  }

  function popBadge(badgeEl) {
    if (!badgeEl) return;
    badgeEl.classList.remove('is-popping');
    void badgeEl.offsetWidth;
    badgeEl.classList.add('is-popping');
  }

  function pulseElement(el, className = 'pl-grid-swap') {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function syncFavoritesWithCatalog() {
    const validIds = new Set(PRODUCTS.map((p) => p.id));
    const cleaned = Array.from(new Set(state.favorites)).filter((id) => validIds.has(id));
    if (cleaned.length !== state.favorites.length) {
      state.favorites = cleaned;
      saveJSON('nutty_girl_favs', state.favorites);
    }
    updateWishlistBadge(false);
  }

  function updateWishlistBadge(animate = true) {
    const activeFavCount = PRODUCTS.filter((p) => state.favorites.includes(p.id)).length;
    dom.wishlistCountBadge.textContent = String(activeFavCount);
    if (animate) popBadge(dom.wishlistCountBadge);
  }

  function refreshAllVisibleProductGrids() {
    renderBestSellers(false);
    if (state.activeView === 'products') renderProductsPage();
    if (state.activeView === 'about') renderAboutProducts();
    if (state.activeView === 'deals') renderDealsView();
    if (state.activeView === 'store') renderStoreProducts();
  }

  // ------------------------------------------------------------------------
  // 9. Dynamically Moving Products Row ("Pantry favourites", no arrows/toggle)
  // ------------------------------------------------------------------------

  function getProductsByCategory(category) {
    if (category === 'favorites') {
      return PRODUCTS.filter((p) => state.favorites.includes(p.id));
    }
    if (category === 'all') {
      return PRODUCTS;
    }
    return PRODUCTS.filter((p) => p.category === category);
  }

  function getFilteredBestSellers() {
    return getProductsByCategory(state.bestSellerCategory);
  }

  function getBestSellerCols() {
    if (window.innerWidth <= 520) return 1;
    if (window.innerWidth <= 780) return 2;
    if (window.innerWidth <= 1040) return 3;
    return 4;
  }

  function setBestSellerCategory(category) {
    state.bestSellerCategory = category;
    state.bestSellerIndex = 0;
    dom.bestSellerFilters.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.category === category);
    });
    renderBestSellers(true);
    pulseElement(dom.bestSellerTrack);
    startBestSellerAutoMove();
  }

  function renderBestSellers(resetPosition = true) {
    const items = getFilteredBestSellers();

    if (items.length === 0) {
      clearInterval(state.bestSellerTimer);
      dom.bestSellerTrack.innerHTML = `
        <div style="grid-column: 1 / -1; width: 100%; padding: 2.2rem; text-align: center; background: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: 4px;">
          <p style="margin: 0 0 0.7rem; font-size: 0.9rem; color: var(--text-secondary);">No saved favorites yet — tap the heart icon on any product card.</p>
          <button type="button" id="resetBestSellerFiltersBtn" class="btn btn-dark">Show All Products</button>
        </div>
      `;
      dom.bestSellerTrack.style.transform = 'translateX(0)';
      document.getElementById('resetBestSellerFiltersBtn')?.addEventListener('click', () => {
        setBestSellerCategory('all');
      });
      return;
    }

    const visibleCols = getBestSellerCols();
    const shouldLoop = items.length > visibleCols;
    const displayList = shouldLoop ? [...items, ...items.slice(0, visibleCols)] : items;

    dom.bestSellerTrack.innerHTML = displayList.map(createProductCardHTML).join('');
    bindProductCardEvents(dom.bestSellerTrack);

    if (resetPosition || !shouldLoop || state.bestSellerIndex >= items.length) {
      state.bestSellerIndex = 0;
    }
    shiftTrack(dom.bestSellerTrack, '.product-card', state.bestSellerIndex, false);
  }

  function stepBestSellers() {
    const items = getFilteredBestSellers();
    const visibleCols = getBestSellerCols();
    if (items.length <= visibleCols) return;

    state.bestSellerIndex += 1;
    shiftTrack(dom.bestSellerTrack, '.product-card', state.bestSellerIndex, true);

    if (state.bestSellerIndex >= items.length) {
      setTimeout(() => {
        if (state.bestSellerIndex >= items.length) {
          state.bestSellerIndex = 0;
          shiftTrack(dom.bestSellerTrack, '.product-card', 0, false);
        }
      }, 660);
    }
  }

  function startBestSellerAutoMove() {
    clearInterval(state.bestSellerTimer);
    const items = getFilteredBestSellers();
    if (items.length <= getBestSellerCols()) return;
    state.bestSellerTimer = setInterval(stepBestSellers, 2800);
  }

  // ------------------------------------------------------------------------
  // 10. Custom Mix Builder Modal + Gemini AI Mix Chef & Blend Studio
  // ------------------------------------------------------------------------

  function isAnyModalOrDrawerOpen() {
    return (
      dom.cartDrawer.classList.contains('is-open') ||
      dom.quickViewModal.classList.contains('is-open') ||
      Boolean(dom.mixBuilderModal?.classList.contains('is-open')) ||
      dom.aiConciergeModal?.classList.contains('is-open') ||
      Boolean(dom.checkoutModal?.classList.contains('is-open')) ||
      Boolean(dom.orderSuccessModal?.classList.contains('is-open'))
    );
  }

  function syncBackdropOverlay() {
    dom.backdropOverlay.classList.toggle('is-open', isAnyModalOrDrawerOpen());
  }

  function getGeminiBaseCandidates() {
    if (window.location.protocol === 'file:') {
      return ['http://localhost:3000'];
    }
    if (window.location.port === '3000') {
      return [''];
    }
    return ['', 'http://localhost:3000'];
  }

  async function geminiFetch(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (state.aiSessionKey) {
      headers['x-gemini-api-key'] = state.aiSessionKey;
    }

    let lastNetworkError = null;
    for (const base of getGeminiBaseCandidates()) {
      try {
        const res = await fetch(`${base}${endpoint}`, {
          ...options,
          headers
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          if (base === '' && res.status === 404) continue;
          throw new Error(`Unexpected response (${res.status}) from ${base || 'local server'}.`);
        }
        const payload = await res.json();
        if (!res.ok || payload.ok === false) {
          const err = new Error(payload.error || `Request failed (${res.status})`);
          err.needsApiKey = Boolean(payload.needsApiKey);
          throw err;
        }
        return payload;
      } catch (err) {
        if (err instanceof TypeError) {
          lastNetworkError = err;
          continue;
        }
        throw err;
      }
    }

    const offlineErr = new Error(
      'Cannot reach the Nutty Girl Gemini server. Run "npm install && npm start" and open http://localhost:3000.'
    );
    offlineErr.isOffline = true;
    offlineErr.cause = lastNetworkError;
    throw offlineErr;
  }

  async function refreshGeminiStatus() {
    try {
      const data = await geminiFetch('/api/gemini/status', { method: 'GET' });
      state.aiStatus = {
        checked: true,
        online: true,
        configured: Boolean(data.configured)
      };
    } catch {
      state.aiStatus = {
        checked: true,
        online: false,
        configured: false
      };
    }
  }

  function renderGeminiKeySetupHTML(contextName) {
    if (!state.aiStatus.checked) return '';
    if (!state.aiStatus.online) {
      return `
        <div class="pl-ai-status-box">
          <strong>Start the Nutty Girl Gemini Server</strong>
          <span>Run <code>npm install &amp;&amp; npm start</code> inside the project folder and open <code>http://localhost:3000</code> to activate ${escapeHtml(contextName)}.</span>
        </div>
      `;
    }
    if (!state.aiStatus.configured && !state.aiSessionKey) {
      return `
        <div class="pl-ai-status-box">
          <strong>Connect Your Gemini API Key</strong>
          <span>Add <code>GEMINI_API_KEY=...</code> to <code>.env</code> and restart, or paste a temporary key for this browser session:</span>
          <div class="pl-ai-key-row">
            <input type="password" data-ai-session-key-input placeholder="AIza... (session only, never saved to disk)" autocomplete="off" />
            <button type="button" class="btn btn-dark" data-ai-save-key style="padding: 0.42rem 0.95rem; font-size: 0.78rem;">Use Key</button>
          </div>
        </div>
      `;
    }
    return '';
  }

  function bindGeminiKeySetupEvents(container, rerenderFn) {
    const saveBtn = container.querySelector('[data-ai-save-key]');
    const keyInput = container.querySelector('[data-ai-session-key-input]');
    if (!saveBtn || !keyInput) return;
    const applyKey = () => {
      const val = keyInput.value.trim();
      if (!val) {
        showToast('Paste a Gemini API key first');
        return;
      }
      state.aiSessionKey = val;
      saveSessionValue('nutty_girl_gemini_key', val);
      state.aiMixError = '';
      state.aiMixImageError = '';
      state.aiChatError = '';
      showToast('Session Gemini API key saved');
      rerenderFn();
    };
    saveBtn.addEventListener('click', applyKey);
    keyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyKey();
      }
    });
  }

  function openAiLightbox(src, caption) {
    if (!src || !dom.aiImageLightbox) return;
    dom.aiLightboxImg.src = src;
    dom.aiLightboxCaption.textContent = caption || 'Custom Harvest Blend';
    dom.aiImageLightbox.classList.add('is-open');
  }

  function closeAiLightbox() {
    dom.aiImageLightbox?.classList.remove('is-open');
  }

  async function requestAiMixCraft(promptText) {
    const clean = String(promptText || '').trim();
    if (!clean) {
      showToast('Describe your craving or nutrition goal first');
      return;
    }
    state.aiMixPrompt = clean;
    state.aiMixLoading = true;
    state.aiMixError = '';
    state.aiMixImageUrl = '';
    state.aiMixImageError = '';
    renderMixBuilder();

    try {
      const res = await geminiFetch('/api/gemini/mix', {
        method: 'POST',
        body: JSON.stringify({
          prompt: clean,
          preferredSize: state.mixSize
        })
      });
      state.aiMixChef = res.mix;
      if (Array.isArray(res.mix?.ingredientIds) && res.mix.ingredientIds.length === 3) {
        state.mixSelection = [...res.mix.ingredientIds];
      }
      if (res.mix?.recommendedSize === '600g' || res.mix?.recommendedSize === '300g') {
        state.mixSize = res.mix.recommendedSize;
      }
      state.aiStatus.online = true;
      showToast(`Crafted "${res.mix?.blendName || 'Custom Blend'}" with Gemini!`);
    } catch (err) {
      state.aiMixError = err.message || 'Could not craft custom mix.';
      if (err.isOffline) state.aiStatus.online = false;
    } finally {
      state.aiMixLoading = false;
      renderMixBuilder();
    }
  }

  async function requestAiMixImage() {
    if (state.mixSelection.length < 3) {
      showToast('Pick 3 ingredients first');
      return;
    }
    state.aiMixImageLoading = true;
    state.aiMixImageError = '';
    renderMixBuilder();

    try {
      const res = await geminiFetch('/api/gemini/mix-image', {
        method: 'POST',
        body: JSON.stringify({
          ingredientIds: state.mixSelection,
          blendName: state.aiMixChef?.blendName || 'Custom Harvest Blend',
          size: state.mixSize
        })
      });
      state.aiMixImageUrl = res.imageDataUrl;
      state.aiStatus.online = true;
      showToast('Generated blend studio photo!');
    } catch (err) {
      state.aiMixImageError = err.message || 'Could not generate blend photo.';
      if (err.isOffline) state.aiStatus.online = false;
    } finally {
      state.aiMixImageLoading = false;
      renderMixBuilder();
    }
  }

  async function openMixBuilder(initialAiPrompt = '') {
    closeCart();
    closeQuickView();
    closeAiConcierge();
    if (typeof initialAiPrompt === 'string' && initialAiPrompt.trim()) {
      state.aiMixPrompt = initialAiPrompt.trim();
    }
    renderMixBuilder();
    dom.mixBuilderModal?.classList.add('is-open');
    syncBackdropOverlay();
    await refreshGeminiStatus();
    if (dom.mixBuilderModal?.classList.contains('is-open')) {
      renderMixBuilder();
    }
  }

  function closeMixBuilder() {
    dom.mixBuilderModal?.classList.remove('is-open');
    syncBackdropOverlay();
  }

  function renderMixBuilder() {
    const mixable = PRODUCTS;
    const picked = state.mixSelection
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);

    const basePrice = state.mixSize === '600g' ? 999 : 599;
    const perPart = state.mixSize === '600g' ? '200g' : '100g';
    const mixTitle = state.aiMixChef?.blendName || 'Custom Harvest Blend';

    dom.mixBuilderContent.innerHTML = `
      <div class="pl-ai-chef-panel">
        <div class="pl-ai-chef-head">
          <div>
            <span class="pl-nutmobile-cta-tag" style="margin-right: 0.45rem;">Gemini 3.8 Flash</span>
            <strong style="font-size: 0.84rem; color: var(--pl-sky-soft);">AI Mix Sommelier</strong>
          </div>
          <span style="font-size: 0.74rem; color: var(--pl-sky);">Auto-picks 3 fresh ingredients &amp; pouch size</span>
        </div>
        <h3 class="pl-ai-chef-title">Tell Gemini What You Are Craving</h3>
        <form id="aiMixChefForm" class="pl-ai-prompt-row" style="margin-top: 0.55rem;">
          <input
            type="text"
            id="aiMixPromptInput"
            class="pl-ai-prompt-input"
            value="${escapeHtml(state.aiMixPrompt)}"
            placeholder="e.g., High-protein post-workout crunch with natural caramel sweetness..."
            aria-label="Describe your ideal nut mix"
          />
          <button type="submit" class="btn btn-gold" ${state.aiMixLoading ? 'disabled' : ''}>
            ${state.aiMixLoading ? 'Crafting...' : 'Craft With Gemini &rarr;'}
          </button>
        </form>
        <div class="pl-ai-chips">
          <button type="button" class="pl-ai-chip" data-ai-mix-chip="Post-workout high protein with crisp crunch">Post-Workout Protein</button>
          <button type="button" class="pl-ai-chip" data-ai-mix-chip="Sweet and salty movie night trail mix">Movie Night Crunch</button>
          <button type="button" class="pl-ai-chip" data-ai-mix-chip="Omega-3 brain boost for studying">Omega-3 Brain Fuel</button>
          <button type="button" class="pl-ai-chip" data-ai-mix-chip="Zero added sugar caramel energy snack">Zero-Sugar Energy</button>
        </div>
        ${state.aiMixError ? `<p style="margin: 0.65rem 0 0; font-size: 0.82rem; color: #ffd4d4;">${escapeHtml(state.aiMixError)}</p>` : ''}
        ${
          state.aiMixChef
            ? `
          <div class="pl-ai-mix-card">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <h4>${escapeHtml(state.aiMixChef.blendName)}</h4>
              <span class="pl-count-pill" style="font-size: 0.72rem; padding: 0.2rem 0.65rem;">AI Selected &bull; ${escapeHtml(state.aiMixChef.recommendedSize)}</span>
            </div>
            <p class="pl-ai-mix-meta"><strong>Tasting Notes:</strong> ${escapeHtml(state.aiMixChef.tastingNotes)}</p>
            <p class="pl-ai-mix-meta"><strong>Nutrition:</strong> ${escapeHtml(state.aiMixChef.nutritionHighlight)}</p>
            <p class="pl-ai-mix-meta"><strong>Serving Idea:</strong> ${escapeHtml(state.aiMixChef.servingIdea)}</p>
          </div>
        `
            : ''
        }
      </div>

      ${renderGeminiKeySetupHTML('Gemini AI Mix Chef')}

      <div class="mix-grid">
        <div>
          <p style="margin: 0 0 0.7rem; font-size: 0.84rem; color: var(--text-secondary);">
            Choose 3 nuts, seeds or dry fruits (${picked.length}/3):
          </p>
          <div class="mix-picker-list">
            ${mixable
              .map((p) => {
                const isPicked = state.mixSelection.includes(p.id);
                return `
                  <button type="button" class="mix-ingredient-btn ${isPicked ? 'is-picked' : ''}" data-mix-id="${p.id}">
                    <img src="${p.image}" alt="${escapeHtml(p.name)}" />
                    <div>
                      <strong style="display: block; font-size: 0.82rem;">${escapeHtml(p.name)}</strong>
                      <span style="font-size: 0.7rem; color: var(--text-muted);">${escapeHtml(p.macros)}</span>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="mix-pouch-preview">
          <span class="section-eyebrow" style="margin-bottom: 0.2rem;">Your 3-Layer Pouch</span>
          <h3 style="font-family: var(--font-display); margin: 0 0 0.25rem; font-size: 1.35rem;">
            ${escapeHtml(mixTitle)}
          </h3>
          <p style="margin: 0; font-size: 0.78rem; color: var(--text-secondary);">
            ${perPart} of each selected ingredient packed fresh.
          </p>

          <div class="mix-layer-bar">
            ${picked
              .map(
                (p) =>
                  `<div class="mix-layer-seg" style="width: ${100 / Math.max(1, picked.length)}%; background: ${p.color};"></div>`
              )
              .join('')}
          </div>

          <ul style="list-style: none; padding: 0; margin: 0 0 0.9rem; display: grid; gap: 0.35rem;">
            ${picked
              .map(
                (p) => `
              <li style="display: flex; justify-content: space-between; font-size: 0.8rem; padding: 0.32rem 0.5rem; background: #fff; border: 1px solid var(--border-hairline);">
                <span><strong>${perPart}</strong> ${escapeHtml(p.name)}</span>
                <span style="color: var(--accent-sage); font-weight: 700;">Selected</span>
              </li>
            `
              )
              .join('')}
          </ul>

          <div class="variant-row" style="margin-bottom: 0.95rem;">
            <button type="button" class="variant-chip ${state.mixSize === '300g' ? 'is-selected' : ''}" data-mix-size="300g">300g — ₹599</button>
            <button type="button" class="variant-chip ${state.mixSize === '600g' ? 'is-selected' : ''}" data-mix-size="600g">600g — ₹999</button>
          </div>

          <div style="display: grid; gap: 0.55rem;">
            <button
              type="button"
              id="addCustomMixBtn"
              class="btn btn-dark"
              style="width: 100%;"
              ${picked.length < 3 ? 'disabled' : ''}
            >
              ${picked.length === 3 ? `Add Custom Mix (₹${basePrice})` : `Pick ${3 - picked.length} more`}
            </button>
            <button
              type="button"
              id="generateMixImageBtn"
              class="btn btn-outline"
              style="width: 100%;"
              ${picked.length < 3 || state.aiMixImageLoading ? 'disabled' : ''}
            >
              ${state.aiMixImageLoading ? 'Generating Big Studio Photo...' : 'Preview Big Blend Photo (Nano Banana 2.1)'}
            </button>
          </div>
          ${state.aiMixImageError ? `<p style="margin: 0.6rem 0 0; font-size: 0.78rem; color: var(--accent-berry);">${escapeHtml(state.aiMixImageError)}</p>` : ''}
        </div>
      </div>

      ${
        state.aiMixImageUrl
          ? `
        <div class="pl-ai-blend-photo-card">
          <div class="pl-ai-blend-photo-head">
            <div>
              <span class="pl-nutmobile-cta-tag" style="margin-right: 0.45rem;">Nano Banana 2.1</span>
              <strong style="font-size: 0.9rem;">${escapeHtml(mixTitle)} (${escapeHtml(state.mixSize)})</strong>
            </div>
            <button type="button" id="expandMixPhotoBtn" class="btn btn-gold" style="padding: 0.34rem 0.9rem; font-size: 0.76rem;">
              View Full Size &rarr;
            </button>
          </div>
          <div class="pl-ai-blend-photo-frame" id="mixPhotoPreviewFrame" title="Click to expand full size">
            <img src="${state.aiMixImageUrl}" alt="${escapeHtml(mixTitle)} studio photo generated by Gemini" />
          </div>
        </div>
      `
          : ''
      }
    `;

    bindGeminiKeySetupEvents(dom.mixBuilderContent, renderMixBuilder);

    document.getElementById('aiMixChefForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('aiMixPromptInput')?.value || '';
      requestAiMixCraft(val);
    });

    dom.mixBuilderContent.querySelectorAll('[data-ai-mix-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const val = chip.dataset.aiMixChip || '';
        state.aiMixPrompt = val;
        requestAiMixCraft(val);
      });
    });

    dom.mixBuilderContent.querySelectorAll('[data-mix-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.mixId;
        if (state.mixSelection.includes(id)) {
          state.mixSelection = state.mixSelection.filter((x) => x !== id);
        } else if (state.mixSelection.length < 3) {
          state.mixSelection.push(id);
        } else {
          state.mixSelection.shift();
          state.mixSelection.push(id);
        }
        state.aiMixChef = null;
        state.aiMixImageUrl = '';
        renderMixBuilder();
      });
    });

    dom.mixBuilderContent.querySelectorAll('[data-mix-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mixSize = btn.dataset.mixSize;
        renderMixBuilder();
      });
    });

    document.getElementById('generateMixImageBtn')?.addEventListener('click', requestAiMixImage);
    document.getElementById('expandMixPhotoBtn')?.addEventListener('click', () => {
      openAiLightbox(state.aiMixImageUrl, `${mixTitle} (${state.mixSize})`);
    });
    document.getElementById('mixPhotoPreviewFrame')?.addEventListener('click', () => {
      openAiLightbox(state.aiMixImageUrl, `${mixTitle} (${state.mixSize})`);
    });

    document.getElementById('addCustomMixBtn')?.addEventListener('click', () => {
      if (picked.length < 3) return;
      const summary = picked.map((p) => p.name.split(' ').slice(-1)[0]).join(' + ');
      const customPrefix = state.aiMixChef?.blendName ? `${state.aiMixChef.blendName}` : 'Custom Mix';
      const key = `custom-mix__${state.mixSize}__${picked.map((p) => p.id).join('-')}`;
      const existing = state.cart.find((c) => c.key === key);
      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({
          key,
          productId: 'custom-mix',
          name: `${customPrefix} (${summary})`,
          variantLabel: state.mixSize,
          styleLabel: state.aiMixChef ? 'Gemini AI Blend' : 'Fresh Blend',
          price: basePrice,
          image: picked[0].image,
          qty: 1
        });
      }
      saveJSON('nutty_girl_cart', state.cart);
      renderCart();
      closeMixBuilder();
      openCart();
      showToast(`${customPrefix} added to your bag`);
    });
  }

  // ------------------------------------------------------------------------
  // 10B. Nutty AI Pantry Concierge (Stateful Interactions API Chat)
  // ------------------------------------------------------------------------

  function getCartSummaryText() {
    if (state.cart.length === 0) return 'Empty';
    return state.cart
      .map((item) => `${item.qty}x ${item.name} (${item.variantLabel}, ₹${Math.round(item.price)})`)
      .join('; ');
  }

  async function sendAiConciergeMessage(text) {
    const clean = String(text || '').trim();
    if (!clean || state.aiChatLoading) return;

    state.aiChatMessages.push({
      role: 'user',
      text: clean
    });
    state.aiChatLoading = true;
    state.aiChatError = '';
    renderAiConcierge();

    try {
      const res = await geminiFetch('/api/gemini/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: clean,
          previousInteractionId: state.aiInteractionId || undefined,
          cartSummary: getCartSummaryText()
        })
      });
      state.aiInteractionId = res.interactionId || state.aiInteractionId;
      state.aiChatMessages.push({
        role: 'assistant',
        text: res.answer?.reply || 'Here are some Nutty Girl picks for you!',
        recommendedProductIds: res.answer?.recommendedProductIds || [],
        suggestedMixPrompt: res.answer?.suggestedMixPrompt || ''
      });
      state.aiStatus.online = true;
    } catch (err) {
      state.aiChatError = err.message || 'Nutty AI could not reply right now.';
      if (err.isOffline) state.aiStatus.online = false;
    } finally {
      state.aiChatLoading = false;
      renderAiConcierge();
      const log = dom.aiConciergeContent?.querySelector('.pl-ai-chat-log');
      if (log) log.scrollTop = log.scrollHeight;
    }
  }

  function resetAiConcierge() {
    state.aiChatMessages = [];
    state.aiInteractionId = '';
    state.aiChatError = '';
    renderAiConcierge();
  }

  async function openAiConcierge() {
    closeCart();
    closeQuickView();
    closeMixBuilder();
    renderAiConcierge();
    dom.aiConciergeModal?.classList.add('is-open');
    syncBackdropOverlay();
    await refreshGeminiStatus();
    if (dom.aiConciergeModal?.classList.contains('is-open')) {
      renderAiConcierge();
      document.getElementById('aiChatInput')?.focus();
    }
  }

  function closeAiConcierge() {
    dom.aiConciergeModal?.classList.remove('is-open');
    syncBackdropOverlay();
  }

  function renderAiConcierge() {
    if (!dom.aiConciergeContent) return;

    const messagesHtml =
      state.aiChatMessages.length === 0
        ? `
        <div class="pl-ai-msg pl-ai-msg--assistant">
          <span class="pl-ai-msg-role">Shell-o from Nutty AI</span>
          <span>Ask me about high-protein nuts, Omega-3 seeds, promo codes, 5-minute recipes, or building your custom mix—I remember your conversation across turns.</span>
        </div>
      `
        : state.aiChatMessages
            .map((msg) => {
              if (msg.role === 'user') {
                return `
                  <div class="pl-ai-msg pl-ai-msg--user">
                    <span class="pl-ai-msg-role">You</span>
                    <span>${escapeHtml(msg.text)}</span>
                  </div>
                `;
              }
              const recs = (msg.recommendedProductIds || [])
                .map((id) => resolveProduct(id))
                .filter(Boolean);
              const recCardsHtml = recs.length
                ? `
                  <div class="pl-ai-rec-grid">
                    ${recs
                      .map((p) => {
                        const { variant } = getSelectedOption(p);
                        return `
                          <div class="pl-ai-rec-card">
                            <img src="${p.image}" alt="${escapeHtml(p.name)}" />
                            <div style="min-width: 0; flex: 1;">
                              <strong style="display: block; font-size: 0.8rem;">${escapeHtml(p.name)}</strong>
                              <span style="display: block; font-size: 0.7rem; color: var(--text-muted);">${escapeHtml(variant.label)} &bull; ₹${Math.round(variant.price)}</span>
                              <div class="pl-ai-rec-actions">
                                <button type="button" class="pl-ai-rec-btn" data-ai-qv="${p.id}">View</button>
                                <button type="button" class="pl-ai-rec-btn pl-ai-rec-btn--primary" data-ai-add="${p.id}">+ Bag</button>
                              </div>
                            </div>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                `
                : '';

              const mixBtnHtml = msg.suggestedMixPrompt
                ? `
                  <div>
                    <button type="button" class="btn btn-gold" data-ai-open-mix="${escapeHtml(msg.suggestedMixPrompt)}" style="padding: 0.4rem 0.95rem; font-size: 0.76rem;">
                      Craft This Mix in Builder &rarr;
                    </button>
                  </div>
                `
                : '';

              return `
                <div class="pl-ai-msg pl-ai-msg--assistant">
                  <span class="pl-ai-msg-role">Nutty AI Concierge</span>
                  <span>${escapeHtml(msg.text)}</span>
                  ${recCardsHtml}
                  ${mixBtnHtml}
                </div>
              `;
            })
            .join('');

    dom.aiConciergeContent.innerHTML = `
      ${renderGeminiKeySetupHTML('Nutty AI Concierge')}
      <div class="pl-ai-chips" style="margin-top: 0;">
        <button type="button" class="pl-ai-chip" style="background: var(--bg-espresso); color: var(--accent-caramel);" data-ai-chat-chip="Which Nutty Girl items have the highest protein?">Highest protein picks?</button>
        <button type="button" class="pl-ai-chip" style="background: var(--bg-espresso); color: var(--accent-caramel);" data-ai-chat-chip="Compare Almond Reserve vs Royal Cashews">Almonds vs Cashews</button>
        <button type="button" class="pl-ai-chip" style="background: var(--bg-espresso); color: var(--accent-caramel);" data-ai-chat-chip="Give me a 5-minute energy bite recipe using Medjool Dates and Chia">5-min date &amp; chia recipe</button>
        <button type="button" class="pl-ai-chip" style="background: var(--bg-espresso); color: var(--accent-caramel);" data-ai-chat-chip="What is the best deal under ₹500?">Best deal under ₹500</button>
      </div>

      <div class="pl-ai-chat-log" aria-live="polite">
        ${messagesHtml}
        ${
          state.aiChatLoading
            ? `<div class="pl-ai-msg pl-ai-msg--assistant"><span class="pl-ai-msg-role">Nutty AI Concierge</span><span>Thinking with Gemini 3.8 Flash...</span></div>`
            : ''
        }
      </div>

      ${state.aiChatError ? `<p style="margin: 0; font-size: 0.82rem; color: var(--accent-berry); font-weight: 700;">${escapeHtml(state.aiChatError)}</p>` : ''}

      <form id="aiChatForm" class="pl-ai-chat-form">
        <input
          type="text"
          id="aiChatInput"
          class="pl-ai-chat-input"
          placeholder="Ask about nutrition, recipes, gifting bundles, or custom mixes..."
          aria-label="Ask Nutty AI Concierge"
          ${state.aiChatLoading ? 'disabled' : ''}
        />
        <button type="submit" class="btn btn-dark" ${state.aiChatLoading ? 'disabled' : ''}>
          ${state.aiChatLoading ? 'Sending...' : 'Ask Gemini &rarr;'}
        </button>
      </form>
    `;

    bindGeminiKeySetupEvents(dom.aiConciergeContent, renderAiConcierge);

    document.getElementById('aiChatForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('aiChatInput');
      const val = input?.value || '';
      if (input) input.value = '';
      sendAiConciergeMessage(val);
    });

    dom.aiConciergeContent.querySelectorAll('[data-ai-chat-chip]').forEach((chip) => {
      chip.addEventListener('click', () => {
        sendAiConciergeMessage(chip.dataset.aiChatChip || '');
      });
    });

    dom.aiConciergeContent.querySelectorAll('[data-ai-qv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeAiConcierge();
        openQuickView(btn.dataset.aiQv, true);
      });
    });

    dom.aiConciergeContent.querySelectorAll('[data-ai-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.aiAdd);
      });
    });

    dom.aiConciergeContent.querySelectorAll('[data-ai-open-mix]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.dataset.aiOpenMix || '';
        openMixBuilder(prompt);
        requestAiMixCraft(prompt);
      });
    });
  }

  // ------------------------------------------------------------------------
  // 11. Sub-Views & Instant Search
  // ------------------------------------------------------------------------

  function setProductsPageCategory(category) {
    state.productsCategory = category;
    dom.productsPageFilters?.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.prodCat === category);
    });
    renderProductsPage();
    pulseElement(dom.productsPageGrid);
  }

  function renderProductsPage() {
    const items = getProductsByCategory(state.productsCategory);
    if (dom.productsPageCount) {
      dom.productsPageCount.textContent = `${items.length} product${items.length === 1 ? '' : 's'}`;
    }

    if (items.length === 0) {
      dom.productsPageGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; background: var(--bg-surface); border: 1px solid var(--border-hairline); border-radius: 4px;">
          <p style="margin: 0 0 0.75rem; color: var(--text-secondary);">No saved products yet — tap the heart icon on any item.</p>
          <button type="button" id="resetProductsPageBtn" class="btn btn-dark">Show All Products</button>
        </div>
      `;
      document.getElementById('resetProductsPageBtn')?.addEventListener('click', () => {
        setProductsPageCategory('all');
      });
      return;
    }

    dom.productsPageGrid.innerHTML = items.map(createProductCardHTML).join('');
    bindProductCardEvents(dom.productsPageGrid);
  }

  function renderAboutProducts() {
    const picks = PRODUCTS.slice(0, 4);
    dom.aboutProductsGrid.innerHTML = picks.map(createProductCardHTML).join('');
    bindProductCardEvents(dom.aboutProductsGrid);
  }

  function renderDealsView() {
    renderDualOffers(dom.dealsOfferBanner, OFFERS.slice(0, 2), false);
    const deals = PRODUCTS.filter((p) => p.isDeal);
    dom.dealsProductsGrid.innerHTML = deals.map(createProductCardHTML).join('');
    bindProductCardEvents(dom.dealsProductsGrid);
  }

  function renderStoreProducts() {
    let list = [...PRODUCTS];

    if (state.storeCategory !== 'all') {
      list = list.filter((p) => p.category === state.storeCategory);
    }

    if (state.storeSearch.trim()) {
      const q = state.storeSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (state.storeSort === 'price-asc') {
      list.sort((a, b) => a.variants[0].price - b.variants[0].price);
    } else if (state.storeSort === 'price-desc') {
      list.sort((a, b) => b.variants[0].price - a.variants[0].price);
    } else if (state.storeSort === 'rating') {
      list.sort((a, b) => Number(b.rating) - Number(a.rating));
    }

    if (list.length === 0) {
      dom.storeProductsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; background: var(--bg-surface); border: 1px solid var(--border-hairline);">
          <p style="margin: 0 0 0.75rem;">No products matched &ldquo;${escapeHtml(state.storeSearch)}&rdquo;.</p>
          <button type="button" id="resetStoreFiltersBtn" class="btn btn-dark">Show All Products</button>
        </div>
      `;
      document.getElementById('resetStoreFiltersBtn')?.addEventListener('click', () => {
        state.storeSearch = '';
        state.storeCategory = 'all';
        dom.storeSearchInput.value = '';
        dom.storeCategoryPills.querySelectorAll('.filter-pill').forEach((p) => {
          p.classList.toggle('is-active', p.dataset.storeCat === 'all');
        });
        renderStoreProducts();
      });
      return;
    }

    dom.storeProductsGrid.innerHTML = list.map(createProductCardHTML).join('');
    bindProductCardEvents(dom.storeProductsGrid);
  }

  function renderInstantSearch(query) {
    const q = query.trim().toLowerCase();
    const matches = q
      ? PRODUCTS.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.shortDesc.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        ).slice(0, 6)
      : PRODUCTS.slice(0, 3);

    if (matches.length === 0) {
      dom.instantSearchResults.innerHTML = `<p style="margin: 0; font-size: 0.84rem; color: var(--text-muted);">No matches for &ldquo;${escapeHtml(query)}&rdquo;.</p>`;
      return;
    }

    dom.instantSearchResults.innerHTML = matches
      .map(
        (p) => `
      <div class="mini-search-card">
        <img src="${p.image}" alt="${escapeHtml(p.name)}" />
        <div style="flex: 1; min-width: 0;">
          <strong style="display: block; font-size: 0.82rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(p.name)}</strong>
          <span style="font-size: 0.74rem; color: var(--text-muted);">₹${Math.round(p.variants[0].price)} &bull; ${escapeHtml(p.variants[0].label)}</span>
        </div>
        <button type="button" class="add-circle-btn" data-instant-add="${p.id}" aria-label="Add ${escapeHtml(p.name)}">+</button>
      </div>
    `
      )
      .join('');

    dom.instantSearchResults.querySelectorAll('[data-instant-add]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.instantAdd));
    });
  }

  function renderHeroLiveSearch(query) {
    if (!dom.heroLiveSearchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) {
      dom.heroLiveSearchResults.classList.remove('is-open');
      dom.heroLiveSearchResults.innerHTML = '';
      return;
    }

    const matches = PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.macros.toLowerCase().includes(q)
    ).slice(0, 5);

    if (matches.length === 0) {
      dom.heroLiveSearchResults.innerHTML = `
        <div style="padding: 0.65rem 0.75rem; font-size: 0.84rem; color: var(--text-secondary);">
          No direct matches for &ldquo;${escapeHtml(query)}&rdquo; — press Enter to search full store.
        </div>
      `;
      dom.heroLiveSearchResults.classList.add('is-open');
      return;
    }

    dom.heroLiveSearchResults.innerHTML = matches
      .map((p) => {
        const { variant } = getSelectedOption(p);
        return `
          <button type="button" class="pl-hero-live-item" data-hero-pick="${p.id}">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" />
            <span class="pl-hero-live-item-info">
              <strong>${escapeHtml(p.name)}</strong>
              <span>${escapeHtml(p.macros)} &bull; ${escapeHtml(variant.label)}</span>
            </span>
            <span class="pl-hero-live-price">₹${Math.round(variant.price)}</span>
          </button>
        `;
      })
      .join('');

    dom.heroLiveSearchResults.classList.add('is-open');
    dom.heroLiveSearchResults.querySelectorAll('[data-hero-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.heroLiveSearchResults.classList.remove('is-open');
        openQuickView(btn.dataset.heroPick);
      });
    });
  }

  // ------------------------------------------------------------------------
  // 12. Cart Drawer & Quick View Modal
  // ------------------------------------------------------------------------

  function resolveProduct(productOrId) {
    if (!productOrId) return null;
    return typeof productOrId === 'string'
      ? PRODUCTS.find((p) => p.id === productOrId) || null
      : productOrId;
  }

  function addToCart(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const { variant, style, cartKey } = getSelectedOption(product);
    const existing = state.cart.find((item) => item.key === cartKey);

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        key: cartKey,
        productId: product.id,
        dbProductId: product.dbId || product.id,
        variantId: variant.id,
        sku: variant.sku,
        name: product.name,
        variantLabel: variant.label,
        styleLabel: style,
        price: variant.price,
        image: resolveProductImage(product.image, product.name, product.id),
        qty: 1
      });
    }

    saveJSON('nutty_girl_cart', state.cart);
    renderCart();
    popBadge(dom.cartCountBadge);
    refreshAllVisibleProductGrids();
    showToast(`Added ${product.name} (${variant.label})`);
  }

  function updateCartQty(key, delta) {
    const item = state.cart.find((c) => c.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((c) => c.key !== key);
    }
    saveJSON('nutty_girl_cart', state.cart);
    renderCart();
    refreshAllVisibleProductGrids();
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const rawSubtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discountRate = state.promoCode === 'NUTTY15' ? 0.15 : state.promoCode === 'SEEDS10' ? 0.1 : 0;
    const discountValue = rawSubtotal * discountRate;
    const finalTotal = Math.max(0, rawSubtotal - discountValue);

    dom.cartCountBadge.textContent = String(totalCount);
    dom.cartSubtotal.textContent = `₹${Math.round(finalTotal).toLocaleString('en-IN')}`;

    if (discountValue > 0) {
      dom.discountLine.style.display = 'flex';
      dom.discountAmount.textContent = `-₹${Math.round(discountValue).toLocaleString('en-IN')} (${state.promoCode})`;
    } else {
      dom.discountLine.style.display = 'none';
    }

    dom.shippingBarFill.style.width = '100%';
    dom.shippingText.innerHTML = '<strong>Standard Delivery:</strong> Flat ₹70 delivery fee applies to all orders.';

    if (state.cart.length === 0) {
      dom.cartItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--text-secondary);">
          <p style="font-family: var(--font-display); font-size: 1.25rem; margin: 0 0 0.35rem;">Your harvest bag is empty</p>
          <p style="font-size: 0.84rem; margin: 0;">Explore whole nuts, super seeds, and sun-dried fruits.</p>
        </div>
      `;
      return;
    }

    dom.cartItemsContainer.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${resolveProductImage(item.image, item.name, item.productId)}" alt="${escapeHtml(item.name)}" onerror="this.onerror=null;this.src='assets/prod-almonds.jpg';" />
        <div>
          <div style="display: flex; justify-content: space-between; gap: 0.5rem; align-items: flex-start;">
            <strong style="font-family: var(--font-display); font-size: 1.05rem;">${escapeHtml(item.name)}</strong>
            <button type="button" data-cart-remove="${escapeHtml(item.key)}" style="border: none; background: none; color: var(--text-muted); font-size: 0.74rem;">Remove</button>
          </div>
          <p style="margin: 0.1rem 0 0.45rem; font-size: 0.76rem; color: var(--text-muted);">
            ${escapeHtml(item.variantLabel)} &bull; ${escapeHtml(item.styleLabel)}
          </p>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div class="cart-qty">
              <button type="button" data-cart-dec="${escapeHtml(item.key)}" aria-label="Decrease">-</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-inc="${escapeHtml(item.key)}" aria-label="Increase">+</button>
            </div>
            <strong>₹${Math.round(item.price * item.qty).toLocaleString('en-IN')}</strong>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    dom.cartItemsContainer.querySelectorAll('[data-cart-inc]').forEach((b) => {
      b.addEventListener('click', () => updateCartQty(b.dataset.cartInc, 1));
    });
    dom.cartItemsContainer.querySelectorAll('[data-cart-dec]').forEach((b) => {
      b.addEventListener('click', () => updateCartQty(b.dataset.cartDec, -1));
    });
    dom.cartItemsContainer.querySelectorAll('[data-cart-remove]').forEach((b) => {
      b.addEventListener('click', () => updateCartQty(b.dataset.cartRemove, -999));
    });
  }

  function openCart() {
    closeQuickView();
    closeMixBuilder();
    closeAiConcierge();
    dom.cartDrawer.classList.add('is-open');
    syncBackdropOverlay();
  }

  function closeCart() {
    dom.cartDrawer.classList.remove('is-open');
    syncBackdropOverlay();
  }

  function openQuickView(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const { vIdx, sIdx, variant } = getSelectedOption(product);
    dom.quickViewContent.innerHTML = `
      <div class="quickview-grid">
        <div style="background: var(--bg-media); border-radius: 3px; overflow: hidden;">
          <img src="${resolveProductImage(product.image, product.name, product.id)}" alt="${escapeHtml(product.name)}" onerror="this.onerror=null;this.src='assets/prod-almonds.jpg';" style="width: 100%; aspect-ratio: 1 / 1; object-fit: cover;" />
        </div>
        <div>
          <span class="section-eyebrow" style="margin-bottom: 0.25rem;">${escapeHtml(product.macros)}</span>
          <h2 id="qvTitle" style="font-family: var(--font-display); margin: 0 0 0.45rem; font-size: 1.85rem;">
            ${escapeHtml(product.name)}
          </h2>
          <p style="margin: 0 0 1rem; color: var(--text-secondary); font-size: 0.88rem;">
            ${escapeHtml(product.shortDesc)}
          </p>

          <div style="display: grid; gap: 0.55rem; margin-bottom: 1.15rem;">
            <div class="variant-row">
              ${product.styles
                .map(
                  (st, i) => `
                <button type="button" class="variant-chip ${i === sIdx ? 'is-selected' : ''}" data-qv-style="${i}">
                  ${escapeHtml(st)}
                </button>
              `
                )
                .join('')}
            </div>
            <div class="variant-row">
              ${product.variants
                .map(
                  (v, i) => `
                <button type="button" class="variant-chip ${i === vIdx ? 'is-selected' : ''}" data-qv-variant="${i}">
                  ${escapeHtml(v.label)} — ₹${Math.round(v.price).toLocaleString('en-IN')}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 1rem;">
            <strong id="qvPrice" style="font-size: 1.25rem;">₹${Math.round(variant.price).toLocaleString('en-IN')}</strong>
            <button type="button" id="qvAddBtn" class="btn btn-dark" style="flex: 1;">
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    `;

    dom.quickViewContent.querySelectorAll('[data-qv-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedStyles[product.id] = Number(btn.dataset.qvStyle);
        openQuickView(product.id, true);
        refreshAllVisibleProductGrids();
      });
    });

    dom.quickViewContent.querySelectorAll('[data-qv-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedVariants[product.id] = Number(btn.dataset.qvVariant);
        openQuickView(product.id, true);
        refreshAllVisibleProductGrids();
      });
    });

    document.getElementById('qvAddBtn')?.addEventListener('click', () => {
      addToCart(product.id);
      closeQuickView();
      openCart();
    });

    dom.quickViewModal.classList.add('is-open');
    syncBackdropOverlay();
  }

  function closeQuickView() {
    dom.quickViewModal.classList.remove('is-open');
    syncBackdropOverlay();
  }

  // ------------------------------------------------------------------------
  // 13. API Endpoint Helper (Supabase REST API)
  // ------------------------------------------------------------------------

  function getAuthApiCandidates() {
    if (window.location.protocol === 'file:') {
      return ['http://localhost:5000/api/v1', 'http://localhost:3000/api/v1'];
    }
    if (window.location.port === '5000') {
      return ['/api/v1'];
    }
    return ['/api/v1', 'http://localhost:5000/api/v1'];
  }

  // ------------------------------------------------------------------------
  // 14. Toast & Helpers
  // ------------------------------------------------------------------------

  let toastTimer = null;

  function showToast(message) {
    dom.toastBanner.textContent = message;
    dom.toastBanner.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toastBanner.classList.remove('is-visible');
    }, 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  // ------------------------------------------------------------------------
  // 14. Live Database Integration: Products & Real DB Checkout
  // ------------------------------------------------------------------------

  async function loadProductsFromDb() {
    try {
      const candidates = getAuthApiCandidates();
      let dbProducts = null;

      for (const base of candidates) {
        try {
          const res = await fetch(`${base}/products`);
          if (res.ok) {
            const json = await res.json();
            if (json.data && json.data.length > 0) {
              dbProducts = json.data;
              break;
            }
          }
        } catch {}
      }

      if (dbProducts && dbProducts.length > 0) {
        const mapped = dbProducts.map((p) => {
          const variants = (p.variants || []).map((v) => {
            const price = v.priceInr || Math.round(Number(v.priceCents) / 100);
            const compareAt = v.mrpInr || (v.mrpCents ? Math.round(Number(v.mrpCents) / 100) : Math.round(price * 1.15));
            const stock = (v.inventory && v.inventory[0]) ? v.inventory[0].availableQty : 100;
            return {
              id: v.id,
              sku: v.sku,
              label: v.packLabel || 'Standard Pack',
              price: price,
              compareAt: compareAt,
              grams: v.packSizeGrams || 250,
              stock: stock,
            };
          });

          const img = resolveProductImage(p.images?.[0]?.url, p.title, p.slug);
          const cat = p.category?.slug || 'nuts';
          const hasDiscount = variants.some((v) => v.compareAt > v.price);

          return {
            id: p.slug || String(p.id),
            dbId: p.id,
            name: p.title,
            category: cat,
            badge: p.isOrganic ? '100% Organic' : (hasDiscount ? 'Harvest Deal' : 'Bestseller'),
            badgeType: hasDiscount ? 'deal' : '',
            rating: '4.9',
            reviews: 160 + (Number(p.id) * 19) % 150,
            image: img,
            shortDesc: p.shortDescription || `${p.title} sealed fresh at peak crunch.`,
            macros: p.foodType === 'Vegetarian' ? 'Pure Vegetarian • Premium Grade' : 'All Natural • Non-GMO',
            origin: 'Harvest Orchard • Vacuum Sealed',
            styles: ['Whole Raw', 'Dry Roasted', 'Light Salt'],
            variants: variants.length > 0 ? variants : [
              { id: 1, sku: `${p.slug}-250g`, label: '250g', price: 450, compareAt: 520, grams: 250, stock: 50 },
            ],
            isDeal: hasDiscount,
            color: '#1a3352'
          };
        });

        // Update in-place so all references and filters update
        PRODUCTS.length = 0;
        PRODUCTS.push(...mapped);

        syncFavoritesWithCatalog();
        renderBestSellers();
        renderStoreView();
        renderDealsView();
        if (state.activeView === 'products') renderProductsPage();
        console.log(`✅ Loaded ${PRODUCTS.length} live products directly from Supabase DB`);
      }
    } catch (err) {
      console.warn('Could not load products from DB, fallback to initial catalog:', err);
    }
  }

  function openCheckoutModal() {
    if (!state.cart || state.cart.length === 0) {
      showToast('Your harvest bag is empty! Add products first.');
      return;
    }

    closeCart();
    // Navigate directly to the dedicated full checkout page
    window.location.href = '/checkout';
  }

  function closeCheckoutModal() {
    if (dom.checkoutModal) {
      dom.checkoutModal.classList.remove('is-open');
      syncBackdropOverlay();
    }
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    const submitBtn = dom.checkoutSubmitBtn;
    const errorAlert = document.getElementById('checkoutErrorAlert');
    if (errorAlert) errorAlert.style.display = 'none';

    const fullName = document.getElementById('checkoutFullName')?.value.trim();
    const phone = document.getElementById('checkoutPhone')?.value.trim();
    const email = document.getElementById('checkoutEmail')?.value.trim();
    const address = document.getElementById('checkoutAddress')?.value.trim();
    const city = document.getElementById('checkoutCity')?.value.trim();
    const stateVal = document.getElementById('checkoutState')?.value.trim();
    const pincode = document.getElementById('checkoutPincode')?.value.trim();

    const selectedPaymentEl = document.querySelector('input[name="checkoutPayment"]:checked');
    const paymentMethod = selectedPaymentEl ? selectedPaymentEl.value : 'UPI / Google Pay / PhonePe';

    if (!fullName || !phone || !email || !address || !city || !stateVal || !pincode) {
      if (errorAlert) {
        errorAlert.textContent = 'Please fill out all required delivery fields.';
        errorAlert.style.display = 'block';
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      const textSpan = submitBtn.querySelector('.btn-text');
      const spinSpan = submitBtn.querySelector('.btn-spinner');
      if (textSpan) textSpan.style.display = 'none';
      if (spinSpan) spinSpan.style.display = 'inline';
    }

    const payload = {
      email,
      phone,
      shippingAddress: {
        fullName,
        phone,
        line1: address,
        city,
        state: stateVal,
        postalCode: pincode,
        countryCode: 'IN',
      },
      paymentMethod,
      items: state.cart.map((item) => ({
        productId: item.dbProductId || item.productId,
        variantId: item.variantId,
        sku: item.sku,
        title: item.name,
        packLabel: item.variantLabel,
        quantity: item.qty || 1,
        price: item.price,
      })),
    };

    try {
      const candidates = getAuthApiCandidates();
      let orderRes = null;
      let lastErr = null;

      for (const base of candidates) {
        try {
          const headers = { 'Content-Type': 'application/json' };
          const res = await fetch(`${base}/orders`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (res.ok && data.success) {
            orderRes = data.order || data.data;
            break;
          } else {
            throw new Error(data.error || 'Failed to place order in database');
          }
        } catch (err) {
          lastErr = err;
        }
      }

      if (!orderRes) {
        throw lastErr || new Error('Order server is currently unreachable. Make sure backend is running.');
      }

      // Order successfully recorded in DB!
      state.cart = [];
      saveJSON('nutty_girl_cart', state.cart);
      renderCart();
      refreshAllVisibleProductGrids();

      closeCheckoutModal();

      // Show Order Success Celebration
      showOrderSuccessCelebration(orderRes, paymentMethod);

      // Re-load DB products to show decremented stock levels
      loadProductsFromDb();
    } catch (err) {
      if (errorAlert) {
        errorAlert.textContent = err.message || 'Failed to place order in database. Please try again.';
        errorAlert.style.display = 'block';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        const textSpan = submitBtn.querySelector('.btn-text');
        const spinSpan = submitBtn.querySelector('.btn-spinner');
        if (textSpan) textSpan.style.display = 'inline';
        if (spinSpan) spinSpan.style.display = 'none';
      }
    }
  }

  function showOrderSuccessCelebration(order, paymentMethod) {
    if (!dom.orderSuccessModal || !dom.orderSuccessContent) return;

    const fullAddr = order.shippingAddress
      ? (typeof order.shippingAddress === 'string'
          ? order.shippingAddress
          : `${order.shippingAddress.line1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}`)
      : 'Your saved delivery address';

    dom.orderSuccessContent.innerHTML = `
      <div class="order-success-icon">🎉</div>
      <h2 class="order-success-title">Order Placed Successfully!</h2>
      <p style="color: #64748B; margin-bottom: 0.85rem; font-size: 0.95rem;">
        Your order has been recorded in the store database and sent for harvest packaging.
      </p>
      <div class="order-success-ref">Order #${order.orderNumber}</div>

      <div class="order-success-details">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <span style="color:#64748B;">Total Amount:</span>
          <strong style="color:#002E5D; font-size: 1.05rem;">₹${(order.totalInr || 0).toLocaleString('en-IN')}</strong>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <span style="color:#64748B;">Payment Status:</span>
          <span style="color:#15803D; font-weight:700;">🟢 Paid • ${paymentMethod}</span>
        </div>
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <span style="color:#64748B;">Delivery Destination:</span>
          <strong>${escapeHtml(fullAddr)}</strong>
        </div>
        <div style="display:flex; justify-content:space-between;">
          <span style="color:#64748B;">Estimated Delivery:</span>
          <span>2–4 Business Days</span>
        </div>
      </div>

      <button type="button" id="successContinueShoppingBtn" class="btn btn-primary" style="width: 100%; justify-content: center; padding: 0.8rem; font-size: 1rem;">
        Continue Shopping &rarr;
      </button>
    `;

    dom.orderSuccessModal.classList.add('is-open');
    syncBackdropOverlay();

    document.getElementById('successContinueShoppingBtn')?.addEventListener('click', () => {
      dom.orderSuccessModal.classList.remove('is-open');
      syncBackdropOverlay();
      navigateTo('store');
    });
  }

  // ------------------------------------------------------------------------
  // 15. Event Binding & Boot
  // ------------------------------------------------------------------------

  function bindEvents() {
    dom.skipLoaderBtn.addEventListener('click', dismissLoader);

    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(el.dataset.nav);
      });
    });

    dom.mobileMenuBtn.addEventListener('click', () => {
      dom.mobileNavDrawer.classList.toggle('is-open');
    });

    dom.openSearchBtn.addEventListener('click', () => {
      dom.headerSearchBar.classList.toggle('is-open');
      if (dom.headerSearchBar.classList.contains('is-open')) {
        renderInstantSearch(dom.instantSearchInput.value);
        dom.instantSearchInput.focus();
      }
    });
    dom.closeSearchBarBtn.addEventListener('click', () => {
      dom.headerSearchBar.classList.remove('is-open');
    });
    dom.instantSearchInput.addEventListener('input', (e) => {
      renderInstantSearch(e.target.value);
    });

    dom.openWishlistFilterBtn.addEventListener('click', () => {
      navigateTo('products');
      setProductsPageCategory('favorites');
    });

    dom.offersShopNowBtn?.addEventListener('click', () => {
      const currentOffer = OFFERS[state.offerIndex % OFFERS.length];
      if (currentOffer?.action) {
        handleOfferAction(currentOffer.action);
      } else {
        setBestSellerCategory('all');
        document.getElementById('bestSellingSection')?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    dom.offerPrevBtn?.addEventListener('click', () => {
      stepOfferCarousel(-1);
      startOfferAutoplay();
    });
    dom.offerNextBtn?.addEventListener('click', () => {
      stepOfferCarousel(1);
      startOfferAutoplay();
    });

    dom.dualOffersGrid?.addEventListener('mouseenter', () => clearInterval(state.offerTimer));
    dom.dualOffersGrid?.addEventListener('mouseleave', startOfferAutoplay);

    dom.bestSellerFilters.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.activeBentoId = null;
        renderBentoCollections();
        setBestSellerCategory(pill.dataset.category);
      });
    });

    dom.productsPageFilters?.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        setProductsPageCategory(pill.dataset.prodCat);
      });
    });

    dom.bestSellerTrack?.addEventListener('mouseenter', () => clearInterval(state.bestSellerTimer));
    dom.bestSellerTrack?.addEventListener('mouseleave', startBestSellerAutoMove);

    window.addEventListener('resize', () => {
      updateOfferCarouselPosition(false);
      renderBestSellers(false);
    });

    dom.storeSearchInput.addEventListener('input', (e) => {
      state.storeSearch = e.target.value;
      renderStoreProducts();
    });
    dom.storeCategoryPills.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.storeCategory = pill.dataset.storeCat;
        dom.storeCategoryPills.querySelectorAll('.filter-pill').forEach((p) => {
          p.classList.toggle('is-active', p === pill);
        });
        renderStoreProducts();
        pulseElement(dom.storeProductsGrid);
      });
    });
    dom.storeSortSelect.addEventListener('change', (e) => {
      state.storeSort = e.target.value;
      renderStoreProducts();
      pulseElement(dom.storeProductsGrid);
    });

    dom.openCartBtn.addEventListener('click', openCart);
    dom.closeCartBtn.addEventListener('click', closeCart);
    dom.closeQuickViewBtn.addEventListener('click', closeQuickView);
    dom.openMixBuilderBtn?.addEventListener('click', () => openMixBuilder(''));
    document.querySelectorAll('[data-open-mix]').forEach((btn) => {
      btn.addEventListener('click', () => openMixBuilder(''));
    });
    dom.openAiConciergeHeaderBtn?.addEventListener('click', openAiConcierge);
    dom.floatingAiConciergeBtn?.addEventListener('click', openAiConcierge);
    dom.closeAiConciergeBtn?.addEventListener('click', closeAiConcierge);
    dom.aiConciergeResetBtn?.addEventListener('click', resetAiConcierge);
    dom.closeAiLightboxBtn?.addEventListener('click', closeAiLightbox);
    dom.aiImageLightbox?.addEventListener('click', (e) => {
      if (e.target === dom.aiImageLightbox) closeAiLightbox();
    });
    document.querySelectorAll('[data-scroll-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.scrollTarget)?.scrollIntoView({ behavior: 'smooth' });
      });
    });
    document.querySelectorAll('[data-reset-best-filters]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeBentoId = null;
        renderBentoCollections();
        setBestSellerCategory('all');
      });
    });
    const runHeroStoreSearch = (term) => {
      state.storeCategory = 'all';
      state.storeSearch = term;
      if (dom.storeSearchInput) dom.storeSearchInput.value = term;
      dom.storeCategoryPills?.querySelectorAll('.filter-pill').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.storeCat === 'all');
      });
      dom.heroLiveSearchResults?.classList.remove('is-open');
      navigateTo('store');
    };
    dom.heroSearchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = dom.heroSearchInput?.value.trim() || '';
      runHeroStoreSearch(q);
    });
    dom.heroSearchInput?.addEventListener('input', (e) => {
      renderHeroLiveSearch(e.target.value);
    });
    dom.heroSearchInput?.addEventListener('focus', () => {
      if (dom.heroSearchInput.value.trim()) {
        renderHeroLiveSearch(dom.heroSearchInput.value);
      }
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.pl-search-box-wrap')) {
        dom.heroLiveSearchResults?.classList.remove('is-open');
      }
    });
    document.querySelectorAll('[data-hero-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.heroTag || '';
        if (dom.heroSearchInput) dom.heroSearchInput.value = tag;
        runHeroStoreSearch(tag);
      });
    });
    dom.closeMixBuilderBtn?.addEventListener('click', closeMixBuilder);

    dom.backdropOverlay.addEventListener('click', () => {
      closeCart();
      closeQuickView();
      closeMixBuilder();
      closeAiConcierge();
      closeCheckoutModal();
      dom.orderSuccessModal?.classList.remove('is-open');
    });

    dom.applyPromoBtn.addEventListener('click', () => {
      const code = dom.promoCodeInput.value.trim().toUpperCase();
      if (code === 'NUTTY15' || code === 'SEEDS10') {
        state.promoCode = code;
        renderCart();
        showToast(`Promo code ${code} applied`);
      } else {
        showToast('Try code NUTTY15 or SEEDS10');
      }
    });

    dom.checkoutBtn.addEventListener('click', () => {
      openCheckoutModal();
    });

    dom.closeCheckoutModalBtn?.addEventListener('click', closeCheckoutModal);
    dom.checkoutForm?.addEventListener('submit', handleCheckoutSubmit);

    dom.closeOrderSuccessBtn?.addEventListener('click', () => {
      dom.orderSuccessModal?.classList.remove('is-open');
      syncBackdropOverlay();
    });

    dom.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      dom.contactFormStatus.textContent = `Thank you, ${name || 'friend'}! Message received.`;
      dom.contactForm.reset();
      showToast('Inquiry sent');
    });

    dom.newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      dom.newsletterForm.reset();
      showToast('Joined Nutty Girl Harvest Club');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAiLightbox();
        closeCart();
        closeQuickView();
        closeMixBuilder();
        closeAiConcierge();
        closeCheckoutModal();
        dom.orderSuccessModal?.classList.remove('is-open');
        dom.headerSearchBar.classList.remove('is-open');
        dom.heroLiveSearchResults?.classList.remove('is-open');
      }
    });
  }

  function initDynamicScrollMotion() {
    if (!('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll('.section-block, .featured-split, .promo-band, .pl-footer-intro');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.boundingClientRect.top > window.innerHeight * 0.45) {
            entry.target.classList.add('pl-dynamic-enter');
          }
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));
  }

  function init() {
    renderDualOffers(dom.dualOffersGrid, OFFERS, true);
    renderBentoCollections();
    renderBestSellers(true);
    updateWishlistBadge();
    renderCart();
    bindEvents();
    loadProductsFromDb(); // Connects live products from Supabase database
    const initialHash = window.location.hash.replace('#', '');
    if (initialHash && initialHash !== 'home') {
      navigateTo(initialHash);
    }
    showLoader();
    startCountdownTicker();
    startOfferAutoplay();
    startBestSellerAutoMove();
    initDynamicScrollMotion();
  }

  init();
})();
