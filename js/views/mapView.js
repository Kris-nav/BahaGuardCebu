(function (BG) {
  'use strict';

  var COLOR = { runoff: '#5BB4F5', flooded: '#0A66C2', deep: '#073F7C' };
  var WIDTH = { runoff: 8, flooded: 10, deep: 12 };
  var DETOUR_COLOR = '#17A05F';

  var map = null, target = null, layers = {}, container = null;
  var byId = function (id) { return document.getElementById(id); };

  function syncZoomClass() {
    if (container && map) {
      container.classList.toggle('map--zoomed-out', map.getZoom() < 16);
    }
  }

  function chip(latlng, text, extraClass) {
    return L.marker(latlng, {
      icon: L.divIcon({
        className: 'depth-chip-wrap ' + (extraClass || ''),
        html: '<span class="depth-chip' + (extraClass === 'detour' ? ' depth-chip--detour' : '') + '">' + text + '</span>',
        iconSize: [0, 0]
      }),
      interactive: false,
      keyboard: false
    });
  }

  function initMap(el, handlers) {
    if (map) return;
    container = el;

    map = L.map(el, {
      center: BG.data.zones[0].center,
      zoom: 17,
      minZoom: 14,
      maxZoom: 19,
      maxBounds: BG.config.mapBounds,
      maxBoundsViscosity: 0.9,
      zoomControl: false
    });
    map.attributionControl.setPrefix(false);
    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    layers.roads = L.layerGroup().addTo(map);
    layers.detour = L.layerGroup().addTo(map);
    layers.evac = L.layerGroup().addTo(map);

    target = L.marker(BG.data.zones[0].defaultPoint, {
      icon: L.divIcon({
        className: '',
        html: '<span class="target"><span class="target__ring"></span><span class="target__dot"></span></span>',
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      }),
      interactive: false,
      keyboard: false,
      zIndexOffset: 1000
    }).addTo(map);

    map.on('click', function (e) {
      var ll = [e.latlng.lat, e.latlng.lng];
      handlers.onPick(ll, BG.geo.metersPerPixel(ll[0], map.getZoom()));
    });
    map.on('zoomend', syncZoomClass);
    syncZoomClass();

    if (window.ResizeObserver) {
      new ResizeObserver(function () { map.invalidateSize(); }).observe(el);
    }
    el._handlers = handlers;
  }

  function renderMap(model) {
    if (!map) return;
    var zone = BG.views.dashboard.zoneById(model.zoneId) || BG.data.zones[0];
    var veh = BG.data.vehicleById(model.vehicleId);
    var slot = BG.weather.get(model.time);

    layers.roads.clearLayers();
    layers.detour.clearLayers();
    layers.evac.clearLayers();

    // Pan map to zone center if zone changed
    if (zone) {
      map.panTo(zone.center);
    }

    // Draw monitored road corridors across all zones
    BG.data.zones.forEach(function (z) {
      z.roadCorridors.forEach(function (road) {
        var depth = BG.flood.depthCm(slot, road.susceptibility);
        var sev = BG.flood.severity(depth);
        var style = {};

        if (sev === 'runoff') {
          style.color = COLOR.runoff;
          style.weight = WIDTH.runoff;
        } else if (sev === 'flooded') {
          style.color = COLOR.flooded;
          style.weight = WIDTH.flooded;
        } else if (sev === 'deep') {
          style.color = COLOR.deep;
          style.weight = WIDTH.deep;
        }

        if (style.color) {
          L.polyline(road.coords, style).addTo(layers.roads);
          var chipText = Math.round(depth) + ' cm';
          if (depth > veh.maxCm) {
            var mid = BG.geo.midpoint(road.coords);
            chip(mid, chipText).addTo(layers.roads);
          }
        }
      });

      // Draw safe ground pin for each zone
      if (z.evacCenter) {
        var evacIcon = L.divIcon({
          className: '',
          html: '<div class="evac-pin" title="' + BG.dom.esc(z.evacCenter.name) + '">🛡️</div>',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });
        L.marker(z.evacCenter.coords, { icon: evacIcon })
          .bindTooltip(z.evacCenter.name, { className: 'evac-tip', direction: 'top' })
          .addTo(layers.evac);
      }
    });

    // Draw dry detour for active zone if unsafe
    var spot = model.spot || BG.spots.forZone(zone);
    var spotDepth = BG.flood.depthCm(slot, spot.susceptibility);
    var isUnsafe = spotDepth > veh.maxCm;

    if (isUnsafe && model.showDetour && zone && zone.safeDetour) {
      L.polyline(zone.safeDetour, {
        color: DETOUR_COLOR,
        weight: 6,
        opacity: 0.96,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false
      }).addTo(layers.detour);
    }

    // Move target pin to spot
    if (spot && target) {
      target.setLatLng(spot.latlng);
      var el = target.getElement();
      if (el) {
        el.classList.remove('is-new');
        void el.offsetWidth; // trigger reflow
        el.classList.add('is-new');
      }
    }

    syncZoomClass();
  }

  function reRender() {
    var store = BG.store.get();
    var panelEl = byId('dash-panel');
    if (panelEl) {
      panelEl.innerHTML = BG.views.dashboard.panelHTML(store);
      bindPanelEvents();
    }
    renderMap(store);
  }

  function bindPanelEvents() {
    var panelEl = byId('dash-panel');
    if (!panelEl) return;

    // Road row clicks
    panelEl.querySelectorAll('[data-road]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var roadName = btn.getAttribute('data-road');
        var store = BG.store.get();
        var zone = BG.views.dashboard.zoneById(store.zoneId);
        var road = zone.roadCorridors.filter(function (r) { return r.name === roadName; })[0];
        if (road) {
          BG.store.set({ spot: BG.spots.forRoad(zone, road) });
          reRender();
        }
      });
    });

    // Safe ground button
    var safeBtn = byId('dash-safe');
    if (safeBtn) {
      safeBtn.addEventListener('click', function () {
        var store = BG.store.get();
        var zone = BG.views.dashboard.zoneById(store.zoneId);
        BG.store.set({ spot: BG.spots.forSafeGround(zone) });
        if (map && zone.evacCenter) {
          map.panTo(zone.evacCenter.coords);
        }
        reRender();
      });
    }

    // Detour toggle button
    var detourBtn = byId('dash-detour');
    if (detourBtn) {
      detourBtn.addEventListener('click', function () {
        var store = BG.store.get();
        BG.store.set({ showDetour: !store.showDetour });
        reRender();
      });
    }
  }

  function show() {
    var view = byId('view-map');
    if (!view) return;

    var store = BG.store.get();
    view.hidden = false;
    view.innerHTML = BG.views.dashboard.renderHTML(store);

    // Initialize Leaflet map
    var mapEl = byId('map');
    initMap(mapEl, {
      onPick: function (latlng, metersPerPixel) {
        var spot = BG.spots.pick(latlng, metersPerPixel);
        BG.store.set({ spot: spot, zoneId: spot.zoneId });
        reRender();
      }
    });

    // Topbar back button
    var backBtn = byId('dash-back');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        BG.router.go('home');
      });
    }

    // Topbar zone chips
    view.querySelectorAll('[data-zone]').forEach(function (chipBtn) {
      chipBtn.addEventListener('click', function () {
        var zoneId = chipBtn.getAttribute('data-zone');
        var zone = BG.views.dashboard.zoneById(zoneId);
        BG.store.set({ zoneId: zoneId, spot: BG.spots.forZone(zone) });
        // Update topbar chips aria-pressed and active class
        view.querySelectorAll('[data-zone]').forEach(function (b) {
          var active = b.getAttribute('data-zone') === zoneId;
          b.setAttribute('aria-pressed', active);
          b.classList.toggle('chip--active', active);
        });
        reRender();
      });
    });

    // Topbar time select
    var timeSel = byId('dash-time');
    if (timeSel) {
      timeSel.addEventListener('change', function () {
        BG.store.set({ time: timeSel.value });
        reRender();
      });
    }

    reRender();

    // Trigger map resize so tiles render properly
    setTimeout(function () {
      if (map) map.invalidateSize();
    }, 100);
  }

  function hide() {
    var view = byId('view-map');
    if (view) view.hidden = true;
  }

  BG.views = BG.views || {};
  BG.views.map = { init: initMap, render: renderMap, show: show, hide: hide };
})(window.BG = window.BG || {});
