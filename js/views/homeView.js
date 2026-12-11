(function (BG) {
  'use strict';
  var C = BG.components = BG.components || {};
  var esc = BG.dom.esc;
  var $ = BG.dom.qs;
  var $$ = BG.dom.qsa;

  function show() {
    var store = BG.store.get();
    var view = $('view-home');
    if (!view) return;

    view.hidden = false;
    view.innerHTML =
      '<section id="view-home" class="home">' +
        C.siteHeader(store.user) +
        '<main class="container">' +
          '<div class="hero">' +
            '<div class="hero__grid">' +
              '<div>' +
                C.brand() +
                '<h1 class="hero__title">Know Which Cebu Streets Will Flood <span class="text-sky-400">Before You Leave.</span></h1>' +
                '<p class="hero__lede">BahaGuard Cebu combines today\'s hourly rainfall with street-level drainage elevation across <strong>Capitol Site, Guadalupe, Fuente Osmeña, and Colon Street</strong>—highlighting exact flooded road lanes in blue and showing safe green detours for riders and drivers.</p>' +
              '</div>' +
              '<div class="check-form" id="check-form">' +
                '<h2 class="check-form__title">Check Your Area &amp; Route Today</h2>' +
                '<form>' +
                  '<div class="check-form__grid">' +
                    '<div>' +
                      '<div class="field">' +
                        '<label class="field__label" for="zoneSelect">Area / Zone</label>' +
                        '<select class="input" id="zoneSelect">' +
                        BG.data.zones.map(function (z) {
                          var sel = z.id === store.zoneId ? 'selected' : '';
                          return '<option value="' + z.id + '" ' + sel + '>' + z.short + '</option>';
                        }).join('') +
                        '</select>' +
                      '</div>' +
                    '</div>' +
                    '<div>' +
                      '<div class="field">' +
                        '<label class="field__label" for="vehicleSelect">Vehicle / Mode of Travel</label>' +
                        '<select class="input" id="vehicleSelect">' +
                        BG.data.vehicles.map(function (v) {
                          var sel = v.id === store.vehicleId ? 'selected' : '';
                          return '<option value="' + v.id + '" ' + sel + '>' + v.label + '</option>';
                        }).join('') +
                        '</select>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="check-form__wide">' +
                    '<label class="field__label" for="timeSelect">Time Today</label>' +
                    '<select class="input" id="timeSelect">' +
                    BG.weather.slots().map(function (s) {
                      var sel = s.value === store.time ? 'selected' : '';
                      return '<option value="' + s.value + '" ' + sel + '>' + s.display + '</option>';
                    }).join('') +
                    '</select>' +
                  '</label>' +
                '</div>' +
                '<button type="submit" class="btn btn--primary btn--block" id="showMapBtn">' +
                  BG.icon('map', 16) + '<span>Show Map</span>' +
                '</button>' +
                '<p class="check-form__note">Select your zone, vehicle, and time to see flood predictions.</p>' +
              '</form>' +
            '</div>' +
          '</div>' +
          '<div class="gauge-card" id="gauge-card"></div>' +
          '<div class="section" id="how-it-works">' +
            C.howItWorks() +
          '</div>' +
          '<section id="zones">' +
            C.zoneList() +
          '</section>' +
        '</main>' +
        C.footer() +
      '</section>';

    // Set up event handlers
    $('zoneSelect').addEventListener('change', function (e) {
      BG.store.set({ zoneId: e.target.value });
    });

    $('vehicleSelect').addEventListener('change', function (e) {
      BG.store.set({ vehicleId: e.target.value });
    });

    $('timeSelect').addEventListener('change', function (e) {
      BG.store.set({ time: e.target.value });
    });

    $('showMapBtn').addEventListener('click', function () {
      var zone = BG.data.zones.find(function (z) { return z.id === store.zoneId; });
      var veh = BG.data.vehicleById(store.vehicleId);
      var slot = BG.weather.get(store.time);
      var spot = BG.spots.forZone(zone);

      var depth = BG.flood.depthCm(slot, spot.susceptibility);
      var assessment = BG.flood.assess(depth, veh);
      var place = $('zoneSelect').options[$('zoneSelect').selectedIndex].text;

      BG.store.set({ hasChecked: true, place: place });

      // Update gauge
      var gauge = BG.components.createStaff ? BG.components.createStaff() : null;
      if (gauge) {
        gauge.setDepth(depth);
        gauge.setLimit(veh.maxCm);
        var gaugeEl = $('gauge-card');
        if (gaugeEl) gaugeEl.innerHTML = '';
        // Insert gauge
        var newGauge = gauge.el;
        if (gaugeEl && gaugeEl.children.length === 0) {
          gaugeEl.appendChild(newGauge);
        }
      }

      // Update verdict
      var verdictEl = document.getElementById('verdict');
      if (!verdictEl) {
        verdictEl = document.createElement('div');
        verdictEl.id = 'verdict';
        document.querySelector('.hero').appendChild(verdictEl);
      }
      verdictEl.innerHTML = C.verdict(assessment);

      // Go to map view
      BG.router.go('map');
    });
  }

  function hide() {
    var view = $('view-home');
    if (view) view.hidden = true;
  }

  BG.views = BG.views || {};
  BG.views.home = { show: show, hide: hide };
})(window.BG = window.BG || {});