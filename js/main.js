(function (BG) {
  'use strict';

  /** Bootstrap the app: show the banner, register every screen, then start the router. */
  function start() {
    var bannerEl = document.getElementById('prototype-banner');
    if (bannerEl) BG.components.banner.mount(bannerEl);

    // The router only knows about screens that are registered here.
    // Login is shown first: guard() keeps signed-out users on #/login.
    BG.router.register('login', BG.views.login);
    BG.router.register('home', BG.views.home);
    BG.router.register('map', BG.views.map);

    BG.router.start();
    BG.store.set({ signedIn: true, user: { name: 'Resident', contact: '' } });
  }

  BG.start = start;

  // Scripts are at the end of <body>, but wait for the DOM anyway to be safe.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window.BG = window.BG || {});
