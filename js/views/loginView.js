(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;
  var byId = function (id) { return document.getElementById(id); };

  function show() {
    var store = BG.store.get();
    var view = byId('view-login');
    if (!view) return;

    view.innerHTML =
      '<section class="login">' +
        '<div class="login__aside">' +
          C.brand() +
          '<div><p class="login__claim">Check your street before you leave.</p>' +
          '<p class="login__lede">Sign in to access the Cebu City flood forecast portal.</p></div>' +
          '<div class="login__zones">' +
            '<span>Pilot zones:</span>' +
            '<span>Fuente Osmeña</span>' +
            '<span>Colon Street</span>' +
            '<span>Capitol Site</span>' +
            '<span>Guadalupe</span>' +
          '</div>' +
        '</div>' +
        '<div class="login__main">' +
          '<form class="login__form" id="loginForm">' +
            '<h1 class="login__title">Regular User Login</h1>' +
            '<p class="login__note">Demo account — type any name and number to continue.</p>' +
            '<div class="field">' +
              '<label class="field__label" for="loginName">Full Name</label>' +
              '<input type="text" class="input" id="loginName" required' +
                ' value="' + esc(store.user.name || '') + '">' +
            '</div>' +
            '<div class="field">' +
              '<label class="field__label" for="loginPhone">Contact Number</label>' +
              '<input type="text" class="input" id="loginPhone" required' +
                ' value="' + esc(store.user.contact || '') + '">' +
            '</div>' +
            '<button type="submit" class="btn btn--primary btn--block">' +
              BG.icon('log-in', 16) + '<span>Log In</span>' +
            '</button>' +
          '</form>' +
        '</div>' +
      '</section>';

    view.querySelector('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      BG.store.set({
        signedIn: true,
        user: {
          name: byId('loginName').value.trim(),
          contact: byId('loginPhone').value.trim()
        }
      });
      BG.router.go('home');
    });
  }

  function hide() {
    var view = byId('view-login');
    if (view) view.hidden = true;
  }

  BG.views = BG.views || {};
  BG.views.login = { show: show, hide: hide };
})(window.BG = window.BG || {});
