/* SIMULATED rainfall for four times of day. Used while BG.config.rainSource is 'simulated'.
   hourlyMm   = rain in that hour
   prior3hMm  = rain that fell in the three hours before it */
(function (BG) {
  'use strict';

  BG.data = BG.data || {};
  BG.data.simulatedRainSlots = [
    { value: '09:00', display: '9:00 AM', label: 'Light showers',           hourlyMm: 7,  prior3hMm: 8 },
    { value: '13:00', display: '1:00 PM', label: 'Moderate rain',           hourlyMm: 15, prior3hMm: 18 },
    { value: '17:30', display: '5:30 PM', label: 'Heavy downpour',          hourlyMm: 26, prior3hMm: 34 },
    { value: '20:00', display: '8:00 PM', label: 'Peak rain and high tide', hourlyMm: 33, prior3hMm: 48 }
  ];
})(window.BG = window.BG || {});
