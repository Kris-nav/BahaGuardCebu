/* Three screens: login, home, map. The URL hash (#/login, #/home, #/map) picks the screen,
   so the browser Back button works. Hash routing also works when index.html is opened from disk. */
(function (BG) {
  'use strict';

  var views = {};      // name -> { show(), hide() }
  var TITLES = {
    login: 'Sign in – BahaGuard Cebu',
    home: 'BahaGuard Cebu – check if your street floods',
    map: 'Flood map – BahaGuard Cebu'
  };
  var current = null;

  function register(name, view) { views[name] = view; }

  function wanted() {
    var name = (location.hash || '').replace(/^#\/?/, '');
    return views[name] ? name : 'home';
  }

  /** Send people to a screen they are allowed to see. */
  function guard(name) {
    var s = BG.store.get();
    if (!s.signedIn) return 'login';
    if (name === 'login') return 'home';
    if (name === 'map' && !s.hasChecked) return 'home';
    return name;
  }

  function render() {
    var name = guard(wanted());
    if (location.hash !== '#/' + name) {
      history.replaceState(null, '', '#/' + name);
    }
    if (name === current) return;

    if (current && views[current] && views[current].hide) views[current].hide();
    Object.keys(views).forEach(function (n) {
      var el = document.getElementById('view-' + n);
      if (el) el.hidden = n !== name;
    });

    current = name;
    document.body.classList.toggle('is-map', name === 'map');
    document.title = TITLES[name];
    if (views[name].show) views[name].show();

    window.scrollTo(0, 0);
    var heading = document.querySelector('#view-' + name + ' h1');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  function go(name) {
    if (location.hash === '#/' + name) render();
    else location.hash = '#/' + name;
  }

  BG.router = {
    register: register,
    go: go,
    start: function () {
      window.addEventListener('hashchange', render);
      render();
    }
  };
})(window.BG = window.BG || {});
