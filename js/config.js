/* App-wide settings. Phase 2 (live weather) flips rainSource to 'open-meteo'. */
(function (BG) {
  'use strict';

  BG.config = {
    // 'simulated' = fixed demo rainfall in js/data/rain-slots.js
    // 'open-meteo' = real hourly forecast (Phase 2)
    rainSource: 'simulated',

    // Where Central Cebu City is on the map (used for weather lookups and map limits)
    city: { name: 'Central Cebu City', lat: 10.3157, lng: 123.8854 },
    mapBounds: [[10.2880, 123.8750], [10.3260, 123.9100]],

    // Depth bands in cm (same as the README)
    depth: { dryMax: 10, runoffMax: 25, floodedMax: 50 },

    // Road susceptibility used for streets that are not one of the monitored roads
    sideStreetSusceptibility: 0.22,
    safeGroundSusceptibility: 0.15
  };
})(window.BG = window.BG || {});
