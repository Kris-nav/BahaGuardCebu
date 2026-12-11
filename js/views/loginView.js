/* Screen 1: sign in. There is no real account system yet, so any details work. */
(function (BG) {
  'use strict';
  var esc = BG.dom.esc;
  var C = BG.components;

  var rendered = false;

  function template() {
    return '<div class="login">' +
      '<div class="login__aside">' +
        C.brand({ light: true }) +
        '<div>' +
          '<h1 class="login__claim">Know which streets flood before you go.</h1>' +
          '<p class="login__lede">Road-by-road flood depth for Central Cebu City, with a dry way round.</p>' +
        '</div>' +
        '<p class="login__zones">' +
          BG.data.zones.map(function (z) { return '<span>' + esc(z.short) + '</span>'; }).join('') +
        '</p>' +
      '</div>' +
      '<div class="login__main">' +
        '<form class="login__form" id="loginForm" novalidate>' +
          '<h2 class="login__title">Sign in</h2>' +
          '<div class="field"><label class="field__label" for="loginId">Email or mobile number</label>' +
            '<input class="input" id="loginId" name="identifier" autocomplete="username" placeholder="you@example.com"></div>' +
          '<div class="field"><label class="field__label" for="loginPw">Password</label>' +
            '<input class="input" id="loginPw" name="password" type="password" autocomplete="current-password"></div>' +
          '<button type="submit" class="btn btn--primary btn--block">Sign in' + BG.icon('arrow-right', 18) + '</button>' +
          '<p class="login__or">or</p>' +
          '<button type="button" class="btn btn--outline btn--block" data-action="guest">Continue as guest</button>' +
          '<p class="login__note">This is a prototype. No account is created and nothing is saved, so any details will do.</p>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  function enter() {
    BG.store.set({ signedIn: true });
    BG.router.go('home');
  }

  BG.views = BG.views || {};
  BG.views.login = {
    show: function () {
      var root = document.getElementById('view-login');
      if (!rendered) {
        root.innerHTML = template();
        root.querySelector('#loginForm').addEventListener('submit', function (e) {
          e.preventDefault();
          enter();
        });
        root.querySelector('[data-action="guest"]').addEventListener('click', enter);
        rendered = true;
      }
    },
    hide: function () {}
  };
})(window.BG = window.BG || {});
