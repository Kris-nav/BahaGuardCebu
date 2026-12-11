/* Screen 2: home page. A short form (area, time, vehicle) with a live gauge preview next to it.
   Submitting the form opens the map screen. */
(function (BG) {
  'use strict';
  var C = BG.components;
  var esc = BG.dom.esc;
  var store = BG.store;

  var root = null;
  var staff = null;
  var streetEdited = false;

  function options(items, selected, text) {
    return items.map(function (item) {
      return '<option value="' + esc(item.id || item.value) + '"' +
        ((item.id || item.value) === selected ? ' selected' : '') + '>' + esc(text(item)) + '</option>';
    }).join('');
  }

  function formHTML(s, zone) {
    return '<form class="check-form" id="check-form" novalidate>' +
      '<h2 class="check-form__title">Check your route</h2>' +
      '<div class="check-form__grid">' +
        '<div class="field"><label class="field__label" for="fZone">Area</label>' +
          '<select class="input" id="fZone" name="zone">' +
            options(BG.data.zones, s.zoneId, function (z) { return z.name; }) +
          '</select></div>' +
        '<div class="field"><label class="field__label" for="fPlace">Street or landmark</label>' +
          '<input class="input" id="fPlace" name="place" autocomplete="off" value="' + esc(s.place || zone.sampleStreet) + '"></div>' +
        '<div class="field"><label class="field__label" for="fTime">Time today</label>' +
          '<select class="input" id="fTime" name="time">' +
            options(BG.weather.slots(), s.time, function (t) { return t.display + ', ' + t.label.toLowerCase(); }) +
          '</select></div>' +
        '<div class="field"><label class="field__label" for="fVehicle">How you are travelling</label>' +
          '<select class="input" id="fVehicle" name="vehicle">' +
            options(BG.data.vehicles, s.vehicleId, function (v) { return v.label + ' (up to ' + v.maxCm + ' cm)'; }) +
          '</select></div>' +
        '<div class="field"><label class="field__label" for="fName">Your name <span class="field__hint">(optional)</span></label>' +
          '<input class="input" id="fName" name="name" autocomplete="name" value="' + esc(s.user.name) + '"></div>' +
        '<div class="field"><label class="field__label" for="fContact">Contact number <span class="field__hint">(optional)</span></label>' +
          '<input class="input" id="fContact" name="contact" type="tel" autocomplete="tel" value="' + esc(s.user.contact) + '"></div>' +
      '</div>' +
      '<button type="submit" class="btn btn--primary btn--block">' + BG.icon('map', 18) + '<span>Show flood map</span></button>' +
      '<p class="check-form__note">Your name and number are only used on this screen. Nothing is sent or saved.</p>' +
    '</form>';
  }

  function gaugeCardHTML() {
    return '<section class="gauge-card" aria-label="Live depth preview">' +
      '<p class="gauge-card__read"><span class="gauge-card__num" id="gcDepth">0</span><span class="gauge-card__unit">cm</span></p>' +
      '<p class="gauge-card__where" id="gcWhere"></p>' +
      '<div class="gauge-card__body"><div class="gauge-card__staff" id="gcStaff"></div><div id="gcPass"></div></div>' +
      '<p class="gauge-card__note">Preview for the first road in your area. The map shows every road.</p>' +
    '</section>';
  }

  function template(s) {
    var zone = BG.data.zoneById(s.zoneId);
    return C.siteHeader(s.user) +
      '<div class="hero"><div class="container hero__grid">' +
        '<div>' +
          '<h1 class="hero__title">Check if your street floods before you leave.</h1>' +
          '<p class="hero__lede">Pick your area, the hour and how you are travelling. BahaGuard shows how deep the water gets on your road and where to go instead.</p>' +
          formHTML(s, zone) +
        '</div>' +
        gaugeCardHTML() +
      '</div></div>' +
      C.howItWorks() + C.zoneList() + C.footer();
  }

  function field(id) { return root.querySelector('#' + id); }

  function updatePreview() {
    var zone = BG.data.zoneById(field('fZone').value);
    var slot = BG.weather.get(field('fTime').value);
    var vehicle = BG.data.vehicleById(field('fVehicle').value);
    var road = zone.roadCorridors[0];
    var depth = BG.flood.depthCm(slot, road.susceptibility);

    field('gcDepth').textContent = depth;
    field('gcWhere').innerHTML = '<strong>' + esc(road.name) + '</strong> at ' + esc(slot.display) +
      ', ' + esc(slot.label.toLowerCase());
    field('gcPass').innerHTML = C.passList(depth, vehicle.id);
    staff.setLimit(vehicle.maxCm);
    staff.setDepth(depth);
  }

  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: BG.dom.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function onClick(e) {
    var scroller = e.target.closest('[data-scroll]');
    if (scroller) { e.preventDefault(); scrollToId(scroller.getAttribute('data-scroll')); return; }

    var button = e.target.closest('[data-action]');
    if (!button) return;
    var action = button.getAttribute('data-action');

    if (action === 'logout') {
      store.set({ signedIn: false, hasChecked: false });
      BG.router.go('login');
    }
    if (action === 'pick-zone') {
      var zone = BG.data.zoneById(button.getAttribute('data-zone'));
      field('fZone').value = zone.id;
      if (!streetEdited) field('fPlace').value = zone.sampleStreet;
      updatePreview();
      var form = field('check-form');
      form.scrollIntoView({ behavior: BG.dom.reducedMotion() ? 'auto' : 'smooth', block: 'center' });
      field('fZone').focus({ preventScroll: true });
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    var zone = BG.data.zoneById(field('fZone').value);
    store.set({
      user: { name: field('fName').value.trim(), contact: field('fContact').value.trim() },
      place: field('fPlace').value.trim(),
      zoneId: zone.id,
      time: field('fTime').value,
      vehicleId: field('fVehicle').value,
      spot: BG.spots.forZone(zone),
      showDetour: true,
      hasChecked: true
    });
    BG.router.go('map');
  }

  BG.views = BG.views || {};
  BG.views.home = {
    show: function () {
      var s = store.get();
      root = document.getElementById('view-home');
      var zone = BG.data.zoneById(s.zoneId);
      streetEdited = !!s.place && s.place !== zone.sampleStreet;

      root.innerHTML = template(s);
      root.onclick = onClick;
      field('check-form').addEventListener('submit', onSubmit);

      field('fZone').addEventListener('change', function () {
        if (!streetEdited) field('fPlace').value = BG.data.zoneById(field('fZone').value).sampleStreet;
        updatePreview();
      });
      field('fPlace').addEventListener('input', function () { streetEdited = true; });
      field('fTime').addEventListener('change', updatePreview);
      field('fVehicle').addEventListener('change', updatePreview);

      staff = C.createStaff();
      field('gcStaff').appendChild(staff.el);
      staff.setLimit(BG.data.vehicleById(s.vehicleId).maxCm);
      // Wait one frame so the water visibly rises to the first value.
      requestAnimationFrame(function () { requestAnimationFrame(updatePreview); });
    },
    hide: function () {}
  };
})(window.BG = window.BG || {});
