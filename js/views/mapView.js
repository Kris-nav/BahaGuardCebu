(function (BG) {
  'use strict';

  var COLOR = { runoff: '#5BB4F5', flooded: '#0A66C2', deep: '#073F7C' };
  var WIDTH = { runoff: 8, flooded: 10, deep: 12 };
  var DETOUR_COLOR = '#17A05F';

  var map = null, target = null, layers = {}, lastLatLng = null, container = null;

  function syncZoomClass() {
    container.classList.toggle('map--zoomed-out', map.getZoom() < 16);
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

  /** handlers: { onPick(latlng, metersPerPixel), onSafeGround(zoneId) } */
  function init(el, handlers) {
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

    // Light base map so blue flood water stands out and the screen is readable outdoors.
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

    // The map must be told when its box changes size (panel opens, phone rotates).
    if (window.ResizeObserver) {
      new ResizeObserver(function () { map.invalidateSize(); }).observe(el);
    }
    el._handlers = handlers;
  }

  /** model: { slot, vehicle, spot, showDetour, needsDetour, activeZoneId } */
  function render(model) {
    if (!map) return;
    var handlers = container._handlers;
    var zone = BG.data.zones.find(function (z) { return z.id === model.activeZoneId; });
    var veh = BG.data.vehicleById(model.vehicleId);
    var slot = BG.weather.get(model.time);

    layers.roads.clearLayers();
    layers.detour.clearLayers();
    layers.evac.clearLayers();

    BG.data.zones.forEach(function (zone) {
      zone.roadCorridors.forEach(function (road) {
        var depth = BG.flood.depthCm(slot, road.susceptibility);
        var sev = BG.flood.severity(depth);
        var style = {};

        if (sev === 'dry') {
          // no polyline - just a light marker if needed
        } else if (sev === 'runoff') {
          style.color = COLOR.runoff;
          style.weight = WIDTH.runoff;
        } else if (sev === 'flooded') {
          style.color = COLOR.flooded;
          style.weight = WIDTH.flooded;
        } else {
          style.color = COLOR.deep;
          style.weight = WIDTH.deep;
        }

        if (style.color) {
          L.polyline(road.coords, style).addTo(layers.roads);
          var chipText = Math.round(depth) + ' cm';
          if (model.needsDetour && depth > veh.maxCm) {
            // Add depth chip at midpoint
            var mid = BG.geo.midpoint(road.coords);
            var chipMarker = chip(mid, chipText);
            chipMarker.addTo(layers.roads);
          }
        }
      });
    });

    // Detour if needed
    if (model.needsDetour && model.showDetour) {
      if (zone && zone.safeDetour) {
        L.polyline(zone.safeDetour, {
          color: DETOUR_COLOR,
          weight: 6,
          opacity: 0.96,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false
        }).addTo(layers.detour);
      }
    }

    // Target marker
    if (model.spot) {
      target.setLatLng(model.spot.latlng);
      target.classList.add('is-new');
      setTimeout(function () { target.classList.remove('is-new'); }, 800);
    }

    syncZoomClass();
  }

  BG.views = BG.views || {};
  BG.views.map = { init: init, render: render };
})(window.BG = window.BG || {});