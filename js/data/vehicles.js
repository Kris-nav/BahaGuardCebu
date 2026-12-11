/* How deep each way of travelling can handle (cm). Rule-of-thumb limits, not manufacturer specs. */
(function (BG) {
  'use strict';

  var VEHICLES = [
    { id: 'motorcycle', label: 'Motorcycle',   forPhrase: 'motorcycles',     maxCm: 15, riskPart: 'exhaust pipe and air intake',          icon: 'bike' },
    { id: 'sedan',      label: 'Sedan / car',  forPhrase: 'sedans and cars', maxCm: 25, riskPart: 'door seals and floor electronics',     icon: 'car' },
    { id: 'suv',        label: 'SUV / pickup', forPhrase: 'SUVs and pickups', maxCm: 50, riskPart: 'differential and front intake',       icon: 'truck' },
    { id: 'on_foot',    label: 'On foot',      forPhrase: 'walking',         maxCm: 15, riskPart: 'footing and safety around open drains', icon: 'footprints' }
  ];

  BG.data = BG.data || {};
  BG.data.vehicles = VEHICLES;

  BG.data.vehicleById = function (id) {
    for (var i = 0; i < VEHICLES.length; i++) if (VEHICLES[i].id === id) return VEHICLES[i];
    return VEHICLES[0];
  };
})(window.BG = window.BG || {});
