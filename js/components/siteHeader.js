/* Top bar of the home page. Buttons use data-action / data-scroll; homeView wires them up. */
(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;

  C.siteHeader = function (user) {
    var first = user && user.name ? user.name.trim().split(/\s+/)[0] : '';
    return '<header class="site-header"><div class="container site-header__inner">' +
      C.brand() +
      '<nav class="site-header__nav" aria-label="Sections on this page">' +
        '<a class="link-btn" href="#/home" data-scroll="how-it-works">How it works</a>' +
        '<a class="link-btn" href="#/home" data-scroll="zones">Areas covered</a>' +
      '</nav>' +
      '<div class="site-header__user">' +
        (first ? '<span class="site-header__hello">Hi, ' + esc(first) + '</span>' : '') +
        '<button type="button" class="btn btn--outline btn--sm" data-action="logout">' +
          BG.icon('log-out', 16) + '<span>Log out</span></button>' +
      '</div>' +
    '</div></header>';
  };
})(window.BG = window.BG || {});
