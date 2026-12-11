/* Where rainfall numbers come from.

   The rest of the app only ever calls BG.weather.slots() and BG.weather.get(time), so
   Phase 2 can swap the simulated source for Open-Meteo by changing load() and the two
   getters in this file only.

   A slot looks like:
     { value: '17:30', display: '5:30 PM', label: 'Heavy downpour', hourlyMm: 26, prior3hMm: 34 } */
(function (BG) {
  'use strict';

  var slots = BG.data.simulatedRainSlots;

  BG.weather = {
    /** Fetch anything that is needed before the app starts. Returns a Promise. */
    load: function () { return Promise.resolve(); },

    /** All selectable times today, in order. */
    slots: function () { return slots; },

    /** The slot for a time value like '17:30'. Falls back to the first slot. */
    get: function (value) {
      for (var i = 0; i < slots.length; i++) if (slots[i].value === value) return slots[i];
      return slots[0];
    },

    /** One line for the UI, e.g. "Heavy downpour, 26 mm/h". */
    summary: function (slot) {
      return slot.label + ', ' + slot.hourlyMm + ' mm/h';
    }
  };
})(window.BG = window.BG || {});
