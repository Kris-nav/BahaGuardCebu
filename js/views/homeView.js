(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;
  var byId = function (id) { return document.getElementById(id); };

  function gaugeHTML() {
    var staff = C.createStaff();
    return '<div id="gauge-slot"></div>';
  }

  function show() {
    var store = BG.store.get();
    var view = byId('view-home');
    if (!view) return;

    view.innerHTML =
      C.siteHeader(store.user) +
      '<main class="container">' +
        '<div class="hero"><div class="hero__grid">' +
          '<div>' +
            '<h1 class="hero__title">Know Which Cebu Streets Will Flood Before You Leave.</h1>' +
            '<p class="hero__lede">BahaGuard Cebu links today’s hourly rain with street-level hazard across <strong>Capitol Site, Guadalupe, Fuente Osmeña, and Colon Street</strong> — painting only the low roads blue, keeping higher parallel streets clear, and drawing a green dry bypass when your vehicle limit is exceeded.</p>' +
            '<div id="home-verdict"></div>' +
          '</div>' +
          '<div class="check-form" id="check-form">' +
            '<h2 class="check-form__title">Check Your Area &amp; Route Today</h2>' +
            '<p class="check-form__note">Simulated rainfall. Not an official warning.</p>' +
            '<form id="checkForm">' +
              '<div class="check-form__grid">' +
                '<div class="field">' +
                  '<label class="field__label" for="zoneSelect">Area / Zone</label>' +
                  '<select class="input" id="zoneSelect">' +
                  BG.data.zones.map(function (z) {
                    return '<option value="' + esc(z.id) + '"' + (z.id === store.zoneId ? ' selected' : '') + '>' + esc(z.name) + '</option>';
                  }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="field">' +
                  '<label class="field__label" for="vehicleSelect">Vehicle / Mode of Travel</label>' +
                  '<select class="input" id="vehicleSelect">' +
                  BG.data.vehicles.map(function (v) {
                    return '<option value="' + esc(v.id) + '"' + (v.id === store.vehicleId ? ' selected' : '') + '>' + esc(v.label) + ' (' + v.maxCm + ' cm)</option>';
                  }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="field check-form__wide">' +
                  '<label class="field__label" for="timeSelect">Time Today</label>' +
                  '<select class="input" id="timeSelect">' +
                  BG.weather.slots().map(function (s) {
                    return '<option value="' + esc(s.value) + '"' + (s.value === store.time ? ' selected' : '') + '>' + esc(s.display) + ' — ' + esc(s.label) + '</option>';
                  }).join('') +
                  '</select>' +
                '</div>' +
                '<div class="field check-form__wide">' +
                  '<label class="field__label" for="placeInput">Specific Street / Landmark <span class="field__hint">(optional)</span></label>' +
                  '<input type="text" class="input" id="placeInput" placeholder="e.g. Osmeña Blvd near Fuente Circle" value="' + esc(store.place || '') + '">' +
                '</div>' +
              '</div>' +
              '<button type="submit" class="btn btn--primary btn--block">' + BG.icon('arrow-right', 18) + '<span>Show Map</span></button>' +
            '</form>' +
          '</div>' +
        '</div></div>' +
        '<div id="gauge-slot"></div>' +
        C.howItWorks() +
        C.zoneList() +
      '</main>' +
      C.footer();

    function refreshGauge() {
      var zone = BG.data.zones.filter(function (z) { return z.id === byId('zoneSelect').value; })[0];
      var veh = BG.data.vehicleById(byId('vehicleSelect').value);
      var slot = BG.weather.get(byId('timeSelect').value);
      if (!zone) return;
      var depth = BG.flood.depthCm(slot, zone.roadCorridors[0].susceptibility);
      var place = byId('placeInput').value.trim() || zone.defaultStreet;
      var slotEl = byId('gauge-slot');
      slotEl.innerHTML = '';
      var staff = C.createStaff();
      staff.setDepth(depth);
      staff.setPlace(place);
      staff.setLimit(veh.maxCm);
      slotEl.appendChild(staff.el);
      byId('home-verdict').innerHTML = C.verdict(BG.flood.assess(depth, veh));
    }

    ['zoneSelect', 'vehicleSelect', 'timeSelect'].forEach(function (id) {
      byId(id).addEventListener('change', function () {
        BG.store.set({ zoneId: byId('zoneSelect').value, vehicleId: byId('vehicleSelect').value, time: byId('timeSelect').value });
        refreshGauge();
      });
    });
    byId('placeInput').addEventListener('input', refreshGauge);

    view.querySelector('#checkForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var zone = BG.data.zones.filter(function (z) { return z.id === byId('zoneSelect').value; })[0];
      var spot = BG.spots.forZone(zone);
      var place = byId('placeInput').value.trim();
      if (place) spot.name = place + ' (' + spot.name + ')';
      BG.store.set({
        hasChecked: true,
        zoneId: zone.id,
        vehicleId: byId('vehicleSelect').value,
        time: byId('timeSelect').value,
        place: byId('placeInput').value.trim(),
        spot: spot
      });
      BG.router.go('map');
    });

    // Zone cards in the list below the form.
    view.querySelectorAll('[data-action="pick-zone"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        byId('zoneSelect').value = btn.getAttribute('data-zone');
        BG.store.set({ zoneId: byId('zoneSelect').value });
        refreshGauge();
        byId('check-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    view.querySelectorAll('[data-action="logout"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        BG.store.set({ signedIn: false, hasChecked: false });
        BG.router.go('login');
      });
    });
    view.querySelectorAll('[data-scroll]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = byId(a.getAttribute('data-scroll'));
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
      });
    });

    refreshGauge();
  }

  function hide() {
    var view = byId('view-home');
    if (view) view.hidden = true;
  }

  BG.views = BG.views || {};
  BG.views.home = { show: show, hide: hide };
})(window.BG = window.BG || {});
