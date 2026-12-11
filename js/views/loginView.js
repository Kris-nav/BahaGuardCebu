(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;
  var $ = BG.dom.qs;
  var $$ = BG.dom.qsa;

  function show() {
    var store = BG.store.get();
    var view = $('view-login');
    if (!view) return;

    view.hidden = false;
    view.innerHTML =
      '<section class="login">' +
        '<div class="login__aside">' +
          C.brand() +
          '<p class="login__claim">BahaGuard <span class="login__sub">Cebu</span></p>' +
          '<p class="login__lede">Sign in to access the Cebu City flood forecast portal.</p>' +
          '<div class="login__zones">' +
            '<span>Pilot zones:</span>' +
            '<span class="login__zone login__zone--fuente" data-zone="fuente">Fuente Osmeña</span>' +
            '<span class="login__zone login__zone--colon" data-zone="colon">Colon Street</span>' +
            '<span class="login__zone login__zone--capitol" data-zone="capitol">Capitol Site</span>' +
            '<span class="login__zone login__zone--guadalupe" data-zone="guadalupe">Guadalupe</span>' +
          '</div>' +
        '</div>' +
        '<main class="login__main">' +
          '<h2 class="login__title">Regular User Login</h2>' +
          '<form class="login__form" id="loginForm">' +
            '<div class="field">' +
              '<label class="field__label" for="loginName">Full Name</label>' +
              '<input type="text" class="input" id="loginName" required' +
                ' value="' + (store.user.name || '') + '">' +
            '</div>' +
            '<div class="field">' +
              '<label class="field__label" for="loginPhone">Contact Number</label>' +
              '<input type="text" class="input" id="loginPhone" required' +
                ' value="' + (store.user.contact || '') + '">' +
            '</div>' +
            '<button type="submit" class="btn btn--primary btn--block">' +
              BG.icon('log-in', 16) + '<span>Log In</span>' +
            '</button>' +
          '</form>' +
        '</main>';
    $('navUserGreeting').textContent = 'Welcome, Resident';
    $('headerUserText').textContent = 'Resident • Motorcycle';
    $('headerStreetSub').textContent = 'Osmeña Blvd near Fuente Circle';
    $('timeTodaySelect').value = '17:30';

    // Handle login
    view.querySelector('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('loginName').value.trim();
      var phone = $('loginPhone').value.trim();
      BG.store.set({
        signedIn: true,
        user: { name: name, contact: phone }
      });
      BG.router.go('home');
    });
  }

  function hide() {
    var view = $('view-login');
    if (view) view.hidden = true;
  }

  BG.views = BG.views || {};
  BG.views.login = { show: show, hide: hide };
})(window.BG = window.BG || {});