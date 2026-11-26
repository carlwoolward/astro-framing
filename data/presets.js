// Equipment presets. Add more freely; units: mm for aperture/focal length, µm for pixels.
// A scope with `integrated` is a smart telescope with a fixed camera.
window.PRESETS = {
  scopes: [
    { id: 'seestar-s30', name: 'ZWO Seestar S30', aperture: 30, focal: 150, integrated: { name: 'IMX662', pixel: 2.9, w: 1920, h: 1080 } },
    { id: 'seestar-s30pro', name: 'ZWO Seestar S30 Pro', aperture: 30, focal: 160, integrated: { name: 'IMX585', pixel: 2.9, w: 3840, h: 2160 } },
    { id: 'seestar-s50', name: 'ZWO Seestar S50', aperture: 50, focal: 250, integrated: { name: 'IMX462', pixel: 2.9, w: 1920, h: 1080 } },
    { id: 'redcat51', name: 'William Optics RedCat 51', aperture: 51, focal: 250 },
    { id: 'redcat61', name: 'William Optics RedCat 61', aperture: 61, focal: 300 },
    { id: 'redcat71', name: 'William Optics RedCat 71', aperture: 71, focal: 350 },
    { id: 'gt81', name: 'William Optics GT81', aperture: 81, focal: 478 },
    { id: 'fra400', name: 'Askar FRA400', aperture: 72, focal: 400 },
    { id: 'fra500', name: 'Askar FRA500', aperture: 90, focal: 500 },
    { id: 'askar103', name: 'Askar 103APO', aperture: 103, focal: 700 },
    { id: 'evostar72', name: 'Sky-Watcher Evostar 72ED', aperture: 72, focal: 420 },
    { id: 'esprit100', name: 'Sky-Watcher Esprit 100ED', aperture: 100, focal: 550 },
    { id: 'c6', name: 'Celestron C6 SCT', aperture: 150, focal: 1500 },
    { id: 'c8', name: 'Celestron C8 / EdgeHD 8', aperture: 203, focal: 2032 },
    { id: 'c925', name: 'Celestron C9.25 / EdgeHD 9.25', aperture: 235, focal: 2350 },
    { id: 'c11', name: 'Celestron C11 / EdgeHD 11', aperture: 280, focal: 2800 },
    { id: 'rasa8', name: 'Celestron RASA 8', aperture: 203, focal: 400 },
    { id: 'custom', name: 'Custom scope…' }
  ],
  cameras: [
    { id: 'asi294mc', name: 'ZWO ASI294MC (Pro)', pixel: 4.63, w: 4144, h: 2822 },
    { id: 'asi2600mc', name: 'ZWO ASI2600MC/MM (Pro)', pixel: 3.76, w: 6248, h: 4176 },
    { id: 'asi533mc', name: 'ZWO ASI533MC (Pro)', pixel: 3.76, w: 3008, h: 3008 },
    { id: 'asi585mc', name: 'ZWO ASI585MC (Pro)', pixel: 2.9, w: 3840, h: 2160 },
    { id: 'asi183mc', name: 'ZWO ASI183MC/MM (Pro)', pixel: 2.4, w: 5496, h: 3672 },
    { id: 'asi6200mc', name: 'ZWO ASI6200MC/MM (Pro)', pixel: 3.76, w: 9576, h: 6388 },
    { id: 'asi071mc', name: 'ZWO ASI071MC Pro', pixel: 4.78, w: 4944, h: 3284 },
    { id: 'asi1600mm', name: 'ZWO ASI1600MM (Pro)', pixel: 3.8, w: 4656, h: 3520 },
    { id: 'asi678mc', name: 'ZWO ASI678MC', pixel: 2.0, w: 3840, h: 2160 },
    { id: 'custom', name: 'Custom camera…' }
  ],
  defaultRigs: [
    { name: 'Seestar S30', scope: 'seestar-s30', aperture: 30, focal: 150, reducer: 1, camera: 'integrated', pixel: 2.9, w: 1920, h: 1080 },
    { name: 'RedCat 51 + 294MC', scope: 'redcat51', aperture: 51, focal: 250, reducer: 1, camera: 'asi294mc', pixel: 4.63, w: 4144, h: 2822 },
    { name: 'RedCat 51 + 2600MC', scope: 'redcat51', aperture: 51, focal: 250, reducer: 1, camera: 'asi2600mc', pixel: 3.76, w: 6248, h: 4176 },
    { name: 'C6 0.63x + 294MC', scope: 'c6', aperture: 150, focal: 1500, reducer: 0.63, camera: 'asi294mc', pixel: 4.63, w: 4144, h: 2822 },
    { name: '103APO 0.7x + 294MC', scope: 'askar103', aperture: 103, focal: 700, reducer: 0.7, camera: 'asi294mc', pixel: 4.63, w: 4144, h: 2822 }
  ]
};
