/* Start-up: show the banner, register the three screens, load weather, then start the router. */
(function (BG) {
  'use strict';

  BG.components.banner.mount(document.getElementById('prototype-banner'));

  BG.router.register('login', BG.views.login);
  BG.router.register('home', BG.views.home);
  BG.router.register('map', BG.views.map);

  // If the weather source fails to load, still open the app (it falls back to what it has).
  BG.weather.load()
    .catch(function (err) { if (window.console) console.warn('Weather failed to load:', err); })
    .then(function () { BG.router.start(); });
})(window.BG = window.BG || {});
