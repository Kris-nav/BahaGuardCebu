/* Screen 3: the map with a side panel. The panel shows the verdict; the map shows the roads.
   Everything reads from BG.store and redraws when it changes. */
(function (BG) {
  'use strict';
  var C = BG.components;
  var esc = BG.dom.esc;
  var store = BG.store;

  var root = null;
  var mounted = false;
  var unsubscribe = null;

  function ref(name) { return root.querySelector('[data-ref="' + name + '"]'); }

  function template() {
    var zoneButtons = BG.data.zones.map(function (z) {
      return '<button type="button" class="seg__btn" data-action="zone" data-zone="' + esc(z.id) + '" aria-pressed="false">' +
        esc(z.short) + '</button>';
    }).join('');
    var timeButtons = BG.weather.slots().map(function (t) {
      return '<button type="button" class="seg__btn seg__btn--center" data-action="time" data-time="' + esc(t.value) + '" aria-pressed="false">' +
        esc(t.display) + '</button>';
    }).join('');

    return '<header class="topbar">' +
        '<div class="topbar__left">' +
          '<button type="button" class="btn btn--outline btn--sm" data-action="home">' + BG.icon('house', 16) + '<span>Home</span></button>' +
          C.brand({ small: true }) +
        '</div>' +
        '<div class="topbar__user"><span class="topbar__who" data-ref="who"></span><span class="topbar__place" data-ref="place"></span></div>' +
      '</header>' +
      '<h1 class="visually-hidden">Flood map for ' + esc(BG.config.city.name) + '</h1>' +
      '<div class="workspace">' +
        '<aside class="panel" aria-label="Flood outcome and controls">' +
          '<div class="panel__block"><h2 class="panel__title">Area</h2>' +
            '<div class="seg seg--2" role="group" aria-label="Area">' + zoneButtons + '</div></div>' +
          '<div class="panel__block"><h2 class="panel__title">Time today</h2>' +
            '<div class="seg seg--4" role="group" aria-label="Time today">' + timeButtons + '</div>' +
            '<p class="rain-line">' + BG.icon('cloud-rain', 16) + '<span data-ref="rain"></span></p></div>' +
          '<div class="panel__block" data-ref="spot"></div>' +
          '<div class="panel__block" data-ref="verdict" aria-live="polite"></div>' +
          '<div class="panel__block"><h2 class="panel__title">Roads in this area</h2><div class="roadlist" data-ref="roads"></div></div>' +
          '<div class="panel__block actions">' +
            '<label class="switch"><input type="checkbox" class="switch__input" data-action="detour">' +
              '<span class="switch__track" aria-hidden="true"></span><span class="switch__text">Show safe detour</span></label>' +
            '<p class="actions__note" data-ref="detourNote"></p>' +
            '<button type="button" class="btn btn--outline btn--block" data-action="safe-ground">' +
              BG.icon('shield-check', 18) + '<span>Go to nearest safe ground</span></button>' +
          '</div>' +
          '<div class="panel__block"><h2 class="panel__title">Map key</h2>' +
            '<div class="legend">' +
              '<p class="legend__item sev-runoff"><span class="legend__swatch"></span>Runoff, 11 to 25 cm</p>' +
              '<p class="legend__item sev-flooded"><span class="legend__swatch"></span>Flooded, 26 to 50 cm</p>' +
              '<p class="legend__item sev-deep"><span class="legend__swatch"></span>Deep, over 50 cm</p>' +
              '<p class="legend__item sev-dry"><span class="legend__swatch legend__swatch--dry"></span>Dry road we watch</p>' +
              '<p class="legend__item"><span class="legend__swatch legend__swatch--detour"></span>Safe detour</p>' +
            '</div></div>' +
        '</aside>' +
        '<div class="mapwrap">' +
          '<div class="map" id="map" role="application" aria-label="Flood map of Central Cebu City. Use the road list in the side panel to pick a road without the map."></div>' +
          '<p class="map-hint">Tap a road, or anywhere on the map, to check it</p>' +
        '</div>' +
      '</div>';
  }

  function render() {
    var s = store.get();
    var zone = BG.data.zoneById(s.zoneId);
    var vehicle = BG.data.vehicleById(s.vehicleId);
    var slot = BG.weather.get(s.time);
    var spot = s.spot || BG.spots.forZone(zone);
    var depth = BG.flood.depthCm(slot, spot.susceptibility);
    var assessment = BG.flood.assess(depth, vehicle);
    var first = s.user.name ? s.user.name.split(/\s+/)[0] : '';

    // Top bar
    ref('who').textContent = first || 'Your trip';
    ref('place').textContent = vehicle.label + (s.place ? ' from ' + s.place : '');

    // Buttons that only change state (so keyboard focus is not lost)
    BG.dom.qsa('[data-action="zone"]', root).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-zone') === s.zoneId));
    });
    BG.dom.qsa('[data-action="time"]', root).forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-time') === s.time));
    });
    ref('rain').textContent = BG.weather.summary(slot);

    // Selected spot
    ref('spot').innerHTML =
      '<h2 class="panel__title">Selected spot</h2>' +
      '<p class="spot__name">' + esc(spot.name) + '</p>' +
      '<p class="spot__zone">' + esc(BG.data.zoneById(spot.zoneId).name) + ' at ' + esc(slot.display) + '</p>' +
      '<p class="spot__read"><span class="spot__num num">' + depth + '</span><span class="spot__unit">cm of water</span></p>' +
      C.depthBar(depth, vehicle) +
      '<p class="actions__note">Marks on the bar are wading limits in cm. The dark mark is for your vehicle.</p>';

    ref('verdict').innerHTML = C.verdict(assessment);

    // Road list (keep keyboard focus on the same row after redrawing)
    var roadsEl = ref('roads');
    var focused = document.activeElement && roadsEl.contains(document.activeElement)
      ? document.activeElement.getAttribute('data-road') : null;
    roadsEl.innerHTML = zone.roadCorridors.map(function (road, i) {
      var d = BG.flood.depthCm(slot, road.susceptibility);
      return '<button type="button" class="roadrow sev-' + BG.flood.severity(d) + '" data-action="road" data-road="' + i + '"' +
        (road.name === spot.name ? ' aria-current="true"' : '') + '>' +
        '<span class="roadrow__dot" aria-hidden="true"></span>' +
        '<span class="roadrow__name">' + esc(road.name) + '</span>' +
        '<span class="roadrow__depth">' + d + ' cm</span></button>';
    }).join('');
    if (focused !== null) {
      var again = roadsEl.querySelector('[data-road="' + focused + '"]');
      if (again) again.focus();
    }

    // Detour controls
    var toggle = root.querySelector('[data-action="detour"]');
    toggle.checked = s.showDetour;
    ref('detourNote').textContent = !assessment.needsDetour
      ? 'No detour needed at this spot.'
      : (s.showDetour ? 'The green route on the map avoids the deep water.' : 'Detour hidden.');

    BG.mapView.render({
      slot: slot,
      vehicle: vehicle,
      spot: spot,
      showDetour: s.showDetour,
      needsDetour: assessment.needsDetour,
      activeZoneId: s.zoneId
    });
  }

  function onClick(e) {
    var button = e.target.closest('[data-action]');
    if (!button || button.getAttribute('data-action') === 'detour') return;
    var action = button.getAttribute('data-action');
    var s = store.get();

    if (action === 'home') {
      BG.router.go('home');
    } else if (action === 'zone') {
      var zone = BG.data.zoneById(button.getAttribute('data-zone'));
      store.set({ zoneId: zone.id, spot: BG.spots.forZone(zone) });
      BG.mapView.flyTo(zone.center, zone.zoom);
    } else if (action === 'time') {
      store.set({ time: button.getAttribute('data-time') });
    } else if (action === 'road') {
      var z = BG.data.zoneById(s.zoneId);
      var spot = BG.spots.forRoad(z, z.roadCorridors[Number(button.getAttribute('data-road'))]);
      store.set({ spot: spot });
      BG.mapView.panTo(spot.latlng);
    } else if (action === 'safe-ground') {
      var home = BG.data.zoneById(s.zoneId);
      var safe = BG.spots.forSafeGround(home);
      store.set({ spot: safe });
      BG.mapView.flyTo(safe.latlng, 17);
    }
  }

  var handlers = {
    onPick: function (latlng, metersPerPixel) {
      var spot = BG.spots.pick(latlng, metersPerPixel);
      store.set({ spot: spot, zoneId: spot.zoneId });
    },
    onSafeGround: function (zoneId) {
      var safe = BG.spots.forSafeGround(BG.data.zoneById(zoneId));
      store.set({ spot: safe, zoneId: zoneId });
      BG.mapView.flyTo(safe.latlng, 17);
    }
  };

  BG.views = BG.views || {};
  BG.views.map = {
    show: function () {
      root = document.getElementById('view-map');
      if (!mounted) {
        root.innerHTML = template();
        root.onclick = onClick;
        root.querySelector('[data-action="detour"]').addEventListener('change', function (e) {
          store.set({ showDetour: e.target.checked });
        });
        BG.mapView.init(root.querySelector('#map'), handlers);
        mounted = true;
      }

      var s = store.get();
      var zone = BG.data.zoneById(s.zoneId);
      unsubscribe = store.subscribe(render);
      render();
      // The map was hidden until now, so measure it again, then centre on the area.
      requestAnimationFrame(function () {
        BG.mapView.invalidate();
        BG.mapView.jumpTo(zone.center, zone.zoom);
      });
    },
    hide: function () {
      if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    }
  };
})(window.BG = window.BG || {});
