(function (BG) {
  'use strict';

  /** Bootstrap the app: load data, set up views and router, then start routing. */
  function start() {
    // Store already has the data files loaded via script order in index.html
    // Render the prototype banner
    var bannerEl = $('prototype-banner');
    if (bannerEl) {
      BG.components.banner.mount(bannerEl);
    }

    // Start router
    BG.router.start();

    // Auto-sign-in for prototype (skip login)
    BG.store.set({ signedIn: true, user: { name: 'Resident', contact: '' } });
  }

  // Helper: get element by ID across documents
  function $(id) { return document.getElementById(id); }

  BG = BG || {};
  BG.start = start;
})(window.BG = window.BG || {});