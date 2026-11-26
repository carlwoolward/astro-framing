// Equipment presets. Add more freely.
// Units: mm for aperture/focal length, µm for pixels, g for item weights, kg for mount payload/head/counterweights.
// A scope with `integrated` is a smart telescope with a fixed camera (and its own mount: no payload check).
// Weights are approximate manufacturer figures; every weight is editable per rig in the app.
window.PRESETS = {
  scopes: [
    { id: 'seestar-s30', name: 'ZWO Seestar S30', aperture: 30, focal: 150, integrated: { name: 'IMX662', pixel: 2.9, w: 1920, h: 1080 } },
    { id: 'seestar-s30pro', name: 'ZWO Seestar S30 Pro', aperture: 30, focal: 160, integrated: { name: 'IMX585', pixel: 2.9, w: 3840, h: 2160 } },
    { id: 'seestar-s50', name: 'ZWO Seestar S50', aperture: 50, focal: 250, integrated: { name: 'IMX462', pixel: 2.9, w: 1920, h: 1080 } },
    { id: 'redcat51', name: 'William Optics RedCat 51', aperture: 51, focal: 250, g: 1600 },
    { id: 'redcat61', name: 'William Optics RedCat 61', aperture: 61, focal: 300, g: 2000 },
    { id: 'redcat71', name: 'William Optics RedCat 71', aperture: 71, focal: 350, g: 2600 },
    { id: 'gt81', name: 'William Optics GT81', aperture: 81, focal: 478, g: 3000 },
    { id: 'fra400', name: 'Askar FRA400', aperture: 72, focal: 400, g: 2900 },
    { id: 'fra500', name: 'Askar FRA500', aperture: 90, focal: 500, g: 3700 },
    { id: 'askar103', name: 'Askar 103APO', aperture: 103, focal: 700, g: 4500 },
    { id: 'askar107', name: 'Askar 107PHQ', aperture: 107, focal: 749, g: 5900 },
    { id: 'evostar72', name: 'Sky-Watcher Evostar 72ED', aperture: 72, focal: 420, g: 1950 },
    { id: 'evostar80', name: 'Sky-Watcher Evostar 80ED', aperture: 80, focal: 600, g: 3200 },
    { id: 'esprit100', name: 'Sky-Watcher Esprit 100ED', aperture: 100, focal: 550, g: 6100 },
    { id: 'fsq106', name: 'Takahashi FSQ-106EDX4', aperture: 106, focal: 530, g: 7000 },
    { id: '130pds', name: 'Sky-Watcher 130PDS', aperture: 130, focal: 650, g: 4100 },
    { id: 'quattro8', name: 'Sky-Watcher Quattro 200P', aperture: 200, focal: 800, g: 7200 },
    { id: 'c6', name: 'Celestron C6 SCT', aperture: 150, focal: 1500, g: 4500 },
    { id: 'c8', name: 'Celestron C8 / EdgeHD 8', aperture: 203, focal: 2032, g: 5700 },
    { id: 'c925', name: 'Celestron C9.25 / EdgeHD 9.25', aperture: 235, focal: 2350, g: 9100 },
    { id: 'c11', name: 'Celestron C11 / EdgeHD 11', aperture: 280, focal: 2800, g: 12500 },
    { id: 'rasa8', name: 'Celestron RASA 8', aperture: 203, focal: 400, g: 7700 },
    { id: 'custom', name: 'Custom scope…' }
  ],
  cameras: [
    { id: 'asi294mc', name: 'ZWO ASI294MC (Pro)', pixel: 4.63, w: 4144, h: 2822, g: 410 },
    { id: 'asi2600mc', name: 'ZWO ASI2600MC/MM (Pro)', pixel: 3.76, w: 6248, h: 4176, g: 700 },
    { id: 'asi533mc', name: 'ZWO ASI533MC (Pro)', pixel: 3.76, w: 3008, h: 3008, g: 470 },
    { id: 'asi585mc', name: 'ZWO ASI585MC (Pro)', pixel: 2.9, w: 3840, h: 2160, g: 450 },
    { id: 'asi183mc', name: 'ZWO ASI183MC/MM (Pro)', pixel: 2.4, w: 5496, h: 3672, g: 410 },
    { id: 'asi6200mc', name: 'ZWO ASI6200MC/MM (Pro)', pixel: 3.76, w: 9576, h: 6388, g: 700 },
    { id: 'asi071mc', name: 'ZWO ASI071MC Pro', pixel: 4.78, w: 4944, h: 3284, g: 840 },
    { id: 'asi1600mm', name: 'ZWO ASI1600MM (Pro)', pixel: 3.8, w: 4656, h: 3520, g: 410 },
    { id: 'asi678mc', name: 'ZWO ASI678MC', pixel: 2.0, w: 3840, h: 2160, g: 130 },
    { id: 'qhy268c', name: 'QHY268C', pixel: 3.76, w: 6280, h: 4210, g: 870 },
    { id: 'poseidon-c', name: 'Player One Poseidon-C Pro', pixel: 3.76, w: 6252, h: 4176, g: 650 },
    { id: 'dslr', name: 'DSLR / mirrorless (24 MP)', pixel: 3.9, w: 6000, h: 4000, g: 650 },
    { id: 'custom', name: 'Custom camera…' }
  ],
  defaultRigs: [
    { name: 'Seestar S30', scope: 'seestar-s30', aperture: 30, focal: 150, reducer: 1, camera: 'integrated', pixel: 2.9, w: 1920, h: 1080 },
    { name: 'RedCat 51 + 294MC', scope: 'redcat51', aperture: 51, focal: 250, reducer: 1, camera: 'asi294mc', pixel: 4.63, w: 4144, h: 2822 },
    { name: 'RedCat 51 + 2600MC', scope: 'redcat51', aperture: 51, focal: 250, reducer: 1, camera: 'asi2600mc', pixel: 3.76, w: 6248, h: 4176 },
    { name: 'C6 0.63x + 294MC', scope: 'c6', aperture: 150, focal: 1500, reducer: 0.63, camera: 'asi294mc', pixel: 4.63, w: 4144, h: 2822 },
    { name: '103APO 0.7x + 294MC', scope: 'askar103', aperture: 103, focal: 700, reducer: 0.7, camera: 'asi294mc', pixel: 4.63, w: 4144, h: 2822 }
  ],

  // ---------- mount & payload ----------
  /* Mount fields:
   *   type: 'gem' (worm-gear equatorial), 'strain' (strain-wave / harmonic), 'tracker'
   *   payload: rated payload (kg). For strain-wave mounts this is WITHOUT counterweight;
   *            payloadCw is the rating WITH counterweight.
   *   head: mount head weight (kg), cw: supplied counterweight total (kg)
   *   rms: typical guided total RMS (″) in decent seeing with a well-balanced load
   *   pe: unguided periodic error, peak-to-peak (″), pePeriod: seconds */
  mounts: [
    { id: 'sa-gti',    name: 'Sky-Watcher Star Adventurer GTi', type: 'tracker', payload: 5,    head: 1.9,  cw: 3.4,  rms: 1.2, pe: 40, pePeriod: 478 },
    { id: 'sa-2i',     name: 'Sky-Watcher Star Adventurer 2i',  type: 'tracker', payload: 5,    head: 1.3,  cw: 1.0,  rms: 1.5, pe: 50, pePeriod: 478 },
    { id: 'eqm35',     name: 'Sky-Watcher EQM-35 Pro',          type: 'gem',     payload: 10,   head: 6.0,  cw: 3.4,  rms: 1.0, pe: 40, pePeriod: 638 },
    { id: 'heq5',      name: 'Sky-Watcher HEQ5 Pro',            type: 'gem',     payload: 11,   head: 7.2,  cw: 10.2, rms: 0.8, pe: 35, pePeriod: 638 },
    { id: 'eq6r',      name: 'Sky-Watcher EQ6-R Pro',           type: 'gem',     payload: 20,   head: 17.3, cw: 10.0, rms: 0.6, pe: 30, pePeriod: 479 },
    { id: 'azeq6',     name: 'Sky-Watcher AZ-EQ6 GT',           type: 'gem',     payload: 20,   head: 15.0, cw: 10.0, rms: 0.6, pe: 30, pePeriod: 479 },
    { id: 'wave100i',  name: 'Sky-Watcher Wave 100i',           type: 'strain',  payload: 10,   payloadCw: 15,   head: 3.6, cw: 0, rms: 0.7, pe: 40, pePeriod: 431 },
    { id: 'wave150i',  name: 'Sky-Watcher Wave 150i',           type: 'strain',  payload: 15,   payloadCw: 25,   head: 5.4, cw: 0, rms: 0.6, pe: 40, pePeriod: 431 },
    { id: 'am3',       name: 'ZWO AM3',                         type: 'strain',  payload: 8,    payloadCw: 13,   head: 3.9, cw: 0, rms: 0.7, pe: 40, pePeriod: 288 },
    { id: 'am5',       name: 'ZWO AM5',                         type: 'strain',  payload: 13,   payloadCw: 20,   head: 5.5, cw: 0, rms: 0.6, pe: 40, pePeriod: 288 },
    { id: 'am5n',      name: 'ZWO AM5N',                        type: 'strain',  payload: 15,   payloadCw: 20,   head: 5.2, cw: 0, rms: 0.5, pe: 20, pePeriod: 288 },
    { id: 'hem27',     name: 'iOptron HEM27',                   type: 'strain',  payload: 13.5, payloadCw: 20,   head: 3.9, cw: 0, rms: 0.6, pe: 40, pePeriod: 400 },
    { id: 'cem26',     name: 'iOptron CEM26',                   type: 'gem',     payload: 12.7, head: 4.5,  cw: 4.5,  rms: 0.6, pe: 20, pePeriod: 600 },
    { id: 'gem28',     name: 'iOptron GEM28',                   type: 'gem',     payload: 12.7, head: 4.7,  cw: 4.5,  rms: 0.7, pe: 25, pePeriod: 600 },
    { id: 'cem40',     name: 'iOptron CEM40',                   type: 'gem',     payload: 18,   head: 7.2,  cw: 4.5,  rms: 0.5, pe: 20, pePeriod: 600 },
    { id: 'avx',       name: 'Celestron Advanced VX',           type: 'gem',     payload: 14,   head: 7.7,  cw: 5.4,  rms: 1.0, pe: 45, pePeriod: 600 },
    { id: 'cgem2',     name: 'Celestron CGEM II',               type: 'gem',     payload: 18,   head: 13.6, cw: 7.7,  rms: 0.7, pe: 30, pePeriod: 480 },
    { id: 'cgx',       name: 'Celestron CGX',                   type: 'gem',     payload: 25,   head: 19.5, cw: 10.0, rms: 0.6, pe: 25, pePeriod: 480 },
    { id: 'rst135e',   name: 'Rainbow Astro RST-135E',          type: 'strain',  payload: 13.5, payloadCw: 18,   head: 3.4, cw: 0, rms: 0.5, pe: 20, pePeriod: 400 },
    { id: 'nyx101',    name: 'Pegasus NYX-101',                 type: 'strain',  payload: 10,   payloadCw: 15,   head: 4.0, cw: 0, rms: 0.6, pe: 30, pePeriod: 400 },
    { id: 'g11',       name: 'Losmandy G11',                    type: 'gem',     payload: 27,   head: 16.0, cw: 9.0,  rms: 0.7, pe: 15, pePeriod: 240 },
    { id: 'myt',       name: 'Software Bisque Paramount MyT',   type: 'gem',     payload: 22.7, head: 10.4, cw: 9.0,  rms: 0.4, pe: 5,  pePeriod: 268 },
  ],
  guideCams: [
    { id: '120mini', name: 'ZWO ASI120MM Mini', g: 60, px: 3.75 },
    { id: '220mini', name: 'ZWO ASI220MM Mini', g: 65, px: 4.0 },
    { id: '290mini', name: 'ZWO ASI290MM Mini', g: 60, px: 2.9 },
    { id: '174mini', name: 'ZWO ASI174MM Mini', g: 70, px: 5.86 },
    { id: '462mc',   name: 'ZWO ASI462MC',      g: 55, px: 2.9 },
  ],
  guideScopes: [
    { id: 'zwo30',   name: 'ZWO 30mm f/4 mini guide scope', fl: 120, g: 170 },
    { id: 'sv165',   name: 'SVBony SV165 30mm',             fl: 120, g: 140 },
    { id: 'uni32',   name: 'William Optics UniGuide 32',    fl: 120, g: 380 },
    { id: 'g50',     name: '50mm f/4 guide scope',          fl: 200, g: 300 },
    { id: 'zwo60',   name: 'ZWO 60/240 guide scope',        fl: 240, g: 450 },
  ],
  oags: [
    { id: 'zwo-oag',  name: 'ZWO OAG',   g: 110 },
    { id: 'zwo-oagl', name: 'ZWO OAG-L', g: 160 },
    { id: 'cel-oag',  name: 'Celestron OAG', g: 300 },
  ],
  // Accessory categories: { id, name, g }
  controllers: [
    { id: 'asiair-plus', name: 'ZWO ASIAIR Plus', g: 230 },
    { id: 'asiair-mini', name: 'ZWO ASIAIR Mini', g: 110 },
    { id: 'stellarmate', name: 'StellarMate / Raspberry Pi', g: 150 },
    { id: 'minipc',      name: 'Mini PC', g: 500 },
  ],
  focusers: [
    { id: 'eaf',        name: 'ZWO EAF', g: 180 },
    { id: 'focuscube',  name: 'Pegasus FocusCube 3', g: 250 },
    { id: 'cel-focus',  name: 'Celestron focus motor', g: 230 },
  ],
  rotators: [
    { id: 'caa',        name: 'ZWO CAA', g: 300 },
    { id: 'falcon',     name: 'Pegasus Falcon v2', g: 500 },
  ],
  filterHolders: [
    { id: 'drawer',     name: 'ZWO 2" filter drawer', g: 150 },
    { id: 'efw-mini',   name: 'ZWO EFW mini (5 × 1.25")', g: 300 },
    { id: 'efw-7x36',   name: 'ZWO EFW 7 × 36mm', g: 500 },
    { id: 'efw-7x2',    name: 'ZWO EFW 7 × 2"', g: 700 },
  ],
  filters: [
    { id: 'f2',   name: '2" mounted filter', g: 30 },
    { id: 'f125', name: '1.25" mounted filter', g: 15 },
    { id: 'f36',  name: '36mm unmounted filter', g: 10 },
  ],
  heaters: [
    { id: 'strap-main',  name: 'Dew strap (main scope)', g: 80 },
    { id: 'strap-small', name: 'Dew strap (guide scope)', g: 30 },
    { id: 'heater-ctrl', name: 'Dew heater controller', g: 100 },
  ],
  power: [
    { id: 'ppba',  name: 'Pegasus Pocket Powerbox Advance', g: 230 },
    { id: 'upb',   name: 'Pegasus Ultimate Powerbox v3', g: 450 },
    { id: 'usbhub',name: 'Powered USB hub', g: 100 },
  ],
  mounting: [
    { id: 'vixen',   name: 'Vixen dovetail (short)', g: 300 },
    { id: 'losmandy',name: 'Losmandy dovetail', g: 700 },
    { id: 'rings',   name: 'Tube rings (pair)', g: 600 },
    { id: 'handle',  name: 'Top handle / bar', g: 250 },
  ],
  misc: [
    { id: 'cables',  name: 'Cables & ties', g: 300 },
    { id: 'spacers', name: 'Spacers & adapters', g: 100 },
    { id: 'finder',  name: 'Finder scope', g: 250 },
  ],
  // Payload set-up given to a rig the first time it's opened on the Mount & payload tab.
  defaultPayload: {
    mount: 'am5',
    guideScope: 'zwo30',
    oag: 'zwo-oagl',
    guideCam: '120mini',
    accessories: [
      { cat: 'controllers',   preset: 'asiair-plus', qty: 1 },
      { cat: 'focusers',      preset: 'eaf',         qty: 1 },
      { cat: 'filterHolders', preset: 'drawer',      qty: 1 },
      { cat: 'filters',       preset: 'f2',          qty: 1 },
      { cat: 'heaters',       preset: 'strap-main',  qty: 1 },
      { cat: 'misc',          preset: 'cables',      qty: 1 },
    ],
  },
};
