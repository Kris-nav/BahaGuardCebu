/* One place for app state. Views call set() and subscribe() instead of poking each other. */
(function (BG) {
  'use strict';

  var state = {
    signedIn: false,
    hasChecked: false,          // true once the home form has been submitted
    user: { name: '', contact: '' },
    place: '',                  // street or landmark typed on the home form
    zoneId: 'fuente',           // area shown on the map
    time: '17:30',
    vehicleId: 'motorcycle',
    spot: null,                 // { latlng, name, susceptibility, zoneId }
    showDetour: true
  };
  var listeners = [];

  BG.store = {
    get: function () { return state; },
    set: function (patch) {
      for (var key in patch) {
        if (Object.prototype.hasOwnProperty.call(patch, key)) state[key] = patch[key];
      }
      listeners.slice().forEach(function (fn) { fn(state); });
    },
    subscribe: function (fn) {
      listeners.push(fn);
      return function unsubscribe() {
        listeners = listeners.filter(function (l) { return l !== fn; });
      };
    }
  };
})(window.BG = window.BG || {});
